import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import dotenv from "dotenv";
import pg from "pg";
import { z } from "zod";

const { Pool } = pg;
const doorDir = dirname(fileURLToPath(import.meta.url));
const searchSql = "SELECT name, stats FROM public_items WHERE name ILIKE $1 ORDER BY name ASC LIMIT $2";

let pool = null;

function doorDatabaseUrl() {
  const loaded = dotenv.config({ path: join(doorDir, ".env"), quiet: true });
  const value = loaded.parsed?.MCP_DATABASE_URL;
  return typeof value === "string" ? value.trim() : "";
}

function likePattern(query) {
  const escaped = query.replace(/[\\%_]/g, (character) => `\\${character}`);
  return `%${escaped}%`;
}

function doorPool(connectionString) {
  if (pool) return pool;
  pool = new Pool({
    connectionString,
    ssl: true,
    max: 2,
    options: "-c default_transaction_read_only=on",
  });
  pool.on("error", () => {});
  pool.on("connect", (client) => {
    client.query("SET default_transaction_read_only = on").catch(() => {});
  });
  return pool;
}

function safeError(error) {
  const message = error instanceof Error ? error.message : "Search failed";
  return message.replace(/postgres(?:ql)?:\/\/\S+/gi, "postgresql://[redacted]");
}

const server = new McpServer({
  name: "wowsim-mcp-door",
  version: "1.0.0",
});

server.registerTool(
  "search_items",
  {
    title: "Search items",
    description: "Search public items by name or keyword. Returns only name and stats.",
    inputSchema: {
      query: z.string().trim().min(1).describe("Item name or keyword"),
      limit: z.number().int().min(1).max(20).optional().describe("Maximum rows. Default 5, maximum 20."),
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  async ({ query, limit }) => {
    const connectionString = doorDatabaseUrl();
    if (!connectionString) {
      return {
        isError: true,
        content: [{ type: "text", text: "MCP_DATABASE_URL is not set" }],
      };
    }
    try {
      const result = await doorPool(connectionString).query(searchSql, [likePattern(query), limit ?? 5]);
      const items = result.rows.map((row) => ({ name: row.name, stats: row.stats }));
      return { content: [{ type: "text", text: JSON.stringify(items) }] };
    } catch (error) {
      return {
        isError: true,
        content: [{ type: "text", text: safeError(error) }],
      };
    }
  },
);

const transport = new StdioServerTransport();
await server.connect(transport);
