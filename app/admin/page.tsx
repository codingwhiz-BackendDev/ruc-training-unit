import { AnnouncementsPanel } from "@/components/portal/admin/announcements-panel";
import {
  AppointmentsReview,
  type AppointmentWithDetails,
} from "@/components/portal/admin/appointments-review";
import {
  ApplicationsReview,
  type ApplicationWithApplicant,
} from "@/components/portal/admin/applications-review";
import {
  AuditFeed,
  type AuditEntry,
} from "@/components/portal/admin/audit-feed";
import { AdminDirectory } from "@/components/portal/admin/admin-directory";
import { AdminWorkspace } from "@/components/portal/admin/admin-workspace";
import { ClassesManager } from "@/components/portal/admin/classes-manager";
import { ExamControl } from "@/components/portal/admin/exam-control";
import { OverviewStats } from "@/components/portal/admin/overview-stats";
import {
  PrerequisiteCertificates,
  type StudentPrerequisiteCertificate,
} from "@/components/portal/admin/prerequisite-certificates";
import { Notice } from "@/components/portal/notice";
import { PROGRAMME_IDS, isOneOf } from "@/lib/portal/constants";
import { requireRole } from "@/lib/portal/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { supabaseServiceRoleKey, supabaseUrl } from "@/lib/supabase/env";
import type {
  Announcement,
  ClassRow,
  Enrollment,
  ExamSetting,
  Profile,
} from "@/lib/portal/types";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Administration | Training Portal" };

type AdminPageProps = {
  searchParams: Promise<{ notice?: string; error?: string }>;
};

export default async function AdminPage({ searchParams }: AdminPageProps) {
  await requireRole("admin");
  const { notice, error } = await searchParams;
  const supabase = await createClient();

  const [
    profilesResult,
    applicationsResult,
    appointmentsResult,
    classesResult,
    enrollmentsResult,
    announcementsResult,
    auditResult,
    examResult,
  ] = await Promise.all([
    supabase.from("profiles").select("*"),
    supabase
      .from("teacher_applications")
      .select(
        "*, applicant:profiles!applicant_id(full_name, email, matric_no, department, faculty, academic_level)",
      )
      .in("status", ["pending", "approved"])
      .order("created_at", { ascending: true }),
    supabase
      .from("teacher_assignments")
      .select(
        "*, teacher:profiles!teacher_id(full_name, email), class:classes!class_id(name, programme_id)",
      )
      .eq("status", "pending")
      .order("created_at", { ascending: true }),
    supabase.from("classes").select("*").order("programme_id").order("name"),
    supabase.from("enrollments").select("*"),
    supabase
      .from("announcements")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(10),
    supabase
      .from("audit_logs")
      .select("id, action, entity, entity_id, created_at")
      .order("created_at", { ascending: false })
      .limit(12),
    supabase.from("exam_settings").select("*").limit(1).maybeSingle(),
  ]);

  const profiles = (profilesResult.data ?? []) as Profile[];
  const enrollments = (enrollmentsResult.data ?? []) as Enrollment[];
  const classes = (classesResult.data ?? []) as ClassRow[];
  const applications = (applicationsResult.data ??
    []) as unknown as ApplicationWithApplicant[];
  const appointments = (appointmentsResult.data ??
    []) as unknown as AppointmentWithDetails[];
  const announcements = (announcementsResult.data ?? []) as Announcement[];
  const auditEntries = (auditResult.data ?? []) as AuditEntry[];
  const examSetting = examResult.data as ExamSetting | null;
  const profileById = new Map(profiles.map((profile) => [profile.id, profile]));
  const certificateStorage =
    supabaseUrl && supabaseServiceRoleKey
      ? createAdminClient().storage.from("training-certificates")
      : null;
  const certificateRows = await Promise.all(
    enrollments.flatMap((enrollment) =>
      Object.entries(enrollment.prerequisite_certificates ?? {}).map(
        async ([previousProgrammeId, storagePath]) => {
          if (
            !isOneOf(PROGRAMME_IDS, previousProgrammeId) ||
            typeof storagePath !== "string" ||
            !storagePath.startsWith(`${enrollment.student_id}/`)
          ) {
            return null;
          }

          const student = profileById.get(enrollment.student_id);
          let signedUrl: string | null = null;
          if (certificateStorage) {
            const { data, error } = await certificateStorage.createSignedUrl(
              storagePath,
              300,
            );
            if (error) {
              console.error(
                "Could not sign a prerequisite certificate URL.",
                error,
              );
            } else {
              signedUrl = data.signedUrl;
            }
          }

          return {
            studentId: enrollment.student_id,
            studentName: student?.full_name ?? "Student",
            email: student?.email ?? null,
            programmeId: enrollment.programme_id,
            previousProgrammeId,
            signedUrl,
          } satisfies StudentPrerequisiteCertificate;
        },
      ),
    ),
  );
  const prerequisiteCertificates = certificateRows.filter(
    (row): row is StudentPrerequisiteCertificate => row !== null,
  );

  const allocatedByClass: Record<string, number> = {};
  for (const enrollment of enrollments) {
    if (enrollment.status === "allocated" && enrollment.class_id) {
      allocatedByClass[enrollment.class_id] =
        (allocatedByClass[enrollment.class_id] ?? 0) + 1;
    }
  }

  const stats = [
    {
      label: "Students",
      value: profiles.filter((row) => row.role === "student").length,
    },
    {
      label: "Teachers",
      value: profiles.filter((row) => row.role === "teacher").length,
    },
    {
      label: "Allocated",
      value: enrollments.filter((row) => row.status === "allocated").length,
    },
    {
      label: "Waiting list",
      value: enrollments.filter((row) => row.status === "waitlisted").length,
    },
    {
      label: "Pending applications",
      value: applications.filter((row) => row.status === "pending").length,
    },
    { label: "Pending appointments", value: appointments.length },
  ];

  return (
    <div className="space-y-10">
      <header className="portal-page-header">
        <div>
          <p className="portal-eyebrow">Training Department · Operations</p>
          <h1 className="portal-page-title">
            Administration, with a clear view.
          </h1>
          <p className="portal-page-subtitle">
            Manage people, teacher-led classes, placements and communications
            from one workspace.
          </p>
        </div>
        <div className="portal-header-status">
          <span className="portal-status-dot" />
          Admin access
        </div>
      </header>
      <Notice notice={notice} error={error} />

      <AdminWorkspace
        overview={
          <div className="space-y-6">
            <ExamControl setting={examSetting} />
            <OverviewStats stats={stats} />
          </div>
        }
        applications={<ApplicationsReview applications={applications} />}
        appointments={<AppointmentsReview appointments={appointments} />}
        classes={
          <ClassesManager
            classes={classes}
            profiles={profiles}
            allocatedByClass={allocatedByClass}
          />
        }
        people={
          <div className="space-y-8">
            <PrerequisiteCertificates certificates={prerequisiteCertificates} />
            <AdminDirectory
              profiles={profiles}
              classes={classes}
              enrollments={enrollments}
              allocatedByClass={allocatedByClass}
            />
          </div>
        }
        announcements={<AnnouncementsPanel announcements={announcements} />}
        activity={<AuditFeed entries={auditEntries} />}
      />
    </div>
  );
}
