import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pipeline } from "@huggingface/transformers";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import "dotenv/config";
import pg from "pg";
import { documentChunks } from "../src/db/schema.js";

const { Pool } = pg;

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const chunksPath = join(root, "trailhead-corpus", "chunks.json");
const batchSize = 16;
const embeddingDimensions = 384;

function reportError(error, fallback) {
  const message = error instanceof Error ? error.message : "";
  if (message.startsWith("Expected ")) {
    console.error(message);
    return;
  }
  console.error(fallback);
}

function vectorsFromTensor(tensor, expectedCount) {
  const nested = tensor.tolist();
  const rows = tensor.dims.length === 1 ? [nested] : nested;

  if (!Array.isArray(rows) || rows.length !== expectedCount) {
    throw new Error(
      `Expected ${expectedCount} embeddings, got ${Array.isArray(rows) ? rows.length : 0}`,
    );
  }

  return rows.map((row) => {
    const embedding = Array.from(row, Number);
    if (embedding.length !== embeddingDimensions) {
      throw new Error(
        `Expected embedding length ${embeddingDimensions}, got ${embedding.length}`,
      );
    }
    return embedding;
  });
}

async function embedChunks(chunks) {
  const extractor = await pipeline("feature-extraction", "Xenova/bge-small-en-v1.5");
  const embeddings = [];
  const batchCount = Math.ceil(chunks.length / batchSize);

  try {
    for (let index = 0; index < chunks.length; index += batchSize) {
      const batch = chunks.slice(index, index + batchSize);
      const batchNumber = index / batchSize + 1;
      console.log(`embedding batch ${batchNumber}/${batchCount} (${batch.length} chunks)`);
      const tensor = await extractor(
        batch.map((chunk) => chunk.content),
        { pooling: "cls", normalize: true },
      );
      embeddings.push(...vectorsFromTensor(tensor, batch.length));
    }
  } finally {
    await extractor.dispose?.();
  }

  return embeddings;
}

async function main() {
  const started = Date.now();

  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL is not set");
    return 1;
  }

  const chunks = JSON.parse(readFileSync(chunksPath, "utf8"));
  if (!Array.isArray(chunks)) {
    console.error("chunks.json must be an array");
    return 1;
  }

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: true,
  });
  pool.on("error", () => {});
  const db = drizzle(pool);

  try {
    const table = await db.execute(
      sql`SELECT to_regclass('public.document_chunks') AS name`,
    );
    if (!table.rows[0]?.name) {
      console.error("document_chunks does not exist. Run npm run db:migrate");
      return 1;
    }

    let embeddings;
    try {
      embeddings = await embedChunks(chunks);
    } catch (error) {
      reportError(error, "Embedding failed");
      return 1;
    }

    await db.transaction(async (tx) => {
      await tx.delete(documentChunks);
      if (chunks.length === 0) return;

      await tx.insert(documentChunks).values(
        chunks.map((chunk, index) => ({
          source: chunk.source,
          chunkIndex: chunk.chunkIndex,
          content: chunk.content,
          embedding: embeddings[index],
        })),
      );
    });

    const counts = await db.execute(sql`
      SELECT
        (SELECT count(*)::int FROM document_chunks) AS rows,
        (SELECT count(*)::int FROM document_chunks WHERE embedding IS NULL) AS nulls
    `);
    const rowCount = Number(counts.rows[0]?.rows ?? 0);
    const nullCount = Number(counts.rows[0]?.nulls ?? 0);
    const seconds = ((Date.now() - started) / 1000).toFixed(1);

    console.log(`chunks in file: ${chunks.length}`);
    console.log(`rows in table: ${rowCount}`);
    console.log(`null embeddings: ${nullCount}`);
    console.log(`total time: ${seconds}s`);

    if (rowCount !== chunks.length || nullCount > 0) return 1;
    return 0;
  } catch (error) {
    reportError(error, "Database request failed");
    return 1;
  } finally {
    await pool.end().catch(() => {});
  }
}

process.exitCode = await main();
