import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowUpRight, ArrowDownRight, Wallet, TrendingUp } from 'lucide-react'
import { DashboardFilter } from '@/components/dashboard-filter'
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  startOfWeek,
  endOfWeek,
} from 'date-fns'

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string; year?: string; view?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  const params = await searchParams
  const now = new Date()
  const view = params.view || 'month'
  const selectedYear = params.year ? parseInt(params.year) : now.getFullYear()
  const selectedMonth = params.month ? parseInt(params.month) - 1 : now.getMonth()

  // Calculate date range based on view
  let periodStart: Date
  let periodEnd: Date
  let periodLabel: string

  if (view === 'year') {
    periodStart = startOfYear(new Date(selectedYear, 0, 1))
    periodEnd = endOfYear(new Date(selectedYear, 0, 1))
    periodLabel = format(periodStart, 'yyyy')
  } else if (view === 'week') {
    const referenceDate = new Date(selectedYear, selectedMonth, 1)
    periodStart = startOfWeek(referenceDate)
    periodEnd = endOfWeek(referenceDate)
    periodLabel = `Week of ${format(periodStart, 'MMM d, yyyy')}`
  } else {
    // month view
    periodStart = startOfMonth(new Date(selectedYear, selectedMonth, 1))
    periodEnd = endOfMonth(new Date(selectedYear, selectedMonth, 1))
    periodLabel = format(periodStart, 'MMMM yyyy')
  }

  // Get account transactions for the period
  const { data: accountTransactions } = await supabase
    .from('account_transactions')
    .select('*, categories(*)')
    .eq('user_id', user.id)
    .gte('transaction_date', periodStart.toISOString().split('T')[0])
    .lte('transaction_date', periodEnd.toISOString().split('T')[0])

  // Calculate income and expenses from account_transactions
  const income = accountTransactions?.reduce((sum, t) => {
    return sum + Number(t.amount_in || 0)
  }, 0) || 0

  const expenses = accountTransactions?.reduce((sum, t) => {
    return sum + Number(t.amount_out || 0)
  }, 0) || 0

  const balance = income - expenses

  // Get all accounts with current balances
  const { data: accounts } = await supabase
    .from('accounts')
    .select('id, name, starting_balance')
    .eq('user_id', user.id)
    .eq('is_active', true)

  let totalNetWorth = 0
  if (accounts) {
    for (const account of accounts) {
      const { data: txns } = await supabase
        .from('account_transactions')
        .select('amount_in, amount_out')
        .eq('account_id', account.id)

      const totalIn = txns?.reduce((sum, t) => sum + Number(t.amount_in), 0) || 0
      const totalOut = txns?.reduce((sum, t) => sum + Number(t.amount_out), 0) || 0
      totalNetWorth += Number(account.starting_balance) + totalIn - totalOut
    }
  }

  // Get savings goals
  const { data: savingsGoals } = await supabase
    .from('savings_goals')
    .select('*')
    .eq('user_id', user.id)
    .eq('is_complete', false)
    .order('created_at', { ascending: false })
    .limit(3)

  // Get active credits
  const { data: credits } = await supabase
    .from('credits')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(3)

  const totalDebt = credits?.reduce((sum, c) => sum + Number(c.balance), 0) || 0

  // Get financial goals
  const { data: financialGoals } = await supabase
    .from('financial_goals')
    .select('*, accounts(name)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(3)

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">{periodLabel}</p>
        </div>
        <DashboardFilter
          currentView={view}
          currentYear={selectedYear}
          currentMonth={selectedMonth + 1}
        />
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Income</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₱{income.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              {view === 'year' ? 'This year' : view === 'week' ? 'This week' : 'This month'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Expenses</CardTitle>
            <ArrowDownRight className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₱{expenses.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">
              {view === 'year' ? 'This year' : view === 'week' ? 'This week' : 'This month'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Net Balance</CardTitle>
            <Wallet className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${balance >= 0 ? 'text-green-600' : 'text-red-600'}`}
            >
              ₱{balance.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              {view === 'year' ? 'Net this year' : view === 'week' ? 'Net this week' : 'Net this month'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Net Worth</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₱{totalNetWorth.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">All accounts</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Active Savings Goals</CardTitle>
          </CardHeader>
          <CardContent>
            {savingsGoals && savingsGoals.length > 0 ? (
              <div className="space-y-4">
                {savingsGoals.map((goal) => {
                  const progress =
                    (Number(goal.saved_amount) / Number(goal.target_amount)) * 100
                  return (
                    <div key={goal.id} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{goal.name}</span>
                        <span className="text-muted-foreground">
                          {progress.toFixed(0)}%
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full bg-primary transition-all"
                          style={{ width: `${Math.min(progress, 100)}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>₱{Number(goal.saved_amount).toFixed(2)}</span>
                        <span>₱{Number(goal.target_amount).toFixed(2)}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No active savings goals</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Financial Goals</CardTitle>
          </CardHeader>
          <CardContent>
            {financialGoals && financialGoals.length > 0 ? (
              <div className="space-y-3">
                {financialGoals.map((goal) => (
                  <div key={goal.id} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{goal.goal_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {(goal.accounts as { name: string } | null)?.name || 'Unknown Account'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground capitalize">
                        {goal.formula_type.replace('_', ' ')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No financial goals</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Credits section */}
      {credits && credits.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Active Credits - Total Debt: ₱{totalDebt.toFixed(2)}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {credits.map((credit) => (
                <div key={credit.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">{credit.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {credit.type.replace('_', ' ')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-sm">₱{Number(credit.balance).toFixed(2)}</p>
                    {credit.interest_rate && (
                      <p className="text-xs text-muted-foreground">
                        {Number(credit.interest_rate).toFixed(2)}% APR
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
