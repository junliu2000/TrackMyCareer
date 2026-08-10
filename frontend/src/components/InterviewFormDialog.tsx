import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { api } from '@/lib/api'
import type { InterviewDto, InterviewFormValues, JobOption } from '@/types'

const EMPTY_VALUES: InterviewFormValues = {
  jobId: '',
  interviewDate: '',
  roundName: '',
  notes: '',
}

function toDatetimeLocalValue(iso: string): string {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function toInterviewFormValues(interview: InterviewDto): InterviewFormValues {
  return {
    jobId: String(interview.jobId),
    interviewDate: interview.interviewDate ? toDatetimeLocalValue(interview.interviewDate) : '',
    roundName: interview.roundName ?? '',
    notes: interview.notes ?? '',
  }
}

interface InterviewFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  interview: InterviewDto | null
  jobOptions: JobOption[]
  onSaved: () => void
}

export function InterviewFormDialog({
  open,
  onOpenChange,
  interview,
  jobOptions,
  onSaved,
}: InterviewFormDialogProps) {
  const [values, setValues] = useState<InterviewFormValues>(EMPTY_VALUES)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    setValues(interview ? toInterviewFormValues(interview) : EMPTY_VALUES)
  }, [interview, open])

  function update<K extends keyof InterviewFormValues>(key: K, value: InterviewFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    const payload = {
      jobId: Number(values.jobId),
      interviewDate: values.interviewDate ? new Date(values.interviewDate).toISOString() : null,
      roundName: values.roundName || null,
      notes: values.notes || null,
    }
    try {
      if (interview) {
        await api.put(`/api/interviews/${interview.id}`, payload)
      } else {
        await api.post('/api/interviews', payload)
      }
      onSaved()
      onOpenChange(false)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{interview ? 'Edit Interview' : 'Add Interview'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label>Job</Label>
            <Select value={values.jobId} onValueChange={(v) => update('jobId', v)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a job" />
              </SelectTrigger>
              <SelectContent>
                {jobOptions.map((job) => (
                  <SelectItem key={job.id} value={String(job.id)}>
                    {job.jobTitle} at {job.companyName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="roundName">Round Name</Label>
              <Input
                id="roundName"
                placeholder="Phone Screen, Technical, Final..."
                value={values.roundName}
                onChange={(e) => update('roundName', e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="interviewDate">Date &amp; Time</Label>
              <Input
                id="interviewDate"
                type="datetime-local"
                value={values.interviewDate}
                onChange={(e) => update('interviewDate', e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              rows={4}
              value={values.notes}
              onChange={(e) => update('notes', e.target.value)}
            />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={submitting || !values.jobId}>
              {submitting ? 'Saving...' : 'Save'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
