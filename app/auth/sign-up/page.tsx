import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/portal/auth-shell";
import { SignUpForm } from "@/components/portal/sign-up-form";
import type { SignUpClassOption } from "@/components/portal/sign-up-form";
import { ROLE_HOME } from "@/lib/portal/constants";
import { getCurrentProfile } from "@/lib/portal/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { supabaseServiceRoleKey, supabaseUrl } from "@/lib/supabase/env";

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
  let classes: SignUpClassOption[] = [];
  let classListError: string | undefined;

  if (!supabaseUrl || !supabaseServiceRoleKey) {
    classListError =
      "Teacher registration is unavailable until the portal is fully configured.";
  } else {
    const { data, error } = await createAdminClient()
      .from("classes")
      .select("id, name, programme_id")
      .eq("is_active", true)
      .order("programme_id")
      .order("name");
    if (error) {
      console.error("Unable to load active classes for signup.", error);
      classListError =
        "The class list could not be loaded. Please try again later.";
    } else {
      classes = (data ?? []) as SignUpClassOption[];
    }
  }

  return (
    <AuthShell
      title="Register"
      description="Choose whether you are joining as a student or teacher, then create your portal account."
    >
      <SignUpForm
        classes={classes}
        classListError={classListError}
        defaultProgramme={programme}
      />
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
