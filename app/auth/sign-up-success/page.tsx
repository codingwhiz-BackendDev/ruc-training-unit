import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/portal/auth-shell";
import { buttonVariants } from "@/components/ui/button";

export const metadata = { title: "Account ready | Training Portal" };

type SignUpSuccessPageProps = {
  searchParams: Promise<{ intent?: string }>;
};

export default async function SignUpSuccessPage({
  searchParams,
}: SignUpSuccessPageProps) {
  const { intent } = await searchParams;

  // Keep old bookmarked success links useful while signup now redirects
  // directly to the correct portal.
  if (intent === "teacher") redirect("/teacher");
  redirect("/student");

  return (
    <AuthShell
      title="Account ready"
      description="Your account is ready to use."
    >
      <Link
        href="/auth/login"
        className={buttonVariants({ className: "w-full" })}
      >
        Go to sign in
      </Link>
    </AuthShell>
  );
}
