import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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
import type { NoteDto, NoteFormValues, JobOption } from '@/types'

const EMPTY_VALUES: NoteFormValues = {
  jobId: '',
  note: '',
}

function toNoteFormValues(note: NoteDto): NoteFormValues {
  return {
    jobId: String(note.jobId),
    note: note.note,
  }
}

interface NoteFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  note: NoteDto | null
  jobOptions: JobOption[]
  onSaved: () => void
}

export function NoteFormDialog({ open, onOpenChange, note, jobOptions, onSaved }: NoteFormDialogProps) {
  const [values, setValues] = useState<NoteFormValues>(EMPTY_VALUES)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    setValues(note ? toNoteFormValues(note) : EMPTY_VALUES)
  }, [note, open])

  function update<K extends keyof NoteFormValues>(key: K, value: NoteFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    const payload = {
      jobId: Number(values.jobId),
      note: values.note,
    }
    try {
      if (note) {
        await api.put(`/api/notes/${note.id}`, payload)
      } else {
        await api.post('/api/notes', payload)
      }
      onSaved()
      onOpenChange(false)
    } finally {
      setSubmitting(false)
    }
  }

  const canSubmit = values.jobId !== '' && values.note.trim() !== ''

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{note ? 'Edit Note' : 'Add Note'}</DialogTitle>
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

          <div className="flex flex-col gap-2">
            <Label htmlFor="note">Note</Label>
            <Textarea
              id="note"
              rows={6}
              value={values.note}
              onChange={(e) => update('note', e.target.value)}
              required
            />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={submitting || !canSubmit}>
              {submitting ? 'Saving...' : 'Save'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
