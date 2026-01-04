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
import { createClient } from '@/lib/supabase/client'
import { Plus } from 'lucide-react'

interface AllocationRule {
  id: string
  account_id: string
  allocation_percentage: number
  accounts?: { name: string }
}

const salaryPaymentSchema = z.object({
  payment_date: z.string().min(1, 'Payment date is required'),
  source: z.string().min(1, 'Source is required'),
  net_amount: z.number('Must be a number').positive('Must be greater than 0'),
})

type SalaryPaymentValues = z.infer<typeof salaryPaymentSchema>

export function SalaryPaymentForm({
  allocationRules,
  disabled,
}: {
  allocationRules: AllocationRule[]
  disabled: boolean
}) {
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const form = useForm<SalaryPaymentValues>({
    resolver: zodResolver(salaryPaymentSchema),
    defaultValues: {
      payment_date: new Date().toISOString().split('T')[0],
      source: '',
      net_amount: 0,
    },
  })

  async function onSubmit(values: SalaryPaymentValues) {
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
      const netAmount = values.net_amount

      // 1. Insert salary payment
      const { data: payment, error: paymentError } = await supabase
        .from('salary_payments')
        .insert({
          user_id: user.id,
          payment_date: values.payment_date,
          source: values.source,
          net_amount: netAmount,
        })
        .select()
        .single()

      if (paymentError) throw paymentError

      // 2. Calculate and insert distributions
      const distributions = allocationRules.map((rule) => ({
        salary_payment_id: payment.id,
        account_id: rule.account_id,
        amount: netAmount * (Number(rule.allocation_percentage) / 100),
      }))

      const { data: insertedDistributions, error: distributionError } = await supabase
        .from('salary_distributions')
        .insert(distributions)
        .select()

      if (distributionError) throw distributionError

      // 3. Create transaction entries for each distribution
      const transactions = insertedDistributions.map((dist) => ({
        user_id: user.id,
        account_id: dist.account_id,
        transaction_date: values.payment_date,
        amount_in: dist.amount,
        amount_out: 0,
        transaction_type: 'salary_distribution',
        description: `Salary from ${values.source}`,
        salary_distribution_id: dist.id,
      }))

      const { error: transactionError } = await supabase
        .from('account_transactions')
        .insert(transactions)

      if (transactionError) throw transactionError

      toast({
        title: 'Salary Payment Processed',
        description: 'Your salary has been distributed across accounts.',
      })
      form.reset()
      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error('Error processing salary payment:', error)
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to process salary payment. Please try again.',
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
        <Button disabled={disabled}>
          <Plus className="mr-2 h-4 w-4" /> Add Payment
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Salary Payment</DialogTitle>
          <DialogDescription>
            This will auto-distribute the salary across your accounts based on allocation rules.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="payment_date"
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

            <FormField
              control={form.control}
              name="source"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Source</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Full-time Job, Freelance, etc."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="net_amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Net Amount</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="14707.89"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="bg-muted p-4 rounded-lg space-y-2">
              <p className="text-sm font-medium">Distribution Preview:</p>
              {allocationRules.map((rule) => (
                <div key={rule.id} className="text-sm flex justify-between">
                  <span>{rule.accounts?.name}</span>
                  <span>{rule.allocation_percentage}%</span>
                </div>
              ))}
            </div>

            <Button
              type="submit"
              disabled={form.formState.isSubmitting}
              className="w-full"
            >
              {form.formState.isSubmitting ? 'Processing...' : 'Add Payment & Distribute'}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
