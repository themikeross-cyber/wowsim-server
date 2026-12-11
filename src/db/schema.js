import { sql } from "drizzle-orm";
import {
  check,
  doublePrecision,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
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

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").unique(),
  emailHash: text("email_hash").unique(),
  emailEncrypted: text("email_encrypted"),
  emailVerifiedAt: timestamp("email_verified_at"),
  passwordHash: text("password_hash"),
  battleTag: text("battle_tag"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const sessions = pgTable("sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").unique().notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const emailVerificationTokens = pgTable("email_verification_tokens", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").unique().notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const oauthAccounts = pgTable(
  "oauth_accounts",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    accessTokenEnc: text("access_token_enc"),
    refreshTokenEnc: text("refresh_token_enc"),
    tokenExpiresAt: timestamp("token_expires_at"),
    region: text("region"),
    battleTagEncrypted: text("battle_tag_encrypted"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    uniqueIndex("oauth_accounts_provider_provider_account_id_idx").on(
      table.provider,
      table.providerAccountId,
    ),
  ],
);

export const userSearchHistory = pgTable(
  "user_search_history",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    game: text("game").notNull(),
    region: text("region").notNull(),
    realm: text("realm"),
    name: text("name").notNull(),
    className: text("class_name"),
    level: integer("level"),
    searchedAt: timestamp("searched_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("user_search_history_identity_idx").on(
      table.userId,
      table.game,
      table.region,
      sql`coalesce(${table.realm}, '')`,
      sql`lower(${table.name})`,
    ),
  ],
);

export const userSimHistory = pgTable("user_sim_history", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  game: text("game").notNull(),
  region: text("region").notNull(),
  realm: text("realm"),
  name: text("name").notNull(),
  spec: text("spec"),
  dps: doublePrecision("dps").notNull(),
  hps: doublePrecision("hps"),
  engine: text("engine").notNull(),
  engineVersion: text("engine_version"),
  iterations: integer("iterations"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
