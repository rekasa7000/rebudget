import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowUpRight, ArrowDownRight, Wallet, TrendingUp } from 'lucide-react'
import { format, startOfMonth, endOfMonth } from 'date-fns'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  const now = new Date()
  const monthStart = startOfMonth(now)
  const monthEnd = endOfMonth(now)

  // Get current month transactions
  const { data: transactions } = await supabase
    .from('transactions')
    .select('*, categories(*)')
    .eq('user_id', user.id)
    .gte('occurred_at', monthStart.toISOString())
    .lte('occurred_at', monthEnd.toISOString())

  // Calculate totals
  const income = transactions
    ?.filter(t => t.categories?.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0) || 0

  const expenses = transactions
    ?.filter(t => t.categories?.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0) || 0

  const balance = income - expenses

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

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          {format(now, 'MMMM yyyy')}
        </p>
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
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Expenses</CardTitle>
            <ArrowDownRight className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₱{expenses.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Balance</CardTitle>
            <Wallet className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ₱{balance.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">Net this month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Debt</CardTitle>
            <TrendingUp className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₱{totalDebt.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">{credits?.length || 0} active</p>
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
                  const progress = (Number(goal.saved_amount) / Number(goal.target_amount)) * 100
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
            <CardTitle>Active Credits</CardTitle>
          </CardHeader>
          <CardContent>
            {credits && credits.length > 0 ? (
              <div className="space-y-3">
                {credits.map((credit) => (
                  <div key={credit.id} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{credit.name}</p>
                      <p className="text-xs text-muted-foreground capitalize">{credit.type.replace('_', ' ')}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-sm">₱{Number(credit.balance).toFixed(2)}</p>
                      {credit.interest_rate && (
                        <p className="text-xs text-muted-foreground">{Number(credit.interest_rate).toFixed(2)}% APR</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No active credits</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
