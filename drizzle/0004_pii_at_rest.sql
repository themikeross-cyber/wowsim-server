ALTER TABLE "users" ADD COLUMN "email_hash" text;
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "email_encrypted" text;
--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "email" DROP NOT NULL;
--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_email_hash_unique" UNIQUE("email_hash");
--> statement-breakpoint
ALTER TABLE "oauth_accounts" ADD COLUMN "battle_tag_encrypted" text;
