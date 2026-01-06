# Simplified Transaction Model

## Overview
The system has been updated to remove balance tracking for both bank accounts and cash. Instead, it now focuses on **recording transactions** to track spending, income, and profit.

## What Changed

### Database Schema
- **Removed**: `CashAccount` table entirely
- **Removed**: `balance` field from `BankAccount` table
- **Updated**: `Transaction` model:
  - Changed `type` from `DEBIT/CREDIT` to `PAID/RECEIVED`
  - Added `paymentMethod` field: `BANK` or `CASH`
  - Removed `cashAccountId` reference
  - Added `BOOKING` as a new purpose type

### Bank Accounts
Bank accounts are now just **categories/labels** for transactions:
- No balance tracking
- Used to identify which bank account was used for a transaction
- Simpler to manage - just name, bank name, and account number

### Cash Payments
Cash is now just a payment method:
- No cash balance tracking
- Transactions marked with `paymentMethod: 'CASH'`
- No separate cash account needed

### Transaction Recording
All money movements are recorded as transactions:
- **PAID**: Money spent (purchases, repairs, expenses)
- **RECEIVED**: Money received (sales, bookings)
- Each transaction includes:
  - Amount
  - Type (PAID/RECEIVED)
  - Payment method (BANK/CASH)
  - Purpose (PURCHASE, REPAIR, EXPENSE, SALE, BOOKING)
  - Optional bank account reference
  - Related car/repair/expense

## Key Benefits

### 1. Simpler System
- No balance reconciliation needed
- No "Add Money" or "Withdraw Cash" operations
- Fewer API endpoints and less code

### 2. Focus on What Matters
The dashboard now shows:
- **Total Spent**: All payments made
- **Total Received**: All payments received
- **Net Cash Flow**: Difference between received and paid
- **Total Profit**: Revenue minus costs per car
- **Inventory Value**: Investment in unsold cars

### 3. Better Reporting
New transactions page shows:
- Complete transaction history
- Filter by type, payment method, or purpose
- See exactly where money went and came from
- Link to related cars

### 4. Real-World Alignment
- Check actual bank statements for real balances
- System is a transaction log, not an accounting system
- Matches how most small businesses actually work

## How to Use

### Recording Purchases
When buying a car:
1. Select payment method (Bank/Cash/Mixed)
2. If Bank, select which account
3. System records transaction as PAID

### Recording Sales
When selling a car:
1. Select payment method (Bank/Cash/Mixed)
2. If Bank, select which account
3. System records transaction as RECEIVED

### Recording Repairs/Expenses
Same pattern:
1. Select payment method
2. Select bank account if applicable
3. System records as PAID

### Viewing Reports
- **Dashboard**: See overall spending, income, and profit
- **Transactions Page**: Filter and view all transactions
- **Car Details**: See all transactions related to a specific car

## API Changes

### Removed Endpoints
- `/api/cash-account/*` - All cash account endpoints removed
- `/api/bank-accounts/[id]/add-money` - No longer needed

### Updated Endpoints
All transaction-creating endpoints now:
- Don't update balances
- Just record the transaction
- Use new transaction structure

## Migration
The database migration automatically:
1. Converts existing DEBIT → PAID
2. Converts existing CREDIT → RECEIVED
3. Sets payment method based on existing data
4. Removes cash account references
5. Drops balance columns

## Example Queries

### Total spent on a car
```typescript
const transactions = await prisma.transaction.findMany({
  where: { carId: 'car-id', type: 'PAID' }
})
const totalSpent = transactions.reduce((sum, t) => sum + t.amount, 0)
```

### Cash transactions this month
```typescript
const cashTransactions = await prisma.transaction.findMany({
  where: {
    paymentMethod: 'CASH',
    createdAt: { gte: startOfMonth }
  }
})
```

### Profit per car
```typescript
const car = await prisma.car.findUnique({
  where: { id: 'car-id' },
  include: { 
    transactions: true,
    repairs: true,
    expenses: true 
  }
})

const totalCost = car.purchasePrice + 
  car.repairs.reduce((sum, r) => sum + r.cost, 0) +
  car.expenses.reduce((sum, e) => sum + e.amount, 0)

const profit = (car.salePrice || 0) - totalCost
```

## Summary
This simplified model makes the system easier to use and maintain while providing better insights into spending, income, and profitability. The focus is on **recording what happened** rather than **maintaining balances**.
