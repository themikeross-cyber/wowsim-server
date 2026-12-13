import { createHash, timingSafeEqual } from "node:crypto";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import pg from "pg";
import { z } from "zod";

const { Pool } = pg;

export const searchItemsSql = "SELECT name, stats FROM public_items WHERE owner_account = $1 AND name ILIKE $2 ORDER BY name ASC LIMIT $3";

const bearerPattern = /^Bearer ([^\s]+)$/;

let sharedPool = null;

export function mcpDoorTokenOwner() {
  const configured = typeof process.env.MCP_DOOR_OWNER === "string" ? process.env.MCP_DOOR_OWNER.trim() : "";
  return configured || "mike-main";
}

function expectedDoorToken() {
  const token = process.env.MCP_DOOR_TOKEN;
  if (typeof token !== "string" || token.trim() === "") return "";
  return token;
}

export function mcpDoorAuthorized(authorization) {
  const expected = expectedDoorToken();
  if (!expected) return false;
  const match = typeof authorization === "string" ? bearerPattern.exec(authorization) : null;
  const presented = match ? match[1] : "";
  const left = createHash("sha256").update(presented).digest();
  const right = createHash("sha256").update(expected).digest();
  return match !== null && timingSafeEqual(left, right);
}

function redactConnectionString(message) {
  return message.replace(/postgres(?:ql)?:\/\/\S+/gi, "postgresql://[redacted]");
}

function doorPool(connectionString) {
  if (sharedPool) return sharedPool;
  sharedPool = new Pool({
    connectionString,
    ssl: true,
    max: 2,
    options: "-c default_transaction_read_only=on",
  });
  sharedPool.on("error", () => {});
  sharedPool.on("connect", (client) => {
    client.query("SET default_transaction_read_only = on").catch(() => {});
  });
  return sharedPool;
}

async function queryPublicItems(sql, params) {
  const connectionString = process.env.MCP_DATABASE_URL;
  if (typeof connectionString !== "string" || connectionString.trim() === "") {
    throw new Error("MCP_DATABASE_URL is not set");
  }
  return doorPool(connectionString.trim()).query(sql, params);
}

function createDoorServer(query) {
  const server = new McpServer({
    name: "wowsim-mcp-door",
    version: "1.0.0",
  });
  server.registerTool(
    "search_items",
    {
      title: "Search items",
      description: "Search this account's items by name. Returns only name and stats.",
      inputSchema: {
        query: z.string().trim().min(1).max(100),
        limit: z.number().int().min(1).max(20).optional(),
      },
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ query: keyword, limit }) => {
      try {
        const result = await query(searchItemsSql, [mcpDoorTokenOwner(), `%${keyword}%`, limit ?? 5]);
        const items = result.rows.map((row) => ({ name: row.name, stats: row.stats }));
        return { content: [{ type: "text", text: JSON.stringify(items) }] };
      } catch (error) {
        const message = error instanceof Error ? error.message : "Search failed";
        return {
          isError: true,
          content: [{ type: "text", text: redactConnectionString(message) }],
        };
      }
    },
  );
  return server;
}

function unauthorized(res) {
  res.status(401).json({ error: "unauthorized" });
}

function methodNotAllowed(res) {
  res.set("Allow", "POST");
  res.status(405).json({ error: "method not allowed" });
}

export function mountMcpDoor(app, options = {}) {
  const query = options.query ?? queryPublicItems;

  function rejectOtherMethod(req, res) {
    if (!mcpDoorAuthorized(req.get("authorization"))) {
      unauthorized(res);
      return;
    }
    methodNotAllowed(res);
  }

  app.get("/mcp", rejectOtherMethod);
  app.delete("/mcp", rejectOtherMethod);
  app.post("/mcp", async (req, res) => {
    if (!mcpDoorAuthorized(req.get("authorization"))) {
      unauthorized(res);
      return;
    }
    const server = createDoorServer(query);
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
      enableJsonResponse: true,
    });
    try {
      await server.connect(transport);
      await transport.handleRequest(req, res, req.body);
      res.on("close", () => {
        transport.close().catch(() => {});
        server.close().catch(() => {});
      });
    } catch {
      if (!res.headersSent) res.status(500).json({ error: "Internal server error" });
    }
  });
}
