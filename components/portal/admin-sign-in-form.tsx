"use client";

import { useActionState } from "react";
import { adminSignInAction, type AuthFormState } from "@/app/auth/actions";
import { PasswordInput } from "@/components/portal/password-input";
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
        <Label htmlFor="username">Administrator username</Label>
        <Input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          minLength={3}
          maxLength={40}
          pattern="[A-Za-z0-9][A-Za-z0-9._-]{2,39}"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <PasswordInput
          id="password"
          name="password"
          autoComplete="current-password"
          minLength={8}
          maxLength={72}
          required
        />
      </div>
      {state?.error ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
      <SubmitButton className="w-full" pendingLabel="Signing in...">
        Create account / sign in
      </SubmitButton>
    </form>
  );
}
