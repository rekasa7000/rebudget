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

export function FinancialGoalForm({ accounts }: { accounts: Account[] }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [accountId, setAccountId] = useState<string>('')
  const [formulaType, setFormulaType] = useState('')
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

    if (!formulaType) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please select formula type.",
      })
      setLoading(false)
      return
    }

    try {
      const { error } = await supabase.from('financial_goals').insert({
        user_id: user.id,
        account_id: accountId,
        goal_name: formData.get('goal_name') as string,
        formula_type: formulaType,
        parameter: Number(formData.get('parameter')),
        description: formData.get('description') as string || null,
      })

      if (error) throw error

      toast({
        title: "Goal Created",
        description: "Your financial goal has been successfully created.",
      })
      e.currentTarget.reset()
      setAccountId('')
      setFormulaType('')
      setOpen(false)
      router.refresh()
    } catch (error) {
      console.error('Error creating goal:', error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to create goal. Please try again.",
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
        setFormulaType('')
      }
    }}>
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
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="goal_name">Goal Name</Label>
            <Input
              id="goal_name"
              name="goal_name"
              placeholder="e.g., Emergency Fund, Hawaii Trip"
              required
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

          <div>
            <Label htmlFor="formula_type">Formula Type</Label>
            <Select value={formulaType} onValueChange={setFormulaType} required>
              <SelectTrigger>
                <SelectValue placeholder="Select formula" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="salary_based">Salary Based (× monthly income)</SelectItem>
                <SelectItem value="expense_based">Expense Based (× monthly expenses)</SelectItem>
                <SelectItem value="fixed_amount">Fixed Amount</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="parameter">
              {formulaType === 'fixed_amount'
                ? 'Target Amount'
                : 'Multiplier'}
            </Label>
            <Input
              id="parameter"
              name="parameter"
              type="number"
              step="0.01"
              placeholder={
                formulaType === 'fixed_amount'
                  ? 'e.g., 120000'
                  : 'e.g., 6 for 6× income/expenses'
              }
              required
            />
          </div>

          <div>
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="e.g., Save 6 months of expenses for emergencies"
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Creating...' : 'Create Goal'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
