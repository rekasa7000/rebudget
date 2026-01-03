# Salary Tracker Migration - Setup & Usage Guide

## Overview

This migration adds comprehensive salary distribution and goal tracking functionality to Rebudget, replacing the Excel-based system with a fully integrated web application.

## Database Setup

### Step 1: Run the Migration SQL

Execute the migration file in your Supabase SQL editor:

```bash
# Location: sql/salary-tracker-migration.sql
```

This creates 7 new tables:
1. **accounts** - Bank accounts, wallets, cash, credit cards
2. **allocation_rules** - Salary distribution percentages per account
3. **salary_payments** - Salary payment records
4. **salary_distributions** - Auto-calculated distributions
5. **account_transactions** - All money movements with running balance
6. **financial_goals** - Goals with formula-based targets
7. **category_budgets** - Category budgets as % of salary

All tables include:
- Row Level Security (RLS) policies
- Proper indexes for performance
- Foreign key constraints
- Check constraints for data validation

## Initial Setup Workflow

### 1. Create Accounts (One-time)

Navigate to: **Dashboard → Accounts**

Add all your financial accounts:
- **Maya** (Bank) - Starting balance: ₱X,XXX.XX
- **GoTyme** (Bank) - Starting balance: ₱X,XXX.XX
- **Seabank** (Bank) - Starting balance: ₱X,XXX.XX
- **Maya Wallet** (E-Wallet) - Starting balance: ₱X,XXX.XX
- **Cash** (Cash) - Starting balance: ₱X,XXX.XX
- **Credit Cards** (Credit Card) - Starting balance: ₱0.00, Credit limit: ₱XX,XXX

### 2. Set Salary Allocation Rules (One-time)

Navigate to: **Dashboard → Salary Distribution → Set Allocation**

Configure how your salary distributes across accounts (must total 100%):
- Maya: 50%
- GoTyme: 15%
- Seabank: 27.5%
- Maya Wallet: 7.5%

Example:
```
Account: Maya (Bank)
Percentage: 50
Purpose: Main savings and bills
```

### 3. Configure Financial Goals (One-time)

Navigate to: **Dashboard → Goals → Configure Goals**

**Create Goals with Auto-Calculated Targets:**

**Emergency Fund** (Expense-based)
- Account: Seabank
- Formula: Expense Based × 6
- Description: 6 months of expenses for emergencies

**Savings Goal** (Salary-based)
- Account: GoTyme
- Formula: Salary Based × 3
- Description: 3× monthly income

**Hawaii Trip** (Fixed Amount)
- Account: Maya
- Formula: Fixed Amount
- Parameter: 120000
- Description: Save ₱120k for Hawaii vacation

### 4. Set Category Budgets (One-time)

Navigate to: **Dashboard → Goals → Configure Goals → Add Budget**

Set budget percentages (as % of monthly income):
- Daily Expenses: 30%
- Subscriptions: 5%
- Transportation: 10%
- Entertainment: 5%

## Daily Usage

### Every Payday

**Add Salary Payment** (Auto-distributes to all accounts):

1. Go to: **Dashboard → Salary Distribution**
2. Click: **Add Payment**
3. Fill in:
   - Date: 2026-01-15
   - Source: Full-time Job
   - Net Amount: ₱14,707.89
4. Submit

**What happens automatically:**
- Creates salary payment record
- Calculates distribution for each account:
  - Maya: ₱7,353.95 (50%)
  - GoTyme: ₱2,206.18 (15%)
  - Seabank: ₱4,044.67 (27.5%)
  - Maya Wallet: ₱1,103.09 (7.5%)
- Creates transactions in each account
- Updates running balances

### Daily Transactions

**Record Expenses/Income:**

1. Go to: **Dashboard → All Transactions**
2. Click: **Add Transaction**
3. Fill in:
   - Date: Today
   - Account: Seabank
   - Amount Out: ₱121.38
   - Type: Expense
   - Category: Subscriptions
   - Description: Google One subscription
4. Submit

**What updates automatically:**
- Transaction recorded
- Running balance updated
- Budget tracking updated
- Goal progress recalculated

### Monthly Review

**Check Progress:**

1. Go to: **Dashboard → Goals**

You'll see:
- **Monthly Income** - Sum of all income this month
- **Monthly Expenses** - Sum of all expenses this month
- **Net Savings** - Income minus expenses
- **Goal Progress** - Each goal shows:
  - Current balance (from account)
  - Auto-calculated target (based on formula)
  - Progress percentage
  - Status (Complete, In Progress, Just Started)
