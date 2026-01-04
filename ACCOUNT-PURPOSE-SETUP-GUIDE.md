# Account Purpose Setup Guide

**Feature:** Account-Based Budget Tracking
**Date:** January 4, 2026

---

## What Changed

### ✨ New Feature: Account Purpose
You can now mark each account with its purpose:
- **Savings** - Long-term savings (e.g., Maya Bank, GoTyme)
- **Expenses** - Daily spending budget (e.g., Seabank, Maya Wallet)
- **Bills** - Bill payments and utilities
- **Investment** - Investment accounts
- **Other** - General purpose

### 💰 New Budget Calculation
**Total Budget** on the Expenses page now calculates from your **expense accounts** instead of category budgets:

**Old Way:**
- Budget = Sum of category budgets (Food: 20% + Transport: 10% = 30%)

**New Way:**
- Budget = Sum of allocations to expense accounts
- Example: If Seabank gets 27.5% and Maya Wallet gets 7.5% = **35% total expense budget**

---

## Setup Steps

### Step 1: Run Database Migration

**Run this SQL in Supabase Dashboard:**

1. Go to https://supabase.com/dashboard
2. Select your project
3. Click "SQL Editor"
4. Copy and paste the contents of `sql/add-account-purpose.sql`
5. Click "Run"

This adds the `purpose` field to your accounts table.

---

### Step 2: Update Existing Accounts

After running the migration, mark your existing accounts with their purpose:

**Option A: Using SQL (Faster)**

Run this in Supabase SQL Editor:

```sql
-- Mark your savings accounts
UPDATE accounts
SET purpose = 'savings'
WHERE name IN ('Maya Bank', 'GoTyme Bank');

-- Mark your expense accounts
UPDATE accounts
SET purpose = 'expenses'
WHERE name IN ('Seabank', 'Maya Wallet');

-- Mark bill payment accounts (if you have any)
UPDATE accounts
SET purpose = 'bills'
WHERE name LIKE '%Bills%';

-- Check your updates
SELECT id, name, account_type, purpose, starting_balance
FROM accounts
ORDER BY purpose, name;
```

