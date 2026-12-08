import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { formatSessionDate } from '@/lib/portal/format'
import { selectClassName } from '@/lib/portal/ui'

type SessionDateFormProps = {
  sundays: string[]
  selected: string
}

export function SessionDateForm({ sundays, selected }: SessionDateFormProps) {
  return (
    <form method="get" className="flex flex-wrap items-end gap-3">
      <div className="w-72 space-y-2">
        <Label htmlFor="date">Sunday session</Label>
        <select id="date" name="date" defaultValue={selected} className={selectClassName}>
          {sundays.map((sunday) => (
            <option key={sunday} value={sunday}>
              {formatSessionDate(sunday)}
            </option>
          ))}
        </select>
      </div>
      <Button type="submit" variant="outline">
        Show session
      </Button>
    </form>
  )
}
