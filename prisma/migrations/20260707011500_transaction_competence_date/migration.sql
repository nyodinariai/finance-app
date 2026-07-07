ALTER TABLE "Transaction" ADD COLUMN "competenceDate" TIMESTAMP(3);

UPDATE "Transaction" SET "competenceDate" = "dueDate" WHERE "competenceDate" IS NULL;

ALTER TABLE "Transaction" ALTER COLUMN "competenceDate" SET NOT NULL;

CREATE INDEX "Transaction_competenceDate_idx" ON "Transaction"("competenceDate");
