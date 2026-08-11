import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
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
import { InterviewFormDialog } from '@/components/InterviewFormDialog'
import { api } from '@/lib/api'
import type { InterviewDto, JobOption } from '@/types'

export function InterviewsPage() {
  const [interviews, setInterviews] = useState<InterviewDto[]>([])
  const [jobOptions, setJobOptions] = useState<JobOption[]>([])

  const [formOpen, setFormOpen] = useState(false)
  const [editingInterview, setEditingInterview] = useState<InterviewDto | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<InterviewDto | null>(null)

  function refetchInterviews() {
    api.get<InterviewDto[]>('/api/interviews').then((res) => setInterviews(res.data))
  }

  useEffect(() => {
    refetchInterviews()
    api.get<JobOption[]>('/api/jobs/options').then((res) => setJobOptions(res.data))
  }, [])

  function openAddDialog() {
    setEditingInterview(null)
    setFormOpen(true)
  }

  function openEditDialog(interview: InterviewDto) {
    setEditingInterview(interview)
    setFormOpen(true)
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    await api.delete(`/api/interviews/${deleteTarget.id}`)
    setDeleteTarget(null)
    refetchInterviews()
  }

  return (
    <div className="mx-auto max-w-5xl p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Interviews</h1>
        <Button onClick={openAddDialog} disabled={jobOptions.length === 0}>
          Add Interview
        </Button>
      </div>

      {jobOptions.length === 0 && (
        <p className="mb-4 text-sm text-muted-foreground">
          Add a job first before scheduling an interview for it.
        </p>
      )}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Job</TableHead>
            <TableHead>Round</TableHead>
            <TableHead>Date &amp; Time</TableHead>
            <TableHead>Notes</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {interviews.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                No interviews found
              </TableCell>
            </TableRow>
          ) : (
            interviews.map((interview) => (
              <TableRow key={interview.id}>
                <TableCell>
                  {interview.jobTitle} <span className="text-muted-foreground">at {interview.companyName}</span>
                </TableCell>
                <TableCell>{interview.roundName ?? '—'}</TableCell>
                <TableCell>
                  {interview.interviewDate ? new Date(interview.interviewDate).toLocaleString() : '—'}
                </TableCell>
                <TableCell className="max-w-xs truncate">{interview.notes ?? '—'}</TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" size="sm" onClick={() => openEditDialog(interview)}>
                    Edit
                  </Button>{' '}
                  <Button variant="destructive" size="sm" onClick={() => setDeleteTarget(interview)}>
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <InterviewFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        interview={editingInterview}
        jobOptions={jobOptions}
        onSaved={refetchInterviews}
      />

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this interview?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget &&
                `The ${deleteTarget.roundName ?? 'interview'} round for "${deleteTarget.jobTitle}" will be permanently deleted.`}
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
