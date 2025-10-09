import { createClient } from '@/lib/supabase/server'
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
import { format } from 'date-fns'
import TransactionForm from '@/components/transaction-form'
import DeleteTransaction from '@/components/delete-transaction'

export const dynamic = 'force-dynamic'

export default async function TransactionsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  const { data: transactions } = await supabase
    .from('transactions')
    .select('*, categories(*)')
    .eq('user_id', user.id)
    .order('occurred_at', { ascending: false })
    .limit(50)

  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .eq('user_id', user.id)
    .order('name')

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Transactions</h1>
        <TransactionForm categories={categories || []} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          {transactions && transactions.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Note</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell>
                      {format(new Date(transaction.occurred_at), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={transaction.categories?.type === 'income' ? 'default' : 'secondary'}
                      >
                        {transaction.categories?.name || 'Uncategorized'}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-[300px] truncate">
                      {transaction.note || '-'}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      <span className={transaction.categories?.type === 'income' ? 'text-green-600' : 'text-red-600'}>
                        {transaction.categories?.type === 'income' ? '+' : '-'}
                        ₱{Number(transaction.amount).toFixed(2)}
                      </span>
                    </TableCell>
                    <TableCell>
                      <DeleteTransaction id={transaction.id} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              No transactions yet. Add your first transaction!
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
