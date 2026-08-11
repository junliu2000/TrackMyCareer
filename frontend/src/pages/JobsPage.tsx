import { useEffect, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { JobFormDialog } from '@/components/JobFormDialog'
import { api } from '@/lib/api'
import type { ApplicationStatus, JobDto, Page } from '@/types'

const STATUS_FILTER_OPTIONS: (ApplicationStatus | 'ALL')[] = [
  'ALL',
  'WISHLIST',
  'APPLIED',
  'INTERVIEW',
  'OFFER',
  'REJECTED',
  'GHOSTED',
  'WITHDRAWN',
]

const SORT_FIELDS = [
  { value: 'deadline', label: 'Deadline' },
  { value: 'appliedDate', label: 'Applied Date' },
] as const

export function JobsPage() {
  const [data, setData] = useState<Page<JobDto> | null>(null)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [status, setStatus] = useState<ApplicationStatus | 'ALL'>('ALL')
  const [sortField, setSortField] = useState<(typeof SORT_FIELDS)[number]['value']>('deadline')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [page, setPage] = useState(0)

  const [formOpen, setFormOpen] = useState(false)
  const [editingJob, setEditingJob] = useState<JobDto | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<JobDto | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300)
    return () => clearTimeout(timer)
  }, [search])

  useEffect(() => {
    setPage(0)
  }, [debouncedSearch, status, sortField, sortDir])

  function refetch() {
    api
      .get<Page<JobDto>>('/api/jobs', {
        params: {
          search: debouncedSearch || undefined,
          status: status === 'ALL' ? undefined : status,
          page,
          sort: `${sortField},${sortDir}`,
        },
      })
      .then((res) => setData(res.data))
  }

  useEffect(refetch, [debouncedSearch, status, sortField, sortDir, page])

  function openAddDialog() {
    setEditingJob(null)
    setFormOpen(true)
  }

  function openEditDialog(job: JobDto) {
    setEditingJob(job)
    setFormOpen(true)
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    await api.delete(`/api/jobs/${deleteTarget.id}`)
    setDeleteTarget(null)
    refetch()
  }

  const jobs = data?.content ?? []

  return (
    <div className="mx-auto max-w-5xl p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">All Jobs</h1>
        <Button onClick={openAddDialog}>Add Job</Button>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Input
          placeholder="Search title or company..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />

        <Select value={status} onValueChange={(v) => setStatus(v as ApplicationStatus | 'ALL')}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_FILTER_OPTIONS.map((s) => (
              <SelectItem key={s} value={s}>
                {s === 'ALL' ? 'All Statuses' : s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={sortField} onValueChange={(v) => setSortField(v as typeof sortField)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_FIELDS.map((f) => (
              <SelectItem key={f.value} value={f.value}>
                Sort: {f.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
        >
          {sortDir === 'asc' ? 'Ascending' : 'Descending'}
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Job Title</TableHead>
            <TableHead>Company</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Applied Date</TableHead>
            <TableHead>Deadline</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {jobs.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-muted-foreground">
                No jobs found
              </TableCell>
            </TableRow>
          ) : (
            jobs.map((job) => (
              <TableRow key={job.id}>
                <TableCell>{job.jobTitle}</TableCell>
                <TableCell>{job.companyName}</TableCell>
                <TableCell>
                  <Badge variant="secondary">{job.appliedStatus}</Badge>
                </TableCell>
                <TableCell>{job.appliedDate ?? '—'}</TableCell>
                <TableCell>{job.deadline ?? '—'}</TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" size="sm" onClick={() => openEditDialog(job)}>
                    Edit
                  </Button>{' '}
                  <Button variant="destructive" size="sm" onClick={() => setDeleteTarget(job)}>
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      {data && data.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Page {data.number + 1} of {data.totalPages}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 0}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page + 1 >= data.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      <JobFormDialog open={formOpen} onOpenChange={setFormOpen} job={editingJob} onSaved={refetch} />

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this job?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget && `"${deleteTarget.jobTitle}" at ${deleteTarget.companyName} will be permanently deleted.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
