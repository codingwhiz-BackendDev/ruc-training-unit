"use client";

import { useActionState } from "react";
import { adminSignInAction, type AuthFormState } from "@/app/auth/actions";
import { SubmitButton } from "@/components/portal/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AdminSignInForm() {
  const [state, formAction] = useActionState<AuthFormState, FormData>(
    adminSignInAction,
    undefined,
  );

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="password">Administrator access password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>
      {state?.error ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
      <SubmitButton className="w-full" pendingLabel="Signing in...">
        Sign in as administrator
      </SubmitButton>
    </form>
  );
}
