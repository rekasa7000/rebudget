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
import { AccountForm } from '@/components/account-form'
import { DeleteAccount } from '@/components/delete-account'

export default async function AccountsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: accounts } = await supabase
    .from('accounts')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  // Calculate current balance for each account
  const accountsWithBalances = await Promise.all(
    (accounts || []).map(async (account) => {
      const { data: transactions } = await supabase
        .from('account_transactions')
        .select('amount_in, amount_out')
        .eq('account_id', account.id)

      const totalIn = transactions?.reduce((sum, t) => sum + Number(t.amount_in), 0) || 0
      const totalOut = transactions?.reduce((sum, t) => sum + Number(t.amount_out), 0) || 0

      // Credit cards: spending increases balance (debt), payments decrease it
      // Regular accounts: income increases balance, spending decreases it
      const currentBalance = account.account_type === 'credit_card'
        ? Number(account.starting_balance) + totalOut - totalIn
        : Number(account.starting_balance) + totalIn - totalOut

      return { ...account, currentBalance }
    })
  )

  const totalNetWorth = accountsWithBalances
    .filter((a) => a.account_type !== 'credit_card')
    .reduce((sum, a) => sum + a.currentBalance, 0)

  const totalDebt = accountsWithBalances
    .filter((a) => a.account_type === 'credit_card')
    .reduce((sum, a) => sum + Math.abs(a.currentBalance), 0)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Accounts</h1>
        <AccountForm />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Total Net Worth</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">₱{totalNetWorth.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Total Debt</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-red-600">₱{totalDebt.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Accounts</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Account Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Starting Balance</TableHead>
                <TableHead>Current Balance</TableHead>
                <TableHead>Interest Rate</TableHead>
                <TableHead>Credit Limit</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {accountsWithBalances.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground">
                    No accounts yet. Add your first account to get started.
                  </TableCell>
                </TableRow>
              ) : (
                accountsWithBalances.map((account) => (
                  <TableRow key={account.id}>
                    <TableCell className="font-medium">{account.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {account.account_type.replace('_', ' ').toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell>₱{Number(account.starting_balance).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</TableCell>
                    <TableCell className={account.currentBalance < 0 ? 'text-red-600' : ''}>
                      ₱{account.currentBalance.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell>{account.interest_rate ? `${account.interest_rate}%` : '-'}</TableCell>
                    <TableCell>{account.credit_limit ? `₱${Number(account.credit_limit).toLocaleString('en-PH')}` : '-'}</TableCell>
                    <TableCell>
                      <Badge variant={account.is_active ? 'default' : 'secondary'}>
                        {account.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DeleteAccount accountId={account.id} accountName={account.name} />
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
