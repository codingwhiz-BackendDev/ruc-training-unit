import { SiteHeader } from '@/components/portal/site-header'
import { requireRole } from '@/lib/portal/session'

export default async function StudentLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await requireRole('student')

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">{children}</main>
    </div>
  )
}
