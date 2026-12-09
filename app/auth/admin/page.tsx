import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminSignInForm } from "@/components/portal/admin-sign-in-form";
import { AuthShell } from "@/components/portal/auth-shell";
import { ROLE_HOME } from "@/lib/portal/constants";
import { getCurrentProfile } from "@/lib/portal/session";

export const metadata = {
  title: "Administrator sign in | Chapel of Power Training Department",
};

export default async function AdminSignInPage() {
  const profile = await getCurrentProfile();
  if (profile) redirect(ROLE_HOME[profile.role]);

  return (
    <AuthShell
      title="Administrator sign in"
      description="Enter the administrator access password to open the admin dashboard."
    >
      <AdminSignInForm />
      <p className="mt-4 text-center text-xs leading-5 text-muted-foreground">
        Administrator access is provisioned by the portal owner. If the site
        says no administrator is set up, an authenticated Supabase user still
        needs a row in <code className="font-mono">profiles</code> with the
        <code className="ml-1 font-mono">admin</code> role.
      </p>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Not an administrator?{" "}
        <Link
          href="/auth/login"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Sign in as a student or teacher
        </Link>
      </p>
    </AuthShell>
  );
}
