import Link from "next/link";
import { AuthShell } from "@/components/portal/auth-shell";
import { buttonVariants } from "@/components/ui/button";

export const metadata = { title: "Check your email | Training Portal" };

type SignUpSuccessPageProps = {
  searchParams: Promise<{ intent?: string }>;
};

export default async function SignUpSuccessPage({
  searchParams,
}: SignUpSuccessPageProps) {
  const { intent } = await searchParams;
  const teacherIntent = intent === "teacher";

  return (
    <AuthShell
      title="Check your email"
      description="We have sent you a confirmation link."
    >
      <div className="space-y-6 text-center">
        <p className="text-pretty text-muted-foreground">
          Open the link to activate your account.{" "}
          {teacherIntent
            ? "Then sign in to your student dashboard and submit a teacher application. An administrator will review it before teacher access is granted."
            : "Your class, teacher and venue appear on your dashboard as soon as your email is confirmed."}
        </p>
        <Link
          href="/auth/login"
          className={buttonVariants({
            variant: "outline",
            className: "w-full",
          })}
        >
          Go to sign in
        </Link>
      </div>
    </AuthShell>
  );
}
