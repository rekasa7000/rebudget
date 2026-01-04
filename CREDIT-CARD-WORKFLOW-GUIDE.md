# Credit Card Workflow Guide

**How to track credit card expenses and payments**

---

## The Complete Workflow

### Step 1: Spend Money Using Credit Card

**Example:** You buy groceries for ₱1,000 using your BDO Credit Card

**Where:** `/dashboard/expenses` → Click "Quick Expense"

**What to enter:**
```
Pay From Account: BDO Credit Card
Category: Food & Dining
Amount: ₱1,000
Date: Jan 15, 2026
Description: Groceries at SM
```

**What happens:**
- ✅ Expense recorded in Food & Dining category
- ✅ Credit card balance increases: ₱2,000 → ₱3,000
- ✅ Counts toward your budget tracking
- ✅ Shows in expense reports

**Important:** The money didn't leave your bank account YET! You just added to your credit card debt.

---

### Step 2: Pay Credit Card Bill

**Example:** Pay ₱1,500 from your Maya Bank to your BDO Credit Card

**Where:** `/dashboard/transactions-new` → Click "Pay Credit Card"

**What to enter:**
```
Pay From: Maya Bank (your bank/wallet)
Pay To: BDO Credit Card
Payment Amount: ₱1,500
Payment Date: Feb 1, 2026
Description: Monthly credit card payment
```

