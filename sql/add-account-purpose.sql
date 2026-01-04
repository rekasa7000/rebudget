-- =====================================================
-- ADD ACCOUNT PURPOSE FIELD
-- Allows marking accounts as for savings, expenses, bills, etc.
-- =====================================================

-- Add purpose column to accounts table
ALTER TABLE accounts
ADD COLUMN IF NOT EXISTS purpose text
CHECK (purpose IN ('savings', 'expenses', 'bills', 'investment', 'other'))
DEFAULT 'other';

-- Update existing accounts to have a default purpose
-- You can manually update these after running the migration
UPDATE accounts
SET purpose = 'other'
WHERE purpose IS NULL;

-- =====================================================
-- Example: How to update your accounts
-- =====================================================
/*
-- Mark savings accounts
UPDATE accounts
SET purpose = 'savings'
WHERE name IN ('Maya Bank', 'GoTyme Bank');

-- Mark expense accounts
UPDATE accounts
SET purpose = 'expenses'
WHERE name IN ('Seabank', 'Maya Wallet');

-- Mark bill payment accounts
UPDATE accounts
SET purpose = 'bills'
WHERE name LIKE '%Bills%';
*/

-- =====================================================
-- Verification
-- =====================================================
-- Check the accounts with their purposes:
/*
SELECT id, name, account_type, purpose, starting_balance
FROM accounts
ORDER BY purpose, name;
*/