**Option B: Using the UI (If accounts don't exist yet)**

When creating new accounts, you'll see a new field:
- Account Name: Maya Bank
- Account Type: Bank Account
- **Account Purpose: Savings** ← NEW FIELD
- Starting Balance: 0

---

### Step 3: Verify Your Setup

**Your Example Setup:**

| Account | Type | Purpose | Allocation |
|---------|------|---------|-----------|
| Maya Bank | Bank | Savings | 50% |
| GoTyme Bank | Bank | Savings | 15% |
| Seabank | Bank | Expenses | 27.5% |
| Maya Wallet | Wallet | Expenses | 7.5% |

**Total Allocations:**
- Savings: 65%
- Expenses: 35%
- **Total: 100%** ✓

---

### Step 4: Record Salary and Test

1. **Go to Salary Distribution** (`/dashboard/salary`)
   - Make sure your allocation rules are set up:
     - Maya Bank: 50%
     - GoTyme: 15%
     - Seabank: 27.5%
     - Maya Wallet: 7.5%

2. **Record a Salary Payment**
   - Example: ₱20,000
   - Click "Add Payment"
   - Fill in details and submit

3. **Check Auto-Distribution**
   - Maya Bank: ₱10,000 (50% of ₱20,000)
   - GoTyme: ₱3,000 (15%)
   - Seabank: ₱5,500 (27.5%)
   - Maya Wallet: ₱1,500 (7.5%)

4. **Go to Expenses Page** (`/dashboard/expenses`)
   - **Total Budget should show: ₱7,000**
     - This is 35% of your ₱20,000 salary (Seabank ₱5,500 + Maya Wallet ₱1,500)
   - **NOT ₱0 anymore!** ✓

---

## How It Works

### Budget Calculation Logic

```javascript
// Get this month's total income
const totalIncome = ₱20,000

// Find expense accounts
const expenseAccounts = [
  { name: 'Seabank', allocation: 27.5% },
  { name: 'Maya Wallet', allocation: 7.5% }
]

// Calculate total budget
totalBudget = expenseAccounts.reduce((sum, account) => {
  return sum + (totalIncome × account.allocation / 100)
}, 0)

// Result: ₱7,000 (27.5% + 7.5% = 35% of ₱20,000)
```

### When You Spend Money

**Example:** You buy groceries for ₱1,500 from Seabank

1. **Quick Expense Form:**
   - Pay From Account: Seabank
   - Category: Food & Dining
   - Amount: ₱1,500

2. **What Happens:**
   - Seabank balance: ₱5,500 → ₱4,000
   - Total Spent: ₱0 → ₱1,500
   - Remaining Budget: ₱7,000 - ₱1,500 = **₱5,500**
   - Budget Usage: ₱1,500 / ₱7,000 = **21% used**

3. **Expenses Page Shows:**
   ```
   Total Budget: ₱7,000
   Total Spent: ₱1,500
   Remaining: ₱5,500 (79% left)
   ```

---

## Category Budgets vs Account Budgets

You can use **both** systems together:

### Account-Based Budget (Total)
- **Where:** Expenses page → "Total Budget" card
- **Shows:** Total money allocated to expense accounts
- **Example:** ₱7,000 (35% of salary to all expense accounts)

### Category Budgets (Per Category)
- **Where:** Expenses page → "Budget by Category" section
- **Shows:** How much you can spend per category
- **Example:**
  - Food & Dining: 20% of income = ₱4,000
  - Transportation: 10% of income = ₱2,000
  - Entertainment: 5% of income = ₱1,000

### Combined View

```
Total Budget: ₱7,000 (from expense accounts)
├── Food & Dining: ₱4,000 (20% of income)
│   Spent: ₱1,500
│   Remaining: ₱2,500
├── Transportation: ₱2,000 (10% of income)
│   Spent: ₱200
│   Remaining: ₱1,800
└── Entertainment: ₱1,000 (5% of income)
    Spent: ₱0
    Remaining: ₱1,000
```

**Note:** Category budgets can add up to more than your total expense budget! This is intentional - it gives you flexibility in how you allocate within your total.

---

## Benefits

### ✅ Clear Separation
- Savings accounts (Maya Bank, GoTyme) = money you don't touch
- Expense accounts (Seabank, Maya Wallet) = money you can spend
- Bills accounts = for utilities and fixed costs

### ✅ Accurate Budget
- Total budget matches actual money available for expenses
- No more guessing how much you can spend
- Budget automatically scales with salary

### ✅ Better Tracking
- See exactly where your salary goes
- Track savings vs expenses separately
- Know your true spending capacity

---

## Common Questions

### Q: What if my allocation percentages don't add up to 100%?
**A:** The system allows flexibility. You could allocate less than 100% to save some as buffer, or more than 100% if you have other income sources.

### Q: Can I change an account's purpose later?
**A:** Yes! Just run an UPDATE query in SQL or we can add an edit feature later.

### Q: What if I have multiple expense accounts?
**A:** Perfect! The system will sum all expense accounts. If you have:
- Seabank: 27.5%
- Maya Wallet: 7.5%
- GCash: 5%

Total expense budget = 40% of your salary

### Q: Do I still need category budgets?
**A:** Category budgets are optional but recommended. They help you track specific spending areas (Food, Transport, etc.) within your total expense budget.

---

## Files Changed

### Database
- ✅ `sql/add-account-purpose.sql` - Migration to add purpose field

### Components
- ✅ `components/account-form.tsx` - Now includes Purpose field

### Pages
- ✅ `app/dashboard/expenses/page.tsx` - Budget calculated from expense accounts

---

## Next Steps

1. **Run the migration** (`sql/add-account-purpose.sql`)
2. **Update your existing accounts** with purposes (SQL or manually)
3. **Record a salary payment**
4. **Check the Expenses page** - Total Budget should now show correct amount!
5. **Start tracking expenses** from your expense accounts

---

## Your Specific Example

Based on your description:

```
Monthly Salary: ₱20,000

ALLOCATIONS:
Savings (65%):
- Maya Bank: 50% = ₱10,000
- GoTyme Bank: 15% = ₱3,000

Expenses (35%):
- Seabank: 27.5% = ₱5,500
- Maya Wallet: 7.5% = ₱1,500

EXPENSE PAGE WILL SHOW:
Total Budget: ₱7,000 ← (Seabank + Maya Wallet)
Total Spent: ₱0 (initially)
Remaining: ₱7,000
```

Perfect! Your budget system now matches your real-world money management. 🎉
