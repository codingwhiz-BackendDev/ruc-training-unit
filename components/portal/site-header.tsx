import Link from 'next/link'
import { signOutAction } from '@/app/auth/actions'
import { Button, buttonVariants } from '@/components/ui/button'
import { ROLE_HOME } from '@/lib/portal/constants'
import { getCurrentProfile } from '@/lib/portal/session'

export async function SiteHeader() {
  const profile = await getCurrentProfile()

  return (
    <header className="border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="font-serif text-lg font-semibold tracking-tight">
          Training Portal
        </Link>
        <nav aria-label="Account" className="flex items-center gap-2">
          {profile ? (
            <>
              <Link href={ROLE_HOME[profile.role]} className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
                Dashboard
              </Link>
              <form action={signOutAction}>
                <Button type="submit" variant="outline" size="sm">
                  Sign out
                </Button>
              </form>
            </>
          ) : (
            <>
              <Link href="/auth/login" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
                Sign in
              </Link>
              <Link href="/auth/sign-up" className={buttonVariants({ size: 'sm' })}>
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
