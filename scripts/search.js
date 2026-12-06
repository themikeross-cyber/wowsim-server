import "dotenv/config";
import pg from "pg";
import { searchCorpus } from "../src/search.js";

const { Pool } = pg;

function reportDatabaseError(error) {
  console.error("Database request failed");
  if (error && typeof error === "object" && error.code) {
    console.error(error.code);
  }
}

function printResult(result, rank) {
  const similarity = Number(result.similarity).toFixed(3);
  console.log(`#${rank}  similarity ${similarity}`);
  console.log(`source: ${result.source}`);
  console.log(`chunk_index: ${result.chunkIndex}`);
  console.log("");
  console.log(result.content);
  console.log("\n---\n");
}

async function main() {
  const question = process.argv.slice(2).join(" ").trim();
  if (!question) {
    console.error('Give a question: npm run search -- "your question"');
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

  try {
    const results = await searchCorpus(pool, question);
    results.forEach((result, index) => printResult(result, index + 1));
    return 0;
  } catch (error) {
    if (error && typeof error === "object" && error.searchDatabase) {
      reportDatabaseError(error);
    } else if (error instanceof Error && error.message.startsWith("Expected ")) {
      console.error(error.message);
    } else {
      console.error("Embedding failed");
    }
    return 1;
  } finally {
    await pool.end().catch(() => {});
  }
}

process.exitCode = await main();
