import { sql } from "drizzle-orm";
import {
  check,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  vector,
} from "drizzle-orm/pg-core";

export const documentChunks = pgTable("document_chunks", {
  id: serial("id").primaryKey(),
  source: text("source").notNull(),
  chunkIndex: integer("chunk_index").notNull(),
  content: text("content").notNull(),
  embedding: vector("embedding", { dimensions: 384 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const appCorpusChunks = pgTable(
  "app_corpus_chunks",
  {
    id: serial("id").primaryKey(),
    source: text("source").notNull(),
    chunkIndex: integer("chunk_index").notNull(),
    content: text("content").notNull(),
    embedding: vector("embedding", { dimensions: 384 }).notNull(),
    createdAt: timestamp("created_at").defaultNow(),
    gameVersion: text("game_version").notNull(),
    section: text("section").notNull(),
  },
  (table) => [
    check(
      "app_corpus_chunks_game_version_check",
      sql`${table.gameVersion} in ('forever', 'midnight')`,
    ),
  ],
);
