import type { ProgrammeId } from "@/lib/portal/constants";
import { createAdminClient } from "@/lib/supabase/admin";

type AllocationResult = {
  allocated: boolean;
  classId: string | null;
};

type TeacherLedClass = {
  id: string;
  capacity: number;
  head_teacher_id: string | null;
  assistant_teacher_id: string | null;
};

/**
 * Places one student only in an active, teacher-led class for their programme.
 * This runs on the server with the admin client because signup can happen
 * before an authenticated user session exists.
 */
export async function placeStudentInTeacherLedClass(
  studentId: string,
  programmeId: ProgrammeId,
  prerequisiteCertificates: Partial<Record<ProgrammeId, string>> = {},
): Promise<AllocationResult> {
  const admin = createAdminClient();
  let { data: enrollment, error: enrollmentError } = await admin
    .from("enrollments")
    .select("id, class_id")
    .eq("student_id", studentId)
    .eq("programme_id", programmeId)
    .maybeSingle();

  if (enrollmentError) throw enrollmentError;

  if (!enrollment) {
    const { data: createdEnrollment, error: createError } = await admin
      .from("enrollments")
      .insert({
        student_id: studentId,
        programme_id: programmeId,
        status: "waitlisted",
        class_id: null,
        allocated_at: null,
      })
      .select("id, class_id")
      .single();
    if (createError || !createdEnrollment)
      throw createError ?? new Error("Enrollment could not be created.");
    enrollment = createdEnrollment;
  }

  const { data: classes, error: classesError } = await admin
    .from("classes")
    .select("id, capacity, head_teacher_id, assistant_teacher_id")
    .eq("programme_id", programmeId)
    .eq("is_active", true);
  if (classesError) throw classesError;

  const eligibleClasses = ((classes as TeacherLedClass[] | null) ?? []).filter(
    (classRow: TeacherLedClass) =>
      classRow.head_teacher_id || classRow.assistant_teacher_id,
  );
  if (eligibleClasses.length === 0) {
    const { error } = await admin
      .from("enrollments")
      .update({
        class_id: null,
        status: "waitlisted",
        allocated_at: null,
        prerequisite_certificates: prerequisiteCertificates,
      })
      .eq("id", enrollment.id);
    if (error) throw error;
    return { allocated: false, classId: null };
  }

  const { data: occupiedRows, error: occupiedError } = await admin
    .from("enrollments")
    .select("class_id")
    .eq("programme_id", programmeId)
    .eq("status", "allocated")
    .not("class_id", "is", null)
    .neq("id", enrollment.id);
  if (occupiedError) throw occupiedError;

  const occupied = new Map<string, number>();
  for (const row of (occupiedRows ?? []) as { class_id: string | null }[]) {
    if (row.class_id)
      occupied.set(row.class_id, (occupied.get(row.class_id) ?? 0) + 1);
  }

  const available = eligibleClasses.filter(
    (classRow) => (occupied.get(classRow.id) ?? 0) < classRow.capacity,
  );
  const target = available[Math.floor(Math.random() * available.length)];
  const { error: updateError } = await admin
    .from("enrollments")
    .update({
      class_id: target?.id ?? null,
      status: target ? "allocated" : "waitlisted",
      allocated_at: target ? new Date().toISOString() : null,
      prerequisite_certificates: prerequisiteCertificates,
    })
    .eq("id", enrollment.id);
  if (updateError) throw updateError;

  return { allocated: Boolean(target), classId: target?.id ?? null };
}
