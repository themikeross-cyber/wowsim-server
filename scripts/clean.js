import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const corpusDir = join(root, "trailhead-corpus");
const cleanDir = join(corpusDir, "clean");

const files = readdirSync(corpusDir, { withFileTypes: true })
  .filter(
    (entry) =>
      entry.isFile() &&
      (entry.name.endsWith(".md") || entry.name.endsWith(".txt")),
  )
  .map((entry) => entry.name)
  .sort();

function wordCount(text) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  return words.length;
}

function isPageChrome(line) {
  return (
    /^page\s+\d+\s+of\s+\d+$/i.test(line) ||
    /^trailhead supply co\.\s*[—–-]\s*confidential$/i.test(line)
  );
}

function isHorizontalRule(line) {
  return /^([-*_])\1{2,}$/.test(line);
}

function isTableSeparator(line) {
  return /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(line);
}

function stripInlineMarkdown(text) {
  return text
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/\*([^*\n]+)\*/g, "$1")
    .replace(/(^|\s)_([^_\n]+)_(?=\s|[.,;:!?)]|$)/g, "$1$2");
}

function cleanLine(line) {
  const trimmed = line.trim();
  if (trimmed.startsWith("```") || isHorizontalRule(trimmed) || isPageChrome(trimmed)) {
    return null;
  }
  if (isTableSeparator(trimmed)) {
    return null;
  }

  let text = line;
  const isHeading = /^\s*#{1,6}\s+/.test(text);
  if (isHeading) {
    text = text.replace(/^\s*#{1,6}\s+/, "");
  } else {
    text = text.replace(/^\s*>\s?/, "");
    text = text.replace(/^\s*[-*+]\s+\[[ xX]\]\s+/, "");
    text = text.replace(/^\s*[-*+]\s+/, "");
    text = text.replace(/^\s*\d+\.\s+/, "");
  }

  if (text.trim().startsWith("|")) {
    text = text
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((cell) => cell.trim())
      .filter(Boolean)
      .join(" ");
  }

  return stripInlineMarkdown(text).trimEnd();
}

function cleanDocument(raw) {
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  const cleaned = [];

  for (const line of lines) {
    if (line.trim() === "") {
      cleaned.push("");
      continue;
    }
    const next = cleanLine(line);
    if (next === null) continue;
    cleaned.push(next);
  }

  return cleaned.join("\n").replace(/\n{4,}/g, "\n\n").replace(/^\n+|\n+$/g, "") + "\n";
}

mkdirSync(cleanDir, { recursive: true });

for (const filename of files) {
  const raw = readFileSync(join(corpusDir, filename), "utf8");
  const cleaned = cleanDocument(raw);
  const outName = `${filename.replace(/\.[^.]+$/, "")}.txt`;
  writeFileSync(join(cleanDir, outName), cleaned);
  console.log(
    `${filename}: ${wordCount(raw)} words before, ${wordCount(cleaned)} words after`,
  );
}
