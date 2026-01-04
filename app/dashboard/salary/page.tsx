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
import { AllocationRuleForm } from '@/components/allocation-rule-form'
import { SalaryPaymentForm } from '@/components/salary-payment-form'
import { DeleteAllocationRule } from '@/components/delete-allocation-rule'
import { format } from 'date-fns'

export default async function SalaryPage() {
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

  // Get allocation rules with account names
  const { data: allocationRules } = await supabase
    .from('allocation_rules')
    .select(`
      *,
      accounts (
        name,
        account_type
      )
    `)
    .eq('user_id', user.id)
    .eq('is_active', true)
    .order('allocation_percentage', { ascending: false })

  // Calculate total allocation percentage
  const totalAllocation = allocationRules?.reduce(
    (sum, rule) => sum + Number(rule.allocation_percentage),
    0
  ) || 0

  // Get salary payments with distributions
  const { data: salaryPayments } = await supabase
    .from('salary_payments')
    .select(`
      *,
      salary_distributions (
        id,
        amount,
        accounts (
          name
        )
      )
    `)
    .eq('user_id', user.id)
    .order('payment_date', { ascending: false })
    .limit(10)

  // Calculate monthly summaries
  const currentYear = new Date().getFullYear()

  const { data: monthlyPayments } = await supabase
    .from('salary_payments')
    .select('payment_date, net_amount')
    .eq('user_id', user.id)
    .gte('payment_date', `${currentYear}-01-01`)

  const monthlySummary = monthlyPayments?.reduce((acc: Record<string, { total: number; count: number }>, payment) => {
    const month = new Date(payment.payment_date).getMonth() + 1
    const key = `${currentYear}-${String(month).padStart(2, '0')}`
    if (!acc[key]) {
      acc[key] = { total: 0, count: 0 }
    }
    acc[key].total += Number(payment.net_amount)
    acc[key].count += 1
    return acc
  }, {})

  // Calculate account totals
  const accountTotals = await Promise.all(
    (allocationRules || []).map(async (rule) => {
      const { data: distributions } = await supabase
        .from('salary_distributions')
        .select('amount, salary_payments!inner(user_id)')
        .eq('account_id', rule.account_id)
        .eq('salary_payments.user_id', user.id)

      const total = distributions?.reduce((sum, d) => sum + Number(d.amount), 0) || 0

      return {
        accountName: (rule.accounts as { name: string } | null)?.name,
        total,
      }
    })
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Salary Distribution</h1>
        <div className="flex gap-2">
          <AllocationRuleForm accounts={accounts || []} />
          <SalaryPaymentForm
            allocationRules={allocationRules || []}
            disabled={totalAllocation !== 100}
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Allocation Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <p className="text-sm text-muted-foreground">
              Total Allocation: <span className={`font-bold ${totalAllocation === 100 ? 'text-green-600' : 'text-red-600'}`}>
                {totalAllocation}%
              </span>
              {totalAllocation !== 100 && ' (Must be exactly 100% to add payments)'}
            </p>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Account</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Percentage</TableHead>
                <TableHead>Purpose</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!allocationRules || allocationRules.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No allocation rules set. Add rules to distribute your salary.
                  </TableCell>
                </TableRow>
              ) : (
                allocationRules.map((rule) => (
                  <TableRow key={rule.id}>
                    <TableCell className="font-medium">{(rule.accounts as { name: string } | null)?.name}</TableCell>
                    <TableCell className="capitalize">{(rule.accounts as { account_type: string } | null)?.account_type.replace('_', ' ')}</TableCell>
                    <TableCell>{rule.allocation_percentage}%</TableCell>
                    <TableCell>{rule.purpose || '-'}</TableCell>
                    <TableCell>
                      <DeleteAllocationRule ruleId={rule.id} />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        {Object.entries(monthlySummary || {}).slice(-3).map(([month, data]) => (
          <Card key={month}>
            <CardHeader>
              <CardTitle className="text-sm">{month}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">₱{data.total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</p>
              <p className="text-sm text-muted-foreground">{data.count} payment{data.count !== 1 ? 's' : ''}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Account Distribution Totals</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Account</TableHead>
                <TableHead className="text-right">Total Distributed</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {accountTotals.map((account, i) => (
                <TableRow key={i}>
                  <TableCell className="font-medium">{account.accountName}</TableCell>
                  <TableCell className="text-right">₱{account.total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Payment History</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Net Amount</TableHead>
                <TableHead>Distributions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!salaryPayments || salaryPayments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    No salary payments recorded yet.
                  </TableCell>
                </TableRow>
              ) : (
                salaryPayments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell>{format(new Date(payment.payment_date), 'MMM dd, yyyy')}</TableCell>
                    <TableCell>{payment.source}</TableCell>
                    <TableCell className="font-medium">₱{Number(payment.net_amount).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</TableCell>
                    <TableCell>
                      <div className="text-sm space-y-1">
                        {payment.salary_distributions?.map((dist: { id: string; amount: number; accounts?: { name: string } }) => (
                          <div key={dist.id}>
                            {dist.accounts?.name}: ₱{Number(dist.amount).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                          </div>
                        ))}
                      </div>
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
