CREATE TYPE "public"."staff_status" AS ENUM('active', 'past');--> statement-breakpoint
CREATE TABLE "staff" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"discordId" text NOT NULL,
	"bio" text,
	"status" "staff_status" DEFAULT 'past' NOT NULL,
	"createdAt" timestamp with time zone DEFAULT now() NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "staff_discordId_unique" UNIQUE("discordId")
);
