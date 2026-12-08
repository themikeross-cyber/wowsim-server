import "dotenv/config";
import OpenAI from "openai";
import pg from "pg";
import { log } from "../src/logger.js";
import { searchCorpus } from "../src/search.js";

const { Pool } = pg;

const refusal =
  "I do not know the answer to that question, it is not in my source documents.";

const instructions =
  "Answer using ONLY the excerpts provided, never outside or training knowledge, even if you think you know. Answer in 1 to 2 sentences, leading with the specific figure or rule, with no preamble. If the excerpts do not contain the answer, reply with exactly: I do not know the answer to that question, it is not in my source documents. After a normal answer, end with a final line exactly in the form USED: followed by the excerpt numbers you relied on, comma separated (example: USED: 1, 3). Never add a USED line to the refusal.";

function reportDatabaseError(error) {
  console.error("Database request failed");
  if (error && typeof error === "object" && error.code) {
    console.error(error.code);
  }
}

function isRefusal(answer) {
  return answer.trim().replace(/\.+$/, "") === refusal.replace(/\.$/, "");
}

function chunkPreview(content) {
  return `${content.replace(/\r?\n/g, " ").slice(0, 150)}...`;
}

function printRetrieved(results) {
  console.log("Retrieved:");
  results.forEach((result, index) => {
    const similarity = Number(result.similarity).toFixed(3);
    console.log(
      `  ${index + 1}. ${result.source} - chunk ${result.chunkIndex} - ${similarity} - "${chunkPreview(result.content)}"`,
    );
  });
  console.log("");
}

function formatSource(results) {
  const labels = results
    .map((result) => `${result.source} - ${result.chunkIndex}`)
    .join(" + ");
  const match = Math.max(
    ...results.map((result) => Number(result.similarity)),
  ).toFixed(3);
  return `Source: ${labels} - Match: ${match}`;
}

function buildContext(results) {
  return results
    .map(
      (result, index) =>
        `[${index + 1}] [${result.source} - ${result.chunkIndex}]: ${result.content}`,
    )
    .join("\n\n");
}

function splitUsed(answer) {
  const lines = answer.trim().split(/\r?\n/);
  const last = lines.at(-1)?.trim() ?? "";
  const match = last.match(/^USED:\s*(.*)$/);
  if (!match) {
    return { text: answer.trim(), numbers: null };
  }

  const numbers = match[1]
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
    .map((part) => Number(part));

  return { text: lines.slice(0, -1).join("\n").trim(), numbers };
}

function citedResults(results, numbers) {
  const seen = new Set();
  const cited = [];

  for (const number of numbers) {
    if (!Number.isInteger(number) || number < 1 || number > results.length || seen.has(number)) {
      continue;
    }
    seen.add(number);
    cited.push(results[number - 1]);
  }

  return cited;
}

async function askModel(question, results) {
  const client = new OpenAI({
    apiKey: process.env.XAI_API_KEY,
    baseURL: "https://api.x.ai/v1",
  });

  const completion = await client.chat.completions.create({
    model: process.env.XAI_MODEL,
    temperature: 0,
    messages: [
      { role: "system", content: instructions },
      {
        role: "user",
        content: `${buildContext(results)}\n\nQuestion: ${question}`,
      },
    ],
  });

  const answer = completion.choices[0]?.message?.content;
  if (typeof answer !== "string" || !answer.trim()) {
    throw new Error("Empty answer");
  }
  return answer;
}

async function main() {
  const question = process.argv.slice(2).join(" ").trim();
  if (!question) {
    console.error('Give a question: npm run ask -- "your question"');
    return 1;
  }

  if (!process.env.XAI_API_KEY) {
    console.error("XAI_API_KEY is not set");
    return 1;
  }

  if (!process.env.XAI_MODEL) {
    console.error("XAI_MODEL is not set");
    return 1;
  }

  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL is not set");
    return 1;
  }

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: true,
  });
  pool.on("error", () => {});

  const started = Date.now();

  try {
    let results;
    try {
      results = await searchCorpus(pool, question, 3);
    } catch (error) {
      if (error && typeof error === "object" && error.searchDatabase) {
        reportDatabaseError(error);
      } else if (error instanceof Error && error.message.startsWith("Expected ")) {
        console.error(error.message);
      } else {
        console.error("Embedding failed");
      }
      return 1;
    }

    const topSimilarity = results[0]
      ? Number(results[0].similarity.toFixed(3))
      : null;

    if (results.length === 0) {
      log.info("ask_done", {
        ms: Math.round(Date.now() - started),
        result_count: 0,
        top_similarity: topSimilarity,
      });
      printRetrieved(results);
      console.log(refusal);
      return 0;
    }

    let answer;
    try {
      answer = await askModel(question, results);
    } catch {
      log.info("ask_failed", {
        ms: Math.round(Date.now() - started),
        result_count: results.length,
      });
      console.error("Answer request failed");
      return 1;
    }

    log.info("ask_done", {
      ms: Math.round(Date.now() - started),
      result_count: results.length,
      top_similarity: topSimilarity,
    });

    const { text, numbers } = splitUsed(answer);
    printRetrieved(results);
    if (isRefusal(text)) {
      console.log(refusal);
      return 0;
    }

    const cited = numbers ? citedResults(results, numbers) : [];
    const sources = cited.length > 0 ? cited : results;
    if (cited.length === 0) {
      log.warn("ask_used_missing");
    }

    console.log(text);
    console.log(formatSource(sources));
    return 0;
  } finally {
    await pool.end().catch(() => {});
  }
}

process.exitCode = await main();
