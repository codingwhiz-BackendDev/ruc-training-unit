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
  const { data, error } = await supabase.rpc("rebalance_programme", {
    p_programme: programmeId,
  });
  if (error) fail(error.message);

  const studentsMoved = Number(data ?? 0);
  await recordAuditLog(supabase, admin.id, {
    action: "programme.rebalanced",
    entity: "programme",
    entityId: programmeId,
    details: { students_moved: studentsMoved },
  });
  succeed(
    `Rebalanced. ${studentsMoved} student${studentsMoved === 1 ? "" : "s"} changed class or waiting-list position.`,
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
