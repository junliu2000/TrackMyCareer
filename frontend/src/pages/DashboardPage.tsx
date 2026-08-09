import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { api } from '@/lib/api'
import type { DashboardSummary } from '@/types'

function SummaryCard({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm text-muted-foreground">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-semibold">{value}</p>
      </CardContent>
    </Card>
  )
}

export function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null)

  useEffect(() => {
    api.get<DashboardSummary>('/api/dashboard/summary').then((res) => setSummary(res.data))
  }, [])

  if (!summary) {
    return null
  }

  return (
    <div className="mx-auto max-w-4xl p-8">
      <h1 className="mb-6 text-2xl font-semibold">Track My Career</h1>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <SummaryCard label="Total Applied" value={summary.totalApplied} />
        <SummaryCard label="Interviews" value={summary.interviews} />
        <SummaryCard label="Offers" value={summary.offers} />
        <SummaryCard label="Rejected" value={summary.rejected} />
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Upcoming Deadlines</CardTitle>
        </CardHeader>
        <CardContent>
          {summary.upcomingDeadlines.length === 0 ? (
            <p className="text-sm text-muted-foreground">No upcoming deadlines</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {summary.upcomingDeadlines.map((job) => (
                <li key={job.jobId} className="flex items-center justify-between text-sm">
                  <span>
                    {job.jobTitle} <span className="text-muted-foreground">at {job.companyName}</span>
                  </span>
                  <span className="text-muted-foreground">{job.deadline}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