**What happens:**
- ✅ Maya Bank balance decreases: ₱8,000 → ₱6,500
- ✅ Credit card balance decreases: ₱3,000 → ₱1,500
- ✅ Creates TWO transactions (transfer)
- ❌ Does NOT count as expense (it's a payment, not new spending!)

---

## Why Two Separate Steps?

### The Separation is Important!

**When you spend (Step 1):**
- This IS an expense
- Counts toward budgets
- Categorized (Food, Transport, etc.)
- You're buying something

**When you pay (Step 2):**
- This is NOT an expense
- It's moving money to pay existing debt
- No category needed
- You're settling your bill

---

## Complete Example

### Month 1: January

**Jan 1: Starting balances**
```
Maya Bank: ₱10,000
BDO Credit Card: ₱0 (no debt)
```

**Jan 5: Buy groceries - ₱1,000**
```
Action: Quick Expense
From: BDO Credit Card
Category: Food & Dining
Amount: ₱1,000

Results:
- Maya Bank: ₱10,000 (unchanged)
- BDO Credit Card: ₱1,000 (you owe this)
- January expenses: ₱1,000 ✓
```

**Jan 12: Buy clothes - ₱2,500**
```
Action: Quick Expense
From: BDO Credit Card
Category: Shopping
Amount: ₱2,500

Results:
- Maya Bank: ₱10,000 (unchanged)
- BDO Credit Card: ₱3,500 (debt increased)
- January expenses: ₱3,500 ✓
```

**Jan 20: Pay credit card - ₱2,000**
```
Action: Pay Credit Card
From: Maya Bank
To: BDO Credit Card
Amount: ₱2,000

Results:
- Maya Bank: ₱8,000 (money left bank)
- BDO Credit Card: ₱1,500 (debt reduced)
- January expenses: Still ₱3,500 (payment is not an expense!) ✓
```

**Jan 31: End of month summary**
```
Maya Bank: ₱8,000
BDO Credit Card: ₱1,500 (remaining debt)
Total January Expenses: ₱3,500
Money spent from bank: ₱2,000
Remaining debt: ₱1,500
```

---

## What Shows Where

### Expenses Page
```
Total Spent: ₱3,500
- Food & Dining: ₱1,000
- Shopping: ₱2,500

❌ Credit card payment (₱2,000) does NOT show here
✅ Only actual purchases show
```

### Transactions Page
```
All transactions including:
✓ Jan 5: BDO Credit Card - Groceries (₱1,000 out)
✓ Jan 12: BDO Credit Card - Clothes (₱2,500 out)
✓ Jan 20: Maya Bank → BDO Credit Card transfer (₱2,000)
  - Maya Bank: ₱2,000 out
  - BDO Credit Card: ₱2,000 in (payment)
```

### Accounts Page
```
Maya Bank:
- Starting: ₱10,000
- Current: ₱8,000
- Change: -₱2,000 (payment to credit card)

BDO Credit Card:
- Starting: ₱0
- Current: ₱1,500 (debt)
- Charges: ₱3,500
- Payments: ₱2,000
```

---

## Common Scenarios

### Scenario 1: Pay Full Statement Balance

**Statement:** You owe ₱5,000

```
Action: Pay Credit Card
From: Maya Bank
To: BDO Credit Card
Amount: ₱5,000 (full balance)

Result: Credit card balance → ₱0 (fully paid!)
```

### Scenario 2: Pay Minimum Payment

**Minimum due:** ₱500 (but you owe ₱5,000 total)

```
Action: Pay Credit Card
From: Maya Bank
To: BDO Credit Card
Amount: ₱500 (minimum)

Result: Credit card balance → ₱4,500 (still owe this)
```

### Scenario 3: Overpay Credit Card

**You owe:** ₱1,000
**You pay:** ₱1,200

```
Action: Pay Credit Card
From: Maya Bank
To: BDO Credit Card
Amount: ₱1,200

Result: Credit card balance → -₱200 (credit balance, they owe you!)
```

### Scenario 4: Get Refund on Credit Card

**You returned an item, got ₱500 refund**

```
Action: Add Transaction (not Quick Expense!)
Account: BDO Credit Card
Type: Income (or use transaction form)
Amount In: ₱500
Description: Refund from store

Result: Credit card balance decreases by ₱500
```

---

## Important Rules

### ✅ DO:
- Record ALL credit card purchases as expenses
- Categorize credit card expenses (Food, Transport, etc.)
- Use "Pay Credit Card" button for payments
- Pay from your bank/wallet accounts

### ❌ DON'T:
- Record credit card payment as an expense
- Use "Quick Expense" for payments
- Categorize payments
- Pay credit card from another credit card (unless balance transfer)

---

## Understanding the Numbers

### Why expenses (₱3,500) ≠ money spent from bank (₱2,000)?

**Expenses** = What you bought
```
Jan 5: Groceries ₱1,000
Jan 12: Clothes ₱2,500
Total: ₱3,500
```

**Money from bank** = What you paid
```
Jan 20: Credit card payment ₱2,000
Total: ₱2,000
```

**The difference** = Still owed on credit card
```
Expenses: ₱3,500
Paid: ₱2,000
Remaining debt: ₱1,500 ✓
```

This is CORRECT! You spent ₱3,500 but only paid ₱2,000 so far.

---

## Budget Tracking

### How it works with credit cards:

**Your expense budget:** ₱7,000 per month

**You spend ₱3,500 on credit card**
- Budget used: ₱3,500 / ₱7,000 = 50%
- Remaining budget: ₱3,500
- ✅ This is correct - you did spend this money!

**You pay ₱2,000 to credit card**
- Budget used: Still 50% (payment doesn't add to budget)
- ✅ Payment is not new spending, just settling debt

---

## Reports and Analytics

### Monthly Expense Report
```
January 2026 Expenses: ₱3,500
- Food & Dining: ₱1,000
- Shopping: ₱2,500

Credit Card Payments: ₱2,000 (shown separately, not in expenses)
```

### Cash Flow Report
```
Money In:
+ Salary: ₱20,000

Money Out:
- Credit card payment: ₱2,000
- Other expenses from bank: ₱0

Actual cash spent: ₱2,000 (not ₱3,500!)
```

### Net Worth
```
Assets:
+ Maya Bank: ₱8,000

Liabilities:
- BDO Credit Card: ₱1,500

Net Worth: ₱6,500
```

---

## Quick Reference

| Action | Button | Creates | Affects Budget? |
|--------|--------|---------|----------------|
| Buy with credit card | Quick Expense | 1 transaction | ✅ Yes (adds to expenses) |
| Pay credit card | Pay Credit Card | 2 transactions | ❌ No (not an expense) |
| Get refund | Add Transaction | 1 transaction | ❌ No (reduces expenses if you adjust) |
| Interest charge | Add Transaction | 1 transaction | ⚠️ Optional (you can categorize as expense) |

---

## Pro Tips

### 1. Track Interest Separately
If your credit card charges interest, record it as:
```
Account: BDO Credit Card
Amount Out: ₱50 (interest charge)
Category: Bills & Utilities (or create "Interest & Fees")
```

### 2. Set Payment Reminders
- Record payment date when recording expenses
- Use due date as payment date in system
- Helps you remember to pay on time

### 3. Pay More Than Minimum
```
Minimum: ₱500
Better: ₱1,000+
Best: Full balance!
```

### 4. Check Running Balance
On Transactions page, see your credit card running balance after each transaction:
```
Jan 5: Groceries → Balance: ₱1,000
Jan 12: Clothes → Balance: ₱3,500
Jan 20: Payment → Balance: ₱1,500
```

---

## Troubleshooting

### "My credit card balance is negative!"
✅ This is OK! Negative = overpayment or credit. The bank owes you money.

### "Payment didn't reduce my balance!"
Check:
- Did you use "Pay Credit Card" button? (not Quick Expense)
- Did you select the correct credit card?
- Did the payment amount match?

### "My expenses don't match my bank account"
This is NORMAL with credit cards!
- Expenses = what you spent
- Bank account = what you paid
- The difference = credit card balance

### "Can I pay from one credit card to another?"
Yes, for balance transfers:
```
Pay Credit Card
From: BDO Credit Card (with available credit)
To: Citi Credit Card (to pay off)
```
But usually not recommended - you're just moving debt around!

---

## Summary

**Two-Step Process:**

1. **Spend with credit card** → Expense (categorized, tracked in budget)
2. **Pay credit card** → Transfer (moves money, reduces debt)

**Key Points:**
- Expenses and payments are different!
- Use the right button for each action
- Credit card balance = debt you owe
- Payments don't count as expenses

---

**You're all set!** Now you can properly track credit card spending and payments. 🎉
