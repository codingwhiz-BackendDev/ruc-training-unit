import { rebalanceProgrammeAction } from "@/app/admin/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PROGRAMME_IDS, PROGRAMME_LABELS } from "@/lib/portal/constants";
import type { ClassRow, Enrollment, Profile } from "@/lib/portal/types";

export type ClassEntry = {
  classRow: ClassRow;
  programmeLabel: string;
  headName: string | null;
  assistantName: string | null;
  allocated: number;
};

export type TeacherEntry = {
  teacher: Profile;
  classRow: ClassRow | null;
  role: "head" | "assistant" | null;
};

export type StudentEntry = {
  student: Profile;
  enrollment: Enrollment | null;
  classRow: ClassRow | null;
};

const TABLE_WRAPPER = "overflow-x-auto rounded-lg border border-border";
const TABLE_CLASS = "w-full min-w-[40rem] text-left text-sm";
const HEADER_ROW = "bg-muted text-xs uppercase tracking-wide text-muted-foreground";
const HEADER_CELL = "px-4 py-3 font-medium";
const BODY_ROW = "border-t border-border transition-colors hover:bg-muted/50";
const BODY_CELL = "px-4 py-3 align-middle";

function EditButton({ label, onSelect }: { label: string; onSelect: () => void }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={onSelect}
      aria-label={`Edit ${label}`}
    >
      Edit
    </Button>
  );
}

function EmptyDirectory({ label }: { label: string }) {
  return (
    <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
      No {label} match this search.
    </p>
  );
}

type ClassDirectoryProps = {
  entries: ClassEntry[];
  onSelect: (classId: string) => void;
};

