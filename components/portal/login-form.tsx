"use client";

import { useActionState, useState } from "react";
import { BookOpen, GraduationCap, type LucideIcon } from "lucide-react";
import { signInAction, type AuthFormState } from "@/app/auth/actions";
import { PasswordInput } from "@/components/portal/password-input";
import { SubmitButton } from "@/components/portal/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type LoginRole = "student" | "teacher";

const ROLE_OPTIONS: {
  value: LoginRole;
  label: string;
  Icon: LucideIcon;
}[] = [
  { value: "student", label: "Student", Icon: GraduationCap },
  { value: "teacher", label: "Teacher", Icon: BookOpen },
];

export function LoginForm() {
  const [state, formAction] = useActionState<AuthFormState, FormData>(
    signInAction,
    undefined,
  );
  const [role, setRole] = useState<LoginRole>("student");

  return (
    <form action={formAction} className="space-y-5">
      <fieldset className="flex flex-col gap-3">
        <legend className="text-sm font-semibold">Sign in as</legend>
        <div className="grid grid-cols-2 gap-2 rounded-xl border border-border bg-muted/40 p-1.5">
          {ROLE_OPTIONS.map(({ value, label, Icon }) => (
            <label
              key={value}
              htmlFor={`login-role-${value}`}
              className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-3 py-3 text-sm font-medium transition-colors focus-within:ring-2 focus-within:ring-ring ${
                role === value
                  ? "border-primary bg-card text-foreground shadow-sm"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <input
                id={`login-role-${value}`}
                type="radio"
                name="role_intent"
                value={value}
                checked={role === value}
                onChange={() => setRole(value)}
                className="sr-only"
              />
              <Icon aria-hidden="true" className="size-4 shrink-0" />
              <span>{label}</span>
            </label>
          ))}
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Choose the role on your account. Portal access is always based on your
          account&apos;s assigned role.
        </p>
      </fieldset>
      <div className="space-y-2">
        <Label htmlFor="email">Email address</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <PasswordInput
          id="password"
          name="password"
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
        Sign in
      </SubmitButton>
    </form>
  );
}
