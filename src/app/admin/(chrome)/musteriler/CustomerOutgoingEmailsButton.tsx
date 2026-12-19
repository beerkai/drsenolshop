'use client'

import { useState } from 'react'
import { Mail } from 'lucide-react'
import { Button } from '@/components/admin/ui/Button'
import CustomerOutgoingEmailsDrawer from './CustomerOutgoingEmailsDrawer'

interface Props {
  customerName: string
  customerEmail: string
  size?: 'sm' | 'md'
}

export default function CustomerOutgoingEmailsButton({ customerName, customerEmail, size = 'sm' }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        size={size}
        iconLeft={<Mail size={14} strokeWidth={1.75} aria-hidden />}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setOpen(true)
        }}
        aria-haspopup="dialog"
      >
        Giden mailler
      </Button>
      {open && (
        <CustomerOutgoingEmailsDrawer
          customerName={customerName}
          customerEmail={customerEmail}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}