export function ClassDirectory({ entries, onSelect }: ClassDirectoryProps) {
  if (entries.length === 0) return <EmptyDirectory label="classes" />;

  return (
    <div className="space-y-8">
      {PROGRAMME_IDS.map((programmeId) => {
        const programmeEntries = entries.filter(
          (entry) => entry.classRow.programme_id === programmeId,
        );
        if (programmeEntries.length === 0) return null;

        return (
          <div key={programmeId} className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-lg font-semibold">
                {PROGRAMME_LABELS[programmeId]}
              </h3>
              <form action={rebalanceProgrammeAction}>
                <input type="hidden" name="programme_id" value={programmeId} />
                <Button type="submit" variant="outline" size="sm">
                  Rebalance programme
                </Button>
              </form>
            </div>
            <div className={TABLE_WRAPPER}>
              <table className={TABLE_CLASS}>
                <thead className={HEADER_ROW}>
                  <tr>
                    <th scope="col" className={HEADER_CELL}>Class</th>
                    <th scope="col" className={HEADER_CELL}>Venue</th>
                    <th scope="col" className={HEADER_CELL}>Teachers</th>
                    <th scope="col" className={HEADER_CELL}>Seats</th>
                    <th scope="col" className={HEADER_CELL}>Status</th>
                    <th scope="col" className={HEADER_CELL}>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {programmeEntries.map((entry) => {
                    const { classRow, allocated } = entry;
                    const fill =
                      classRow.capacity > 0
                        ? Math.min(100, Math.round((allocated / classRow.capacity) * 100))
                        : 0;
                    const teachers = [entry.headName, entry.assistantName]
                      .filter(Boolean)
                      .join(" · ");
                    return (
                      <tr key={classRow.id} className={BODY_ROW}>
                        <th scope="row" className={`${BODY_CELL} font-medium`}>
                          {classRow.name}
                        </th>
                        <td className={BODY_CELL}>{classRow.venue}</td>
                        <td className={`${BODY_CELL} text-muted-foreground`}>
                          {teachers || "No teacher yet"}
                        </td>
                        <td className={BODY_CELL}>
                          <div className="flex items-center gap-3">
                            <span className="tabular-nums">
                              {allocated}/{classRow.capacity}
                            </span>
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-20 overflow-hidden rounded-full bg-muted"
                            >
                              <span
                                className="block h-full rounded-full bg-primary"
                                style={{ width: `${fill}%` }}
                              />
                            </span>
                          </div>
                        </td>
                        <td className={BODY_CELL}>
                          <Badge variant={classRow.is_active ? "default" : "outline"}>
                            {classRow.is_active ? "Active" : "Inactive"}
                          </Badge>
                        </td>
                        <td className={`${BODY_CELL} text-right`}>
                          <EditButton
                            label={classRow.name}
                            onSelect={() => onSelect(classRow.id)}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}

type TeacherDirectoryProps = {
  entries: TeacherEntry[];
  onSelect: (teacherId: string) => void;
};

const ROLE_LABELS: Record<NonNullable<TeacherEntry["role"]>, string> = {
  head: "Head teacher",
  assistant: "Assistant teacher",
};

export function TeacherDirectory({ entries, onSelect }: TeacherDirectoryProps) {
  if (entries.length === 0) return <EmptyDirectory label="teachers" />;

  return (
    <div className={TABLE_WRAPPER}>
      <table className={TABLE_CLASS}>
        <caption className="sr-only">Teachers and their class assignments</caption>
        <thead className={HEADER_ROW}>
          <tr>
            <th scope="col" className={HEADER_CELL}>Teacher</th>
            <th scope="col" className={HEADER_CELL}>Email</th>
            <th scope="col" className={HEADER_CELL}>Class</th>
            <th scope="col" className={HEADER_CELL}>Role</th>
            <th scope="col" className={HEADER_CELL}>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.teacher.id} className={BODY_ROW}>
              <th scope="row" className={`${BODY_CELL} font-medium`}>
                {entry.teacher.full_name}
              </th>
              <td className={`${BODY_CELL} text-muted-foreground`}>
                {entry.teacher.email ?? "No email"}
              </td>
              <td className={BODY_CELL}>
                {entry.classRow ? entry.classRow.name : (
                  <Badge variant="outline">Unassigned</Badge>
                )}
              </td>
              <td className={`${BODY_CELL} text-muted-foreground`}>
                {entry.role ? ROLE_LABELS[entry.role] : "—"}
              </td>
              <td className={`${BODY_CELL} text-right`}>
                <EditButton
                  label={entry.teacher.full_name}
                  onSelect={() => onSelect(entry.teacher.id)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type StudentDirectoryProps = {
  entries: StudentEntry[];
  onSelect: (studentId: string) => void;
};

export function StudentDirectory({ entries, onSelect }: StudentDirectoryProps) {
  if (entries.length === 0) return <EmptyDirectory label="students" />;

  return (
    <div className={TABLE_WRAPPER}>
      <table className={TABLE_CLASS}>
        <caption className="sr-only">Students and their placements</caption>
        <thead className={HEADER_ROW}>
          <tr>
            <th scope="col" className={HEADER_CELL}>Student</th>
            <th scope="col" className={HEADER_CELL}>Programme</th>
            <th scope="col" className={HEADER_CELL}>Placement</th>
            <th scope="col" className={HEADER_CELL}>Level</th>
            <th scope="col" className={HEADER_CELL}>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => {
            const placement = entry.enrollment
              ? (entry.classRow?.name ?? "Waiting list")
              : "No enrollment";
            return (
              <tr key={entry.student.id} className={BODY_ROW}>
                <th scope="row" className={`${BODY_CELL} font-medium`}>
                  {entry.student.full_name}
                </th>
                <td className={`${BODY_CELL} text-muted-foreground`}>
                  {entry.enrollment
                    ? PROGRAMME_LABELS[entry.enrollment.programme_id]
                    : "—"}
                </td>
                <td className={BODY_CELL}>
                  {entry.classRow || !entry.enrollment ? (
                    placement
                  ) : (
                    <Badge variant="outline">{placement}</Badge>
                  )}
                </td>
                <td className={`${BODY_CELL} text-muted-foreground`}>
                  {entry.student.academic_level
                    ? `${entry.student.academic_level} Level`
                    : "—"}
                </td>
                <td className={`${BODY_CELL} text-right`}>
                  <EditButton
                    label={entry.student.full_name}
                    onSelect={() => onSelect(entry.student.id)}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
