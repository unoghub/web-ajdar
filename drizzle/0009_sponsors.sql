CREATE TABLE "sponsors" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"website" text NOT NULL,
	"logo" text NOT NULL,
	"description" text NOT NULL,
	"position" integer NOT NULL
);
