'use client'

import type { ComponentProps } from 'react'
import { useFormStatus } from 'react-dom'
import { Button } from '@/components/ui/button'

type SubmitButtonProps = Omit<ComponentProps<typeof Button>, 'type'> & {
  pendingLabel?: string
}

export function SubmitButton({ children, pendingLabel, disabled, ...props }: SubmitButtonProps) {
  const { pending } = useFormStatus()
  const isDisabled = pending || disabled

  return (
    <Button type="submit" disabled={isDisabled} aria-disabled={isDisabled} {...props}>
      {pending && pendingLabel ? pendingLabel : children}
    </Button>
  )
}
