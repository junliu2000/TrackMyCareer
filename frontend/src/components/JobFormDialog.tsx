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
import type { ApplicationStatus, JobDto, JobFormValues } from '@/types'

const STATUS_OPTIONS: ApplicationStatus[] = [
  'WISHLIST',
  'APPLIED',
  'INTERVIEW',
  'OFFER',
  'REJECTED',
  'GHOSTED',
  'WITHDRAWN',
]

const EMPTY_VALUES: JobFormValues = {
  jobTitle: '',
  companyName: '',
  appliedStatus: 'WISHLIST',
  jobDescription: '',
  coverLetter: '',
  appliedDate: '',
  deadline: '',
  jobUrl: '',
  jobSource: '',
  salaryRange: '',
}

function toFormValues(job: JobDto): JobFormValues {
  return {
    jobTitle: job.jobTitle,
    companyName: job.companyName,
    appliedStatus: job.appliedStatus,
    jobDescription: job.jobDescription ?? '',
    coverLetter: job.coverLetter ?? '',
    appliedDate: job.appliedDate ?? '',
    deadline: job.deadline ?? '',
    jobUrl: job.jobUrl ?? '',
    jobSource: job.jobSource ?? '',
    salaryRange: job.salaryRange ?? '',
  }
}

interface JobFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  job: JobDto | null
  onSaved: () => void
}

export function JobFormDialog({ open, onOpenChange, job, onSaved }: JobFormDialogProps) {
  const [values, setValues] = useState<JobFormValues>(EMPTY_VALUES)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    setValues(job ? toFormValues(job) : EMPTY_VALUES)
  }, [job, open])

  function update<K extends keyof JobFormValues>(key: K, value: JobFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    const payload = {
      jobTitle: values.jobTitle,
      companyName: values.companyName,
      appliedStatus: values.appliedStatus,
      jobDescription: values.jobDescription || null,
      coverLetter: values.coverLetter || null,
      appliedDate: values.appliedDate || null,
      deadline: values.deadline || null,
      jobUrl: values.jobUrl || null,
      jobSource: values.jobSource || null,
      salaryRange: values.salaryRange || null,
    }
    try {
      if (job) {
        await api.put(`/api/jobs/${job.id}`, payload)
      } else {
        await api.post('/api/jobs', payload)
      }
      onSaved()
      onOpenChange(false)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{job ? 'Edit Job' : 'Add Job'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="jobTitle">Job Title</Label>
              <Input
                id="jobTitle"
                value={values.jobTitle}
                onChange={(e) => update('jobTitle', e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="companyName">Company</Label>
              <Input
                id="companyName"
                value={values.companyName}
                onChange={(e) => update('companyName', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="flex flex-col gap-2">
              <Label>Status</Label>
              <Select
                value={values.appliedStatus}
                onValueChange={(v) => update('appliedStatus', v as ApplicationStatus)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="appliedDate">Applied Date</Label>
              <Input
                id="appliedDate"
                type="date"
                value={values.appliedDate}
                onChange={(e) => update('appliedDate', e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="deadline">Deadline</Label>
              <Input
                id="deadline"
                type="date"
                value={values.deadline}
                onChange={(e) => update('deadline', e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="jobUrl">Job URL</Label>
              <Input
                id="jobUrl"
                value={values.jobUrl}
                onChange={(e) => update('jobUrl', e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="jobSource">Source</Label>
              <Input
                id="jobSource"
                placeholder="LinkedIn, Indeed, Referral..."
                value={values.jobSource}
                onChange={(e) => update('jobSource', e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="salaryRange">Salary Range</Label>
            <Input
              id="salaryRange"
              value={values.salaryRange}
              onChange={(e) => update('salaryRange', e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="jobDescription">Job Description</Label>
            <Textarea
              id="jobDescription"
              rows={3}
              value={values.jobDescription}
              onChange={(e) => update('jobDescription', e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="coverLetter">Cover Letter</Label>
            <Textarea
              id="coverLetter"
              rows={3}
              value={values.coverLetter}
              onChange={(e) => update('coverLetter', e.target.value)}
            />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
