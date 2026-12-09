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
import { ClassesManager } from "@/components/portal/admin/classes-manager";
import { OverviewStats } from "@/components/portal/admin/overview-stats";
import { PeopleManager } from "@/components/portal/admin/people-manager";
import { Notice } from "@/components/portal/notice";
import { requireRole } from "@/lib/portal/session";
import type {
  Announcement,
  ClassRow,
  Enrollment,
  Profile,
} from "@/lib/portal/types";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Administration | Training Portal" };

type AdminPageProps = {
  searchParams: Promise<{ notice?: string; error?: string }>;
};

const SECTION_LINKS = [
  { href: "#applications", label: "Applications" },
  { href: "#appointments", label: "Appointments" },
  { href: "#classes", label: "Classes" },
  { href: "#people", label: "People & placements" },
  { href: "#announcements", label: "Announcements" },
  { href: "#activity", label: "Activity" },
];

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
  ]);

  const profiles = (profilesResult.data ?? []) as Profile[];
  const roleCounts = profiles;
  const enrollments = (enrollmentsResult.data ?? []) as Enrollment[];
  const classes = (classesResult.data ?? []) as ClassRow[];
  const applications = (applicationsResult.data ??
    []) as unknown as ApplicationWithApplicant[];
  const appointments = (appointmentsResult.data ??
    []) as unknown as AppointmentWithDetails[];
  const announcements = (announcementsResult.data ?? []) as Announcement[];
  const auditEntries = (auditResult.data ?? []) as AuditEntry[];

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
      value: roleCounts.filter((row) => row.role === "student").length,
    },
    {
      label: "Teachers",
      value: roleCounts.filter((row) => row.role === "teacher").length,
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
      <nav aria-label="Admin sections">
        <ul className="flex flex-wrap gap-2 text-sm">
          {SECTION_LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="inline-flex rounded-full border border-border px-3 py-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <Notice notice={notice} error={error} />

      <OverviewStats stats={stats} />

      <div className="grid gap-10 lg:grid-cols-3">
        <div className="space-y-10 lg:col-span-2">
          <ApplicationsReview applications={applications} />
          <AppointmentsReview appointments={appointments} />
          <ClassesManager
            classes={classes}
            allocatedByClass={allocatedByClass}
          />
          <PeopleManager
            profiles={profiles}
            classes={classes}
            enrollments={enrollments}
          />
        </div>
        <aside className="space-y-10">
          <AnnouncementsPanel announcements={announcements} />
          <AuditFeed entries={auditEntries} />
        </aside>
      </div>
    </div>
  );
}
