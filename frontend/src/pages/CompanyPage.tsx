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
import { CompanyFormDialog } from '@/components/CompanyFormDialog'
import { api } from '@/lib/api'
import type { CompanyDto } from '@/types'

export function CompanyPage() {
  const [companies, setCompanies] = useState<CompanyDto[]>([])

  const [formOpen, setFormOpen] = useState(false)
  const [editingCompany, setEditingCompany] = useState<CompanyDto | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<CompanyDto | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  function refetchCompanies() {
    api.get<CompanyDto[]>('/api/companies').then((res) => setCompanies(res.data))
  }

  useEffect(refetchCompanies, [])

  function openAddDialog() {
    setEditingCompany(null)
    setFormOpen(true)
  }

  function openEditDialog(company: CompanyDto) {
    setEditingCompany(company)
    setFormOpen(true)
  }

  function openDeleteDialog(company: CompanyDto) {
    setDeleteTarget(company)
    setDeleteError(null)
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    try {
      await api.delete(`/api/companies/${deleteTarget.id}`)
      setDeleteTarget(null)
      refetchCompanies()
    } catch (err) {
      if (
        typeof err === 'object' &&
        err !== null &&
        'response' in err &&
        (err as { response?: { status?: number } }).response?.status === 409
      ) {
        setDeleteError('This company still has jobs linked to it and can’t be deleted.')
      } else {
        setDeleteError('Something went wrong. Please try again.')
      }
    }
  }

  return (
    <div className="mx-auto max-w-4xl p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Companies</h1>
        <Button onClick={openAddDialog}>Add Company</Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>About</TableHead>
            <TableHead>Jobs</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {companies.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-muted-foreground">
                No companies found
              </TableCell>
            </TableRow>
          ) : (
            companies.map((company) => (
              <TableRow key={company.id}>
                <TableCell>{company.companyName}</TableCell>
                <TableCell className="max-w-md truncate">{company.about ?? '—'}</TableCell>
                <TableCell>{company.jobCount}</TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" size="sm" onClick={() => openEditDialog(company)}>
                    Edit
                  </Button>{' '}
                  <Button variant="destructive" size="sm" onClick={() => openDeleteDialog(company)}>
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <CompanyFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        company={editingCompany}
        onSaved={refetchCompanies}
      />

      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null)
            setDeleteError(null)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this company?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget && `"${deleteTarget.companyName}" will be permanently deleted.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {deleteError && <p className="text-sm text-destructive">{deleteError}</p>}
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault()
                confirmDelete()
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
