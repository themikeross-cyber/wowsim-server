import { pipeline } from "@huggingface/transformers";
import "dotenv/config";
import pg from "pg";

const { Pool } = pg;

const embeddingDimensions = 384;
const queryPrefix = "Represent this sentence for searching relevant passages: ";

const searchSql = `
  SELECT
    source,
    chunk_index,
    content,
    1 - (embedding <=> $1::vector) AS similarity
  FROM document_chunks
  ORDER BY embedding <=> $1::vector
  LIMIT 3
`;

function reportDatabaseError(error) {
  console.error("Database request failed");
  if (error && typeof error === "object" && error.code) {
    console.error(error.code);
  }
}

function vectorFromTensor(tensor) {
  const nested = tensor.tolist();
  const rows = tensor.dims.length === 1 ? [nested] : nested;
  const row = Array.isArray(rows) ? rows[0] : undefined;
  const embedding = Array.from(row ?? [], Number);

  if (embedding.length !== embeddingDimensions) {
    throw new Error(
      `Expected embedding length ${embeddingDimensions}, got ${embedding.length}`,
    );
  }

  return embedding;
}

async function embedQuestion(question) {
  const extractor = await pipeline("feature-extraction", "Xenova/bge-small-en-v1.5");

  try {
    const tensor = await extractor(`${queryPrefix}${question}`, {
      pooling: "cls",
      normalize: true,
    });
    return vectorFromTensor(tensor);
  } finally {
    await extractor.dispose?.();
  }
}

function printResult(result, rank) {
  const similarity = Number(result.similarity).toFixed(3);
  console.log(`#${rank}  similarity ${similarity}`);
  console.log(`source: ${result.source}`);
  console.log(`chunk_index: ${result.chunk_index}`);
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

  let embedding;
  try {
    embedding = await embedQuestion(question);
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Expected ")) {
      console.error(error.message);
    } else {
      console.error("Embedding failed");
    }
    return 1;
  }

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: true,
  });
  pool.on("error", () => {});

  try {
    const { rows } = await pool.query(searchSql, [`[${embedding.join(",")}]`]);
    rows.forEach((row, index) => printResult(row, index + 1));
    return 0;
  } catch (error) {
    reportDatabaseError(error);
    return 1;
  } finally {
    await pool.end().catch(() => {});
  }
}

process.exitCode = await main();
