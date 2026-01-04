'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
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

const accountTransactionSchema = z.object({
  transaction_date: z.string().min(1, 'Transaction date is required'),
  account_id: z.string().min(1, 'Please select an account'),
  amount_in: z.number(),
  amount_out: z.number(),
  transaction_type: z.enum(['income', 'expense', 'transfer', 'interest', 'credit_payment'], 'Please select transaction type'),
  category_id: z.string().optional(),
  description: z.string().optional(),
}).refine(
  (data) => {
    const hasAmountIn = data.amount_in > 0
    const hasAmountOut = data.amount_out > 0
    return (hasAmountIn && !hasAmountOut) || (!hasAmountIn && hasAmountOut)
  },
  {
    message: 'Please enter either Amount In or Amount Out, not both',
    path: ['amount_in'],
  }
).refine(
  (data) => {
    if (data.transaction_type === 'expense' && !data.category_id) {
      return false
    }
    return true
  },
  {
    message: 'Category is required for expenses',
    path: ['category_id'],
  }
)

type AccountTransactionValues = z.infer<typeof accountTransactionSchema>

export function AccountTransactionForm({
  accounts,
  categories,
}: {
  accounts: Account[]
  categories: Category[]
}) {
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const form = useForm<AccountTransactionValues>({
    resolver: zodResolver(accountTransactionSchema),
    defaultValues: {
      transaction_date: new Date().toISOString().split('T')[0],
      account_id: '',
      amount_in: 0,
      amount_out: 0,
      transaction_type: undefined,
      category_id: '',
      description: '',
    },
  })

  const transactionType = form.watch('transaction_type')

  async function onSubmit(values: AccountTransactionValues) {
    const supabase = createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'You must be logged in.',
      })
      return
    }

    try {
      const { error } = await supabase.from('account_transactions').insert({
        user_id: user.id,
        account_id: values.account_id,
        transaction_date: values.transaction_date,
        amount_in: values.amount_in,
        amount_out: values.amount_out,
        transaction_type: values.transaction_type,
        category_id: values.category_id || null,
        description: values.description || null,
      })

      if (error) throw error

      toast({
        title: 'Transaction Added',
        description: 'Your transaction has been successfully recorded.',
      })
      form.reset()
      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error('Error adding transaction:', error)
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to add transaction. Please try again.',
      })
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        setOpen(isOpen)
        if (!isOpen) form.reset()
      }}
    >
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
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="transaction_date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="account_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Account</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select account" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {accounts.map((account) => (
                        <SelectItem key={account.id} value={account.id}>
                          {account.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="amount_in"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amount In</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="amount_out"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amount Out</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="transaction_type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Transaction Type</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="income">Income</SelectItem>
                      <SelectItem value="expense">Expense</SelectItem>
                      <SelectItem value="transfer">Transfer</SelectItem>
                      <SelectItem value="interest">Interest</SelectItem>
                      <SelectItem value="credit_payment">Credit Payment</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {transactionType === 'expense' && (
              <FormField
                control={form.control}
                name="category_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                      </FormControl>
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
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., Google One subscription"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              disabled={form.formState.isSubmitting}
              className="w-full"
            >
              {form.formState.isSubmitting ? 'Adding...' : 'Add Transaction'}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