- **Budget Tracking** - Each category shows:
  - Budget amount (% of monthly income)
  - Spent amount
  - Remaining
  - Percentage used
  - Status (Good, Warning, Over)

## Key Auto-Calculations

### Running Balance
```
Starting Balance + Sum(Amount In) - Sum(Amount Out)
```

### Goal Targets
```
Salary-Based: Monthly Income × Multiplier
Expense-Based: Monthly Expenses × Multiplier
Fixed Amount: Parameter value
```

### Budget Amounts
```
Monthly Income × (Category Budget %)
```

### Progress Tracking
```
Progress % = (Current Balance / Target) × 100
```

## Features Summary

### ✅ Implemented Features

1. **Salary Distribution**
   - Percentage-based allocation rules
   - Auto-distribution on payment entry
   - Payment history tracking
   - Monthly summaries
   - Account distribution totals

2. **Account Management**
   - Multiple account types (bank, wallet, cash, credit card)
   - Running balance calculation
   - Net worth tracking
   - Credit card utilization

3. **Single-Entry Transactions**
   - One entry updates all balances
   - Category support for expenses
   - Running balance per account
   - Transaction type validation

4. **Auto-Calculated Goals**
   - Formula-based targets (salary × N, expenses × N, fixed)
   - Real-time progress tracking
   - Status indicators
   - Account-based goal tracking

5. **Budget Tracking**
   - Category budgets as % of salary
   - Actual vs budget comparison
   - Monthly spending analysis
   - Status indicators (Good, Warning, Over)

6. **Dashboard Views**
   - Account summaries
   - Goal progress cards
   - Budget tracking tables
   - Monthly metrics

## Navigation Structure

```
Dashboard
├── Accounts - Manage all financial accounts
├── Salary Distribution - Set allocation rules, add payments
├── All Transactions - Single-entry transaction log
├── Goals - View progress and budget tracking
│   └── Configuration - Set up goals and category budgets
├── Old Transactions - Legacy transaction system
├── Old Savings - Legacy savings system
├── Credits - Credit/loan management (existing)
├── Old Budgets - Legacy budget system
└── Reports - Analytics and charts (existing)
```

## Data Flow Example

**Scenario: Payday → Expense → Goal Progress**

1. **Add Salary Payment** (₱14,707.89)
   - Auto-creates 4 transactions (one per account)
   - Updates account balances
   - Triggers goal recalculation

2. **Add Expense** (₱121.38 from Seabank for Subscriptions)
   - Records transaction
   - Updates Seabank running balance
   - Updates Subscriptions budget tracking
   - Triggers goal recalculation (expenses-based goals)

3. **View Goals Dashboard**
   - Emergency Fund: Target = Monthly Expenses × 6
   - Updates based on new expense
   - Shows updated progress percentage

## Validation Rules

1. **Allocation Rules:**
   - Must total exactly 100% to add payments
   - One rule per account per user

2. **Transactions:**
   - Must have either Amount In OR Amount Out, not both
   - Expenses require a category
   - Date required

3. **Category Budgets:**
   - One budget per category per user
   - Percentage between 0-100

4. **Financial Goals:**
   - Must select account and formula type
   - Parameter required (multiplier or fixed amount)

## Troubleshooting

### Salary payment fails
- Check allocation rules total 100%
- Verify all accounts are active
- Check Supabase logs for RLS errors

### Running balance incorrect
- Verify starting_balance is correct
- Check all transactions have either in or out (not both)
- Transactions must be in chronological order

### Goals not calculating
- Ensure transactions exist for current month
- Check formula_type matches parameter
- Verify account has transactions

### Budget tracking shows 0
- Add category budget rules
- Ensure transactions have categories
- Check monthly income exists

## Next Steps

1. **Run the migration SQL** in Supabase
2. **Set up accounts** with starting balances
3. **Configure allocation rules** (must total 100%)
4. **Create financial goals** with formulas
5. **Set category budgets** as % of income
6. **Add first salary payment** to test auto-distribution
7. **Add test transactions** to verify balances
8. **Review goals dashboard** to see auto-calculations

## Notes

- All dates use YYYY-MM-DD format
- Currency defaults to PHP (₱)
- RLS ensures data privacy (users see only their data)
- Running balances calculate in chronological order
- Goals recalculate on every page load (real-time)
- Budget tracking resets monthly
