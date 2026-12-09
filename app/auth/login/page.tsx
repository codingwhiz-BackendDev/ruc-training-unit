import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/portal/auth-shell";
import { LoginForm } from "@/components/portal/login-form";
import { ROLE_HOME } from "@/lib/portal/constants";
import { getCurrentProfile } from "@/lib/portal/session";

export const metadata = {
  title: "Sign in | Chapel of Power Training Department",
};

export default async function LoginPage() {
  const profile = await getCurrentProfile();
  if (profile) redirect(ROLE_HOME[profile.role]);

  return (
    <AuthShell
      title="Sign in"
      description="Use the email and password you registered with."
    >
      <LoginForm />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        New to the programmes?{" "}
        <Link
          href="/auth/sign-up"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Register here
        </Link>
      </p>
      <p className="mt-3 text-center text-sm text-muted-foreground">
        Administrator?{" "}
        <Link
          href="/auth/admin"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Use the access password
        </Link>
      </p>
    </AuthShell>
  );
}
