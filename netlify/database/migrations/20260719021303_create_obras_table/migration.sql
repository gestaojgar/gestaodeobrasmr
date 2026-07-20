CREATE TABLE "obras" (
	"id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"project_name" text NOT NULL,
	"client" text DEFAULT '' NOT NULL,
	"address" text DEFAULT '' NOT NULL,
	"project_start" text NOT NULL,
	"data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "obras_user_id_idx" ON "obras" ("user_id");