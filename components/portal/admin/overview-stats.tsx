type Stat = {
  label: string
  value: number
}

type OverviewStatsProps = {
  stats: Stat[]
}

export function OverviewStats({ stats }: OverviewStatsProps) {
  return (
    <dl className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
      {stats.map((stat) => (
        <div key={stat.label} className="rounded-xl border border-border bg-card p-4">
          <dt className="text-sm text-muted-foreground">{stat.label}</dt>
          <dd className="mt-1 font-display text-3xl font-semibold">{stat.value}</dd>
        </div>
      ))}
    </dl>
  )
}
