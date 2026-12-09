import Link from "next/link";
import { AnnouncementsList } from "@/components/portal/announcements-list";
import { NotificationsPanel } from "@/components/portal/notifications-panel";
import { Notice } from "@/components/portal/notice";
import {
  AppointmentList,
  type AssignmentWithClass,
} from "@/components/portal/teacher/appointment-list";
import { TeachingClassCard } from "@/components/portal/teacher/teaching-class-card";
import { buttonVariants } from "@/components/ui/button";
import { requireRole } from "@/lib/portal/session";
import type {
  Announcement,
  ClassRow,
  NotificationRow,
} from "@/lib/portal/types";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Teaching dashboard | Training Portal" };

type TeacherPageProps = {
  searchParams: Promise<{ notice?: string; error?: string }>;
};

export default async function TeacherPage({ searchParams }: TeacherPageProps) {
  const profile = await requireRole("teacher");
  const { notice, error } = await searchParams;
  const supabase = await createClient();

  const [
    classesResult,
    assignmentsResult,
    notificationsResult,
    announcementsResult,
  ] = await Promise.all([
    supabase
      .from("classes")
      .select("*")
      .or(
        `head_teacher_id.eq.${profile.id},assistant_teacher_id.eq.${profile.id}`,
      )
      .order("name"),
    supabase
      .from("teacher_assignments")
      .select("*, class:classes!class_id(name, programme_id)")
      .eq("teacher_id", profile.id)
      .order("created_at", { ascending: false })
      .limit(10),
    supabase
      .from("notifications")
      .select("*")
      .eq("user_id", profile.id)
      .order("created_at", { ascending: false })
      .limit(8),
    supabase
      .from("announcements")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const classes = (classesResult.data ?? []) as ClassRow[];
  const assignments = (assignmentsResult.data ??
    []) as unknown as AssignmentWithClass[];
  const notifications = (notificationsResult.data ?? []) as NotificationRow[];
  const announcements = (announcementsResult.data ?? []) as Announcement[];

  const classIds = classes.map((classRow) => classRow.id);
  const { data: allocatedRows } =
    classIds.length > 0
      ? await supabase
          .from("enrollments")
          .select("class_id")
          .in("class_id", classIds)
          .eq("status", "allocated")
      : { data: [] };

  const studentCounts = new Map<string, number>();
  for (const row of (allocatedRows ?? []) as { class_id: string | null }[]) {
    if (row.class_id)
      studentCounts.set(
        row.class_id,
        (studentCounts.get(row.class_id) ?? 0) + 1,
      );
  }

  return (
    <div className="space-y-8">
      <header className="portal-page-header">
        <div>
          <p className="portal-eyebrow">Teaching workspace</p>
          <h1 className="portal-page-title">
            Good morning, {profile.full_name || "teacher"}.
          </h1>
          <p className="portal-page-subtitle">
            Lead your class, record attendance and keep students moving forward.
          </p>
        </div>
        <div className="portal-header-status">
          <span className="portal-status-dot" />
          Teacher access
        </div>
      </header>

      <Notice notice={notice} error={error} />

      <div className="grid gap-8 lg:grid-cols-3">
        <section
          aria-labelledby="classes-heading"
          className="space-y-6 lg:col-span-2"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 id="classes-heading" className="text-2xl font-semibold">
              Your classes
            </h2>
            <Link
              href="/teacher/appointments"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Request an appointment
            </Link>
          </div>
          {classes.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2">
              {classes.map((classRow) => (
                <TeachingClassCard
                  key={classRow.id}
                  classRow={classRow}
                  role={
                    classRow.head_teacher_id === profile.id
                      ? "head"
                      : "assistant"
                  }
                  studentCount={studentCounts.get(classRow.id) ?? 0}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border p-8 text-center">
              <p className="text-pretty text-muted-foreground">
                You are not appointed to a class yet. Request an appointment,
                and the Training Department will review it.
              </p>
            </div>
          )}
        </section>

        <aside className="space-y-8">
          <AppointmentList assignments={assignments} />
          <NotificationsPanel notifications={notifications} />
          <AnnouncementsList announcements={announcements} />
        </aside>
      </div>
    </div>
  );
}
