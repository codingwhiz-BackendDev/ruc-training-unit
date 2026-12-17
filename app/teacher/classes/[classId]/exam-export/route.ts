import { NextResponse, type NextRequest } from "next/server";
import { requireRole } from "@/lib/portal/session";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest, { params }: { params: Promise<{ classId: string }> }) {
  const teacher = await requireRole("teacher");
  const { classId } = await params;
  const supabase = await createClient();
  const { data: classRow } = await supabase.from("classes").select("id, name, head_teacher_id, assistant_teacher_id").eq("id", classId).maybeSingle();
  if (!classRow || ![classRow.head_teacher_id, classRow.assistant_teacher_id].includes(teacher.id)) return new NextResponse("Not authorised", { status: 403 });
  const { data: rows, error } = await supabase.from("enrollments").select("student_id, student:profiles!student_id(full_name, email, matric_no), attendance:attendance(status)").eq("class_id", classId).eq("status", "allocated");
  if (error) return new NextResponse(error.message, { status: 500 });
  const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  const csv = ["Student,Email,Matric number,Attended,Missed,Attendance %", ...(rows ?? []).map((row) => {
    const student = row.student as { full_name?: string; email?: string; matric_no?: string } | null;
    const attendance = (row.attendance as { status?: string }[] | null) ?? [];
    const attended = attendance.filter((mark) => mark.status !== "absent").length;
    const missed = attendance.filter((mark) => mark.status === "absent").length;
    const total = attendance.length;
    const percentage = total ? Math.round((attended / total) * 100) : 0;
    return [student?.full_name, student?.email, student?.matric_no, attended, missed, percentage].map(escape).join(",");
  })].join("\n");
  return new NextResponse(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${classRow.name.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-roster.csv"` } });
}
