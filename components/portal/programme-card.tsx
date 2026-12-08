import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { formatStartTime } from '@/lib/portal/format'
import type { ClassRow, Programme } from '@/lib/portal/types'

type ProgrammeCardProps = {
  programme: Programme
  classes: ClassRow[]
}

export function ProgrammeCard({ programme, classes }: ProgrammeCardProps) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle className="font-serif text-2xl">{programme.name}</CardTitle>
        <CardDescription className="text-pretty">{programme.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        {classes.length > 0 ? (
          <ul className="divide-y divide-border">
            {classes.map((classRow) => (
              <li key={classRow.id} className="flex flex-col gap-0.5 py-3 text-sm">
                <span className="font-medium">{classRow.name}</span>
                <span className="text-muted-foreground">
                  {classRow.venue}, Sundays at {formatStartTime(classRow.start_time)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">Classes for this programme are being scheduled.</p>
        )}
      </CardContent>
      <CardFooter>
        <Link href={`/auth/sign-up?programme=${programme.id}`} className={buttonVariants({ className: 'w-full' })}>
          Register for this programme
        </Link>
      </CardFooter>
    </Card>
  )
}
