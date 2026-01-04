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
import { createClient } from '@/lib/supabase/client'
import { Plus } from 'lucide-react'

interface AllocationRule {
  id: string
  account_id: string
  allocation_percentage: number
  accounts?: { name: string }
}

export function SalaryPaymentForm({
  allocationRules,
  disabled,
}: {
  allocationRules: AllocationRule[]
  disabled: boolean
}) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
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

    if (!user) return

    try {
      const netAmount = Number(formData.get('net_amount'))

      // 1. Insert salary payment
      const { data: payment, error: paymentError } = await supabase
        .from('salary_payments')
        .insert({
          user_id: user.id,
          payment_date: formData.get('payment_date') as string,
          source: formData.get('source') as string,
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
        transaction_date: formData.get('payment_date') as string,
        amount_in: dist.amount,
        amount_out: 0,
        transaction_type: 'salary_distribution',
        description: `Salary from ${formData.get('source')}`,
        salary_distribution_id: dist.id,
      }))

      const { error: transactionError } = await supabase
        .from('account_transactions')
        .insert(transactions)

      if (transactionError) throw transactionError

      toast({
        title: "Salary Payment Processed",
        description: "Your salary has been distributed across accounts.",
      })
      setOpen(false)
      router.refresh()
      e.currentTarget.reset()
    } catch (error) {
      console.error('Error processing salary payment:', error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to process salary payment. Please try again.",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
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
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="payment_date">Payment Date</Label>
            <Input
              id="payment_date"
              name="payment_date"
              type="date"
              required
              defaultValue={new Date().toISOString().split('T')[0]}
            />
          </div>

          <div>
            <Label htmlFor="source">Source</Label>
            <Input
              id="source"
              name="source"
              placeholder="Full-time Job, Freelance, etc."
              required
            />
          </div>

          <div>
            <Label htmlFor="net_amount">Net Amount</Label>
            <Input
              id="net_amount"
              name="net_amount"
              type="number"
              step="0.01"
              placeholder="14707.89"
              required
            />
          </div>

          <div className="bg-muted p-4 rounded-lg space-y-2">
            <p className="text-sm font-medium">Distribution Preview:</p>
            {allocationRules.map((rule) => (
              <div key={rule.id} className="text-sm flex justify-between">
                <span>{rule.accounts?.name}</span>
                <span>{rule.allocation_percentage}%</span>
              </div>
            ))}
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Processing...' : 'Add Payment & Distribute'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
