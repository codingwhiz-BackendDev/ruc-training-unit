import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/portal/auth-shell";
import { SignUpForm } from "@/components/portal/sign-up-form";
import { ROLE_HOME } from "@/lib/portal/constants";
import { getCurrentProfile } from "@/lib/portal/session";

export const metadata = {
  title: "Register | Chapel of Power Training Department",
};

type SignUpPageProps = {
  searchParams: Promise<{ programme?: string }>;
};

export default async function SignUpPage({ searchParams }: SignUpPageProps) {
  const profile = await getCurrentProfile();
  if (profile) redirect(ROLE_HOME[profile.role]);

  const { programme } = await searchParams;

  return (
    <AuthShell
      title="Register"
      description="Choose whether you are joining as a student or teacher, then create your portal account."
    >
      <SignUpForm defaultProgramme={programme} />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already registered?{" "}
        <Link
          href="/auth/login"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
