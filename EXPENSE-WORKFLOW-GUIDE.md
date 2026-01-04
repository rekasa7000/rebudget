# Expense Tracking Workflow Guide

## How Everything Connects: Accounts → Salary → Expenses → Budgets

This guide explains how your money flows through the Rebudget system and how everything is interconnected.

---

## The Complete Money Flow

```
1. Create Accounts
   ↓
2. Set Allocation Rules (% of salary to each account)
   ↓
3. Record Salary Payment (auto-distributes to accounts)
   ↓
4. Record Expenses (money comes OUT of accounts)
   ↓
5. Track Against Budget (category spending vs budget %)
```

---

## Step-by-Step Setup

### Step 1: Create Your Accounts
**Location:** `/dashboard/accounts`

Create accounts for different purposes:
- **Daily Expenses Account** (Bank/Wallet)
- **Savings Account** (Bank)
- **Bills Account** (Bank/Wallet)
- **Emergency Fund** (Bank)

**Example:**
```
Account Name: GCash Daily Expenses
Type: Wallet
Starting Balance: ₱0
```

---

### Step 2: Set Up Allocation Rules
**Location:** `/dashboard/salary`

Define how your salary should be distributed across accounts:

**Example:**
```
GCash Daily Expenses → 40% (for food, transport, etc.)
BPI Savings → 30% (for savings goals)
Maya Bills → 30% (for utilities, rent, etc.)
```

**Important:** The percentages should ideally add up to 100%, but the system allows flexibility.

---

### Step 3: Record Salary Payment
**Location:** `/dashboard/salary`

When you receive your salary:

**Example:**
```
Payment Date: January 15, 2026
Source: Full-time Job
Net Amount: ₱20,000
```

**What happens automatically:**
1. Salary payment is recorded: ₱20,000
2. System auto-distributes based on allocation rules:
   - GCash Daily Expenses: ₱8,000 (40%)
   - BPI Savings: ₱6,000 (30%)
   - Maya Bills: ₱6,000 (30%)
3. Account transactions are created for each distribution
4. Account balances are updated (read-only, calculated from transactions)

---

### Step 4: Record Expenses
**Location:** `/dashboard/expenses` → Click "Quick Expense"

When you spend money:

**Example:**
```
Pay From Account: GCash Daily Expenses
Category: Food & Dining
Amount: ₱1,500
Date: January 16, 2026
Description: Lunch at Jollibee, groceries at SM
```

**What happens:**
1. Creates an `account_transaction` record:
   - Type: `expense`
   - Amount Out: ₱1,500
   - Amount In: ₱0
   - Links to account: GCash Daily Expenses
   - Links to category: Food & Dining
2. Account balance updates (calculated):
   - Previous: ₱8,000
   - After expense: ₱6,500
3. Budget tracking updates:
   - Adds ₱1,500 to "Food & Dining" monthly total
   - Compares against your budget

---

### Step 5: Set Category Budgets
**Location:** `/dashboard/expenses` → "Add Budget" button

Set budgets as a percentage of your monthly income:

**Example:**
```
Food & Dining → 20% of monthly income
  (If income = ₱20,000, budget = ₱4,000)

Transportation → 10% of monthly income
  (If income = ₱20,000, budget = ₱2,000)

Entertainment → 5% of monthly income
  (If income = ₱20,000, budget = ₱1,000)
```

**What the system tracks:**
- Total spent per category this month
- Percentage of budget used
- Over-budget warnings (red indicators)

---

## How Everything Connects

### Database Relationships

```sql
-- When you record an expense:
account_transactions
├── user_id (you)
├── account_id → accounts (which account money came from)
├── category_id → categories (what type of expense)
├── amount_out (how much you spent)
└── transaction_date

-- Budget tracking queries:
1. Get monthly income from account_transactions where amount_in > 0
2. Get category_budgets (percentage per category)
3. Calculate budget = monthly_income × percentage
4. Sum expenses = account_transactions where transaction_type = 'expense' AND category_id
5. Compare: expenses vs budget
```

---

## Real-World Example

### Starting Point
- You have ₱0 in all accounts
- You set up allocation rules
- You set up category budgets

### January 15: Salary Arrives
```
Salary Payment: ₱20,000
Auto-distributed:
- GCash Daily: ₱8,000
- BPI Savings: ₱6,000
- Maya Bills: ₱6,000
```

