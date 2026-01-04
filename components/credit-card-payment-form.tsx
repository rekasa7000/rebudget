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
import { createClient } from '@/lib/supabase/client'
import { CreditCard } from 'lucide-react'

interface Account {
  id: string
  name: string
  account_type: string
}

interface CreditCardPaymentFormProps {
  accounts: Account[]
}

const paymentSchema = z.object({
  from_account_id: z.string().min(1, 'Please select payment source'),
  to_credit_card_id: z.string().min(1, 'Please select credit card'),
  amount: z.number().positive('Amount must be greater than 0'),
  transaction_date: z.string().min(1, 'Date is required'),
  description: z.string().optional(),
})

type PaymentValues = z.infer<typeof paymentSchema>

export function CreditCardPaymentForm({ accounts }: CreditCardPaymentFormProps) {
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const form = useForm<PaymentValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      from_account_id: '',
      to_credit_card_id: '',
      amount: 0,
      transaction_date: new Date().toISOString().split('T')[0],
      description: '',
    },
  })

  // Filter accounts
  const creditCards = accounts.filter((a) => a.account_type === 'credit_card')
  const paymentAccounts = accounts.filter((a) => a.account_type !== 'credit_card')

  async function onSubmit(values: PaymentValues) {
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
      // Create TWO transactions for the transfer:
      // 1. Money OUT of payment account (bank/wallet)
      // 2. Money IN to credit card (payment)

      const transactions = [
        {
          user_id: user.id,
          account_id: values.from_account_id,
          transaction_date: values.transaction_date,
          amount_in: 0,
          amount_out: values.amount,
          transaction_type: 'transfer',
          category_id: null,
          description: `Credit card payment${values.description ? ': ' + values.description : ''}`,
        },
        {
          user_id: user.id,
          account_id: values.to_credit_card_id,
          transaction_date: values.transaction_date,
          amount_in: values.amount,
          amount_out: 0,
          transaction_type: 'credit_payment',
          category_id: null,
          description: `Payment received${values.description ? ': ' + values.description : ''}`,
        },
      ]

      const { error } = await supabase.from('account_transactions').insert(transactions)

      if (error) throw error

      toast({
        title: 'Payment Recorded',
        description: `₱${values.amount.toFixed(2)} payment has been successfully recorded.`,
      })
      form.reset({
        from_account_id: '',
        to_credit_card_id: '',
        amount: 0,
        transaction_date: new Date().toISOString().split('T')[0],
        description: '',
      })
      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error('Error recording payment:', error)
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to record payment. Please try again.',
      })
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        setOpen(isOpen)
        if (!isOpen) {
          form.reset({
            from_account_id: '',
            to_credit_card_id: '',
            amount: 0,
            transaction_date: new Date().toISOString().split('T')[0],
            description: '',
          })
        }
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline">
          <CreditCard className="mr-2 h-4 w-4" /> Pay Credit Card
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Pay Credit Card</DialogTitle>
          <DialogDescription>
            Transfer money from your account to pay credit card bill
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="from_account_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pay From (Bank/Wallet)</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select account to pay from" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {paymentAccounts.map((account) => (
                        <SelectItem key={account.id} value={account.id}>
                          {account.name} ({account.account_type})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="to_credit_card_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pay To (Credit Card)</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select credit card" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {creditCards.map((card) => (
                        <SelectItem key={card.id} value={card.id}>
                          {card.name}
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
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Payment Amount</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        min="0.01"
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
                name="transaction_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Payment Date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., Monthly statement payment"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'Recording...' : 'Record Payment'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
