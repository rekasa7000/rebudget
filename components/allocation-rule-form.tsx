'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import {
  Dialog,
  DialogContent,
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
import { Settings } from 'lucide-react'

interface Account {
  id: string
  name: string
  account_type: string
}

export function AllocationRuleForm({ accounts }: { accounts: Account[] }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [accountId, setAccountId] = useState<string>('')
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

    const { error } = await supabase.from('allocation_rules').insert({
      user_id: user.id,
      account_id: accountId,
      allocation_percentage: Number(formData.get('allocation_percentage')),
      purpose: formData.get('purpose') as string || null,
    })

    setLoading(false)

    if (!error) {
      toast({
        title: "Allocation Rule Added",
        description: "The allocation rule has been successfully added.",
      })
      e.currentTarget.reset()
      setAccountId('')
      setOpen(false)
      router.refresh()
    } else {
      if (error.code === '23505') {
        toast({
          variant: "destructive",
          title: "Duplicate Entry",
          description: "Allocation rule for this account already exists.",
        })
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: error.message,
        })
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      setOpen(isOpen)
      if (!isOpen) setAccountId('')
    }}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Settings className="mr-2 h-4 w-4" /> Set Allocation
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Allocation Rule</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="account_id">Account</Label>
            <Select value={accountId} onValueChange={setAccountId} required>
              <SelectTrigger>
                <SelectValue placeholder="Select account" />
              </SelectTrigger>
              <SelectContent>
                {accounts.map((account) => (
                  <SelectItem key={account.id} value={account.id}>
                    {account.name} ({account.account_type})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="allocation_percentage">Allocation Percentage</Label>
            <Input
              id="allocation_percentage"
              name="allocation_percentage"
              type="number"
              step="0.01"
              min="0"
              max="100"
              placeholder="e.g., 50 for 50%"
              required
            />
          </div>

          <div>
            <Label htmlFor="purpose">Purpose (Optional)</Label>
            <Input
              id="purpose"
              name="purpose"
              placeholder="e.g., Daily expenses, Savings, etc."
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Adding...' : 'Add Allocation Rule'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
