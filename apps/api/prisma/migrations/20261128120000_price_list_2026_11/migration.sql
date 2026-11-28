-- Price list change, 28 November 2026 (decided by the platform owner):
-- Standard ₦2,000 → ₦4,000 and Premium ₦3,500 → ₦6,000 per student per term, for new and existing
-- schools alike (a school with its own price set in the console keeps it: priceOverrideKobo wins).
-- Setup fees are unchanged.
UPDATE "plans" SET "pricePerStudentKobo" = 400000, "updatedAt" = NOW() WHERE "code" = 'standard';
UPDATE "plans" SET "pricePerStudentKobo" = 600000, "updatedAt" = NOW() WHERE "code" = 'premium';

-- There is no communication book (a daily two-way home–school note); messages to parents go one way.
UPDATE "plans"
SET "featureList" = array_replace("featureList", 'Communication book and messaging', 'Messages and announcements to parents'), "updatedAt" = NOW()
WHERE 'Communication book and messaging' = ANY ("featureList");

-- Schools have no storage limit, so "Extra storage" sold nothing. Off the price list (kept for history).
UPDATE "addons" SET "isActive" = false WHERE "code" = 'extra-storage';
