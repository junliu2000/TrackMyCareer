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
import { api } from '@/lib/api'
import type { CompanyDto, CompanyFormValues } from '@/types'

const EMPTY_VALUES: CompanyFormValues = {
  companyName: '',
  about: '',
}

function toCompanyFormValues(company: CompanyDto): CompanyFormValues {
  return {
    companyName: company.companyName,
    about: company.about ?? '',
  }
}

interface CompanyFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  company: CompanyDto | null
  onSaved: () => void
}

export function CompanyFormDialog({ open, onOpenChange, company, onSaved }: CompanyFormDialogProps) {
  const [values, setValues] = useState<CompanyFormValues>(EMPTY_VALUES)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setValues(company ? toCompanyFormValues(company) : EMPTY_VALUES)
    setError(null)
  }, [company, open])

  function update<K extends keyof CompanyFormValues>(key: K, value: CompanyFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    const payload = {
      companyName: values.companyName,
      about: values.about || null,
    }
    try {
      if (company) {
        await api.put(`/api/companies/${company.id}`, payload)
      } else {
        await api.post('/api/companies', payload)
      }
      onSaved()
      onOpenChange(false)
    } catch (err) {
      if (isAxiosConflict(err)) {
        setError('A company with this name already exists.')
      } else {
        setError('Something went wrong. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  function isAxiosConflict(err: unknown): boolean {
    return typeof err === 'object' && err !== null && 'response' in err &&
      (err as { response?: { status?: number } }).response?.status === 409
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{company ? 'Edit Company' : 'Add Company'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="companyName">Company Name</Label>
            <Input
              id="companyName"
              value={values.companyName}
              onChange={(e) => update('companyName', e.target.value)}
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="about">About</Label>
            <Textarea
              id="about"
              rows={5}
              value={values.about}
              onChange={(e) => update('about', e.target.value)}
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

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
