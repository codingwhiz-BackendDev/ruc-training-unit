import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { PROGRAMME_LABELS } from '@/lib/portal/constants'
import { formatStartTime } from '@/lib/portal/format'
import { APPOINTMENT_ROLE_LABELS } from '@/lib/portal/labels'
import type { ClassRow } from '@/lib/portal/types'

type TeachingClassCardProps = {
  classRow: ClassRow
  role: 'head' | 'assistant'
  studentCount: number
}

export function TeachingClassCard({ classRow, role, studentCount }: TeachingClassCardProps) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle className="font-display text-2xl">{classRow.name}</CardTitle>
        <CardDescription>{PROGRAMME_LABELS[classRow.programme_id]}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Your role</dt>
            <dd className="font-medium">{APPOINTMENT_ROLE_LABELS[role]}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Students</dt>
            <dd className="font-medium">
              {studentCount} of {classRow.capacity} seats
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Venue</dt>
            <dd className="font-medium">{classRow.venue}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Time</dt>
            <dd className="font-medium">Sundays at {formatStartTime(classRow.start_time)}</dd>
          </div>
        </dl>
      </CardContent>
      <CardFooter>
        <Link href={`/teacher/classes/${classRow.id}`} className={buttonVariants({ className: 'w-full' })}>
          Mark attendance
        </Link>
      </CardFooter>
    </Card>
  )
}
