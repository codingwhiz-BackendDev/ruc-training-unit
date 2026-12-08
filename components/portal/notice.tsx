type NoticeProps = {
  notice?: string
  error?: string
}

export function Notice({ notice, error }: NoticeProps) {
  if (!notice && !error) return null

  const isError = Boolean(error)

  return (
    <p
      role={isError ? 'alert' : 'status'}
      className={
        isError
          ? 'rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive'
          : 'rounded-lg border border-success/30 bg-success/10 px-4 py-3 text-sm text-foreground'
      }
    >
      {error ?? notice}
    </p>
  )
}
