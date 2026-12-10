import { pipeline } from "@huggingface/transformers";
import { log } from "./logger.js";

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
  LIMIT $2
`;

const appSearchSql = `
  SELECT
    source,
    section,
    content,
    1 - (embedding <=> $1::vector) AS similarity
  FROM app_corpus_chunks
  WHERE game_version = $2
  ORDER BY embedding <=> $1::vector
  LIMIT $3
`;

let extractorPromise;

function loadExtractor() {
  if (!extractorPromise) {
    const started = Date.now();
    extractorPromise = (async () => {
      try {
        const extractor = await pipeline(
          "feature-extraction",
          "Xenova/bge-small-en-v1.5",
        );
        log.info("embed_model_loaded", {
          ms: Math.round(Date.now() - started),
          rss_mb: Math.round(process.memoryUsage().rss / (1024 * 1024)),
        });
        return extractor;
      } catch (error) {
        extractorPromise = undefined;
        throw error;
      }
    })();
  }

  return extractorPromise;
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

export async function embedQuestion(question) {
  const extractor = await loadExtractor();
  const tensor = await extractor(`${queryPrefix}${question}`, {
    pooling: "cls",
    normalize: true,
  });
  return vectorFromTensor(tensor);
}

export async function searchCorpus(pool, question, limit = 3) {
  const embedding = await embedQuestion(question);

  let rows;
  try {
    ({ rows } = await pool.query(searchSql, [`[${embedding.join(",")}]`, limit]));
  } catch (error) {
    if (error && typeof error === "object") {
      error.searchDatabase = true;
    }
    throw error;
  }

  return rows.map((row) => ({
    source: row.source,
    chunkIndex: row.chunk_index,
    content: row.content,
    similarity: Number(row.similarity),
  }));
}

export async function searchAppCorpus(pool, question, game, limit = 3) {
  const embedding = await embedQuestion(question);

  let rows;
  try {
    ({ rows } = await pool.query(appSearchSql, [
      `[${embedding.join(",")}]`,
      game,
      limit,
    ]));
  } catch (error) {
    if (error && typeof error === "object") {
      error.searchDatabase = true;
    }
    throw error;
  }

  return rows.map((row) => ({
    source: row.source,
    section: row.section ?? "",
    content: row.content,
    similarity: Number(row.similarity),
  }));
}
