/*
  Warnings:

  - You are about to drop the column `balance` on the `BankAccount` table. All the data in the column will be lost.
  - You are about to drop the column `cashAccountId` on the `Transaction` table. All the data in the column will be lost.
  - You are about to drop the `CashAccount` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `paymentMethod` to the `Transaction` table without a default value. This is not possible if the table is not empty.

*/

-- Step 1: Add paymentMethod column with default value temporarily
ALTER TABLE "Transaction" ADD COLUMN "paymentMethod" TEXT NOT NULL DEFAULT 'CASH';

-- Step 2: Update existing transactions to set proper payment method
-- Transactions with bankAccountId should be BANK, others CASH
UPDATE "Transaction" SET "paymentMethod" = 'BANK' WHERE "bankAccountId" IS NOT NULL;
UPDATE "Transaction" SET "paymentMethod" = 'CASH' WHERE "cashAccountId" IS NOT NULL AND "bankAccountId" IS NULL;

-- Step 3: Update transaction types from DEBIT/CREDIT to PAID/RECEIVED
UPDATE "Transaction" SET "type" = 'PAID' WHERE "type" = 'DEBIT';
UPDATE "Transaction" SET "type" = 'RECEIVED' WHERE "type" = 'CREDIT';

-- Step 4: Update purpose for booking transactions
UPDATE "Transaction" SET "purpose" = 'BOOKING' WHERE "purpose" = 'SALE' AND "description" LIKE '%Booking%';

-- Step 5: Drop foreign key constraint
ALTER TABLE "Transaction" DROP CONSTRAINT "Transaction_cashAccountId_fkey";

-- Step 6: Drop cashAccountId column
ALTER TABLE "Transaction" DROP COLUMN "cashAccountId";

-- Step 7: Drop balance column from BankAccount
ALTER TABLE "BankAccount" DROP COLUMN "balance";

-- Step 8: Drop CashAccount table
DROP TABLE "CashAccount";
