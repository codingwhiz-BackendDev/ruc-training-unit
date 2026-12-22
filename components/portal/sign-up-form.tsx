"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  BookOpen,
  GraduationCap,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { signUpAction, type AuthFormState } from "@/app/auth/actions";
import { PasswordInput } from "@/components/portal/password-input";
import { SubmitButton } from "@/components/portal/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ACADEMIC_LEVELS,
  GENDERS,
  PROGRAMME_IDS,
  PROGRAMME_LABELS,
  PROGRAMME_PREREQUISITES,
  isOneOf,
} from "@/lib/portal/constants";
import { selectClassName } from "@/lib/portal/ui";

type SignUpFormProps = {
  defaultProgramme?: string;
};

type SignUpRole = "student" | "teacher";

const ROLE_OPTIONS: {
  value: SignUpRole;
  label: string;
  description: string;
  Icon: LucideIcon;
}[] = [
  {
    value: "student",
    label: "Student",
    description: "Join a training programme and be placed in a class.",
    Icon: GraduationCap,
  },
  {
    value: "teacher",
    label: "Teacher",
    description: "Request teaching access, subject to administrator review.",
    Icon: BookOpen,
  },
];

export function SignUpForm({ defaultProgramme }: SignUpFormProps) {
  const [state, formAction] = useActionState<AuthFormState, FormData>(
    signUpAction,
    undefined,
  );
  const [role, setRole] = useState<SignUpRole>("student");
  const [programme, setProgramme] = useState<string>(
    isOneOf(PROGRAMME_IDS, defaultProgramme ?? "") ? (defaultProgramme ?? "") : "",
  );

  return (
    <form action={formAction} className="space-y-7">
      <fieldset className="space-y-3">
        <legend className="mb-3 text-sm font-semibold">
          I am registering as a...
        </legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {ROLE_OPTIONS.map(({ value, label, description, Icon }) => (
            <label
              key={value}
              htmlFor={`role-${value}`}
              className={`flex cursor-pointer gap-3 rounded-xl border p-4 transition-colors ${
                role === value
                  ? "border-primary bg-primary/5 ring-1 ring-primary"
                  : "border-border bg-background hover:border-primary/50"
              } focus-within:ring-2 focus-within:ring-ring`}
            >
              <input
                id={`role-${value}`}
                type="radio"
                name="role"
                value={value}
                checked={role === value}
                onChange={() => setRole(value)}
                className="sr-only"
              />
              <Icon
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0 text-primary"
              />
              <span className="space-y-1">
                <span className="block text-sm font-semibold">{label}</span>
                <span className="block text-xs leading-relaxed text-muted-foreground">
                  {description}
                </span>
              </span>
            </label>
          ))}
        </div>
        <div className="flex gap-3 rounded-xl border border-border bg-muted/50 p-4">
          <ShieldCheck
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-muted-foreground"
          />
          <p className="text-xs leading-relaxed text-muted-foreground">
            <span className="font-semibold text-foreground">
              Need an admin account?
            </span>{" "}
            Administrators do not register here. They sign in with the access
            password on the{" "}
            <Link
              href="/auth/admin"
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              administrator sign-in page
            </Link>
            .
          </p>
        </div>
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-1 text-sm font-semibold sm:col-span-2">
          Your details
        </legend>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="full_name">Full name</Label>
          <Input
            id="full_name"
            name="full_name"
            autoComplete="name"
            required
            maxLength={120}
          />
        </div>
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
          <Label htmlFor="confirm_email">Confirm email address</Label>
          <Input
            id="confirm_email"
            name="confirm_email"
            type="email"
            autoComplete="email"
            required
          />
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground sm:col-span-2">
          Check carefully that both email addresses are correct. Your account
          details and sign-in access are tied to this address.
        </p>

        {role === "student" ? (
          <>
            <div className="space-y-2">
              <Label htmlFor="matric_no">Matric number (optional)</Label>
              <Input id="matric_no" name="matric_no" maxLength={30} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="gender">Gender (optional)</Label>
              <select
                id="gender"
                name="gender"
                defaultValue=""
                className={selectClassName}
              >
                <option value="">Prefer not to say</option>
                {GENDERS.map((gender) => (
                  <option key={gender} value={gender}>
                    {gender[0].toUpperCase() + gender.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="department">Department (optional)</Label>
              <Input id="department" name="department" maxLength={120} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="faculty">Faculty (optional)</Label>
              <Input id="faculty" name="faculty" maxLength={120} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="academic_level">University level</Label>
              <select
                id="academic_level"
                name="academic_level"
                required
                defaultValue=""
                className={selectClassName}
              >
                <option value="" disabled>
                  Select your university level
                </option>
                {ACADEMIC_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {`${level} Level`}
                  </option>
                ))}
              </select>
            </div>
          </>
        ) : null}
      </fieldset>

      {role === "teacher" ? (
        <p className="rounded-lg border border-border bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
          Teacher access is reviewed by an administrator. Your account will open
          in the teacher portal after registration, where you can request a
          class assignment.
        </p>
      ) : null}

      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold">
          {role === "student"
            ? "Choose your training programme"
            : "Programme you will support (optional)"}
        </legend>
        <div className="space-y-2">
          <Label htmlFor="programme">
            {role === "student" ? "Training programme" : "Programme"}
          </Label>
          <select
            id="programme"
            name="programme"
            required={role === "student"}
            value={programme}
            onChange={(event) => setProgramme(event.target.value)}
            className={selectClassName}
          >
            <option value="" disabled={role === "student"}>
              Select a programme
            </option>
            {PROGRAMME_IDS.map((id) => (
              <option key={id} value={id}>
                {PROGRAMME_LABELS[id]}
              </option>
            ))}
          </select>
          {isOneOf(PROGRAMME_IDS, programme) ? (
            <p className="rounded-lg border border-border bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
              <strong className="text-foreground">Prerequisite:</strong>{" "}
              {PROGRAMME_PREREQUISITES[programme]}
            </p>
          ) : null}
        </div>
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-1 text-sm font-semibold sm:col-span-2">
          Create a secure password
        </legend>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            required
            aria-describedby="password-hint"
          />
          <p id="password-hint" className="text-xs text-muted-foreground">
            At least 8 characters.
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirm_password">Confirm password</Label>
          <PasswordInput
            id="confirm_password"
            name="confirm_password"
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            required
          />
        </div>
      </fieldset>

      {state?.error ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}

      <SubmitButton className="w-full" pendingLabel="Creating your account...">
        {role === "student"
          ? "Create student account"
          : "Create account to apply as a teacher"}
      </SubmitButton>
    </form>
  );
}
