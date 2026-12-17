import Link from "next/link";
import { notFound } from "next/navigation";
import { Notice } from "@/components/portal/notice";
import {
  AttendanceSheet,
  type RosterStudent,
} from "@/components/portal/teacher/attendance-sheet";
import { ExamScoreSheet } from "@/components/portal/teacher/exam-score-sheet";
import { SessionDateForm } from "@/components/portal/teacher/session-date-form";
import {
  PROGRAMME_LABELS,
  type AttendanceStatus,
} from "@/lib/portal/constants";
import {
  formatSessionDate,
  formatStartTime,
  isIsoDate,
  recentSundays,
} from "@/lib/portal/format";
import { requireRole } from "@/lib/portal/session";
import type { ClassRow, ExamScore, ExamSetting } from "@/lib/portal/types";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Mark attendance | Training Portal" };

type TeacherClassPageProps = {
  params: Promise<{ classId: string }>;
  searchParams: Promise<{ date?: string; notice?: string; error?: string }>;
};

export default async function TeacherClassPage({
  params,
  searchParams,
}: TeacherClassPageProps) {
  const profile = await requireRole("teacher");
  const { classId } = await params;
  const { date, notice, error } = await searchParams;
  const supabase = await createClient();

  const { data: classData } = await supabase
    .from("classes")
    .select("*")
    .eq("id", classId)
    .maybeSingle();
  const classRow = classData as ClassRow | null;
  const teachesClass =
    classRow !== null &&
    [classRow.head_teacher_id, classRow.assistant_teacher_id].includes(
      profile.id,
    );
  if (!classRow || !classRow.is_active || !teachesClass) notFound();

  const sundays = recentSundays(8);
  const sessionDate = date && sundays.includes(date) ? date : sundays[0];

  const [rosterResult, marksResult, examResult, scoreResult] =
    await Promise.all([
      supabase
        .from("enrollments")
        .select("student_id, student:profiles!student_id(full_name, matric_no)")
        .eq("class_id", classRow.id)
        .eq("status", "allocated"),
      supabase
        .from("attendance")
        .select("student_id, status")
        .eq("class_id", classRow.id)
        .eq("session_date", sessionDate),
      supabase.from("exam_settings").select("*").limit(1).maybeSingle(),
      supabase.from("exam_scores").select("*").eq("class_id", classRow.id),
    ]);

  const roster = ((rosterResult.data ?? []) as unknown as RosterStudent[]).sort(
    (a, b) =>
      (a.student?.full_name ?? "").localeCompare(b.student?.full_name ?? ""),
  );
  const examSetting = examResult.data as ExamSetting | null;
  const examScores = (scoreResult.data ?? []) as ExamScore[];
  const marks = Object.fromEntries(
    (
      (marksResult.data ?? []) as {
        student_id: string;
        status: AttendanceStatus;
      }[]
    ).map((mark) => [mark.student_id, mark.status]),
  );

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <Link
          href="/teacher"
          className="text-sm text-muted-foreground underline-offset-4 hover:underline"
        >
          Back to your classes
        </Link>
        <h1 className="text-4xl font-semibold">{classRow.name}</h1>
        <p className="text-muted-foreground">
          {PROGRAMME_LABELS[classRow.programme_id]}, {classRow.venue}, Sundays
          at {formatStartTime(classRow.start_time)}
        </p>
      </header>

      <Notice notice={notice} error={error} />

      <section aria-labelledby="attendance-heading" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 id="attendance-heading" className="text-2xl font-semibold">
              Attendance
            </h2>
            <p className="text-sm text-muted-foreground">
              {formatSessionDate(sessionDate)}, {roster.length} enrolled
            </p>
          </div>
          <SessionDateForm sundays={sundays} selected={sessionDate} />
        </div>

        {roster.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-8 text-center text-muted-foreground">
            No students are allocated to this class yet.
          </p>
        ) : (
          <AttendanceSheet
            key={sessionDate}
            classId={classRow.id}
            sessionDate={sessionDate}
            roster={roster}
            marks={marks}
          />
        )}
      </section>

      {examSetting?.is_enabled && roster.length > 0 ? (
        <ExamScoreSheet
          classId={classRow.id}
          setting={examSetting}
          roster={roster}
          scores={examScores}
        />
      ) : null}
    </div>
  );
}
