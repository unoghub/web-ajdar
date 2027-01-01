ALTER TABLE "news" ALTER COLUMN "categoryId" SET DEFAULT '00000000-0000-4000-8000-000000000001';--> statement-breakpoint
ALTER TABLE "news" ADD COLUMN IF NOT EXISTS "createdById" text;--> statement-breakpoint
ALTER TABLE "news" ADD CONSTRAINT "news_createdById_user_id_fk" FOREIGN KEY ("createdById") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "news_createdById_idx" ON "news" USING btree ("createdById");
