import assert from "node:assert/strict";
import { createServer, request as httpRequest } from "node:http";
import test from "node:test";
import express from "express";
import { mcpDoorTokenOwner, mountMcpDoor, searchItemsSql } from "./mcpDoor.js";

const doorToken = "test-door-token";
const catalog = [
  { owner_account: "mike-main", name: "Destiny", stats: { strength: 10 } },
  { owner_account: "other-account", name: "Thunderbrew's Boot Flask", stats: { spirit: 8 } },
];

function httpCall(port, { method = "POST", token, body }) {
  return new Promise((resolve, reject) => {
    const payload = body === undefined ? null : Buffer.from(JSON.stringify(body));
    const headers = {
      accept: "application/json, text/event-stream",
    };
    if (payload) {
      headers["content-type"] = "application/json";
      headers["content-length"] = payload.length;
    }
    if (token !== undefined) headers.authorization = token;
    const req = httpRequest(
      {
        hostname: "127.0.0.1",
        port,
        path: "/mcp",
        method,
        headers,
      },
      (res) => {
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => {
          const text = Buffer.concat(chunks).toString("utf8");
          resolve({
            status: res.statusCode,
            text,
            json: text ? JSON.parse(text) : null,
          });
        });
      },
    );
    req.on("error", reject);
    if (payload) req.write(payload);
    req.end();
  });
}

function toolCall(name, args) {
  return {
    jsonrpc: "2.0",
    id: 1,
    method: "tools/call",
    params: { name, arguments: args },
  };
}

function catalogQuery(calls) {
  return async (sql, params) => {
    calls.push({ sql, params });
    const [owner, pattern, limit] = params;
    const needle = String(pattern).slice(1, -1).toLowerCase();
    const rows = catalog
      .filter((row) => row.owner_account === owner && row.name.toLowerCase().includes(needle))
      .slice(0, limit)
      .map((row) => ({ name: row.name, stats: row.stats, owner_account: row.owner_account }));
    return { rows };
  };
}

async function withDoor(run) {
  const previousToken = process.env.MCP_DOOR_TOKEN;
  const previousOwner = process.env.MCP_DOOR_OWNER;
  process.env.MCP_DOOR_TOKEN = doorToken;
  process.env.MCP_DOOR_OWNER = "mike-main";
  const calls = [];
  const app = express();
  app.use(express.json());
  mountMcpDoor(app, { query: catalogQuery(calls) });
  const server = createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    return await run(server.address().port, calls);
  } finally {
    if (previousToken === undefined) delete process.env.MCP_DOOR_TOKEN;
    else process.env.MCP_DOOR_TOKEN = previousToken;
    if (previousOwner === undefined) delete process.env.MCP_DOOR_OWNER;
    else process.env.MCP_DOOR_OWNER = previousOwner;
    await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
  }
}

function toolItems(response) {
  const text = response.json.result.content[0].text;
  return JSON.parse(text);
}

test("a missing or wrong Authorization header is 401 and does not query the database", async () => {
  await withDoor(async (port, calls) => {
    const missing = await httpCall(port, { body: toolCall("search_items", { query: "Destiny" }) });
    const wrong = await httpCall(port, {
      token: "Bearer wrong-token",
      body: toolCall("search_items", { query: "Destiny" }),
    });
    const unset = await (async () => {
      delete process.env.MCP_DOOR_TOKEN;
      return httpCall(port, {
        token: `Bearer ${doorToken}`,
        body: toolCall("search_items", { query: "Destiny" }),
      });
    })();
    process.env.MCP_DOOR_TOKEN = doorToken;
    const getMissing = await httpCall(port, { method: "GET" });
    const deleteWrong = await httpCall(port, { method: "DELETE", token: "Bearer wrong-token" });
    for (const response of [missing, wrong, unset, getMissing, deleteWrong]) {
      assert.equal(response.status, 401);
      assert.equal(response.text, '{"error":"unauthorized"}');
      assert.deepEqual(response.json, { error: "unauthorized" });
    }
    assert.deepEqual(calls, []);
  });
});

test("a valid Authorization header searches items for tokenOwner and returns only name and stats", async () => {
  await withDoor(async (port, calls) => {
    const response = await httpCall(port, {
      token: `Bearer ${doorToken}`,
      body: toolCall("search_items", { query: "Destiny", limit: 5, owner: "other-account" }),
    });
    assert.equal(response.status, 200);
    const items = toolItems(response);
    assert.deepEqual(items, [{ name: "Destiny", stats: { strength: 10 } }]);
    assert.deepEqual(Object.keys(items[0]).sort(), ["name", "stats"]);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].sql, searchItemsSql);
    assert.deepEqual(calls[0].params, [mcpDoorTokenOwner(), "%Destiny%", 5]);
    assert.equal(calls[0].params[0], "mike-main");
  });
});

test("a cross-account name returns an empty list because the query stays on tokenOwner", async () => {
  await withDoor(async (port, calls) => {
    const response = await httpCall(port, {
      token: `Bearer ${doorToken}`,
      body: toolCall("search_items", { query: "Thunderbrew", owner: "other-account", account: "other-account" }),
    });
    assert.equal(response.status, 200);
    assert.deepEqual(toolItems(response), []);
    assert.equal(calls.length, 1);
    assert.deepEqual(calls[0].params, ["mike-main", "%Thunderbrew%", 5]);
  });
});

test("delete_item is rejected because that tool is not registered", async () => {
  await withDoor(async (port, calls) => {
    const response = await httpCall(port, {
      token: `Bearer ${doorToken}`,
      body: toolCall("delete_item", { query: "Destiny" }),
    });
    assert.equal(response.status, 200);
    assert.equal(response.json.result.isError, true);
    assert.equal(response.json.result.content[0].text, "MCP error -32602: Tool delete_item not found");
    assert.equal(response.json.result.content[0].type, "text");
    assert.deepEqual(calls, []);
  });
});
