"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ATTENDANCE_STATUSES, isOneOf } from "@/lib/portal/constants";
import { isIsoDate, recentSundays } from "@/lib/portal/format";
import { pathWithMessage } from "@/lib/portal/redirects";
import { requireRole } from "@/lib/portal/session";
import { createClient } from "@/lib/supabase/server";

const TEACHER_PATH = "/teacher";
const APPOINTMENTS_PATH = "/teacher/appointments";
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const APPOINTMENT_ROLES = ["head", "assistant"] as const;

export async function requestAppointmentAction(formData: FormData) {
  const profile = await requireRole("teacher");
  const classId = String(formData.get("class_id") ?? "");
  const appointmentRole = String(formData.get("appointment_role") ?? "");

  if (
    !UUID_PATTERN.test(classId) ||
    !isOneOf(APPOINTMENT_ROLES, appointmentRole)
  ) {
    redirect(
      pathWithMessage(APPOINTMENTS_PATH, {
        error: "Choose a class and an appointment role.",
      }),
    );
  }

  const supabase = await createClient();
  const { data: classRow, error: classError } = await supabase
    .from("classes")
    .select("id")
    .eq("id", classId)
    .eq("is_active", true)
    .maybeSingle();
  if (classError || !classRow) {
    redirect(
      pathWithMessage(APPOINTMENTS_PATH, {
        error: "Choose an active class from the list.",
      }),
    );
  }

  const { error } = await supabase.from("teacher_assignments").insert({
    teacher_id: profile.id,
    class_id: classId,
    appointment_role: appointmentRole,
  });
  if (error) {
    redirect(
      pathWithMessage(APPOINTMENTS_PATH, {
        error: "This request is already pending or approved for that class.",
      }),
    );
  }

  revalidatePath(APPOINTMENTS_PATH);
  redirect(
    pathWithMessage(APPOINTMENTS_PATH, {
      notice: "Request sent. The Training Department will review it.",
    }),
  );
}

export async function saveExamScoresAction(formData: FormData) {
  const profile = await requireRole("teacher");
  const classId = String(formData.get("class_id") ?? "");
  if (!UUID_PATTERN.test(classId))
    redirect(pathWithMessage(TEACHER_PATH, { error: "Choose a valid class." }));
  const supabase = await createClient();
  const [
    { data: exam, error: examError },
    { data: classRow, error: classError },
  ] = await Promise.all([
    supabase
      .from("exam_settings")
      .select("id, is_enabled, max_score")
      .limit(1)
      .maybeSingle(),
    supabase
      .from("classes")
      .select("id, head_teacher_id, assistant_teacher_id, is_active")
      .eq("id", classId)
      .maybeSingle(),
  ]);
  if (examError || !exam || !exam.is_enabled)
    redirect(
      pathWithMessage(`${TEACHER_PATH}/classes/${classId}`, {
        error: "Exam mode is not currently enabled.",
      }),
    );
  if (
    classError ||
    !classRow ||
    !classRow.is_active ||
    ![classRow.head_teacher_id, classRow.assistant_teacher_id].includes(
      profile.id,
    )
  )
    redirect(
      pathWithMessage(TEACHER_PATH, {
        error: "You are not assigned to this active class.",
      }),
    );

  const scores: {
    student_id: string;
    class_id: string;
    exam_id: string;
    score: number;
    remarks: string | null;
    graded_by: string;
  }[] = [];
  for (const [key, value] of formData.entries()) {
    if (!key.startsWith("score_") || value === "") continue;
    const studentId = key.slice("score_".length);
    const score = Number(value);
    if (
      !UUID_PATTERN.test(studentId) ||
      !Number.isFinite(score) ||
      score < 0 ||
      score > exam.max_score
    )
      redirect(
        pathWithMessage(`${TEACHER_PATH}/classes/${classId}`, {
          error: `Scores must be between 0 and ${exam.max_score}.`,
        }),
      );
    scores.push({
      student_id: studentId,
      class_id: classId,
      exam_id: exam.id,
      score,
      remarks:
        String(formData.get(`remark_${studentId}`) ?? "")
          .trim()
          .slice(0, 500) || null,
      graded_by: profile.id,
    });
  }
  if (!scores.length)
    redirect(
      pathWithMessage(`${TEACHER_PATH}/classes/${classId}`, {
        error: "Enter at least one exam score.",
      }),
    );
  const { data: roster, error: rosterError } = await supabase
    .from("enrollments")
    .select("student_id")
    .eq("class_id", classId)
    .eq("status", "allocated")
    .in(
      "student_id",
      scores.map((row) => row.student_id),
    );
  if (
    rosterError ||
    (roster?.length ?? 0) !== new Set(scores.map((row) => row.student_id)).size
  )
    redirect(
      pathWithMessage(`${TEACHER_PATH}/classes/${classId}`, {
        error:
          "Scores can only be entered for allocated students in your class.",
      }),
    );
  const { error } = await supabase
    .from("exam_scores")
    .upsert(scores, { onConflict: "exam_id,student_id" });
  if (error)
    redirect(
      pathWithMessage(`${TEACHER_PATH}/classes/${classId}`, {
        error: error.message,
      }),
    );
  revalidatePath(`${TEACHER_PATH}/classes/${classId}`);
  redirect(
    pathWithMessage(`${TEACHER_PATH}/classes/${classId}`, {
      notice: `Saved ${scores.length} exam score${scores.length === 1 ? "" : "s"}.`,
    }),
  );
}

