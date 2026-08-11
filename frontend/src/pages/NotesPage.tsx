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
import { NoteFormDialog } from '@/components/NoteFormDialog'
import { api } from '@/lib/api'
import type { NoteDto, JobOption } from '@/types'

export function NotesPage() {
  const [notes, setNotes] = useState<NoteDto[]>([])
  const [jobOptions, setJobOptions] = useState<JobOption[]>([])

  const [formOpen, setFormOpen] = useState(false)
  const [editingNote, setEditingNote] = useState<NoteDto | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<NoteDto | null>(null)

  function refetchNotes() {
    api.get<NoteDto[]>('/api/notes').then((res) => setNotes(res.data))
  }

  useEffect(() => {
    refetchNotes()
    api.get<JobOption[]>('/api/jobs/options').then((res) => setJobOptions(res.data))
  }, [])

  function openAddDialog() {
    setEditingNote(null)
    setFormOpen(true)
  }

  function openEditDialog(note: NoteDto) {
    setEditingNote(note)
    setFormOpen(true)
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    await api.delete(`/api/notes/${deleteTarget.id}`)
    setDeleteTarget(null)
    refetchNotes()
  }

  return (
    <div className="mx-auto max-w-5xl p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Notes</h1>
        <Button onClick={openAddDialog} disabled={jobOptions.length === 0}>
          Add Note
        </Button>
      </div>

      {jobOptions.length === 0 && (
        <p className="mb-4 text-sm text-muted-foreground">
          Add a job first before adding a note for it.
        </p>
      )}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Job</TableHead>
            <TableHead>Note</TableHead>
            <TableHead>Created At</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {notes.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-muted-foreground">
                No notes found
              </TableCell>
            </TableRow>
          ) : (
            notes.map((note) => (
              <TableRow key={note.id}>
                <TableCell>
                  {note.jobTitle} <span className="text-muted-foreground">at {note.companyName}</span>
                </TableCell>
                <TableCell className="max-w-md whitespace-pre-wrap">{note.note}</TableCell>
                <TableCell>{new Date(note.createdAt).toLocaleString()}</TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" size="sm" onClick={() => openEditDialog(note)}>
                    Edit
                  </Button>{' '}
                  <Button variant="destructive" size="sm" onClick={() => setDeleteTarget(note)}>
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <NoteFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        note={editingNote}
        jobOptions={jobOptions}
        onSaved={refetchNotes}
      />

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this note?</AlertDialogTitle>
            <AlertDialogDescription>
              This note on "{deleteTarget?.jobTitle}" will be permanently deleted.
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