### January 16-31: You Spend Money
```
Jan 16: Groceries
- Account: GCash Daily (₱8,000 → ₱6,500)
- Category: Food & Dining
- Amount: ₱1,500

Jan 18: Grab ride
- Account: GCash Daily (₱6,500 → ₱6,300)
- Category: Transportation
- Amount: ₱200

Jan 20: Netflix subscription
- Account: Maya Bills (₱6,000 → ₱5,551)
- Category: Entertainment
- Amount: ₱449

Jan 25: Dinner out
- Account: GCash Daily (₱6,300 → ₱5,800)
- Category: Food & Dining
- Amount: ₱500
```

### Budget Tracking (End of Month)
```
Monthly Income: ₱20,000

Food & Dining:
- Budget: ₱4,000 (20%)
- Spent: ₱2,000 (₱1,500 + ₱500)
- Status: ✓ Under budget (50% used)

Transportation:
- Budget: ₱2,000 (10%)
- Spent: ₱200
- Status: ✓ Under budget (10% used)

Entertainment:
- Budget: ₱1,000 (5%)
- Spent: ₱449
- Status: ✓ Under budget (45% used)

Account Balances:
- GCash Daily: ₱5,800 (started ₱8,000, spent ₱2,200)
- BPI Savings: ₱6,000 (untouched)
- Maya Bills: ₱5,551 (started ₱6,000, spent ₱449)

Total Net Worth: ₱17,351
```

---

## Key Features

### 1. Account-Based Tracking
Every transaction is linked to an account, so you always know:
- Where money came from (salary distribution)
- Where money went (expenses)
- Current balance in each account

### 2. Automatic Salary Distribution
No manual work! Set allocation rules once, then:
- Record salary payment
- System auto-distributes to accounts
- Balances update automatically

### 3. Category Budget Tracking
Budgets are percentage-based:
- Automatically scales with your income
- Earn more → budget increases
- Earn less → budget adjusts down

### 4. Real-Time Budget Status
The Expenses page shows:
- Total budget (sum of all category budgets)
- Total spent this month
- Remaining budget
- Per-category progress bars
- Over-budget warnings in red

---

## Common Questions

### Q: What if I spend from multiple accounts?
**A:** No problem! Each expense records which account you paid from.

Example:
```
Coffee at Starbucks → Pay from GCash Daily
Online shopping → Pay from Credit Card
```

### Q: Do I need to track account balances manually?
**A:** No! Balances are automatically calculated from:
- Starting balance
- All transactions (amount_in - amount_out)

### Q: What if I go over budget in a category?
**A:** The system shows:
- Red progress bar
- "OVER BUDGET!" warning
- Percentage used (e.g., 120% used)

You can still spend, but you'll know you're over budget.

### Q: Can I have expenses without categories?
**A:** Yes, but for expense transactions, categories are recommended for budget tracking. The system allows it but you won't see it in budget reports.

### Q: How do I transfer money between accounts?
**A:** Use the "Add Transaction" form:
- Transaction Type: Transfer
- This creates two transactions (out from one, in to another)

---

## Pages Quick Reference

| Page | Purpose | What You Do |
|------|---------|-------------|
| `/dashboard/accounts` | Manage accounts | Create/edit bank accounts, wallets, cash |
| `/dashboard/salary` | Salary distribution | Set allocation rules, record salary payments |
| `/dashboard/expenses` | Track expenses | Record expenses, view budget progress |
| `/dashboard` | Overview | See net worth, income vs expenses |

---

## Tips for Best Practice

1. **Set up accounts first** - Create all your real-world accounts before recording transactions

2. **Set allocation rules before salary** - Define percentages before recording your first salary payment

3. **Record expenses daily** - Don't wait until end of month, record as you spend

4. **Review budget monthly** - Check if your category percentages match your actual spending

5. **Use descriptions** - Future you will thank you for noting what the expense was for

6. **Match your allocation to your budget** - If Food & Dining is 20% of budget, make sure your "Daily Expenses" account has enough allocation

---

## Next Steps

1. ✅ QuickExpenseForm is now created and working
2. Go to `/dashboard/accounts` and create your accounts
3. Go to `/dashboard/salary` and set allocation rules
4. Record your first salary payment
5. Go to `/dashboard/expenses` and use "Quick Expense" to record spending
6. Watch your budget tracking update in real-time!

---

**Created:** January 4, 2026
**Version:** 1.0
**Related Files:**
- `components/quick-expense-form.tsx` (NEW - just created)
- `components/account-transaction-form.tsx` (for advanced transactions)
- `app/dashboard/expenses/page.tsx` (expense tracking page)
