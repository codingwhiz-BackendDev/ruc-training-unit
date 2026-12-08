import type { ReactNode } from 'react'
import { SiteHeader } from './site-header'

type AuthShellProps = {
  title: string
  description: string
  children: ReactNode
}

export function AuthShell({ title, description, children }: AuthShellProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-2 text-center">
            <h1 className="text-3xl font-semibold">{title}</h1>
            <p className="text-pretty text-muted-foreground">{description}</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">{children}</div>
        </div>
      </main>
    </div>
  )
}
