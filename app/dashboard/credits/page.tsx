import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import CreditForm from '@/components/credit-form'
import PaymentForm from '@/components/payment-form'
import DeleteCredit from '@/components/delete-credit'
import { format } from 'date-fns'

export const dynamic = 'force-dynamic'

export default async function CreditsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  const { data: credits } = await supabase
    .from('credits')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const totalDebt = credits?.reduce((sum, c) => sum + Number(c.balance), 0) || 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Credits & Loans</h1>
          <p className="text-muted-foreground mt-1">
            Total Debt: <span className="font-bold text-foreground">₱{totalDebt.toFixed(2)}</span>
          </p>
        </div>
        <CreditForm />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {credits && credits.length > 0 ? (
          credits.map((credit) => {
            const percentPaid = ((Number(credit.principal) - Number(credit.balance)) / Number(credit.principal)) * 100
            return (
              <Card key={credit.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{credit.name}</CardTitle>
                      <Badge variant="outline" className="mt-1 capitalize">
                        {credit.type.replace('_', ' ')}
                      </Badge>
                    </div>
                    <DeleteCredit id={credit.id} />
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Balance</span>
                      <span className="font-bold text-lg">₱{Number(credit.balance).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Original</span>
                      <span className="font-medium">₱{Number(credit.principal).toFixed(2)}</span>
                    </div>
                    {credit.interest_rate > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Interest Rate</span>
                        <span className="font-medium">{Number(credit.interest_rate).toFixed(2)}%</span>
                      </div>
                    )}
                    {credit.minimum_payment && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Min Payment</span>
                        <span className="font-medium">₱{Number(credit.minimum_payment).toFixed(2)}</span>
                      </div>
                    )}
                    {credit.due_date && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Due Date</span>
                        <span className="font-medium">
                          {format(new Date(credit.due_date), 'MMM d, yyyy')}
                        </span>
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted-foreground">Paid</span>
                      <span>{percentPaid.toFixed(1)}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full bg-green-600 transition-all"
                        style={{ width: `${Math.min(percentPaid, 100)}%` }}
                      />
                    </div>
                  </div>

                  <PaymentForm creditId={credit.id} currentBalance={Number(credit.balance)} />
                </CardContent>
              </Card>
            )
          })
        ) : (
          <Card className="col-span-full">
            <CardContent className="py-8 text-center text-muted-foreground">
              No credits or loans tracked. Add one to get started!
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
