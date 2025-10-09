import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import SavingsGoalForm from '@/components/savings-goal-form'
import AddContribution from '@/components/add-contribution'
import DeleteSavingsGoal from '@/components/delete-savings-goal'
import { format } from 'date-fns'

export const dynamic = 'force-dynamic'

export default async function SavingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  const { data: savingsGoals } = await supabase
    .from('savings_goals')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Savings Goals</h1>
        <SavingsGoalForm />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {savingsGoals && savingsGoals.length > 0 ? (
          savingsGoals.map((goal) => {
            const progress = (Number(goal.saved_amount) / Number(goal.target_amount)) * 100
            return (
              <Card key={goal.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg">{goal.name}</CardTitle>
                    <DeleteSavingsGoal id={goal.id} />
                  </div>
                  {goal.is_complete && (
                    <Badge variant="default" className="w-fit">Completed</Badge>
                  )}
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="font-medium">{progress.toFixed(1)}%</span>
                    </div>
                    <Progress value={Math.min(progress, 100)} />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Saved</span>
                      <span className="font-medium">₱{Number(goal.saved_amount).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Target</span>
                      <span className="font-medium">₱{Number(goal.target_amount).toFixed(2)}</span>
                    </div>
                    {goal.due_date && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Due Date</span>
                        <span className="font-medium">
                          {format(new Date(goal.due_date), 'MMM d, yyyy')}
                        </span>
                      </div>
                    )}
                  </div>

                  {!goal.is_complete && (
                    <AddContribution goalId={goal.id} currentAmount={Number(goal.saved_amount)} />
                  )}
                </CardContent>
              </Card>
            )
          })
        ) : (
          <Card className="col-span-full">
            <CardContent className="py-8 text-center text-muted-foreground">
              No savings goals yet. Create your first goal!
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
