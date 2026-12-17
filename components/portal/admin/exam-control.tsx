import { updateExamSettingsAction } from "@/app/admin/actions";
import { SubmitButton } from "@/components/portal/submit-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { ExamSetting } from "@/lib/portal/types";

type ExamControlProps = { setting: ExamSetting | null };

export function ExamControl({ setting }: ExamControlProps) {
  if (!setting) {
    return <Card><CardHeader><CardTitle>Exam mode</CardTitle><CardDescription>Run the exam migration to enable exam controls.</CardDescription></CardHeader></Card>;
  }
  return (
    <Card className="admin-exam-card">
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <CardTitle>Exam mode</CardTitle>
            <CardDescription>One switch controls what teachers can grade and what students can see.</CardDescription>
          </div>
          <span className={`exam-state ${setting.is_enabled ? "is-live" : ""}`}>
            <span />{setting.is_enabled ? "Live" : "Off"}
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <form action={updateExamSettingsAction} className="grid gap-4 md:grid-cols-[1fr_8rem_8rem_auto] md:items-end">
          <div className="space-y-2"><label htmlFor="exam-title" className="text-sm font-medium">Exam title</label><input id="exam-title" name="title" defaultValue={setting.title} required maxLength={120} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" /></div>
          <div className="space-y-2"><label htmlFor="max-score" className="text-sm font-medium">Max score</label><input id="max-score" name="max_score" type="number" min="1" step="0.5" defaultValue={setting.max_score} required className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" /></div>
          <div className="space-y-2"><label htmlFor="pass-mark" className="text-sm font-medium">Pass mark</label><input id="pass-mark" name="pass_mark" type="number" min="0" step="0.5" defaultValue={setting.pass_mark} required className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" /></div>
          <div className="flex items-center gap-3 pb-1"><label className="flex items-center gap-2 text-sm"><input name="is_enabled" type="checkbox" defaultChecked={setting.is_enabled} className="size-4 accent-primary" /> Enable</label><SubmitButton size="sm" pendingLabel="Saving...">Save</SubmitButton></div>
        </form>
      </CardContent>
    </Card>
  );
}
