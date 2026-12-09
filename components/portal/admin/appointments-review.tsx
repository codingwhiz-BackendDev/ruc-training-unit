import { reviewTeacherAppointmentAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ProgrammeId } from "@/lib/portal/constants";
import { PROGRAMME_LABELS } from "@/lib/portal/constants";
import { APPOINTMENT_ROLE_LABELS } from "@/lib/portal/labels";
import { formatRecordedDate } from "@/lib/portal/format";
import type { TeacherAssignment } from "@/lib/portal/types";

export type AppointmentWithDetails = TeacherAssignment & {
  teacher: { full_name: string; email: string | null } | null;
  class: { name: string; programme_id: ProgrammeId } | null;
};

type AppointmentsReviewProps = {
  appointments: AppointmentWithDetails[];
};

export function AppointmentsReview({ appointments }: AppointmentsReviewProps) {
  return (
    <section
      id="appointments"
      aria-labelledby="appointments-heading"
      className="scroll-mt-8 space-y-4"
    >
      <div>
        <h2 id="appointments-heading" className="text-2xl font-semibold">
          Appointment requests
        </h2>
        <p className="text-sm text-muted-foreground">
          Verify the teacher’s selected class and approve the Head or Assistant
          role. Approval assigns them to that exact class.
        </p>
      </div>

      {appointments.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-6 text-center text-muted-foreground">
          No appointment requests are waiting.
        </p>
      ) : (
        appointments.map((appointment) => (
          <Card key={appointment.id}>
            <CardHeader>
              <CardTitle>
                {appointment.teacher?.full_name || "Unnamed teacher"}
              </CardTitle>
              <CardDescription>
                {APPOINTMENT_ROLE_LABELS[appointment.appointment_role]} for{" "}
                {appointment.class?.name ?? "a class"}
                {appointment.class
                  ? `, ${PROGRAMME_LABELS[appointment.class.programme_id]}`
                  : ""}
                , requested {formatRecordedDate(appointment.created_at)}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                action={reviewTeacherAppointmentAction}
                className="space-y-3"
              >
                <input
                  type="hidden"
                  name="assignment_id"
                  value={appointment.id}
                />
                <div className="space-y-2">
                  <Label htmlFor={`${appointment.id}-note`}>
                    Note to teacher (optional)
                  </Label>
                  <Textarea
                    id={`${appointment.id}-note`}
                    name="review_note"
                    rows={2}
                    maxLength={1000}
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button type="submit" name="decision" value="approved">
                    Approve appointment
                  </Button>
                  <Button
                    type="submit"
                    name="decision"
                    value="rejected"
                    variant="outline"
                  >
                    Decline
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        ))
      )}
    </section>
  );
}
