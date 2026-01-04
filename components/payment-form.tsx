'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { createClient } from '@/lib/supabase/client'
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
import { DollarSign } from 'lucide-react'

interface PaymentFormProps {
  creditId: number
  currentBalance: number
}

const paymentSchema = z.object({
  amount: z.number('Must be a number').positive('Amount must be greater than 0'),
})

type PaymentValues = z.infer<typeof paymentSchema>

export default function PaymentForm({ creditId, currentBalance }: PaymentFormProps) {
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const paymentSchemaWithMax = paymentSchema.refine(
    (data) => data.amount <= currentBalance,
    {
      message: `Amount cannot exceed current balance (${currentBalance.toFixed(2)})`,
      path: ['amount'],
    }
  )

  const form = useForm<PaymentValues>({
    resolver: zodResolver(paymentSchemaWithMax),
    defaultValues: {
      amount: 0,
    },
  })

  async function onSubmit(values: PaymentValues) {
    const supabase = createClient()

    const newBalance = Math.max(0, currentBalance - values.amount)

    const { error } = await supabase
      .from('credits')
      .update({ balance: newBalance })
      .eq('id', creditId)

    if (!error) {
      toast({
        title: 'Payment Recorded',
        description: 'Your payment has been successfully recorded.',
      })
      form.reset()
      setOpen(false)
      router.refresh()
    } else {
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
        if (!isOpen) form.reset()
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="w-full">
          <DollarSign className="h-4 w-4 mr-2" />
          Make Payment
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Make Payment</DialogTitle>
          <DialogDescription>
            Record a payment toward this credit
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                      max={currentBalance}
                      placeholder="0.00"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                    />
                  </FormControl>
                  <p className="text-xs text-muted-foreground">
                    Current balance: {currentBalance.toFixed(2)}
                  </p>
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
                {form.formState.isSubmitting ? 'Processing...' : 'Submit Payment'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
