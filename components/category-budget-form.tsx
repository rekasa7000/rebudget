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
import { Plus } from 'lucide-react'

interface Category {
  id: string
  name: string
}

const categoryBudgetSchema = z.object({
  category_id: z.string().min(1, 'Please select a category'),
  budget_percentage: z.coerce
    .number({
      required_error: 'Budget percentage is required',
      invalid_type_error: 'Must be a number',
    })
    .min(0, 'Must be at least 0')
    .max(100, 'Must be at most 100'),
})

type CategoryBudgetValues = z.infer<typeof categoryBudgetSchema>

export function CategoryBudgetForm({ categories }: { categories: Category[] }) {
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const form = useForm<CategoryBudgetValues>({
    resolver: zodResolver(categoryBudgetSchema),
    defaultValues: {
      category_id: '',
      budget_percentage: 0,
    },
  })

  async function onSubmit(values: CategoryBudgetValues) {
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
      const { error } = await supabase.from('category_budgets').insert({
        user_id: user.id,
        category_id: values.category_id,
        budget_percentage: values.budget_percentage,
      })

      if (error) throw error

      toast({
        title: 'Budget Rule Added',
        description: 'The category budget has been successfully created.',
      })
      form.reset()
      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error('Error creating budget:', error)
      if (error && typeof error === 'object' && 'code' in error && error.code === '23505') {
        toast({
          variant: 'destructive',
          title: 'Duplicate Entry',
          description: 'Budget rule for this category already exists.',
        })
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Failed to create budget. Please try again.',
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
        <Button>
          <Plus className="mr-2 h-4 w-4" /> Add Budget
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Category Budget</DialogTitle>
          <DialogDescription>
            Set a budget for a category as a percentage of your monthly income.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                      {categories.map((category) => (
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

            <FormField
              control={form.control}
              name="budget_percentage"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Budget Percentage of Monthly Income</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      placeholder="e.g., 30 for 30%"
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
              {form.formState.isSubmitting ? 'Creating...' : 'Create Budget Rule'}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
