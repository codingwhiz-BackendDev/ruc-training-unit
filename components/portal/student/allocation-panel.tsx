import { StatusBadge } from "@/components/portal/status-badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PROGRAMME_LABELS } from "@/lib/portal/constants";
import { formatRecordedDate, formatStartTime } from "@/lib/portal/format";
import type { ClassRow, Enrollment, Profile } from "@/lib/portal/types";

type AllocationPanelProps = {
  enrollment: Enrollment | null;
  classRow: ClassRow | null;
  teachers: Pick<Profile, "id" | "full_name">[];
};

export function AllocationPanel({
  enrollment,
  classRow,
  teachers,
}: AllocationPanelProps) {
  if (!enrollment) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Your class</CardTitle>
          <CardDescription>
            Your programme placement is being prepared by the Training
            Department.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const programmeLabel = PROGRAMME_LABELS[enrollment.programme_id];

  if (enrollment.status === "waitlisted" || !classRow) {
    return (
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="font-display text-2xl">
              {programmeLabel}
            </CardTitle>
            <StatusBadge label="Waiting list" tone="pending" />
          </div>
          <CardDescription className="text-pretty">
            Teacher-led classes are currently full. You remain on the waiting
            list and will be placed automatically when an eligible seat opens.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const teacherName = (teacherId: string | null) =>
    teachers.find((teacher) => teacher.id === teacherId)?.full_name ||
    "To be confirmed";

  const details = [
    { label: "Venue", value: classRow.venue },
    {
      label: "Time",
      value: `Sundays at ${formatStartTime(classRow.start_time)}`,
    },
    { label: "Head Teacher", value: teacherName(classRow.head_teacher_id) },
    {
      label: "Assistant Teacher",
      value: teacherName(classRow.assistant_teacher_id),
    },
  ];

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle className="font-display text-2xl">{classRow.name}</CardTitle>
          <StatusBadge label="Allocated" tone="success" />
        </div>
        <CardDescription>
          {programmeLabel}
          {enrollment.allocated_at
            ? `, allocated ${formatRecordedDate(enrollment.allocated_at)}`
            : ""}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-5 sm:grid-cols-2">
          {details.map((detail) => (
            <div key={detail.label} className="space-y-1">
              <dt className="text-sm text-muted-foreground">{detail.label}</dt>
              <dd className="font-medium">{detail.value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
