'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Plus } from 'lucide-react'

export default function CreditForm() {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [name, setName] = useState('')
  const [type, setType] = useState('loan')
  const [principal, setPrincipal] = useState('')
  const [balance, setBalance] = useState('')
  const [interestRate, setInterestRate] = useState('')
  const [minimumPayment, setMinimumPayment] = useState('')
  const [dueDate, setDueDate] = useState('')

  const router = useRouter()
  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase.from('credits').insert({
      user_id: user.id,
      name,
      type,
      principal: parseFloat(principal),
      balance: parseFloat(balance || principal),
      interest_rate: interestRate ? parseFloat(interestRate) : 0,
      minimum_payment: minimumPayment ? parseFloat(minimumPayment) : null,
      due_date: dueDate || null,
    })

    if (!error) {
      setOpen(false)
      setName('')
      setType('loan')
      setPrincipal('')
      setBalance('')
      setInterestRate('')
      setMinimumPayment('')
      setDueDate('')
      router.refresh()
    }

    setLoading(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Credit
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Credit/Loan</DialogTitle>
          <DialogDescription>
            Track a new loan, credit card, or mortgage
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              type="text"
              placeholder="e.g., Car Loan"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Type</Label>
            <Select value={type} onValueChange={setType} required>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="loan">Loan</SelectItem>
                <SelectItem value="credit_card">Credit Card</SelectItem>
                <SelectItem value="mortgage">Mortgage</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="principal">Principal Amount</Label>
            <Input
              id="principal"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={principal}
              onChange={(e) => setPrincipal(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="balance">Current Balance (optional)</Label>
            <Input
              id="balance"
              type="number"
              step="0.01"
              min="0"
              placeholder="Same as principal"
              value={balance}
              onChange={(e) => setBalance(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="interest">Interest Rate % (optional)</Label>
            <Input
              id="interest"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={interestRate}
              onChange={(e) => setInterestRate(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="minPayment">Minimum Payment (optional)</Label>
            <Input
              id="minPayment"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={minimumPayment}
              onChange={(e) => setMinimumPayment(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="due">Due Date (optional)</Label>
            <Input
              id="due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Adding...' : 'Add Credit'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
