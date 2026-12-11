# Week 9 MCP demo

Setup: Cursor is the MCP client, using `@modelcontextprotocol/server-filesystem` from my global mcp.json. Scope line: the server can read only the WowSim corpus folder (`mcp_server/wowsim-corpus`), 122 WoW guide files split into WoW Forever and retail Midnight, and nothing else on the machine. Write tools are disabled.

## Screenshots

- `1-mcp-config-scope.png`: mcp.json showing the filesystem server scoped to that one folder.
- `2-mcp-tools-read-only.png`: Cursor's "Configure filesystem" panel, read tools on, every write tool off.
- `3-q1-ret-paladin-trace.png`, Q1 (single source): "Using only my filesystem MCP server, no web search: What's the best weapon for a level 39 Ret Paladin in WoW Forever?" The trace shows it listing the allowed directory, finding the paladin files, then reading the Ret Paladin two-hand weapons file for levels 31-60, the paladin class notes, and gear basics. Answer: Bonebiter (Alliance) and Mograine's Might (Horde).
- `4-q2-arms-warrior-trace.png` and `5-q2-arms-warrior-refusal.png`, Q2 (off-corpus): "Using only my filesystem MCP server, no web search: What's the Arms Warrior 4-piece set bonus in retail Midnight?" It read the Arms spec file, season content, glossary, and the warrior tier pieces, searched for set-bonus files, and answered that the corpus does not record the 4-piece effect, giving only what the files contain (Jade Warlord's Dominion and its five pieces).

Each question ran in a fresh chat, and no web search was used.
