import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import BudgetForm from '@/components/budget-form'
import DeleteBudget from '@/components/delete-budget'
import { format, startOfMonth } from 'date-fns'

export const dynamic = 'force-dynamic'

export default async function BudgetsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  const now = new Date()
  const monthStart = startOfMonth(now)

  const { data: budgets } = await supabase
    .from('budgets')
    .select('*, categories(*)')
    .eq('user_id', user.id)
    .gte('period_end', monthStart.toISOString().split('T')[0])
    .order('created_at', { ascending: false })

  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .eq('user_id', user.id)
    .eq('type', 'expense')
    .order('name')

  // Calculate spent amounts for current budgets
  if (budgets) {
    for (const budget of budgets) {
      const { data: transactions } = await supabase
        .from('transactions')
        .select('amount')
        .eq('user_id', user.id)
        .eq('category_id', budget.category_id)
        .gte('occurred_at', budget.period_start)
        .lte('occurred_at', budget.period_end)

      const spent = transactions?.reduce((sum, t) => sum + Number(t.amount), 0) || 0

      // Update spent_amount if different
      if (spent !== Number(budget.spent_amount)) {
        await supabase
          .from('budgets')
          .update({ spent_amount: spent })
          .eq('id', budget.id)
      }

      budget.spent_amount = spent
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Budgets</h1>
          <p className="text-muted-foreground mt-1">
            {format(now, 'MMMM yyyy')}
          </p>
        </div>
        <BudgetForm categories={categories || []} />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {budgets && budgets.length > 0 ? (
          budgets.map((budget) => {
            const spent = Number(budget.spent_amount)
            const amount = Number(budget.amount)
            const percentage = (spent / amount) * 100
            const isOverBudget = percentage > 100

            return (
              <Card key={budget.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">
                        {budget.categories?.name || 'Uncategorized'}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {format(new Date(budget.period_start), 'MMM d')} -{' '}
                        {format(new Date(budget.period_end), 'MMM d, yyyy')}
                      </p>
                    </div>
                    <DeleteBudget id={budget.id} />
                  </div>
                  {isOverBudget && (
                    <Badge variant="destructive" className="w-fit">Over Budget</Badge>
                  )}
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-muted-foreground">Spent</span>
                      <span className={`font-medium ${isOverBudget ? 'text-destructive' : ''}`}>
                        {percentage.toFixed(1)}%
                      </span>
                    </div>
                    <Progress
                      value={Math.min(percentage, 100)}
                      className={isOverBudget ? '[&>div]:bg-destructive' : ''}
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Spent</span>
                      <span className={`font-bold ${isOverBudget ? 'text-destructive' : ''}`}>
                        ₱{spent.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Budget</span>
                      <span className="font-medium">₱{amount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Remaining</span>
                      <span className={`font-medium ${isOverBudget ? 'text-destructive' : 'text-green-600'}`}>
                        ₱{(amount - spent).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })
        ) : (
          <Card className="col-span-full">
            <CardContent className="py-8 text-center text-muted-foreground">
              No budgets created yet. Set your first budget!
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
