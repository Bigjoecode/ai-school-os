-- The communication book: a two-way notebook for each child between the school and home.
CREATE TABLE "comm_book_entries" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "side" TEXT NOT NULL,
    "authorUserId" TEXT,
    "authorName" TEXT NOT NULL,
    "authorRole" TEXT,
    "body" TEXT NOT NULL,
    "batchId" TEXT,
    "seenAt" TIMESTAMP(3),
    "seenByUserId" TEXT,
    "seenByName" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "comm_book_entries_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "comm_book_entries_tenantId_studentId_createdAt_idx" ON "comm_book_entries"("tenantId", "studentId", "createdAt");
CREATE INDEX "comm_book_entries_tenantId_side_seenAt_idx" ON "comm_book_entries"("tenantId", "side", "seenAt");

ALTER TABLE "comm_book_entries" ADD CONSTRAINT "comm_book_entries_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "comm_book_entries" ADD CONSTRAINT "comm_book_entries_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- The price list says so again (it was reworded when the book did not exist yet).
UPDATE "plans"
SET "featureList" = array_replace("featureList", 'Messages and announcements to parents', 'Communication book and messages to parents'), "updatedAt" = NOW()
WHERE 'Messages and announcements to parents' = ANY ("featureList");
