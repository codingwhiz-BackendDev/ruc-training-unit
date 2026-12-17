import Link from "next/link";
import { saveExamScoresAction } from "@/app/teacher/actions";
import { SubmitButton } from "@/components/portal/submit-button";
import type { ExamScore, ExamSetting } from "@/lib/portal/types";
import type { RosterStudent } from "./attendance-sheet";

type ExamScoreSheetProps = { classId: string; setting: ExamSetting; roster: RosterStudent[]; scores: ExamScore[] };

export function ExamScoreSheet({ classId, setting, roster, scores }: ExamScoreSheetProps) {
  const scoreMap = new Map(scores.map((score) => [score.student_id, score]));
  return (
    <section className="exam-score-section" aria-labelledby="exam-scores-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="portal-eyebrow">Exam mode live</p><h2 id="exam-scores-heading" className="text-2xl font-semibold">Enter scores</h2><p className="text-sm text-muted-foreground">Pass mark: {setting.pass_mark} / {setting.max_score}</p></div>
        <Link href={`/teacher/classes/${classId}/exam-export`} className="button button-outline" download>Download roster + attendance</Link>
      </div>
      <form action={saveExamScoresAction} className="mt-5 space-y-5">
        <input type="hidden" name="class_id" value={classId} />
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[680px] text-left text-sm"><caption className="sr-only">Exam scores</caption><thead className="border-b border-border text-muted-foreground"><tr><th className="px-4 py-3">Student</th><th className="px-4 py-3">Matric number</th><th className="px-4 py-3">Score / {setting.max_score}</th><th className="px-4 py-3">Note</th><th className="px-4 py-3">Status</th></tr></thead><tbody className="divide-y divide-border">
            {roster.map((row) => { const score = scoreMap.get(row.student_id); const passed = score ? score.score >= setting.pass_mark : null; return <tr key={row.student_id}><td className="px-4 py-3 font-medium">{row.student?.full_name ?? "Unnamed student"}</td><td className="px-4 py-3 text-muted-foreground">{row.student?.matric_no ?? "—"}</td><td className="px-4 py-3"><input name={`score_${row.student_id}`} type="number" min="0" max={setting.max_score} step="0.5" defaultValue={score?.score ?? ""} className="h-10 w-28 rounded-md border border-input bg-background px-3" aria-label={`Score for ${row.student?.full_name ?? "student"}`} /></td><td className="px-4 py-3"><input name={`remark_${row.student_id}`} defaultValue={score?.remarks ?? ""} maxLength={500} className="h-10 w-full min-w-40 rounded-md border border-input bg-background px-3" placeholder="Optional" /></td><td className="px-4 py-3">{passed === null ? <span className="text-muted-foreground">Not graded</span> : <span className={passed ? "exam-pass" : "exam-fail"}>{passed ? "Passed" : "Not passed"}</span>}</td></tr>; })}
          </tbody></table>
        </div>
        <SubmitButton pendingLabel="Saving scores...">Save exam scores</SubmitButton>
      </form>
    </section>
  );
}
