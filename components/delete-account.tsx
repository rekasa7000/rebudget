'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'
import { Trash2 } from 'lucide-react'

export function DeleteAccount({
  accountId,
  accountName,
}: {
  accountId: string
  accountName: string
}) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleDelete() {
    if (!confirm(`Are you sure you want to delete ${accountName}? This will also delete all transactions for this account.`)) {
      return
    }

    setLoading(true)
    const supabase = createClient()

    const { error } = await supabase.from('accounts').delete().eq('id', accountId)

    setLoading(false)

    if (!error) {
      router.refresh()
    }
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleDelete}
      disabled={loading}
    >
      <Trash2 className="h-4 w-4 text-red-600" />
    </Button>
  )
}
