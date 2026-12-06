import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const cleanDir = join(root, "trailhead-corpus", "clean");
const outPath = join(root, "trailhead-corpus", "chunks.json");

const TARGET_WORDS = 300;
const MAX_WORDS = 350;
const OVERLAP_WORDS = 50;

function wordCount(text) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  return words.length;
}

function sentenceSpans(text) {
  const spans = [];
  let start = 0;
  const boundary = /[.!?]["')\]]*(?=\s+[A-Z0-9])/g;
  let match;

  while ((match = boundary.exec(text))) {
    spans.push({ start, end: match.index + match[0].length });
    start = match.index + match[0].length;
    const whitespace = text.slice(start).match(/^\s+/);
    if (whitespace) start += whitespace[0].length;
  }

  if (text.slice(start).trim()) spans.push({ start, end: text.length });
  return spans;
}

function unitsFromParagraph(paragraph) {
  if (wordCount(paragraph) <= MAX_WORDS) return [paragraph];

  const spans = sentenceSpans(paragraph);
  const groups = [];
  let groupStart = 0;
  let count = 0;

  for (let index = 0; index < spans.length; index += 1) {
    const size = wordCount(paragraph.slice(spans[index].start, spans[index].end));
    if (count > 0 && count + size > TARGET_WORDS) {
      groups.push(paragraph.slice(spans[groupStart].start, spans[index - 1].end).trim());
      groupStart = index;
      count = size;
      continue;
    }
    count += size;
  }

  if (groupStart < spans.length) {
    groups.push(paragraph.slice(spans[groupStart].start).trim());
  }
  return groups;
}

function paragraphUnits(text) {
  return text
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .flatMap(unitsFromParagraph);
}

function trailingOverlap(text) {
  const spans = sentenceSpans(text);
  if (spans.length === 0) return "";

  let bestStart = spans[spans.length - 1].start;
  let bestDistance = Infinity;

  for (let index = spans.length - 1; index >= 0; index -= 1) {
    const count = wordCount(text.slice(spans[index].start));
    const distance = Math.abs(count - OVERLAP_WORDS);
    if (distance < bestDistance || (distance === bestDistance && count >= OVERLAP_WORDS)) {
      bestStart = spans[index].start;
      bestDistance = distance;
    }
    if (count >= OVERLAP_WORDS) break;
  }

  return text.slice(bestStart).trim();
}

function fitOverlap(overlap, nextWords) {
  const spans = sentenceSpans(overlap);
  let startIndex = 0;

  while (
    startIndex < spans.length &&
    wordCount(overlap.slice(spans[startIndex].start)) + nextWords > MAX_WORDS
  ) {
    startIndex += 1;
  }

  if (startIndex >= spans.length) return "";
  return overlap.slice(spans[startIndex].start).trim();
}

function chunkUnits(units) {
  const chunks = [];
  let index = 0;

  while (index < units.length) {
    const parts = [];
    let count = 0;

    if (chunks.length > 0) {
      const overlap = fitOverlap(trailingOverlap(chunks[chunks.length - 1]), wordCount(units[index]));
      if (overlap) {
        parts.push(overlap);
        count = wordCount(overlap);
      }
    }

    let added = 0;
    while (index < units.length) {
      const size = wordCount(units[index]);
      if (added > 0 && count >= TARGET_WORDS) break;
      if (count + size > MAX_WORDS) break;
      parts.push(units[index]);
      count += size;
      index += 1;
      added += 1;
    }

    if (added === 0) {
      parts.length = 0;
      parts.push(units[index]);
      index += 1;
    }

    chunks.push(parts.join("\n\n"));
  }

  return chunks;
}

const files = readdirSync(cleanDir)
  .filter((name) => name.endsWith(".txt"))
  .sort();

const chunks = [];
const countsBySource = [];

for (const source of files) {
  const text = readFileSync(join(cleanDir, source), "utf8");
  const documentChunks = chunkUnits(paragraphUnits(text));
  documentChunks.forEach((content, chunkIndex) => {
    chunks.push({
      source,
      chunkIndex,
      content,
      wordCount: wordCount(content),
    });
  });
  countsBySource.push({ source, count: documentChunks.length });
}

writeFileSync(outPath, `${JSON.stringify(chunks, null, 2)}\n`);

for (const { source, count } of countsBySource) {
  console.log(`${source}: ${count} chunks`);
}

const sizes = chunks.map((chunk) => chunk.wordCount);
const total = sizes.reduce((sum, size) => sum + size, 0);
const average = chunks.length === 0 ? 0 : total / chunks.length;

console.log(`total: ${chunks.length} chunks`);
console.log(
  `words per chunk: min ${chunks.length ? Math.min(...sizes) : 0}, avg ${average.toFixed(1)}, max ${chunks.length ? Math.max(...sizes) : 0}`,
);

const sampleIndexes = new Set();
while (sampleIndexes.size < Math.min(2, chunks.length)) {
  sampleIndexes.add(Math.floor(Math.random() * chunks.length));
}

for (const sampleIndex of sampleIndexes) {
  const chunk = chunks[sampleIndex];
  console.log(`\n--- ${chunk.source} #${chunk.chunkIndex} (${chunk.wordCount} words) ---`);
  console.log(chunk.content);
}
