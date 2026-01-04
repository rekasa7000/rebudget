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
import { Settings } from 'lucide-react'

interface Account {
  id: string
  name: string
  account_type: string
}

const allocationRuleSchema = z.object({
  account_id: z.string().min(1, 'Please select an account'),
  allocation_percentage: z.coerce
    .number({
      required_error: 'Allocation percentage is required',
      invalid_type_error: 'Must be a number',
    })
    .min(0, 'Must be at least 0')
    .max(100, 'Must be at most 100'),
  purpose: z.string().optional(),
})

type AllocationRuleValues = z.infer<typeof allocationRuleSchema>

export function AllocationRuleForm({ accounts }: { accounts: Account[] }) {
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const form = useForm<AllocationRuleValues>({
    resolver: zodResolver(allocationRuleSchema),
    defaultValues: {
      account_id: '',
      allocation_percentage: 0,
      purpose: '',
    },
  })

  async function onSubmit(values: AllocationRuleValues) {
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

    const { error } = await supabase.from('allocation_rules').insert({
      user_id: user.id,
      account_id: values.account_id,
      allocation_percentage: values.allocation_percentage,
      purpose: values.purpose || null,
    })

    if (!error) {
      toast({
        title: 'Allocation Rule Added',
        description: 'The allocation rule has been successfully added.',
      })
      form.reset()
      setOpen(false)
      router.refresh()
    } else {
      if (error.code === '23505') {
        toast({
          variant: 'destructive',
          title: 'Duplicate Entry',
          description: 'Allocation rule for this account already exists.',
        })
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: error.message,
        })
      }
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
        <Button variant="outline">
          <Settings className="mr-2 h-4 w-4" /> Set Allocation
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Allocation Rule</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
              name="allocation_percentage"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Allocation Percentage</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      placeholder="e.g., 50 for 50%"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="purpose"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Purpose (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., Daily expenses, Savings, etc."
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
              {form.formState.isSubmitting ? 'Adding...' : 'Add Allocation Rule'}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
