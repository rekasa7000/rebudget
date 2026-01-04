-- =====================================================
-- REMOVE OLD SYSTEM MIGRATION
-- Drops old tables that are not part of the account-based system
-- =====================================================

-- Drop old views first (they depend on the tables)
DROP VIEW IF EXISTS category_breakdown CASCADE;
DROP VIEW IF EXISTS monthly_summary CASCADE;

-- Drop old tables
-- These tables are replaced by the new account-based system:
-- - transactions → account_transactions
-- - savings_goals → financial_goals
-- - budgets → category_budgets

DROP TABLE IF EXISTS budgets CASCADE;
DROP TABLE IF EXISTS savings_goals CASCADE;
DROP TABLE IF EXISTS transactions CASCADE;

-- Note: We keep the following tables as they are part of the new system:
-- ✓ accounts (NEW - tracks bank accounts, wallets, etc.)
-- ✓ account_transactions (NEW - replacement for transactions)
-- ✓ financial_goals (NEW - replacement for savings_goals)
-- ✓ category_budgets (NEW - replacement for budgets)
-- ✓ allocation_rules (NEW - salary distribution)
-- ✓ salary_payments (NEW)
-- ✓ salary_distributions (NEW)
-- ✓ categories (kept for both systems)
-- ✓ credits (kept as is)
-- ✓ profiles (kept for auth)

-- =====================================================
-- VERIFICATION QUERY
-- =====================================================
-- Run this after migration to verify old tables are gone:
/*
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
ORDER BY table_name;
*/

-- You should see ONLY these tables:
-- - account_transactions
-- - accounts
-- - allocation_rules
-- - categories
-- - category_budgets
-- - credits
-- - financial_goals
-- - profiles
-- - salary_distributions
-- - salary_payments
