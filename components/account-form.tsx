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
import { Plus } from 'lucide-react'

export function AccountForm() {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [accountType, setAccountType] = useState<string>('')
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
        description: "You must be logged in to add an account.",
      })
      setLoading(false)
      return
    }

    if (!accountType) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please select an account type.",
      })
      setLoading(false)
      return
    }

    const interestRateValue = formData.get('interest_rate') as string
    const creditLimitValue = formData.get('credit_limit') as string

    const accountData = {
      user_id: user.id,
      name: formData.get('name') as string,
      account_type: accountType,
      interest_rate: interestRateValue && interestRateValue.trim() !== '' ? Number(interestRateValue) : 0,
      starting_balance: Number(formData.get('starting_balance')),
      credit_limit: accountType === 'credit_card' && creditLimitValue && creditLimitValue.trim() !== '' ? Number(creditLimitValue) : null,
    }

    console.log('Attempting to insert account:', accountData)

    try {
      const { error } = await supabase.from('accounts').insert(accountData)

      if (error) {
        console.error('Supabase error:', error)
        toast({
          variant: "destructive",
          title: "Error Adding Account",
          description: `${error.message}${error.details ? `\n${error.details}` : ''}${error.hint ? `\n${error.hint}` : ''}`,
        })
      } else {
        toast({
          title: "Account Added",
          description: "Your account has been successfully added.",
        })
        e.currentTarget.reset()
        setAccountType('')
        setOpen(false)
        router.refresh()
      }
    } catch (err) {
      console.error('Unexpected error:', err)
      toast({
        variant: "destructive",
        title: "Unexpected Error",
        description: err instanceof Error ? err.message : String(err),
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      setOpen(isOpen)
      if (!isOpen) setAccountType('') // Reset on close
    }}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" /> Add Account
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Account</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Account Name</Label>
            <Input
              id="name"
              name="name"
              placeholder="Maya, GoTyme, Seabank, etc."
              required
            />
          </div>

          <div>
            <Label htmlFor="account_type">Account Type</Label>
            <Select value={accountType} onValueChange={setAccountType} required>
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="bank">Bank Account</SelectItem>
                <SelectItem value="wallet">E-Wallet</SelectItem>
                <SelectItem value="cash">Cash</SelectItem>
                <SelectItem value="credit_card">Credit Card</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="starting_balance">Starting Balance</Label>
            <Input
              id="starting_balance"
              name="starting_balance"
              type="number"
              step="0.01"
              placeholder="0.00"
              required
            />
          </div>

          <div>
            <Label htmlFor="interest_rate">Interest Rate (%) - Optional</Label>
            <Input
              id="interest_rate"
              name="interest_rate"
              type="number"
              step="0.01"
              placeholder="0.00"
            />
          </div>

          <div>
            <Label htmlFor="credit_limit">Credit Limit (for credit cards) - Optional</Label>
            <Input
              id="credit_limit"
              name="credit_limit"
              type="number"
              step="0.01"
              placeholder="0.00"
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Adding...' : 'Add Account'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
