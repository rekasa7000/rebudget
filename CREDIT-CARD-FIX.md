# Credit Card Balance Fix

**Issue:** Credit card balances were calculated incorrectly - they decreased when you spent money instead of increasing.

**Date:** January 4, 2026
**Status:** ✅ Fixed

---

## The Problem

### Regular Accounts vs Credit Cards

**Regular Accounts (Bank, Wallet, Cash):**
- When you spend money → balance DECREASES
- When you receive money → balance INCREASES
- Formula: `balance = starting + amount_in - amount_out` ✅

**Credit Cards:**
- When you spend money → balance INCREASES (you owe more!)
- When you pay → balance DECREASES (you owe less!)
- Old Formula: `balance = starting + amount_in - amount_out` ❌ WRONG
- New Formula: `balance = starting + amount_out - amount_in` ✅ CORRECT

---

## Example

### Before the Fix (WRONG):

```
Credit Card Starting Balance: ₱2,000 (you owe ₱2,000)

You spend ₱1,000 on groceries:
- amount_out = ₱1,000
- amount_in = ₱0

Wrong calculation:
balance = ₱2,000 + ₱0 - ₱1,000 = ₱1,000 ❌

This is WRONG! You should owe MORE, not less!
```

### After the Fix (CORRECT):

```
Credit Card Starting Balance: ₱2,000 (you owe ₱2,000)

You spend ₱1,000 on groceries:
- amount_out = ₱1,000
- amount_in = ₱0

Correct calculation:
balance = ₱2,000 + ₱1,000 - ₱0 = ₱3,000 ✅

Perfect! You now owe ₱3,000 (₱2,000 + ₱1,000 spent)
```

---

## Files Fixed

### 1. **app/dashboard/accounts/page.tsx**
- **Line 46-48:** Fixed balance calculation
- **Impact:** Accounts page now shows correct credit card balances

### 2. **app/dashboard/page.tsx**
- **Line 91-93:** Fixed balance calculation
- **Line 96-98:** Excluded credit cards from net worth (they're liabilities)
- **Impact:** Dashboard "Net Worth" card now correctly excludes credit card debt

### 3. **app/dashboard/goals/page.tsx**
- **Line 92-94:** Fixed balance calculation
- **Impact:** Goals page shows correct account balances (even if someone links a goal to a credit card)

### 4. **app/dashboard/transactions-new/page.tsx**
- **Line 91-95:** Fixed running balance calculation
- **Impact:** Transaction list shows correct running balances for credit cards

---

## How It Works Now

### Credit Card Logic:

```javascript
// Check if account is a credit card
const currentBalance = account.account_type === 'credit_card'
  ? Number(account.starting_balance) + totalOut - totalIn  // For credit cards
  : Number(account.starting_balance) + totalIn - totalOut  // For regular accounts
```

### Why This Works:

**Credit Card:**
- Starting debt: ₱2,000
- You spend ₱1,000 (amount_out)
- Balance = ₱2,000 + ₱1,000 - ₱0 = **₱3,000** ✓
- You pay ₱500 (amount_in)
- Balance = ₱2,000 + ₱1,000 - ₱500 = **₱2,500** ✓

**Bank Account:**
- Starting balance: ₱10,000
- You spend ₱1,000 (amount_out)
- Balance = ₱10,000 + ₱0 - ₱1,000 = **₱9,000** ✓
- You receive ₱500 (amount_in)
- Balance = ₱10,000 + ₱500 - ₱1,000 = **₱9,500** ✓

---

## Testing Checklist

After this fix, test the following:

### 1. **Create a Credit Card Account**
- [ ] Go to `/dashboard/accounts`
- [ ] Add Account → Type: Credit Card
- [ ] Starting Balance: ₱2,000 (what you currently owe)
- [ ] Create it

### 2. **Record a Credit Card Expense**
- [ ] Go to `/dashboard/transactions-new`
- [ ] Add Transaction
- [ ] Account: Your Credit Card
- [ ] Amount Out: ₱1,000 (you bought something)
- [ ] Submit

### 3. **Verify Balance Increased**
- [ ] Go to `/dashboard/accounts`
- [ ] Credit card balance should be **₱3,000** (not ₱1,000!)
- [ ] Running balance in transactions should show ₱3,000

### 4. **Record a Credit Card Payment**
- [ ] Go to `/dashboard/transactions-new`
- [ ] Add Transaction
- [ ] Account: Your Credit Card
- [ ] Amount In: ₱500 (you paid the bill)
- [ ] Submit

### 5. **Verify Balance Decreased**
- [ ] Go to `/dashboard/accounts`
- [ ] Credit card balance should be **₱2,500** (₱3,000 - ₱500 paid)
- [ ] Total Debt card should show ₱2,500

### 6. **Verify Net Worth Excludes Credit Cards**
- [ ] Go to `/dashboard`
- [ ] Net Worth should NOT include credit card balances
- [ ] Only bank/wallet/cash accounts counted

---

## Understanding Credit Card Balances

### Positive Balance = You Owe Money
```
Credit Card Balance: ₱5,000 = You owe the bank ₱5,000
```

### Negative Balance = Credit (Overpayment)
```
Credit Card Balance: -₱100 = Bank owes you ₱100 (you overpaid)
```

### Zero Balance = Paid Off
```
Credit Card Balance: ₱0 = No debt, all paid!
```

---

## Transaction Types and Credit Cards

| Transaction Type | amount_in | amount_out | Effect on Credit Card Balance |
|-----------------|-----------|------------|------------------------------|
| **Expense** (spending) | 0 | 1000 | Balance +1000 (owe more) |
| **Credit Payment** | 1000 | 0 | Balance -1000 (owe less) |
| **Refund** | 500 | 0 | Balance -500 (owe less) |
| **Interest Charge** | 0 | 50 | Balance +50 (owe more) |

---

## Net Worth Calculation

Credit cards are **liabilities**, not assets:

```javascript
// Net Worth = Assets - Liabilities

Assets (counted):
- Bank accounts
- Wallets
- Cash
- Investment accounts

Liabilities (NOT counted in net worth):
- Credit cards ❌
- Shown separately as "Total Debt"
```

---

## Related Features

### Credit Limit Tracking
If you set a credit limit when creating a credit card:
- **Available Credit** = Credit Limit - Current Balance
- Example: Limit ₱50,000 - Balance ₱3,000 = ₱47,000 available

### Over Limit Warning
If balance exceeds credit limit:
- Balance shows in red
- Warning indicator (future feature)

---

## Common Questions

### Q: Why does my credit card show a positive balance?
**A:** Positive = you owe money. This is correct! Most people owe money on credit cards.

### Q: My credit card balance is negative. Is that wrong?
**A:** No! Negative = overpayment or credit. The bank owes you money.

### Q: Should I track rewards/cashback?
**A:** Yes! Record cashback as `amount_in` (income) to your credit card to reduce the balance.

### Q: How do I set starting balance for a new credit card?
**A:**
- If you already owe ₱5,000 → Starting Balance: ₱5,000
- If it's a new card with no balance → Starting Balance: ₱0

---

## Migration Notes

If you created credit card accounts BEFORE this fix:

1. **Balances will be wrong until recalculated**
2. **Fix automatically applies on next page load**
3. **No data loss - just calculation fixes**

Your transaction data is intact. The fix only changes HOW balances are calculated from the same transaction data.

---

**Status:** ✅ All credit card balance calculations now work correctly across the entire application!
