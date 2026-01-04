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

const financialGoalSchema = z.object({
  goal_name: z.string().min(1, 'Goal name is required'),
  account_id: z.string().min(1, 'Please select an account'),
  formula_type: z.enum(['salary_based', 'expense_based', 'fixed_amount'], {
    required_error: 'Please select formula type',
  }),
  parameter: z.coerce.number({
    required_error: 'Parameter is required',
    invalid_type_error: 'Must be a number',
  }).positive('Must be greater than 0'),
  description: z.string().optional(),
})

type FinancialGoalValues = z.infer<typeof financialGoalSchema>

export function FinancialGoalForm({ accounts }: { accounts: Account[] }) {
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const form = useForm<FinancialGoalValues>({
    resolver: zodResolver(financialGoalSchema),
    defaultValues: {
      goal_name: '',
      account_id: '',
      formula_type: undefined,
      parameter: 0,
      description: '',
    },
  })

  const formulaType = form.watch('formula_type')

  async function onSubmit(values: FinancialGoalValues) {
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
      const { error } = await supabase.from('financial_goals').insert({
        user_id: user.id,
        account_id: values.account_id,
        goal_name: values.goal_name,
        formula_type: values.formula_type,
        parameter: values.parameter,
        description: values.description || null,
      })

      if (error) throw error

      toast({
        title: 'Goal Created',
        description: 'Your financial goal has been successfully created.',
      })
      form.reset()
      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error('Error creating goal:', error)
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to create goal. Please try again.',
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
          <Plus className="mr-2 h-4 w-4" /> Add Goal
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Financial Goal</DialogTitle>
          <DialogDescription>
            Create a goal with auto-calculated targets based on your income or expenses.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="goal_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Goal Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., Emergency Fund, Hawaii Trip"
                      {...field}
                    />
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

            <FormField
              control={form.control}
              name="formula_type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Formula Type</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select formula" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="salary_based">Salary Based (× monthly income)</SelectItem>
                      <SelectItem value="expense_based">Expense Based (× monthly expenses)</SelectItem>
                      <SelectItem value="fixed_amount">Fixed Amount</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="parameter"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {formulaType === 'fixed_amount'
                      ? 'Target Amount'
                      : 'Multiplier'}
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder={
                        formulaType === 'fixed_amount'
                          ? 'e.g., 120000'
                          : 'e.g., 6 for 6× income/expenses'
                      }
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., Save 6 months of expenses for emergencies"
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
              {form.formState.isSubmitting ? 'Creating...' : 'Create Goal'}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
