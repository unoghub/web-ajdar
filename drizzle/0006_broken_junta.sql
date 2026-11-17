CREATE TABLE "categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "news" DROP CONSTRAINT "news_authorId_user_id_fk";
--> statement-breakpoint
ALTER TABLE "news" ALTER COLUMN "authorId" SET DATA TYPE uuid;--> statement-breakpoint
ALTER TABLE "news" ADD COLUMN "categoryId" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "news" ADD CONSTRAINT "news_categoryId_categories_id_fk" FOREIGN KEY ("categoryId") REFERENCES "public"."categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "news" ADD CONSTRAINT "news_authorId_staff_id_fk" FOREIGN KEY ("authorId") REFERENCES "public"."staff"("id") ON DELETE set null ON UPDATE no action;