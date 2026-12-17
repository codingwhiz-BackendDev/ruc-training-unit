import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { ExamScore, ExamSetting } from "@/lib/portal/types";

type ExamResultPanelProps = { setting: ExamSetting; score: ExamScore | null };

export function ExamResultPanel({ setting, score }: ExamResultPanelProps) {
  if (!score) return <Card className="exam-student-card"><CardHeader><CardTitle>{setting.title}</CardTitle><CardDescription>Your teacher has not published your score yet.</CardDescription></CardHeader></Card>;
  const passed = score.score >= setting.pass_mark;
  return <Card className="exam-student-card"><CardHeader><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="portal-eyebrow">Exam result</p><CardTitle>{setting.title}</CardTitle></div><span className={passed ? "exam-pass" : "exam-fail"}>{passed ? "Passed" : "Not passed"}</span></div><CardDescription>Your result is now visible on your student dashboard.</CardDescription></CardHeader><CardContent><div className="exam-result-score"><strong>{score.score}</strong><span>/ {setting.max_score}</span></div>{score.remarks ? <p className="mt-4 text-sm text-muted-foreground">{score.remarks}</p> : null}</CardContent></Card>;
}
