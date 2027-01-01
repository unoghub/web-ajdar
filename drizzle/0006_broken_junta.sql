CREATE TABLE "categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "news" DROP CONSTRAINT "news_authorId_user_id_fk";
--> statement-breakpoint
-- Legacy authors are users. Staff IDs belong to a separate identity space.
ALTER TABLE "news" RENAME COLUMN "authorId" TO "createdById";--> statement-breakpoint
DROP INDEX "news_authorId_idx";--> statement-breakpoint
ALTER TABLE "news" ADD COLUMN "authorId" uuid;--> statement-breakpoint
CREATE INDEX "news_authorId_idx" ON "news" USING btree ("authorId");--> statement-breakpoint
INSERT INTO "categories" ("id", "name") VALUES ('00000000-0000-4000-8000-000000000001', 'Genel');--> statement-breakpoint
ALTER TABLE "news" ADD COLUMN "categoryId" uuid DEFAULT '00000000-0000-4000-8000-000000000001' NOT NULL;--> statement-breakpoint
ALTER TABLE "news" ADD CONSTRAINT "news_categoryId_categories_id_fk" FOREIGN KEY ("categoryId") REFERENCES "public"."categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "news" ADD CONSTRAINT "news_authorId_staff_id_fk" FOREIGN KEY ("authorId") REFERENCES "public"."staff"("id") ON DELETE set null ON UPDATE no action;
