import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import pg from "pg";

const { Pool } = pg;
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const itemsPath = join(root, "src", "foreverSimData", "items.json");
const batchSize = 400;

const slotByType = {
  1: "head",
  2: "neck",
  3: "shoulders",
  4: "back",
  5: "chest",
  6: "wrist",
  7: "hands",
  8: "waist",
  9: "legs",
  10: "feet",
  11: "finger",
  12: "trinket",
  14: "ranged",
};

const qualityNames = {
  0: "poor",
  1: "common",
  2: "uncommon",
  3: "rare",
  4: "epic",
  5: "legendary",
  6: "artifact",
  7: "heirloom",
};

const createTable = `
CREATE TABLE IF NOT EXISTS public_items (
  id SERIAL PRIMARY KEY,
  item_id INTEGER UNIQUE NOT NULL,
  name TEXT NOT NULL,
  slot TEXT NOT NULL,
  item_level INTEGER,
  quality TEXT,
  source TEXT,
  stats JSONB NOT NULL,
  spells JSONB NOT NULL DEFAULT '[]'::jsonb
)`;

function number(value) {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function slotOf(item) {
  if (item.type === 13) {
    if (item.weaponType === 5 || item.weaponType === 7 || item.handType === 3) return "offHand";
    return "mainHand";
  }
  return slotByType[item.type] ?? null;
}

function qualityOf(value) {
  const parsed = number(value);
  if (parsed == null) return typeof value === "string" && value.trim() ? value.trim() : null;
  return qualityNames[parsed] ?? String(parsed);
}

function publicItem(item) {
  const itemId = number(item?.id);
  const name = typeof item?.name === "string" ? item.name.trim() : "";
  const stats = item?.stats;
  const slot = slotOf(item ?? {});
  if (itemId == null || itemId <= 0 || !name || !stats || typeof stats !== "object" || Array.isArray(stats)) return null;
  if (Object.keys(stats).length === 0 || !slot) return null;
  const itemLevel = number(item.ilvl);
  const source = typeof item.source === "string" && item.source.trim() ? item.source.trim() : null;
  return {
    itemId: Math.round(itemId),
    name,
    slot,
    itemLevel: itemLevel == null ? null : Math.round(itemLevel),
    quality: qualityOf(item.quality),
    source,
    stats,
    spells: [],
  };
}

function loadItems() {
  const parsed = JSON.parse(readFileSync(itemsPath, "utf8"));
  const list = Array.isArray(parsed) ? parsed : [];
  const byId = new Map();
  let skipped = 0;
  for (const item of list) {
    const row = publicItem(item);
    if (!row) {
      skipped += 1;
      continue;
    }
    if (!byId.has(row.itemId)) byId.set(row.itemId, row);
  }
  return { rows: [...byId.values()], skipped };
}

function safeError(error) {
  const message = error instanceof Error ? error.message : "Database request failed";
  return message.replace(/postgres(?:ql)?:\/\/\S+/gi, "postgresql://[redacted]");
}

async function ensurePublicItems(client) {
  const columns = await client.query(
    `SELECT column_name
     FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = 'public_items'`,
  );
  if (columns.rowCount === 0) {
    await client.query(createTable);
    return;
  }
  if (columns.rows.some((row) => row.column_name === "item_id")) return;

  const count = await client.query("SELECT COUNT(*)::int AS count FROM public_items");
  if (count.rows[0].count === 0) {
    await client.query("DROP TABLE public_items");
    await client.query(createTable);
    return;
  }

  await client.query("ALTER TABLE public_items ADD COLUMN item_id INTEGER");
  await client.query("ALTER TABLE public_items ADD CONSTRAINT public_items_item_id_key UNIQUE (item_id)");
  await client.query("ALTER TABLE public_items ALTER COLUMN item_id SET NOT NULL");
}

async function upsertBatch(client, rows) {
  const values = [];
  const params = [];
  rows.forEach((row, index) => {
    const base = index * 8;
    values.push(`($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6}, $${base + 7}::jsonb, $${base + 8}::jsonb)`);
    params.push(row.itemId, row.name, row.slot, row.itemLevel, row.quality, row.source, JSON.stringify(row.stats), JSON.stringify(row.spells));
  });
  await client.query(
    `INSERT INTO public_items (item_id, name, slot, item_level, quality, source, stats, spells)
     VALUES ${values.join(", ")}
     ON CONFLICT (item_id) DO UPDATE SET
       name = EXCLUDED.name,
       slot = EXCLUDED.slot,
       item_level = EXCLUDED.item_level,
       quality = EXCLUDED.quality,
       source = EXCLUDED.source,
       stats = EXCLUDED.stats,
       spells = EXCLUDED.spells`,
    params,
  );
}

async function main() {
  dotenv.config({ path: join(root, ".env"), quiet: true });
  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL is not set");
    return 1;
  }

  const { rows, skipped } = loadItems();
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: true,
  });
  pool.on("error", () => {});
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await ensurePublicItems(client);
    for (let index = 0; index < rows.length; index += batchSize) {
      await upsertBatch(client, rows.slice(index, index + batchSize));
    }
    await client.query("COMMIT");
    const samples = await client.query("SELECT name, stats FROM public_items ORDER BY item_id LIMIT 3");
    console.log(`Seeded ${rows.length} items into public_items`);
    console.log(`Skipped ${skipped} items with an empty name or stats`);
    for (const sample of samples.rows) {
      console.log(JSON.stringify({ name: sample.name, stats: sample.stats }));
    }
    return 0;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    console.error(safeError(error));
    return 1;
  } finally {
    client.release();
    await pool.end();
  }
}

process.exitCode = await main();
