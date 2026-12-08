import { SiteHeader } from '@/components/portal/site-header'
import { requireRole } from '@/lib/portal/session'

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await requireRole('admin')

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10">{children}</main>
    </div>
  )
}
