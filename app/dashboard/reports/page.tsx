import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import IncomeExpenseChart from '@/components/income-expense-chart'
import CategoryPieChart from '@/components/category-pie-chart'
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns'

export const dynamic = 'force-dynamic'

export default async function ReportsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  // Get last 6 months of data
  const months = []
  for (let i = 5; i >= 0; i--) {
    const date = subMonths(new Date(), i)
    months.push({
      start: startOfMonth(date),
      end: endOfMonth(date),
      label: format(date, 'MMM yyyy'),
    })
  }

  // Fetch monthly data
  const monthlyData = await Promise.all(
    months.map(async (month) => {
      const { data: transactions } = await supabase
        .from('account_transactions')
        .select('*, categories(*)')
        .eq('user_id', user.id)
        .gte('transaction_date', month.start.toISOString().split('T')[0])
        .lte('transaction_date', month.end.toISOString().split('T')[0])

      const income = transactions
        ?.reduce((sum, t) => sum + Number(t.amount_in), 0) || 0

      const expenses = transactions
        ?.reduce((sum, t) => sum + Number(t.amount_out), 0) || 0

      return {
        month: month.label,
        income,
        expenses,
        net: income - expenses,
      }
    })
  )

  // Get current month category breakdown
  const now = new Date()
  const { data: currentMonthTransactions } = await supabase
    .from('account_transactions')
    .select('*, categories(*)')
    .eq('user_id', user.id)
    .gte('transaction_date', startOfMonth(now).toISOString().split('T')[0])
    .lte('transaction_date', endOfMonth(now).toISOString().split('T')[0])

  const categoryData: { [key: string]: { name: string; value: number; type: string } } = {}

  currentMonthTransactions?.forEach((t) => {
    if (t.categories) {
      const key = t.categories.name
      if (!categoryData[key]) {
        categoryData[key] = {
          name: t.categories.name,
          value: 0,
          type: t.categories.type,
        }
      }
      // For expenses, add amount_out; for income, add amount_in
      if (t.categories.type === 'expense') {
        categoryData[key].value += Number(t.amount_out)
      } else if (t.categories.type === 'income') {
        categoryData[key].value += Number(t.amount_in)
      }
    }
  })

  const expenseCategories = Object.values(categoryData)
    .filter((c) => c.type === 'expense')
    .sort((a, b) => b.value - a.value)

  const incomeCategories = Object.values(categoryData)
    .filter((c) => c.type === 'income')
    .sort((a, b) => b.value - a.value)

  // Calculate totals
  const currentMonth = monthlyData[monthlyData.length - 1]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Reports</h1>
        <p className="text-muted-foreground">Financial insights and trends</p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              This Month Income
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ₱{currentMonth.income.toFixed(2)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              This Month Expenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              ₱{currentMonth.expenses.toFixed(2)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Net This Month
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                currentMonth.net >= 0 ? 'text-green-600' : 'text-red-600'
              }`}
            >
              ₱{currentMonth.net.toFixed(2)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Income vs Expenses (6 Months)</CardTitle>
          </CardHeader>
          <CardContent>
            <IncomeExpenseChart data={monthlyData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Expense Breakdown (Current Month)</CardTitle>
          </CardHeader>
          <CardContent>
            {expenseCategories.length > 0 ? (
              <CategoryPieChart data={expenseCategories} />
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No expenses this month
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top Categories */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top Expense Categories</CardTitle>
          </CardHeader>
          <CardContent>
            {expenseCategories.length > 0 ? (
              <div className="space-y-3">
                {expenseCategories.slice(0, 5).map((cat, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span className="text-sm font-medium">{cat.name}</span>
                    <span className="text-sm font-bold">₱{cat.value.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-4">
                No expenses this month
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Income Sources</CardTitle>
          </CardHeader>
          <CardContent>
            {incomeCategories.length > 0 ? (
              <div className="space-y-3">
                {incomeCategories.map((cat, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span className="text-sm font-medium">{cat.name}</span>
                    <span className="text-sm font-bold text-green-600">
                      ₱{cat.value.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-4">
                No income this month
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
