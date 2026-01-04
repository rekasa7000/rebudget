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
import { AccountTransactionForm } from '@/components/account-transaction-form'
import { CreditCardPaymentForm } from '@/components/credit-card-payment-form'
import { DeleteAccountTransaction } from '@/components/delete-account-transaction'
import { format } from 'date-fns'

export default async function TransactionsNewPage() {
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

  // Get categories for expense categorization
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .eq('user_id', user.id)
    .order('name')

  // Get all transactions with running balance calculation
  const { data: transactions } = await supabase
    .from('account_transactions')
    .select(`
      *,
      accounts (
        name,
        starting_balance,
        account_type
      ),
      categories (
        name,
        type
      )
    `)
    .eq('user_id', user.id)
    .order('transaction_date', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(100)

  // Group transactions by account and calculate running balances
  const accountBalances: { [key: string]: number } = {}
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const transactionsWithBalances: any[] = []

  // Initialize starting balances
  accounts?.forEach((account) => {
    accountBalances[account.id] = Number(account.starting_balance)
  })

  // Calculate running balances for all transactions (in chronological order)
  const allTransactions = await supabase
    .from('account_transactions')
    .select('*')
    .eq('user_id', user.id)
    .order('transaction_date', { ascending: true })
    .order('created_at', { ascending: true })

  const balanceMap: { [key: string]: number } = {}
  allTransactions.data?.forEach((txn) => {
    if (!balanceMap[txn.account_id]) {
      const account = accounts?.find((a) => a.id === txn.account_id)
      balanceMap[txn.account_id] = Number(account?.starting_balance || 0)
    }

    const account = accounts?.find((a) => a.id === txn.account_id)
    // Credit cards: spending increases balance (debt), payments decrease it
    // Regular accounts: income increases balance, spending decreases it
    if (account?.account_type === 'credit_card') {
      balanceMap[txn.account_id] += Number(txn.amount_out) - Number(txn.amount_in)
    } else {
      balanceMap[txn.account_id] += Number(txn.amount_in) - Number(txn.amount_out)
    }

    if (transactions?.find((t) => t.id === txn.id)) {
      transactionsWithBalances.push({
        ...transactions.find((t) => t.id === txn.id),
        running_balance: balanceMap[txn.account_id],
      })
    }
  })

  // Reverse to show newest first
  transactionsWithBalances.reverse()

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">All Transactions</h1>
        <div className="flex gap-2">
          <CreditCardPaymentForm accounts={accounts || []} />
          <AccountTransactionForm accounts={accounts || []} categories={categories || []} />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Account</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">In</TableHead>
                <TableHead className="text-right">Out</TableHead>
                <TableHead className="text-right">Balance</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactionsWithBalances.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center text-muted-foreground">
                    No transactions yet. Add your first transaction to get started.
                  </TableCell>
                </TableRow>
              ) : (
                transactionsWithBalances.map((txn) => (
                  <TableRow key={txn.id}>
                    <TableCell>{format(new Date(txn.transaction_date), 'MMM dd, yyyy')}</TableCell>
                    <TableCell className="font-medium">{txn.accounts?.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">
                        {txn.transaction_type.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>{txn.categories?.name || '-'}</TableCell>
                    <TableCell className="max-w-xs truncate">{txn.description || '-'}</TableCell>
                    <TableCell className="text-right text-green-600">
                      {Number(txn.amount_in) > 0 ? `₱${Number(txn.amount_in).toLocaleString('en-PH', { minimumFractionDigits: 2 })}` : '-'}
                    </TableCell>
                    <TableCell className="text-right text-red-600">
                      {Number(txn.amount_out) > 0 ? `₱${Number(txn.amount_out).toLocaleString('en-PH', { minimumFractionDigits: 2 })}` : '-'}
                    </TableCell>
                    <TableCell className={`text-right font-medium ${txn.running_balance < 0 ? 'text-red-600' : ''}`}>
                      ₱{Number(txn.running_balance).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell>
                      {!txn.salary_distribution_id && (
                        <DeleteAccountTransaction transactionId={txn.id} />
                      )}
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
