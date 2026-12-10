CREATE TABLE "app_corpus_chunks" (
	"id" serial PRIMARY KEY NOT NULL,
	"source" text NOT NULL,
	"chunk_index" integer NOT NULL,
	"content" text NOT NULL,
	"embedding" vector(384) NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"game_version" text NOT NULL,
	"section" text NOT NULL,
	CONSTRAINT "app_corpus_chunks_game_version_check" CHECK ("app_corpus_chunks"."game_version" in ('forever', 'midnight'))
);
