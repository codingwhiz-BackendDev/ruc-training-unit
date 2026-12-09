import { requestAppointmentAction } from "@/app/teacher/actions";
import { SubmitButton } from "@/components/portal/submit-button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { PROGRAMME_LABELS } from "@/lib/portal/constants";
import { APPOINTMENT_ROLE_LABELS } from "@/lib/portal/labels";
import type { ClassRow } from "@/lib/portal/types";
import { selectClassName } from "@/lib/portal/ui";

type AppointmentRequestFormProps = {
  classes: ClassRow[];
};

export function AppointmentRequestForm({
  classes,
}: AppointmentRequestFormProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Request an appointment</CardTitle>
        <CardDescription>
          Choose the exact class and role you want. An administrator must verify
          the request before you can teach.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={requestAppointmentAction} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="class_id">Class</Label>
            <select
              id="class_id"
              name="class_id"
              required
              defaultValue=""
              className={selectClassName}
            >
              <option value="" disabled>
                Select a class
              </option>
              {classes.map((classRow) => (
                <option key={classRow.id} value={classRow.id}>
                  {PROGRAMME_LABELS[classRow.programme_id]}: {classRow.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="appointment_role">Role</Label>
            <select
              id="appointment_role"
              name="appointment_role"
              required
              defaultValue=""
              className={selectClassName}
            >
              <option value="" disabled>
                Select a role
              </option>
              <option value="head">{APPOINTMENT_ROLE_LABELS.head}</option>
              <option value="assistant">
                {APPOINTMENT_ROLE_LABELS.assistant}
              </option>
            </select>
          </div>
          <SubmitButton className="w-full" pendingLabel="Sending request...">
            Send request
          </SubmitButton>
        </form>
      </CardContent>
    </Card>
  );
}
