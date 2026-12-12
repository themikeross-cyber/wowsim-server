import { logChoreTouch } from "./logger.js";

const readSectionSql = "SELECT section FROM app_corpus_chunks WHERE id = $1";
const updateSectionSql = "UPDATE app_corpus_chunks SET section = $1 WHERE id = $2 AND section = $3";

function touch(entry) {
  logChoreTouch(entry);
  return entry;
}

export async function updateChunkSection(client, { id, after, author = "chore-run" }) {
  const record = `app_corpus_chunks #${id}`;
  const current = await client.query(readSectionSql, [id]);
  const before = current.rows[0]?.section;
  if (current.rows.length !== 1) {
    return touch({
      record,
      field: "section",
      before: before ?? null,
      after: before ?? null,
      action: "flagged",
      reason: "row not found",
      author,
    });
  }
  await client.query(updateSectionSql, [after, id, before]);
  return touch({
    record,
    field: "section",
    before,
    after,
    action: "updated",
    author,
  });
}

export function flagChunk({ id, field = "section", before, reason, author = "chore-run" }) {
  return touch({
    record: `app_corpus_chunks #${id}`,
    field,
    before,
    after: before,
    action: "flagged",
    reason,
    author,
  });
}

export function proposeChunkRename({
  id,
  field = "section",
  before,
  proposed,
  reason,
  author = "chore-run",
}) {
  return touch({
    record: `app_corpus_chunks #${id}`,
    field,
    before,
    after: before,
    action: "rename_proposed_not_applied",
    proposed,
    reason,
    author,
  });
}
