import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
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
import { FinancialGoalForm } from '@/components/financial-goal-form'
import { CategoryBudgetForm } from '@/components/category-budget-form'
import { DeleteFinancialGoal } from '@/components/delete-financial-goal'
import { DeleteCategoryBudget } from '@/components/delete-category-budget'

export default async function GoalsConfigurationPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get accounts
  const { data: accounts } = await supabase
    .from('accounts')
    .select('*')
    .eq('user_id', user.id)
    .eq('is_active', true)
    .order('name')

  // Get categories
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .eq('user_id', user.id)
    .eq('type', 'expense')
    .order('name')

  // Get financial goals
  const { data: goals } = await supabase
    .from('financial_goals')
    .select(`
      *,
      accounts (
        name
      )
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  // Get category budgets
  const { data: categoryBudgets } = await supabase
    .from('category_budgets')
    .select(`
      *,
      categories (
        name
      )
    `)
    .eq('user_id', user.id)
    .order('budget_percentage', { ascending: false })

  const totalBudgetPercentage = categoryBudgets?.reduce(
    (sum, budget) => sum + Number(budget.budget_percentage),
    0
  ) || 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Goals Configuration</h1>
        <p className="text-muted-foreground mt-2">
          Set up your financial goals and category budgets. Goals auto-calculate targets based on your income/expenses.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Financial Goals</CardTitle>
            <FinancialGoalForm accounts={accounts || []} />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Goal Name</TableHead>
                <TableHead>Account</TableHead>
                <TableHead>Formula Type</TableHead>
                <TableHead>Parameter</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!goals || goals.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground">
                    No goals configured yet. Add your first goal.
                  </TableCell>
                </TableRow>
              ) : (
                goals.map((goal) => (
                  <TableRow key={goal.id}>
                    <TableCell className="font-medium">{goal.goal_name}</TableCell>
                    <TableCell>{(goal.accounts as { name: string } | null)?.name}</TableCell>
                    <TableCell className="capitalize">
                      {goal.formula_type.replace('_', ' ')}
                    </TableCell>
                    <TableCell>
                      {goal.formula_type === 'fixed_amount'
                        ? `₱${Number(goal.parameter).toLocaleString('en-PH')}`
                        : `${goal.parameter}×`}
                    </TableCell>
                    <TableCell className="max-w-xs truncate">{goal.description || '-'}</TableCell>
                    <TableCell>
                      <Badge variant={goal.is_active ? 'default' : 'secondary'}>
                        {goal.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DeleteFinancialGoal goalId={goal.id} goalName={goal.goal_name} />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Category Budgets</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Total: <span className={totalBudgetPercentage <= 100 ? 'text-green-600' : 'text-red-600'}>
                  {totalBudgetPercentage}%
                </span>
                {totalBudgetPercentage > 100 && ' (Exceeds 100%)'}
              </p>
            </div>
            <CategoryBudgetForm categories={categories || []} />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Category</TableHead>
                <TableHead>Budget Percentage</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!categoryBudgets || categoryBudgets.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center text-muted-foreground">
                    No category budgets configured yet.
                  </TableCell>
                </TableRow>
              ) : (
                categoryBudgets.map((budget) => (
                  <TableRow key={budget.id}>
                    <TableCell className="font-medium">{(budget.categories as { name: string } | null)?.name}</TableCell>
                    <TableCell>{budget.budget_percentage}% of monthly income</TableCell>
                    <TableCell>
                      <DeleteCategoryBudget budgetId={budget.id} />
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
