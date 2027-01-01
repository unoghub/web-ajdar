UPDATE "site_settings"
SET "volunteerForm" = COALESCE("volunteerForm", ''),
    "volunteerRecruitment" = COALESCE("volunteerRecruitment", false)
WHERE "volunteerForm" IS NULL OR "volunteerRecruitment" IS NULL;--> statement-breakpoint
ALTER TABLE "site_settings" ALTER COLUMN "volunteerForm" SET DEFAULT '';--> statement-breakpoint
ALTER TABLE "site_settings" ALTER COLUMN "volunteerForm" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "site_settings" ALTER COLUMN "volunteerRecruitment" SET NOT NULL;
