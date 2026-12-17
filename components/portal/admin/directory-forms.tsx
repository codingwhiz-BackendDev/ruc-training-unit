import {
  assignTeacherToClassAction,
  moveStudentAction,
  saveClassAction,
} from "@/app/admin/actions";
import { SubmitButton } from "@/components/portal/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PROGRAMME_LABELS } from "@/lib/portal/constants";
import type { ClassRow, Enrollment, Profile } from "@/lib/portal/types";

const SELECT_CLASSES =
  "h-10 w-full rounded-md border border-input bg-background px-3 text-sm";

type ClassEditFormProps = {
  classRow: ClassRow;
  allocated: number;
};

export function ClassEditForm({ classRow, allocated }: ClassEditFormProps) {
  return (
    <form action={saveClassAction} className="space-y-6">
      <input type="hidden" name="class_id" value={classRow.id} />
      <p className="text-sm text-muted-foreground">
        {allocated} of {classRow.capacity} seats allocated. All classes meet at
        6:45 AM.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="class-name">Name</Label>
          <Input
            id="class-name"
            name="name"
            defaultValue={classRow.name}
            required
            minLength={2}
            maxLength={80}
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="class-venue">Venue</Label>
          <Input
            id="class-venue"
            name="venue"
            defaultValue={classRow.venue}
            required
            minLength={2}
            maxLength={120}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="class-capacity">Capacity</Label>
          <Input
            id="class-capacity"
            name="capacity"
            type="number"
            min={1}
            max={500}
            defaultValue={classRow.capacity}
            required
          />
        </div>
        <div className="flex items-end gap-3 pb-2">
          <input
            id="class-active"
            name="is_active"
            type="checkbox"
            defaultChecked={classRow.is_active}
            className="size-4 accent-primary"
          />
          <Label htmlFor="class-active">Active</Label>
        </div>
      </div>
      <div className="flex justify-end">
        <SubmitButton size="sm" pendingLabel="Saving...">
          Save class
        </SubmitButton>
      </div>
    </form>
  );
}

type TeacherEditFormProps = {
  teacher: Profile;
  currentClass: ClassRow | null;
  currentRole: "head" | "assistant" | null;
  activeClasses: ClassRow[];
};

export function TeacherEditForm({
  teacher,
  currentClass,
  currentRole,
  activeClasses,
}: TeacherEditFormProps) {
  const currentSummary = currentClass
    ? `Currently ${currentRole === "head" ? "head" : "assistant"} teacher of ${currentClass.name}.`
    : "Not assigned to a class yet.";

  return (
    <form action={assignTeacherToClassAction} className="space-y-6">
      <input type="hidden" name="teacher_id" value={teacher.id} />
      <p className="text-sm text-muted-foreground">{currentSummary}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="teacher-class">Class</Label>
          <select
            id="teacher-class"
            name="class_id"
            required
            defaultValue={currentClass?.id ?? ""}
            className={SELECT_CLASSES}
          >
            <option value="">Choose active class</option>
            {activeClasses.map((classRow) => (
              <option key={classRow.id} value={classRow.id}>
                {PROGRAMME_LABELS[classRow.programme_id]} · {classRow.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="teacher-role">Role</Label>
          <select
            id="teacher-role"
            name="appointment_role"
            defaultValue={currentRole ?? "head"}
            className={SELECT_CLASSES}
          >
            <option value="head">Head teacher</option>
            <option value="assistant">Assistant teacher</option>
          </select>
        </div>
      </div>
      <div className="flex justify-end">
        <SubmitButton size="sm" pendingLabel="Assigning...">
          Assign / switch
        </SubmitButton>
      </div>
    </form>
  );
}

type StudentEditFormProps = {
  enrollment: Enrollment | null;
  currentClass: ClassRow | null;
  programmeClasses: ClassRow[];
};

export function StudentEditForm({
  enrollment,
  currentClass,
  programmeClasses,
}: StudentEditFormProps) {
  if (!enrollment) {
    return (
      <p className="text-sm text-muted-foreground">
        This student has no programme enrollment yet.
      </p>
    );
  }

  return (
    <form action={moveStudentAction} className="space-y-6">
      <input type="hidden" name="enrollment_id" value={enrollment.id} />
      <p className="text-sm text-muted-foreground">
        {PROGRAMME_LABELS[enrollment.programme_id]} · Currently{" "}
        {currentClass?.name ?? "on the waiting list"}.
      </p>
      <div className="space-y-2">
        <Label htmlFor="student-placement">Class</Label>
        <select
          id="student-placement"
          name="class_id"
          defaultValue={enrollment.class_id ?? ""}
          className={SELECT_CLASSES}
        >
          <option value="">Waiting list</option>
          {programmeClasses.map((classRow) => {
            const hasTeacher = Boolean(
              classRow.head_teacher_id || classRow.assistant_teacher_id,
            );
            return (
              <option key={classRow.id} value={classRow.id} disabled={!hasTeacher}>
                {classRow.name}
                {hasTeacher ? "" : " · no teacher"}
              </option>
            );
          })}
        </select>
      </div>
      <div className="flex justify-end">
        <SubmitButton size="sm" pendingLabel="Moving...">
          Save placement
        </SubmitButton>
      </div>
    </form>
  );
}
