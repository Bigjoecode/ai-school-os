-- SMS bundles: an add-on can add SMS pages to a school's allowance (counted once its invoice is paid).
ALTER TABLE "addons" ADD COLUMN "smsUnits" INTEGER;

-- Two add-ons at ₦20,000 each (decided by the platform owner, 28 November 2026).
INSERT INTO "addons" ("id", "code", "name", "description", "pricing", "priceKobo", "unitLabel", "smsUnits", "isActive", "sortOrder", "createdAt", "updatedAt")
VALUES
  ('addon_extra_sms', 'extra-sms', 'Extra SMS bundle', '5,000 more SMS pages on the AI School OS line, added to this term’s allowance once paid.', 'FIXED', 2000000, 'per 5,000 pages', 5000, true, 6, NOW(), NOW()),
  ('addon_data_migration', 'data-migration', 'Data migration', 'We move your students and parents, staff and past results from your old system or spreadsheets into AI School OS.', 'FIXED', 2000000, 'per school', NULL, true, 7, NOW(), NOW())
ON CONFLICT ("code") DO NOTHING;
