'use client'

import { useActionState } from 'react'
import { signUpAction, type AuthFormState } from '@/app/auth/actions'
import { SubmitButton } from '@/components/portal/submit-button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  ACADEMIC_LEVELS,
  GENDERS,
  PROGRAMME_IDS,
  PROGRAMME_LABELS,
  isOneOf,
} from '@/lib/portal/constants'
import { selectClassName } from '@/lib/portal/ui'

type SignUpFormProps = {
  defaultProgramme?: string
}

export function SignUpForm({ defaultProgramme }: SignUpFormProps) {
  const [state, formAction] = useActionState<AuthFormState, FormData>(signUpAction, undefined)
  const initialProgramme = isOneOf(PROGRAMME_IDS, defaultProgramme ?? '') ? defaultProgramme : ''

  return (
    <form action={formAction} className="space-y-6">
      <fieldset className="grid gap-4 md:grid-cols-2">
        <legend className="mb-3 text-sm font-semibold md:col-span-2">Your details</legend>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="full_name">Full name</Label>
          <Input id="full_name" name="full_name" autoComplete="name" required maxLength={120} />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="email">Email address</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="matric_no">Matric number (optional)</Label>
          <Input id="matric_no" name="matric_no" maxLength={30} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="gender">Gender (optional)</Label>
          <select id="gender" name="gender" defaultValue="" className={selectClassName}>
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
        <div className="space-y-2">
          <Label htmlFor="academic_level">Academic level</Label>
          <select id="academic_level" name="academic_level" required defaultValue="" className={selectClassName}>
            <option value="" disabled>
              Select a level
            </option>
            {ACADEMIC_LEVELS.map((level) => (
              <option key={level} value={level}>
                {level === 'Postgraduate' ? level : `${level} Level`}
              </option>
            ))}
          </select>
        </div>
      </fieldset>

      <fieldset className="grid gap-4">
        <legend className="mb-3 text-sm font-semibold">Programme</legend>
        <div className="space-y-2">
          <Label htmlFor="programme">Programme you are registering for</Label>
          <select
            id="programme"
            name="programme"
            required
            defaultValue={initialProgramme}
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

      <fieldset className="grid gap-4 md:grid-cols-2">
        <legend className="mb-3 text-sm font-semibold md:col-span-2">Account security</legend>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            name="password"
            type="password"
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
          <Input
            id="confirm_password"
            name="confirm_password"
            type="password"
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
        Create account
      </SubmitButton>
    </form>
  )
}
