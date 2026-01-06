# Reports & Analytics Guide

## Available Reports

### 1. Dashboard Overview
**Location**: Home page (Dashboard)

**What it shows:**
- Cars purchased this month
- Cars sold this month
- Revenue this month
- Profit this month
- Total spent (all time)
- Total received (all time)
- Net cash flow
- Inventory value
- Average purchase/sale price
- Average profit per car

**Use for:**
- Quick business health check
- Monthly performance review
- Comparing this month vs last month

---

### 2. Transaction History
**Location**: Transactions page

**What it shows:**
- Every payment made and received
- Date, type, purpose, payment method, amount
- Links to related cars
- Filterable by type, payment method, purpose

**Filters:**
- **Type**: Paid / Received
- **Payment Method**: Bank / Cash
- **Purpose**: Purchase / Repair / Expense / Sale / Booking

**Use for:**
- Finding specific transactions
- Cash flow analysis
- Expense tracking
- Tax preparation
- Reconciliation with bank statements

**Example Queries:**
- "Show me all cash transactions" → Filter: Payment Method = Cash
- "How much did we spend on repairs?" → Filter: Purpose = Repair, Type = Paid
- "What did we receive this month?" → Filter: Type = Received (then check dates)

---

### 3. Car-Specific Analysis
**Location**: Cars page → Click on any car

**What it shows:**
- Purchase details and cost
- All repairs with costs
- All expenses
- Total investment
- Sale details (if sold)
- Profit/loss

**Use for:**
- Understanding profitability per car
- Identifying high-cost repairs
- Tracking car lifecycle
- Making pricing decisions

**Key Metrics:**
```
Total Investment = Purchase Price + Repairs + Expenses
Profit = Sale Price - Total Investment
ROI = (Profit / Total Investment) × 100%
```

---

### 4. Inventory Report
**Location**: Cars page (filter by status)

**What it shows:**
- All cars by status
- Investment per car
- Days in inventory
- Repair status

**Filters:**
- Purchased
- In Repair
- Ready for Sale
- Booked
- Sold

**Use for:**
- Inventory management
- Identifying slow-moving stock
- Planning cash flow
- Setting priorities

---

## Common Analysis Scenarios

### Monthly Performance Review

**Steps:**
1. Go to Dashboard
2. Check "This Month" section:
   - Cars purchased
   - Cars sold
   - Revenue
   - Profit
3. Compare with last month's numbers
4. Check trend indicators (↑ or ↓)

**Questions to ask:**
- Are we selling more than we're buying?
- Is profit per car increasing?
- Is revenue growing?

---

### Cash Flow Analysis

**Steps:**
1. Go to Transactions page
2. Look at summary cards:
   - Total Paid (money out)
   - Total Received (money in)
   - Net Flow (difference)
3. Apply date filters if needed

**For specific periods:**
- Filter by date range
- Check totals for that period
- Compare paid vs received

**Red flags:**
- Net flow negative for extended period
- Large payments without corresponding sales
- Inventory value growing too fast

---

### Expense Tracking

**Steps:**
1. Go to Transactions page
2. Filter: Type = Paid
3. Further filter by Purpose:
   - Repair: All repair costs
   - Expense: Additional expenses
   - Purchase: Car purchases

**Use for:**
- Identifying cost patterns
- Finding areas to reduce spending
- Budget planning

---

### Profitability Analysis

**By Car:**
1. Go to Cars page
2. Click on sold cars
3. Check profit shown
4. Compare across cars

**Overall:**
1. Dashboard → Total Profit
2. Divide by number of sold cars = Average profit
3. Compare with average investment

**Target Metrics:**
- Profit margin: 15-25% is typical
- ROI: 20-30% is good
- Days to sell: Under 60 days is ideal

---

### Bank Account Activity

**Steps:**
1. Go to Transactions page
2. Filter: Payment Method = Bank
3. Look at specific bank account in transaction list

**Use for:**
- Reconciling with bank statements
- Understanding which account is used most
- Planning account usage

---

### Cash Transaction Summary

**Steps:**
1. Go to Transactions page
2. Filter: Payment Method = Cash
3. Review all cash transactions

**Use for:**
- Cash management
- Tax reporting
- Understanding cash usage patterns

---

## Tips for Better Reporting

### 1. Consistent Data Entry
- Always select correct payment method
- Add descriptions to transactions
- Record expenses promptly

### 2. Regular Reviews
- Check dashboard weekly
- Review transactions monthly
- Analyze car profitability after each sale

### 3. Use Filters Effectively
- Combine multiple filters
- Save common filter combinations (mentally note them)
- Export data when needed

### 4. Compare Periods
- This month vs last month
- This quarter vs last quarter
- Year over year

### 5. Track Key Metrics
- Average profit per car
- Days to sell
- Inventory turnover
- Cash flow trend

---

## Export for Accountant

**What to provide:**
1. **Transaction History**
   - Go to Transactions page
   - Select date range
   - Copy/screenshot all transactions

2. **Car Sales Summary**
   - Go to Cars page
   - Filter: Status = Sold
   - List all sold cars with:
     - Purchase price
     - Total repairs/expenses
     - Sale price
     - Profit

3. **Expense Breakdown**
   - Transactions page
   - Filter: Type = Paid
   - Group by Purpose

4. **Revenue Summary**
   - Transactions page
   - Filter: Type = Received
   - Total by month

---

## Understanding the Numbers

### Total Spent vs Total Investment
- **Total Spent**: All money paid out (includes sold cars)
- **Total Investment**: Money in current inventory only

### Net Cash Flow vs Profit
- **Net Cash Flow**: Received - Spent (includes inventory)
- **Profit**: Only from sold cars (revenue - costs)

### Why they differ:
- You might have positive cash flow but negative profit (if you haven't sold cars yet)
- You might have positive profit but negative cash flow (if you're buying more inventory)

### Healthy Business Indicators:
- Positive profit on sold cars
- Inventory turnover under 60 days
- Consistent monthly sales
- Growing profit margins
- Controlled expenses

---

## Questions the System Answers

✅ How much profit did we make this month?
✅ What's our total investment in inventory?
✅ How much did we spend on repairs?
✅ Which cars are most profitable?
✅ What's our cash flow trend?
✅ How much did we pay in cash vs bank?
✅ What are our biggest expenses?
✅ How long do cars sit in inventory?

❌ What's our current bank balance? (Check your bank)
❌ How much cash do we have? (Count it)
❌ What's our credit card balance? (Check your card)

The system focuses on **business performance** not **account balances**.
