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
import { createClient } from '@/lib/supabase/client'
import { Plus } from 'lucide-react'

interface Category {
  id: string
  name: string
}

export function CategoryBudgetForm({ categories }: { categories: Category[] }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [categoryId, setCategoryId] = useState<string>('')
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

    if (!categoryId) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please select a category.",
      })
      setLoading(false)
      return
    }

    try {
      const { error } = await supabase.from('category_budgets').insert({
        user_id: user.id,
        category_id: categoryId,
        budget_percentage: Number(formData.get('budget_percentage')),
      })

      if (error) throw error

      toast({
        title: "Budget Rule Added",
        description: "The category budget has been successfully created.",
      })
      e.currentTarget.reset()
      setCategoryId('')
      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error('Error creating budget:', error)
      if (error && typeof error === 'object' && 'code' in error && error.code === '23505') {
        toast({
          variant: "destructive",
          title: "Duplicate Entry",
          description: "Budget rule for this category already exists.",
        })
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to create budget. Please try again.",
        })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      setOpen(isOpen)
      if (!isOpen) setCategoryId('')
    }}>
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
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="category_id">Category</Label>
            <Select value={categoryId} onValueChange={setCategoryId} required>
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="budget_percentage">Budget Percentage of Monthly Income</Label>
            <Input
              id="budget_percentage"
              name="budget_percentage"
              type="number"
              step="0.01"
              min="0"
              max="100"
              placeholder="e.g., 30 for 30%"
              required
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Creating...' : 'Create Budget Rule'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
