-- AlterTable
ALTER TABLE "Debt" ADD COLUMN     "financingType" TEXT;

-- AlterTable
ALTER TABLE "Transaction" ADD COLUMN     "amortizationAmount" DECIMAL(14,2),
ADD COLUMN     "interestAmount" DECIMAL(14,2),
ADD COLUMN     "monetaryCorrectionAmount" DECIMAL(14,2),
ADD COLUMN     "monetaryCorrectionIndex" TEXT;
