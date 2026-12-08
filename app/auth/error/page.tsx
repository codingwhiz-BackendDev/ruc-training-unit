import Link from 'next/link'
import { AuthShell } from '@/components/portal/auth-shell'
import { buttonVariants } from '@/components/ui/button'

export const metadata = { title: 'Something went wrong | Training Portal' }

export default function AuthErrorPage() {
  return (
    <AuthShell title="We could not complete that step" description="The link may have expired, or your account needs attention.">
      <div className="space-y-3">
        <Link href="/auth/login" className={buttonVariants({ className: 'w-full' })}>
          Sign in again
        </Link>
        <p className="text-center text-sm text-muted-foreground">
          If this continues, contact the Training Department.
        </p>
      </div>
    </AuthShell>
  )
}
