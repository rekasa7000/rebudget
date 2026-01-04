import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Settings } from 'lucide-react'

export default async function GoalsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Calculate monthly income and expenses
  const currentDate = new Date()
  const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
  const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)

  const { data: monthlyIncomeTxns } = await supabase
    .from('account_transactions')
    .select('amount_in')
    .eq('user_id', user.id)
    .in('transaction_type', ['income', 'salary_distribution'])
    .gte('transaction_date', startOfMonth.toISOString().split('T')[0])
    .lte('transaction_date', endOfMonth.toISOString().split('T')[0])

  const monthlyIncome = monthlyIncomeTxns?.reduce(
    (sum, txn) => sum + Number(txn.amount_in),
    0
  ) || 0

  const { data: monthlyExpenseTxns } = await supabase
    .from('account_transactions')
    .select('amount_out, category_id')
    .eq('user_id', user.id)
    .eq('transaction_type', 'expense')
    .gte('transaction_date', startOfMonth.toISOString().split('T')[0])
    .lte('transaction_date', endOfMonth.toISOString().split('T')[0])

  const monthlyExpenses = monthlyExpenseTxns?.reduce(
    (sum, txn) => sum + Number(txn.amount_out),
    0
  ) || 0

  const netSavings = monthlyIncome - monthlyExpenses

  // Get financial goals with account balances
  const { data: goals } = await supabase
    .from('financial_goals')
    .select(`
      *,
      accounts (
        id,
        name,
        starting_balance
      )
    `)
    .eq('user_id', user.id)
    .eq('is_active', true)
    .order('created_at')

  // Calculate current balance and targets for each goal
  const goalsWithProgress = await Promise.all(
    (goals || []).map(async (goal) => {
      // Get account balance
      const { data: accountTxns } = await supabase
        .from('account_transactions')
        .select('amount_in, amount_out')
        .eq('account_id', goal.account_id)

      const account = goal.accounts as { starting_balance: number; account_type?: string } | null
      const totalIn = accountTxns?.reduce((sum, t) => sum + Number(t.amount_in), 0) || 0
      const totalOut = accountTxns?.reduce((sum, t) => sum + Number(t.amount_out), 0) || 0

      // Credit cards: spending increases balance (debt), payments decrease it
      // Regular accounts: income increases balance, spending decreases it
      const currentBalance = account?.account_type === 'credit_card'
        ? Number(account.starting_balance || 0) + totalOut - totalIn
        : Number(account?.starting_balance || 0) + totalIn - totalOut

      // Calculate target based on formula type
      let target = 0
      if (goal.formula_type === 'salary_based') {
        target = monthlyIncome * Number(goal.parameter)
      } else if (goal.formula_type === 'expense_based') {
        target = monthlyExpenses * Number(goal.parameter)
      } else {
        // fixed_amount
        target = Number(goal.parameter)
      }

      const progress = target > 0 ? (currentBalance / target) * 100 : 0
      const status =
        progress >= 100
          ? 'Complete'
          : progress >= 50
          ? 'In Progress'
          : 'Just Started'

      return {
        ...goal,
        currentBalance,
        target,
        progress: Math.min(progress, 100),
        status,
      }
    })
  )

  // Get budget tracking
  const { data: categoryBudgets } = await supabase
    .from('category_budgets')
    .select(`
      *,
      categories (
        name,
        type
      )
    `)
    .eq('user_id', user.id)
    .order('budget_percentage', { ascending: false })

  const budgetTracking = await Promise.all(
    (categoryBudgets || []).map(async (budget) => {
      const budgetAmount = monthlyIncome * (Number(budget.budget_percentage) / 100)

      const { data: categoryExpenses } = await supabase
        .from('account_transactions')
        .select('amount_out')
        .eq('user_id', user.id)
        .eq('category_id', budget.category_id)
        .eq('transaction_type', 'expense')
        .gte('transaction_date', startOfMonth.toISOString().split('T')[0])
        .lte('transaction_date', endOfMonth.toISOString().split('T')[0])

      const spent = categoryExpenses?.reduce(
        (sum, txn) => sum + Number(txn.amount_out),
        0
      ) || 0

      const remaining = budgetAmount - spent
      const percentUsed = budgetAmount > 0 ? (spent / budgetAmount) * 100 : 0
      const status = percentUsed >= 100 ? 'Over' : percentUsed >= 80 ? 'Warning' : 'Good'

      return {
        categoryName: (budget.categories as { name: string } | null)?.name,
        budget: budgetAmount,
        spent,
        remaining,
        percentUsed,
        status,
      }
    })
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Financial Goals</h1>
        <Button asChild variant="outline">
          <Link href="/dashboard/goals/configuration">
            <Settings className="mr-2 h-4 w-4" /> Configure Goals
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Monthly Income</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">
              ₱{monthlyIncome.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Monthly Expenses</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-red-600">
              ₱{monthlyExpenses.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Net Savings</CardTitle>
          </CardHeader>
          <CardContent>
            <p className={`text-2xl font-bold ${netSavings >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ₱{netSavings.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {goalsWithProgress.map((goal) => (
          <Card key={goal.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>{goal.goal_name}</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    {goal.accounts?.name}
                  </p>
                </div>
                <Badge
                  variant={
                    goal.status === 'Complete'
                      ? 'default'
                      : goal.status === 'In Progress'
                      ? 'secondary'
                      : 'outline'
                  }
                >
                  {goal.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {goal.description && (
                <p className="text-sm text-muted-foreground">{goal.description}</p>
              )}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Current:</span>
                  <span className="font-medium">
                    ₱{goal.currentBalance.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Target:</span>
                  <span className="font-medium">
                    ₱{goal.target.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <Progress value={goal.progress} className="h-2" />
                <p className="text-sm text-muted-foreground text-right">
                  {goal.progress.toFixed(1)}% complete
                </p>
              </div>
              <div className="text-xs text-muted-foreground">
                Formula: {goal.formula_type.replace('_', ' ')} × {goal.parameter}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {goalsWithProgress.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <p>No goals configured yet.</p>
            <Button asChild className="mt-4">
              <Link href="/dashboard/goals/configuration">
                Configure Your First Goal
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Budget Tracking</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Budget</TableHead>
                <TableHead className="text-right">Spent</TableHead>
                <TableHead className="text-right">Remaining</TableHead>
                <TableHead className="text-right">% Used</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {budgetTracking.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground">
                    No budget rules configured.
                  </TableCell>
                </TableRow>
              ) : (
                budgetTracking.map((item, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-medium">{item.categoryName}</TableCell>
                    <TableCell className="text-right">
                      ₱{item.budget.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell className="text-right">
                      ₱{item.spent.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell className={`text-right ${item.remaining < 0 ? 'text-red-600' : ''}`}>
                      ₱{item.remaining.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell className="text-right">{item.percentUsed.toFixed(1)}%</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          item.status === 'Good'
                            ? 'default'
                            : item.status === 'Warning'
                            ? 'secondary'
                            : 'destructive'
                        }
                      >
                        {item.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
