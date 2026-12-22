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
  REQUIRED_CERTIFICATE_PROGRAMMES,
  isOneOf,
} from "@/lib/portal/constants";
import { APPOINTMENT_ROLE_LABELS } from "@/lib/portal/labels";
import { selectClassName } from "@/lib/portal/ui";

export type SignUpClassOption = {
  id: string;
  name: string;
  programme_id: (typeof PROGRAMME_IDS)[number];
};

type SignUpFormProps = {
  classes: SignUpClassOption[];
  classListError?: string;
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
    description: "Choose a class and request an appointment for admin review.",
    Icon: BookOpen,
  },
];

export function SignUpForm({
  classes,
  classListError,
  defaultProgramme,
}: SignUpFormProps) {
  const [state, formAction] = useActionState<AuthFormState, FormData>(
    signUpAction,
    undefined,
  );
  const [role, setRole] = useState<SignUpRole>("student");
  const initialProgramme = isOneOf(PROGRAMME_IDS, defaultProgramme ?? "")
    ? (defaultProgramme ?? "")
    : "";
  const [programme, setProgramme] = useState(initialProgramme);
  const selectedProgramme = isOneOf(PROGRAMME_IDS, programme)
    ? programme
    : null;

  return (
    <form
      action={formAction}
      encType="multipart/form-data"
      className="space-y-7"
    >
      <fieldset className="space-y-3">
        <legend className="mb-3 text-sm font-semibold">
          I am registering as a...
        </legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {ROLE_OPTIONS.map(({ value, label, description, Icon }) => (
            <label
              key={value}
              htmlFor={`role-${value}`}
              className={`flex gap-3 rounded-xl border p-4 transition-colors ${
                value === "teacher" && classes.length === 0
                  ? "cursor-not-allowed opacity-60"
                  : "cursor-pointer"
              } ${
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
                disabled={value === "teacher" && classes.length === 0}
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
        {classListError || classes.length === 0 ? (
          <p className="text-sm text-muted-foreground" role="status">
            {classListError ??
              "Teacher registration is unavailable because there are no active classes."}
          </p>
        ) : null}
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

      {role === "student" ? (
        <>
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold">
              Choose your training programme
            </legend>
            <div className="space-y-2">
              <Label htmlFor="programme">Training programme</Label>
              <select
                id="programme"
                name="programme"
                required
                value={programme}
                onChange={(event) => setProgramme(event.target.value)}
                className={selectClassName}
              >
                <option value="" disabled>
                  Select a programme
                </option>
                {PROGRAMME_IDS.map((id) => (
                  <option key={id} value={id}>
                    {PROGRAMME_LABELS[id]}
                  </option>
                ))}
              </select>
            </div>
          </fieldset>
          {selectedProgramme ? (
            <ProgrammePrerequisites
              key={selectedProgramme}
              programme={selectedProgramme}
            />
          ) : null}
        </>
      ) : (
        <>
          <fieldset className="space-y-4">
            <legend className="text-sm font-semibold">
              Choose your class and teaching role
            </legend>
            <div className="space-y-2">
              <Label htmlFor="teacher_class_id">Class</Label>
              <select
                id="teacher_class_id"
                name="teacher_class_id"
                required
                defaultValue=""
                className={selectClassName}
              >
                <option value="" disabled>
                  Select an active class
                </option>
                {classes.map((classRow) => (
                  <option key={classRow.id} value={classRow.id}>
                    {PROGRAMME_LABELS[classRow.programme_id]}: {classRow.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="teacher_appointment_role">Teaching role</Label>
              <select
                id="teacher_appointment_role"
                name="teacher_appointment_role"
                required
                defaultValue=""
                className={selectClassName}
              >
                <option value="" disabled>
                  Select a teaching role
                </option>
                <option value="head">{APPOINTMENT_ROLE_LABELS.head}</option>
                <option value="assistant">
                  {APPOINTMENT_ROLE_LABELS.assistant}
                </option>
              </select>
            </div>
          </fieldset>
          <p className="rounded-lg border border-border bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
            Your class request will remain pending until an administrator
            approves it. You will not be assigned to a class before approval.
          </p>
        </>
      )}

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

function ProgrammePrerequisites({
  programme,
}: {
  programme: (typeof PROGRAMME_IDS)[number];
}) {
  if (programme === "believers") {
    return (
      <fieldset className="space-y-3 rounded-xl border border-border p-4">
        <legend className="px-1 text-sm font-semibold">
          Believers Class prerequisite
        </legend>
        <label className="flex items-start gap-3 text-sm leading-relaxed">
          <input
            type="checkbox"
            name="affirm_saved"
            required
            className="mt-1 size-4 accent-primary"
          />
          <span>
            I am saved through faith in Jesus Christ and want to join the
            Believers Class.
          </span>
        </label>
      </fieldset>
    );
  }

  const previousProgrammes = REQUIRED_CERTIFICATE_PROGRAMMES[programme];

  return (
    <fieldset className="space-y-4 rounded-xl border border-border p-4">
      <legend className="px-1 text-sm font-semibold">
        Confirm previous class completion
      </legend>
      <p className="text-sm leading-relaxed text-muted-foreground">
        {programme === "baptismal"
          ? "Baptismal Class requires completion of Believers Class."
          : "Workers in Training requires completion of both Believers and Baptismal classes."}{" "}
        Confirm each class and upload its certificate.
      </p>
      {previousProgrammes.map((previousProgramme) => {
        const label = PROGRAMME_LABELS[previousProgramme];
        return (
          <div
            key={previousProgramme}
            className="space-y-3 border-t border-border pt-4"
          >
            <label className="flex items-start gap-3 text-sm leading-relaxed">
              <input
                type="checkbox"
                name={`completed_${previousProgramme}`}
                required
                className="mt-1 size-4 accent-primary"
              />
              <span>I have completed {label}.</span>
            </label>
            <div className="space-y-2">
              <Label htmlFor={`${previousProgramme}_certificate`}>
                {label} certificate
              </Label>
              <Input
                id={`${previousProgramme}_certificate`}
                name={`${previousProgramme}_certificate`}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                capture="environment"
                required
              />
              <p className="text-xs text-muted-foreground">
                Take a photo or choose an image (JPG, PNG or WebP, up to 5 MB).
              </p>
            </div>
          </div>
        );
      })}
    </fieldset>
  );
}
