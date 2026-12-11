CREATE TABLE "user_search_history" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"game" text NOT NULL,
	"region" text NOT NULL,
	"realm" text,
	"name" text NOT NULL,
	"class_name" text,
	"level" integer,
	"searched_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_sim_history" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"game" text NOT NULL,
	"region" text NOT NULL,
	"realm" text,
	"name" text NOT NULL,
	"spec" text,
	"dps" double precision NOT NULL,
	"hps" double precision,
	"engine" text NOT NULL,
	"engine_version" text,
	"iterations" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "user_search_history" ADD CONSTRAINT "user_search_history_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_sim_history" ADD CONSTRAINT "user_sim_history_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "user_search_history_identity_idx" ON "user_search_history" USING btree ("user_id","game","region",(coalesce("realm", '')),(lower("name")));
