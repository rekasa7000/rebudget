import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { QuickExpenseForm } from '@/components/quick-expense-form'
import { DeleteAccountTransaction } from '@/components/delete-account-transaction'
import { format, startOfMonth, endOfMonth } from 'date-fns'

export default async function ExpensesPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const now = new Date()
  const monthStart = startOfMonth(now)
  const monthEnd = endOfMonth(now)

  // Get accounts
  const { data: accounts } = await supabase
    .from('accounts')
    .select('*')
    .eq('user_id', user.id)
    .eq('is_active', true)
    .order('name')

  // Get categories (expense only)
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .eq('user_id', user.id)
    .eq('type', 'expense')
    .order('name')

  // Get allocation rules for expense accounts
  const { data: allocationRules } = await supabase
    .from('allocation_rules')
    .select('*, accounts(*)')
    .eq('user_id', user.id)
    .eq('is_active', true)

  // Get category budgets
  const { data: categoryBudgets } = await supabase
    .from('category_budgets')
    .select('*, categories(*)')
    .eq('user_id', user.id)

  // Get this month's income for budget calculation
  const { data: monthlyIncome } = await supabase
    .from('account_transactions')
    .select('amount_in')
    .eq('user_id', user.id)
    .gte('transaction_date', monthStart.toISOString().split('T')[0])
    .lte('transaction_date', monthEnd.toISOString().split('T')[0])

  const totalMonthlyIncome = monthlyIncome?.reduce((sum, t) => sum + Number(t.amount_in), 0) || 0

  // Get this month's expenses by category
  const { data: monthlyExpenses } = await supabase
    .from('account_transactions')
    .select('*, categories(*)')
    .eq('user_id', user.id)
    .eq('transaction_type', 'expense')
    .gte('transaction_date', monthStart.toISOString().split('T')[0])
    .lte('transaction_date', monthEnd.toISOString().split('T')[0])
    .order('transaction_date', { ascending: false })

  // Group expenses by category
  const categoryTotals: { [key: string]: { name: string; total: number; budget: number; percentage: number } } = {}

  categoryBudgets?.forEach((budget) => {
    const category = budget.categories as { id: string; name: string } | null
    if (category) {
      categoryTotals[category.id] = {
        name: category.name,
        total: 0,
        budget: (totalMonthlyIncome * Number(budget.budget_percentage)) / 100,
        percentage: Number(budget.budget_percentage),
      }
    }
  })

  monthlyExpenses?.forEach((expense) => {
    if (expense.category_id && categoryTotals[expense.category_id]) {
      categoryTotals[expense.category_id].total += Number(expense.amount_out)
    }
  })

  const totalExpenses = monthlyExpenses?.reduce((sum, e) => sum + Number(e.amount_out), 0) || 0

  // Calculate total budget from expense account allocations
  const totalBudget = allocationRules
    ?.filter(rule => {
      const account = rule.accounts as { purpose?: string } | null
      return account?.purpose === 'expenses'
    })
    .reduce((sum, rule) => {
      return sum + (totalMonthlyIncome * Number(rule.allocation_percentage)) / 100
    }, 0) || 0

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Expense Tracking</h1>
          <p className="text-muted-foreground">{format(now, 'MMMM yyyy')}</p>
        </div>
        <QuickExpenseForm accounts={accounts || []} categories={categories || []} />
      </div>

      {/* Monthly Summary */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Total Budget</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₱{totalBudget.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">₱{totalExpenses.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Remaining</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${totalBudget - totalExpenses >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ₱{(totalBudget - totalExpenses).toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              {totalBudget > 0 ? `${((totalExpenses / totalBudget) * 100).toFixed(0)}% used` : 'No budget set'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Category Budget Tracking */}
      {Object.keys(categoryTotals).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Budget by Category</CardTitle>
            <CardDescription>Track your spending against budgets</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(categoryTotals).map(([id, data]) => {
                const percentage = data.budget > 0 ? (data.total / data.budget) * 100 : 0
                const isOverBudget = percentage > 100
                return (
                  <div key={id} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{data.name}</span>
                      <span className={isOverBudget ? 'text-red-600 font-bold' : 'text-muted-foreground'}>
                        ₱{data.total.toFixed(2)} / ₱{data.budget.toFixed(2)}
                      </span>
                    </div>
                    <Progress value={Math.min(percentage, 100)} className={isOverBudget ? 'bg-red-100' : ''} />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{data.percentage}% of monthly income</span>
                      <span className={isOverBudget ? 'text-red-600 font-semibold' : ''}>
                        {percentage.toFixed(0)}% used{isOverBudget ? ' - OVER BUDGET!' : ''}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Expenses */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Expenses</CardTitle>
          <CardDescription>This month's spending activity</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Account</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {monthlyExpenses && monthlyExpenses.length > 0 ? (
                monthlyExpenses.map((expense) => (
                  <TableRow key={expense.id}>
                    <TableCell>{format(new Date(expense.transaction_date), 'MMM dd')}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {(expense.categories as { name: string } | null)?.name || 'Uncategorized'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {(expense.accounts as { name: string } | null)?.name || '-'}
                    </TableCell>
                    <TableCell className="max-w-xs truncate">{expense.description || '-'}</TableCell>
                    <TableCell className="text-right font-medium text-red-600">
                      ₱{Number(expense.amount_out).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell>
                      <DeleteAccountTransaction transactionId={expense.id} />
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground">
                    No expenses this month
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
