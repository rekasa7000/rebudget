-- =====================================================
-- SALARY TRACKER MIGRATION
-- 7 new tables for Excel salary tracker functionality
-- =====================================================

-- 1. ACCOUNTS - User's bank accounts, wallets, cash, credit cards
CREATE TABLE IF NOT EXISTS accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  account_type TEXT NOT NULL CHECK (account_type IN ('bank', 'wallet', 'cash', 'credit_card')),
  interest_rate DECIMAL(5,2) DEFAULT 0,
  starting_balance DECIMAL(15,2) NOT NULL DEFAULT 0,
  credit_limit DECIMAL(15,2), -- only for credit cards
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 2. ALLOCATION RULES - How salary distributes across accounts
CREATE TABLE IF NOT EXISTS allocation_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  allocation_percentage DECIMAL(5,2) NOT NULL CHECK (allocation_percentage >= 0 AND allocation_percentage <= 100),
  purpose TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, account_id)
);

-- 3. SALARY PAYMENTS - Salary payment records
CREATE TABLE IF NOT EXISTS salary_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  payment_date DATE NOT NULL,
  source TEXT NOT NULL,
  net_amount DECIMAL(15,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 4. SALARY DISTRIBUTIONS - Auto-calculated distributions
CREATE TABLE IF NOT EXISTS salary_distributions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  salary_payment_id UUID NOT NULL REFERENCES salary_payments(id) ON DELETE CASCADE,
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  amount DECIMAL(15,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 5. ACCOUNT TRANSACTIONS - All money movements
CREATE TABLE IF NOT EXISTS account_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  transaction_date DATE NOT NULL,
  amount_in DECIMAL(15,2) DEFAULT 0,
  amount_out DECIMAL(15,2) DEFAULT 0,
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('income', 'expense', 'transfer', 'interest', 'credit_payment', 'salary_distribution')),
  category_id UUID REFERENCES categories(id),
  description TEXT,
  salary_distribution_id UUID REFERENCES salary_distributions(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  CONSTRAINT check_in_or_out CHECK (
    (amount_in > 0 AND amount_out = 0) OR
    (amount_out > 0 AND amount_in = 0)
  )
);

-- 6. FINANCIAL GOALS - Goal definitions with auto-calculated targets
CREATE TABLE IF NOT EXISTS financial_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  goal_name TEXT NOT NULL,
  formula_type TEXT NOT NULL CHECK (formula_type IN ('salary_based', 'expense_based', 'fixed_amount')),
  parameter DECIMAL(15,2) NOT NULL, -- multiplier or fixed amount
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 7. CATEGORY BUDGETS - Category budget rules as % of salary
CREATE TABLE IF NOT EXISTS category_budgets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  budget_percentage DECIMAL(5,2) NOT NULL CHECK (budget_percentage >= 0 AND budget_percentage <= 100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, category_id)
);

-- =====================================================
-- ROW LEVEL SECURITY POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE allocation_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE salary_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE salary_distributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE account_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE category_budgets ENABLE ROW LEVEL SECURITY;

-- ACCOUNTS policies
CREATE POLICY "Users can view own accounts" ON accounts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own accounts" ON accounts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own accounts" ON accounts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own accounts" ON accounts FOR DELETE USING (auth.uid() = user_id);

-- ALLOCATION RULES policies
CREATE POLICY "Users can view own allocation rules" ON allocation_rules FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own allocation rules" ON allocation_rules FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own allocation rules" ON allocation_rules FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own allocation rules" ON allocation_rules FOR DELETE USING (auth.uid() = user_id);

-- SALARY PAYMENTS policies
CREATE POLICY "Users can view own salary payments" ON salary_payments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own salary payments" ON salary_payments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own salary payments" ON salary_payments FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own salary payments" ON salary_payments FOR DELETE USING (auth.uid() = user_id);

-- SALARY DISTRIBUTIONS policies (read-only for users, created automatically)
CREATE POLICY "Users can view own salary distributions" ON salary_distributions FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM salary_payments
    WHERE salary_payments.id = salary_distributions.salary_payment_id
    AND salary_payments.user_id = auth.uid()
  ));
CREATE POLICY "Users can insert own salary distributions" ON salary_distributions FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM salary_payments
    WHERE salary_payments.id = salary_distributions.salary_payment_id
    AND salary_payments.user_id = auth.uid()
  ));

-- ACCOUNT TRANSACTIONS policies
CREATE POLICY "Users can view own transactions" ON account_transactions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own transactions" ON account_transactions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own transactions" ON account_transactions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own transactions" ON account_transactions FOR DELETE USING (auth.uid() = user_id);

-- FINANCIAL GOALS policies
CREATE POLICY "Users can view own goals" ON financial_goals FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own goals" ON financial_goals FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own goals" ON financial_goals FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own goals" ON financial_goals FOR DELETE USING (auth.uid() = user_id);

-- CATEGORY BUDGETS policies
CREATE POLICY "Users can view own category budgets" ON category_budgets FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own category budgets" ON category_budgets FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own category budgets" ON category_budgets FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own category budgets" ON category_budgets FOR DELETE USING (auth.uid() = user_id);

-- =====================================================
-- INDEXES for performance
-- =====================================================

CREATE INDEX idx_accounts_user_id ON accounts(user_id);
CREATE INDEX idx_allocation_rules_user_id ON allocation_rules(user_id);
CREATE INDEX idx_allocation_rules_account_id ON allocation_rules(account_id);
CREATE INDEX idx_salary_payments_user_id ON salary_payments(user_id);
CREATE INDEX idx_salary_payments_date ON salary_payments(payment_date DESC);
CREATE INDEX idx_salary_distributions_payment_id ON salary_distributions(salary_payment_id);
CREATE INDEX idx_account_transactions_user_id ON account_transactions(user_id);
CREATE INDEX idx_account_transactions_account_id ON account_transactions(account_id);
CREATE INDEX idx_account_transactions_date ON account_transactions(transaction_date DESC);
CREATE INDEX idx_financial_goals_user_id ON financial_goals(user_id);
CREATE INDEX idx_category_budgets_user_id ON category_budgets(user_id);
