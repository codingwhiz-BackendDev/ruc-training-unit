"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { recordAuditLog } from "@/lib/portal/audit";
import {
  ANNOUNCEMENT_AUDIENCES,
  CLASS_START_TIME,
  PROGRAMME_IDS,
  isOneOf,
} from "@/lib/portal/constants";
import { pathWithMessage } from "@/lib/portal/redirects";
import { requireRole } from "@/lib/portal/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const ADMIN_PATH = "/admin";
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const APPLICATION_DECISIONS = ["approved", "rejected", "suspended"] as const;
const APPOINTMENT_DECISIONS = ["approved", "rejected"] as const;

function fail(message: string): never {
  redirect(pathWithMessage(ADMIN_PATH, { error: message }));
}

function succeed(message: string): never {
  revalidatePath(ADMIN_PATH);
  redirect(pathWithMessage(ADMIN_PATH, { notice: message }));
}

function readUuid(formData: FormData, key: string) {
  const value = String(formData.get(key) ?? "");
  return UUID_PATTERN.test(value) ? value : null;
}

function readNote(formData: FormData) {
  return (
    String(formData.get("review_note") ?? "")
      .trim()
      .slice(0, 1000) || null
  );
}

export async function reviewTeacherApplicationAction(formData: FormData) {
  const admin = await requireRole("admin");
  const applicationId = readUuid(formData, "application_id");
  const decision = String(formData.get("decision") ?? "");
  if (!applicationId || !isOneOf(APPLICATION_DECISIONS, decision)) {
    fail("That application decision could not be processed.");
  }

  const reviewNote = readNote(formData);
  const supabase = await createClient();
  const { error } = await supabase
    .from("teacher_applications")
    .update({
      status: decision,
      review_note: reviewNote,
      reviewed_by: admin.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", applicationId);
  if (error) fail(error.message);

  await recordAuditLog(supabase, admin.id, {
    action: `teacher_application.${decision}`,
    entity: "teacher_application",
    entityId: applicationId,
    details: { review_note: reviewNote },
  });
  succeed("Application updated.");
}

export async function reviewTeacherAppointmentAction(formData: FormData) {
  const admin = await requireRole("admin");
  const assignmentId = readUuid(formData, "assignment_id");
  const decision = String(formData.get("decision") ?? "");
  if (!assignmentId || !isOneOf(APPOINTMENT_DECISIONS, decision)) {
    fail("That appointment decision could not be processed.");
  }

  const reviewNote = readNote(formData);
  const supabase = await createClient();
  const { data: assignment, error: assignmentError } = await supabase
    .from("teacher_assignments")
    .select("id, teacher_id, class_id, appointment_role, status")
    .eq("id", assignmentId)
    .maybeSingle();
  if (assignmentError || !assignment)
    fail("That appointment request could not be found.");

  if (decision === "approved") {
    const { data: classRow, error: classError } = await supabase
      .from("classes")
      .select("id, is_active, head_teacher_id, assistant_teacher_id")
      .eq("id", assignment.class_id)
      .maybeSingle();
    if (classError || !classRow || !classRow.is_active)
      fail("That class is no longer active.");

    const assignedTeacherId =
      assignment.appointment_role === "head"
        ? classRow.head_teacher_id
        : classRow.assistant_teacher_id;
    if (assignedTeacherId && assignedTeacherId !== assignment.teacher_id) {
      fail(
        "That teaching role is already filled. Decline this request or choose another class.",
      );
    }

    const slot =
      assignment.appointment_role === "head"
        ? "head_teacher_id"
        : "assistant_teacher_id";
    const { error: classUpdateError } = await supabase
      .from("classes")
      .update({ [slot]: assignment.teacher_id })
      .eq("id", assignment.class_id);
    if (classUpdateError) fail(classUpdateError.message);
  }

  const { error } = await supabase
    .from("teacher_assignments")
    .update({
      status: decision,
      review_note: reviewNote,
      reviewed_by: admin.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", assignmentId);
  if (error) fail(error.message);

  await recordAuditLog(supabase, admin.id, {
    action: `teacher_appointment.${decision}`,
    entity: "teacher_assignment",
    entityId: assignmentId,
    details: { review_note: reviewNote },
  });
  succeed("Appointment updated.");
}

export async function saveClassAction(formData: FormData) {
  const admin = await requireRole("admin");
  const classId = readUuid(formData, "class_id");
  const name = String(formData.get("name") ?? "").trim();
  const venue = String(formData.get("venue") ?? "").trim();
  const capacity = Number(formData.get("capacity"));
  const isActive = formData.get("is_active") === "on";

  if (!classId) fail("That class could not be found.");
  if (name.length < 2 || name.length > 80)
    fail("Class names must be between 2 and 80 characters.");
  if (venue.length < 2 || venue.length > 120)
    fail("Venues must be between 2 and 120 characters.");
  // The department has one fixed Sunday start time for every class.
  const startTime = CLASS_START_TIME;
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 500) {
    fail("Capacity must be a whole number from 1 to 500.");
  }

  const supabase = await createClient();
  const { count, error: countError } = await supabase
    .from("enrollments")
    .select("id", { count: "exact", head: true })
    .eq("class_id", classId)
    .eq("status", "allocated");
  if (countError) fail(countError.message);

  const allocated = count ?? 0;
  if (capacity < allocated) {
    fail(
      `This class already has ${allocated} allocated students. Set a capacity of at least ${allocated}.`,
    );
  }
  if (!isActive && allocated > 0) {
    fail(
      "Rebalance the programme before deactivating a class that still has students.",
    );
  }

  const { error } = await supabase
    .from("classes")
    .update({
      name,
      venue,
      start_time: startTime,
      capacity,
      is_active: isActive,
    })
    .eq("id", classId);
  if (error) fail(error.message);

  await recordAuditLog(supabase, admin.id, {
    action: "class.updated",
    entity: "class",
    entityId: classId,
    details: {
      name,
      venue,
      start_time: CLASS_START_TIME,
      capacity,
      is_active: isActive,
    },
  });
  succeed("Class saved.");
}

export async function rebalanceProgrammeAction(formData: FormData) {
  const admin = await requireRole("admin");
  const programmeId = String(formData.get("programme_id") ?? "");
  if (!isOneOf(PROGRAMME_IDS, programmeId))
    fail("Choose a valid programme to rebalance.");

  const supabase = await createClient();
  const adminClient = createAdminClient();
  const [
    { data: classes, error: classesError },
    { data: enrollments, error: enrollmentsError },
  ] = await Promise.all([
    adminClient
      .from("classes")
      .select("id, capacity, head_teacher_id, assistant_teacher_id")
      .eq("programme_id", programmeId)
      .eq("is_active", true),
    adminClient
      .from("enrollments")
      .select("id, created_at")
      .eq("programme_id", programmeId),
  ]);

  if (classesError) fail(classesError.message);
  if (enrollmentsError) fail(enrollmentsError.message);

  // A class is eligible only when it is active and has at least one approved
  // teacher occupying either teaching slot.
  const eligibleClasses = (classes ?? []).filter(
    (classRow: {
      head_teacher_id: string | null;
      assistant_teacher_id: string | null;
    }) => classRow.head_teacher_id || classRow.assistant_teacher_id,
  );
  const students = [...(enrollments ?? [])];

  for (let index = students.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [students[index], students[randomIndex]] = [
      students[randomIndex],
      students[index],
    ];
  }
  for (let index = eligibleClasses.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [eligibleClasses[index], eligibleClasses[randomIndex]] = [
      eligibleClasses[randomIndex],
      eligibleClasses[index],
    ];
  }

  const assignments = new Map<string, string>();
  let studentIndex = 0;
  for (const classRow of eligibleClasses) {
    const capacity = Math.max(0, Number(classRow.capacity) || 0);
    for (
      let slot = 0;
      slot < capacity && studentIndex < students.length;
      slot += 1
    ) {
      assignments.set(students[studentIndex].id, classRow.id);
      studentIndex += 1;
    }
  }

  const allocationTime = new Date().toISOString();
  for (const student of students) {
    const classId = assignments.get(student.id) ?? null;
    const { error } = await adminClient
      .from("enrollments")
      .update({
        class_id: classId,
        status: classId ? "allocated" : "waitlisted",
        allocated_at: classId ? allocationTime : null,
      })
      .eq("id", student.id);
    if (error) fail(error.message);
  }

  await recordAuditLog(supabase, admin.id, {
    action: "programme.rebalanced",
    entity: "programme",
    entityId: programmeId,
    details: {
      students_moved: students.length,
      eligible_classes: eligibleClasses.length,
      students_waitlisted: students.length - assignments.size,
    },
  });
  succeed(
    `Rebalanced. ${assignments.size} student${assignments.size === 1 ? "" : "s"} allocated among ${eligibleClasses.length} teacher-led class${eligibleClasses.length === 1 ? "" : "es"}.`,
  );
}

export async function assignTeacherToClassAction(formData: FormData) {
  const admin = await requireRole("admin");
  const teacherId = readUuid(formData, "teacher_id");
  const classId = readUuid(formData, "class_id");
  const appointmentRole = String(formData.get("appointment_role") ?? "");
  if (
    !teacherId ||
    !classId ||
    !isOneOf(["head", "assistant"] as const, appointmentRole)
  ) {
    fail("Choose a teacher, class and teaching role.");
  }

  const supabase = await createClient();
  const { data: teacher } = await supabase
    .from("profiles")
    .select("id, role")
    .eq("id", teacherId)
    .maybeSingle();
  if (!teacher || teacher.role !== "teacher")
    fail("That profile is not a teacher.");

  const { data: classRow, error: classError } = await supabase
    .from("classes")
    .select("id, is_active, head_teacher_id, assistant_teacher_id")
    .eq("id", classId)
    .maybeSingle();
  if (classError || !classRow || !classRow.is_active) {
    fail("Choose an active class.");
  }

  const slot =
    appointmentRole === "head" ? "head_teacher_id" : "assistant_teacher_id";
  const otherSlot =
    appointmentRole === "head" ? "assistant_teacher_id" : "head_teacher_id";
  if (classRow[otherSlot] === teacherId) {
    fail("That teacher already has the other role in this class.");
  }

  // Admin assignment is an intentional switch: remove this teacher from any
  // previous class slots, then place them in the selected class and role.
  for (const teacherSlot of [
    "head_teacher_id",
    "assistant_teacher_id",
  ] as const) {
    const { error } = await supabase
      .from("classes")
      .update({ [teacherSlot]: null })
      .eq(teacherSlot, teacherId);
    if (error) fail(error.message);
  }
  const { error: assignError } = await supabase
    .from("classes")
    .update({ [slot]: teacherId })
    .eq("id", classId);
  if (assignError) fail(assignError.message);

  await recordAuditLog(supabase, admin.id, {
    action: "teacher.class_assigned",
    entity: "class",
    entityId: classId,
    details: { teacher_id: teacherId, appointment_role: appointmentRole },
  });
  succeed("Teacher assigned. Any previous class assignment was switched.");
}

export async function moveStudentAction(formData: FormData) {
  const admin = await requireRole("admin");
  const enrollmentId = readUuid(formData, "enrollment_id");
  const targetClassId = String(formData.get("class_id") ?? "");
  if (!enrollmentId) fail("That student placement could not be found.");

  const supabase = await createClient();
  const adminClient = createAdminClient();
  const { data: enrollment, error: enrollmentError } = await adminClient
    .from("enrollments")
    .select("id, student_id, programme_id")
    .eq("id", enrollmentId)
    .maybeSingle();
  if (enrollmentError || !enrollment)
    fail("That student placement could not be found.");

  if (!targetClassId) {
    const { error } = await adminClient
      .from("enrollments")
      .update({ class_id: null, status: "waitlisted", allocated_at: null })
      .eq("id", enrollmentId);
    if (error) fail(error.message);
    await recordAuditLog(supabase, admin.id, {
      action: "student.waitlisted",
      entity: "enrollment",
      entityId: enrollmentId,
      details: { student_id: enrollment.student_id },
    });
    succeed("Student moved to the waiting list.");
  }

  if (!UUID_PATTERN.test(targetClassId)) fail("Choose a valid target class.");
  const { data: targetClass, error: classError } = await adminClient
    .from("classes")
    .select(
      "id, programme_id, capacity, is_active, head_teacher_id, assistant_teacher_id",
    )
    .eq("id", targetClassId)
    .maybeSingle();
  if (classError || !targetClass || !targetClass.is_active)
    fail("Choose an active class.");
  if (targetClass.programme_id !== enrollment.programme_id) {
    fail("Students can only be moved within their selected programme.");
  }
  if (!targetClass.head_teacher_id && !targetClass.assistant_teacher_id) {
    fail("That class has no assigned teacher yet.");
  }

  const { count, error: countError } = await adminClient
    .from("enrollments")
    .select("id", { count: "exact", head: true })
    .eq("class_id", targetClassId)
    .eq("status", "allocated")
    .neq("id", enrollmentId);
  if (countError) fail(countError.message);
  if ((count ?? 0) >= targetClass.capacity)
    fail("That class is already at capacity.");

  const { error } = await adminClient
    .from("enrollments")
    .update({
      class_id: targetClassId,
      status: "allocated",
      allocated_at: new Date().toISOString(),
    })
    .eq("id", enrollmentId);
  if (error) fail(error.message);

  await recordAuditLog(supabase, admin.id, {
    action: "student.class_moved",
    entity: "enrollment",
    entityId: enrollmentId,
    details: { student_id: enrollment.student_id, class_id: targetClassId },
  });
  succeed("Student placement updated.");
}

export async function updateExamSettingsAction(formData: FormData) {
  const admin = await requireRole("admin");
  const enabled = formData.get("is_enabled") === "on";
  const title = String(formData.get("title") ?? "")
    .trim()
    .slice(0, 120);
  const maxScore = Number(formData.get("max_score"));
  const passMark = Number(formData.get("pass_mark"));
  if (title.length < 3) fail("Enter an exam title.");
  if (!Number.isFinite(maxScore) || maxScore <= 0)
    fail("Maximum score must be greater than zero.");
  if (!Number.isFinite(passMark) || passMark < 0 || passMark > maxScore)
    fail("Pass mark must be between zero and the maximum score.");

  const supabase = await createClient();
  const { data: existing, error: readError } = await supabase
    .from("exam_settings")
    .select("id")
    .limit(1)
    .maybeSingle();
  if (readError || !existing)
    fail("Exam tables are not ready. Run the exam database migration first.");
  const { error } = await supabase
    .from("exam_settings")
    .update({
      title,
      is_enabled: enabled,
      max_score: maxScore,
      pass_mark: passMark,
      updated_by: admin.id,
      updated_at: new Date().toISOString(),
    })
    .eq("id", existing.id);
  if (error) fail(error.message);
  await recordAuditLog(supabase, admin.id, {
    action: enabled ? "exam.enabled" : "exam.disabled",
    entity: "exam_settings",
    entityId: existing.id,
    details: { title, max_score: maxScore, pass_mark: passMark },
  });
  succeed(
    enabled
      ? "Exam mode is now live for teachers and students."
      : "Exam mode has been turned off.",
  );
}

export async function createAnnouncementAction(formData: FormData) {
  const admin = await requireRole("admin");
  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const audience = String(formData.get("audience") ?? "");

  if (title.length < 3 || title.length > 150)
    fail("Titles must be between 3 and 150 characters.");
  if (body.length < 3 || body.length > 5000)
    fail("Messages must be between 3 and 5,000 characters.");
  if (!isOneOf(ANNOUNCEMENT_AUDIENCES, audience))
    fail("Choose who should see this announcement.");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("announcements")
    .insert({ title, body, audience, created_by: admin.id })
    .select("id")
    .single();
  if (error) fail(error.message);

  await recordAuditLog(supabase, admin.id, {
    action: "announcement.published",
    entity: "announcement",
    entityId: (data as { id: string } | null)?.id ?? null,
    details: { audience },
  });
  succeed("Announcement published.");
}
