import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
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

const versionFolders = {
  "wow-forever": "forever",
  "retail-midnight": "midnight",
};

function isHeadingLine(line) {
  return /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
}

function isTableLine(line) {
  const trimmed = line.trim();
  return trimmed.startsWith("|") && trimmed.includes("|", 1);
}

function isSeparatorLine(line) {
  const cells = line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|");
  return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell.trim()));
}

function isFence(line) {
  return /^\s*(```|~~~)/.test(line);
}

function splitSections(markdown) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const sections = [];
  let heading = "";
  let body = [];
  let inFence = false;

  function flush() {
    const text = body.join("\n").trim();
    if (heading || text) sections.push({ heading, body: text });
    body = [];
  }

  for (const line of lines) {
    if (isFence(line)) inFence = !inFence;
    const match = !inFence && isHeadingLine(line);
    if (match) {
      flush();
      heading = match[2].trim();
      continue;
    }
    body.push(line);
  }

  flush();
  return sections;
}

function sectionUnits(body) {
  const lines = body.replace(/\r\n/g, "\n").split("\n");
  const units = [];
  let paragraph = [];
  let tableLines = [];
  let tableCount = 0;
  let inFence = false;

  function flushTable() {
    if (tableLines.length === 0) return;
    const tableId = tableCount;
    tableCount += 1;
    const header = tableLines[0];
    const hasSeparator = tableLines.length > 1 && isSeparatorLine(tableLines[1]);
    const separator = hasSeparator ? tableLines[1] : null;
    tableLines.forEach((text, index) => {
      let role = "row";
      if (index === 0) role = "header";
      else if (hasSeparator && index === 1) role = "separator";
      units.push({ text, table: true, tableId, role, header, separator });
    });
    tableLines = [];
  }

  function flushParagraph() {
    const text = paragraph.join("\n").trim();
    paragraph = [];
    if (!text) return;
    if (wordCount(text) <= MAX_WORDS) {
      units.push({ text, table: false });
      return;
    }
    for (const piece of unitsFromParagraph(text)) {
      if (piece) units.push({ text: piece, table: false });
    }
  }

  for (const line of lines) {
    if (isFence(line)) inFence = !inFence;
    if (!inFence && isTableLine(line)) {
      flushParagraph();
      tableLines.push(line.trim());
      continue;
    }
    if (!inFence && line.trim() === "") {
      flushTable();
      flushParagraph();
      continue;
    }
    flushTable();
    paragraph.push(line);
  }

  flushTable();
  flushParagraph();
  return units;
}

function ensureTableHeaders(units) {
  const withHeaders = [];
  let activeTable = null;

  for (const unit of units) {
    if (!unit.table) {
      activeTable = null;
      withHeaders.push(unit);
      continue;
    }
    if (unit.role === "header") {
      activeTable = unit.tableId;
      withHeaders.push(unit);
      continue;
    }
    if (activeTable !== unit.tableId) {
      withHeaders.push({
        text: unit.header,
        table: true,
        tableId: unit.tableId,
        role: "header",
        header: unit.header,
        separator: unit.separator,
      });
      if (unit.separator && unit.role !== "separator") {
        withHeaders.push({
          text: unit.separator,
          table: true,
          tableId: unit.tableId,
          role: "separator",
          header: unit.header,
          separator: unit.separator,
        });
      }
      activeTable = unit.tableId;
    }
    withHeaders.push(unit);
  }

  return withHeaders;
}

function joinUnits(units) {
  let text = "";
  let previousTable = false;

  for (const unit of units) {
    if (!text) {
      text = unit.text;
      previousTable = unit.table;
      continue;
    }
    text += `${previousTable && unit.table ? "\n" : "\n\n"}${unit.text}`;
    previousTable = unit.table;
  }

  return text.trim();
}

function overlapUnits(previousUnits) {
  const picked = [];
  let count = 0;

  for (let index = previousUnits.length - 1; index >= 0 && count < OVERLAP_WORDS; index -= 1) {
    const unit = previousUnits[index];
    if (unit.table) {
      const size = wordCount(unit.text);
      if (size > OVERLAP_WORDS * 2) break;
      if (count > 0 && count + size > OVERLAP_WORDS * 2) break;
      picked.unshift(unit);
      count += size;
      continue;
    }

    const tail = trailingOverlap(unit.text);
    if (!tail) break;
    picked.unshift({ text: tail, table: false });
    count += wordCount(tail);
    break;
  }

  return picked;
}

function fitOverlapUnits(overlap, nextWords) {
  let start = 0;
  while (
    start < overlap.length &&
    wordCount(joinUnits(overlap.slice(start))) + nextWords > MAX_WORDS
  ) {
    start += 1;
  }
  return overlap.slice(start);
}

function chunkSectionUnits(units) {
  const chunks = [];
  let start = 0;

  while (start < units.length) {
    const overlap = chunks.length
      ? fitOverlapUnits(overlapUnits(chunks[chunks.length - 1].units), wordCount(units[start].text))
      : [];
    const chosen = [...overlap];
    let count = wordCount(joinUnits(chosen));
    let cursor = start;
    let added = 0;

    while (cursor < units.length) {
      const size = wordCount(units[cursor].text);
      if (added > 0 && count >= TARGET_WORDS) break;
      if (count + size > MAX_WORDS && (added > 0 || chosen.length > 0)) break;
      chosen.push(units[cursor]);
      count += size;
      cursor += 1;
      added += 1;
    }

    if (added === 0) {
      const alone = ensureTableHeaders([units[start]]);
      chunks.push({ content: joinUnits(alone), units: alone });
      start += 1;
      continue;
    }

    const withHeaders = ensureTableHeaders(chosen);
    chunks.push({ content: joinUnits(withHeaders), units: withHeaders });
    start = cursor;
  }

  return chunks;
}

function chunkMarkdown(markdown) {
  const pieces = [];

  for (const section of splitSections(markdown)) {
    const units = sectionUnits(section.body);
    const sectionChunks = units.length
      ? chunkSectionUnits(units)
      : [{ content: section.heading }];

    for (const chunk of sectionChunks) {
      const content = chunk.content.trim() || section.heading;
      if (!content) continue;
      pieces.push({ section: section.heading, content });
    }
  }

  return pieces;
}

function walkDocuments(dir) {
  const files = [];

  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "clean" || entry.name === "node_modules") continue;
      files.push(...walkDocuments(fullPath));
      continue;
    }
    if (entry.isFile() && (entry.name.endsWith(".md") || entry.name.endsWith(".txt"))) {
      files.push(fullPath);
    }
  }

  return files;
}

function hasVersionFolders(corpusDir) {
  return Object.keys(versionFolders).some((name) => existsSync(join(corpusDir, name)));
}

function isTopLevelReadme(corpusDir, filePath) {
  const relativePath = relative(corpusDir, filePath);
  if (relativePath.includes("/") || relativePath.includes("\\")) return false;
  return basename(filePath).toLowerCase() === "readme.md" || basename(filePath).toLowerCase() === "readme.txt";
}

function gameVersionFor(corpusDir, filePath) {
  const top = relative(corpusDir, filePath).split(/[/\\]/)[0];
  return versionFolders[top] ?? null;
}

function includeDocument(corpusDir, filePath) {
  if (isTopLevelReadme(corpusDir, filePath)) return false;
  if (!hasVersionFolders(corpusDir)) return true;
  return Boolean(gameVersionFor(corpusDir, filePath));
}

function toPosix(corpusDir, filePath) {
  return relative(corpusDir, filePath).split(sep).join("/");
}

function chunkCorpus(corpusDir, destination) {
  const files = walkDocuments(corpusDir)
    .filter((filePath) => includeDocument(corpusDir, filePath))
    .sort();
  const chunks = [];
  const countsBySource = [];

  for (const filePath of files) {
    const text = readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
    const document = basename(filePath);
    const source = toPosix(corpusDir, filePath);
    const gameVersion = gameVersionFor(corpusDir, filePath);
    const documentChunks = chunkMarkdown(text);
    documentChunks.forEach((chunk, chunkIndex) => {
      chunks.push({
        source,
        document,
        gameVersion,
        section: chunk.section || document,
        chunkIndex,
        content: chunk.content,
        wordCount: wordCount(chunk.content),
      });
    });
    countsBySource.push({ source, count: documentChunks.length });
  }

  mkdirSync(dirname(destination), { recursive: true });
  writeFileSync(destination, `${JSON.stringify(chunks, null, 2)}\n`);
  reportChunks(chunks, countsBySource);
}

function reportChunks(chunks, countsBySource) {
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
}

function chunkTrailhead() {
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
  reportChunks(chunks, countsBySource);
}

function usesTrailheadChunking(corpusDir) {
  const base = basename(resolve(corpusDir));
  return base === "trailhead-corpus" || base === "clean";
}

const corpusArg = process.argv[2];
if (!corpusArg || usesTrailheadChunking(corpusArg)) {
  chunkTrailhead();
} else {
  const corpusDir = resolve(corpusArg);
  if (!existsSync(corpusDir)) {
    console.error("Corpus folder was not found");
    process.exitCode = 1;
  } else {
    chunkCorpus(corpusDir, join(root, "app-corpus", "chunks.json"));
  }
}
