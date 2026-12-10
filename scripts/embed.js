import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pipeline } from "@huggingface/transformers";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import "dotenv/config";
import pg from "pg";
import { appCorpusChunks, documentChunks } from "../src/db/schema.js";

const { Pool } = pg;

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const defaultChunksPath = join(root, "trailhead-corpus", "chunks.json");
const appChunksPath = join(root, "app-corpus", "chunks.json");
const batchSize = 16;
const embeddingDimensions = 384;
const tables = {
  document_chunks: documentChunks,
  app_corpus_chunks: appCorpusChunks,
};

function parseArgs(argv) {
  let tableName = "document_chunks";
  let chunksPath = "";
  let chunksChosen = false;

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--table") {
      tableName = argv[index + 1] ?? "";
      index += 1;
      continue;
    }
    if (arg === "--chunks") {
      chunksPath = argv[index + 1] ?? "";
      chunksChosen = true;
      index += 1;
    }
  }

  if (!chunksChosen) {
    chunksPath = tableName === "app_corpus_chunks" ? appChunksPath : defaultChunksPath;
  }

  return { tableName, chunksPath };
}

function appRowsReady(chunks) {
  return chunks.every((chunk) =>
    (chunk.gameVersion === "forever" || chunk.gameVersion === "midnight") &&
    typeof chunk.section === "string" &&
    typeof chunk.source === "string" &&
    chunk.source.length > 0
  );
}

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
  const { tableName, chunksPath } = parseArgs(process.argv.slice(2));
  const table = tables[tableName];

  if (!table) {
    console.error("Unknown table");
    return 1;
  }

  if (!chunksPath) {
    console.error("Chunks file was not found");
    return 1;
  }

  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL is not set");
    return 1;
  }

  const chunks = JSON.parse(readFileSync(chunksPath, "utf8"));
  if (!Array.isArray(chunks)) {
    console.error("chunks.json must be an array");
    return 1;
  }

  if (tableName === "app_corpus_chunks" && !appRowsReady(chunks)) {
    console.error("Chunk is missing gameVersion or section");
    return 1;
  }

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: true,
  });
  pool.on("error", () => {});
  const db = drizzle(pool);

  try {
    const existing = await db.execute(
      sql`SELECT to_regclass(${`public.${tableName}`}) AS name`,
    );
    if (!existing.rows[0]?.name) {
      console.error(`${tableName} does not exist. Run npm run db:migrate`);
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
      await tx.delete(table);
      if (chunks.length === 0) return;

      await tx.insert(table).values(
        chunks.map((chunk, index) => {
          const row = {
            source: chunk.source,
            chunkIndex: chunk.chunkIndex,
            content: chunk.content,
            embedding: embeddings[index],
          };
          if (tableName === "app_corpus_chunks") {
            row.gameVersion = chunk.gameVersion;
            row.section = chunk.section;
          }
          return row;
        }),
      );
    });

    const counts = tableName === "app_corpus_chunks"
      ? await db.execute(sql`
          SELECT
            (SELECT count(*)::int FROM app_corpus_chunks) AS rows,
            (SELECT count(*)::int FROM app_corpus_chunks WHERE embedding IS NULL) AS nulls
        `)
      : await db.execute(sql`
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
