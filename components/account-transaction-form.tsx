'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { createClient } from '@/lib/supabase/client'
import { Plus } from 'lucide-react'

interface Account {
  id: string
  name: string
}

interface Category {
  id: string
  name: string
  type: string
}

export function AccountTransactionForm({
  accounts,
  categories,
}: {
  accounts: Account[]
  categories: Category[]
}) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [accountId, setAccountId] = useState('')
  const [transactionType, setTransactionType] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const router = useRouter()
  const { toast } = useToast()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const supabase = createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      toast({
        variant: "destructive",
        title: "Authentication Error",
        description: "You must be logged in.",
      })
      setLoading(false)
      return
    }

    if (!accountId) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please select an account.",
      })
      setLoading(false)
      return
    }

    if (!transactionType) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please select transaction type.",
      })
      setLoading(false)
      return
    }

    try {
      const amountIn = formData.get('amount_in') ? Number(formData.get('amount_in')) : 0
      const amountOut = formData.get('amount_out') ? Number(formData.get('amount_out')) : 0

      // Validation: Must have either in or out, not both
      if ((amountIn > 0 && amountOut > 0) || (amountIn === 0 && amountOut === 0)) {
        toast({
          variant: "destructive",
          title: "Validation Error",
          description: "Please enter either Amount In or Amount Out, not both.",
        })
        setLoading(false)
        return
      }

      // Validation: If expense, category required
      if (transactionType === 'expense' && !categoryId) {
        toast({
          variant: "destructive",
          title: "Validation Error",
          description: "Category is required for expenses.",
        })
        setLoading(false)
        return
      }

      const { error } = await supabase.from('account_transactions').insert({
        user_id: user.id,
        account_id: accountId,
        transaction_date: formData.get('transaction_date') as string,
        amount_in: amountIn,
        amount_out: amountOut,
        transaction_type: transactionType,
        category_id: categoryId || null,
        description: formData.get('description') as string || null,
      })

      if (error) throw error

      toast({
        title: "Transaction Added",
        description: "Your transaction has been successfully recorded.",
      })
      e.currentTarget.reset()
      setAccountId('')
      setTransactionType('')
      setCategoryId('')
      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error('Error adding transaction:', error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to add transaction. Please try again.",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      setOpen(isOpen)
      if (!isOpen) {
        setAccountId('')
        setTransactionType('')
        setCategoryId('')
      }
    }}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" /> Add Transaction
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Transaction</DialogTitle>
          <DialogDescription>
            Record a money movement in your account.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="transaction_date">Date</Label>
            <Input
              id="transaction_date"
              name="transaction_date"
              type="date"
              required
              defaultValue={new Date().toISOString().split('T')[0]}
            />
          </div>

          <div>
            <Label htmlFor="account_id">Account</Label>
            <Select value={accountId} onValueChange={setAccountId} required>
              <SelectTrigger>
                <SelectValue placeholder="Select account" />
              </SelectTrigger>
              <SelectContent>
                {accounts.map((account) => (
                  <SelectItem key={account.id} value={account.id}>
                    {account.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="amount_in">Amount In</Label>
              <Input
                id="amount_in"
                name="amount_in"
                type="number"
                step="0.01"
                placeholder="0.00"
              />
            </div>

            <div>
              <Label htmlFor="amount_out">Amount Out</Label>
              <Input
                id="amount_out"
                name="amount_out"
                type="number"
                step="0.01"
                placeholder="0.00"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="transaction_type">Transaction Type</Label>
            <Select
              value={transactionType}
              onValueChange={setTransactionType}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="income">Income</SelectItem>
                <SelectItem value="expense">Expense</SelectItem>
                <SelectItem value="transfer">Transfer</SelectItem>
                <SelectItem value="interest">Interest</SelectItem>
                <SelectItem value="credit_payment">Credit Payment</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {transactionType === 'expense' && (
            <div>
              <Label htmlFor="category_id">Category</Label>
              <Select value={categoryId} onValueChange={setCategoryId} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories
                    .filter((c) => c.type === 'expense')
                    .map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div>
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="e.g., Google One subscription"
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Adding...' : 'Add Transaction'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
