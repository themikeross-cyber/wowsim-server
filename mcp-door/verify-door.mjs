import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const doorDir = dirname(fileURLToPath(import.meta.url));
const env = { ...process.env };
delete env.DATABASE_URL;

const transport = new StdioClientTransport({
  command: process.execPath,
  args: [join(doorDir, "server.js")],
  cwd: doorDir,
  env,
  stderr: "inherit",
});
const client = new Client({ name: "verify-door", version: "1.0.0" });

function print(title, value) {
  console.log(title);
  console.log(typeof value === "string" ? value : JSON.stringify(value, null, 2));
  console.log("");
}

try {
  await client.connect(transport);
  print("1. listTools()", await client.listTools());
  print("2. callTool(search_items)", await client.callTool({
    name: "search_items",
    arguments: { query: "Destiny" },
  }));
  try {
    const refused = await client.callTool({
      name: "delete_item",
      arguments: { name: "Destiny" },
    });
    print("3. callTool(delete_item) refused", refused);
  } catch (error) {
    print("3. callTool(delete_item) refused", error instanceof Error ? error.message : String(error));
  }
} finally {
  await client.close();
}