export async function saveAttendanceAction(formData: FormData) {
  const profile = await requireRole("teacher");
  const classId = String(formData.get("class_id") ?? "");
  const sessionDate = String(formData.get("session_date") ?? "");

  const classPath = `${TEACHER_PATH}/classes/${classId}`;
  const sheetPath = `${classPath}?date=${sessionDate}`;
  if (
    !UUID_PATTERN.test(classId) ||
    !isIsoDate(sessionDate) ||
    !recentSundays(8).includes(sessionDate)
  ) {
    redirect(
      pathWithMessage(TEACHER_PATH, {
        error: "Choose one of the available Sunday sessions.",
      }),
    );
  }

  const supabase = await createClient();
  const { data: classRow, error: classError } = await supabase
    .from("classes")
    .select("id, head_teacher_id, assistant_teacher_id, is_active")
    .eq("id", classId)
    .maybeSingle();
  const assigned =
    classRow &&
    [classRow.head_teacher_id, classRow.assistant_teacher_id].includes(
      profile.id,
    );
  if (classError || !classRow || !assigned || !classRow.is_active) {
    redirect(
      pathWithMessage(TEACHER_PATH, {
        error: "You are not assigned to an active version of that class.",
      }),
    );
  }

  const rows: {
    student_id: string;
    class_id: string;
    session_date: string;
    status: string;
    marked_by: string;
  }[] = [];

  for (const [key, value] of formData.entries()) {
    if (!key.startsWith("status_") || value === "") continue;

    const studentId = key.slice("status_".length);
    const status = String(value);
    if (
      !UUID_PATTERN.test(studentId) ||
      !isOneOf(ATTENDANCE_STATUSES, status)
    ) {
      redirect(
        pathWithMessage(sheetPath, {
          error: "One of the attendance values was not recognised. Try again.",
        }),
      );
    }

    rows.push({
      student_id: studentId,
      class_id: classId,
      session_date: sessionDate,
      status,
      marked_by: profile.id,
    });
  }

  if (rows.length === 0) {
    redirect(
      pathWithMessage(sheetPath, {
        error: "Choose an attendance status for at least one student.",
      }),
    );
  }

  const studentIds = rows.map((row) => row.student_id);
  const { data: enrolledRows, error: rosterError } = await supabase
    .from("enrollments")
    .select("student_id")
    .eq("class_id", classId)
    .eq("status", "allocated")
    .in("student_id", studentIds);
  if (rosterError || (enrolledRows?.length ?? 0) !== new Set(studentIds).size) {
    redirect(
      pathWithMessage(sheetPath, {
        error:
          "Attendance can only be recorded for allocated students in your class.",
      }),
    );
  }

  const { error } = await supabase
    .from("attendance")
    .upsert(rows, { onConflict: "student_id,class_id,session_date" });
  if (error) redirect(pathWithMessage(sheetPath, { error: error.message }));

  revalidatePath(classPath);
  redirect(
    pathWithMessage(sheetPath, {
      notice: `Attendance saved for ${rows.length} student${rows.length === 1 ? "" : "s"}.`,
    }),
  );
}
