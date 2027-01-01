CREATE TABLE "site_settings" (
	"id" smallint PRIMARY KEY DEFAULT 1 NOT NULL,
	"discord" text NOT NULL,
	"instagram" text NOT NULL,
	"youtube" text NOT NULL,
	"linkedin" text NOT NULL,
	"patreon" text NOT NULL,
	"updatedAt" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "site_settings_singleton" CHECK ("site_settings"."id" = 1)
);
