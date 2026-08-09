export type ApplicationStatus =
  | 'WISHLIST'
  | 'APPLIED'
  | 'INTERVIEW'
  | 'OFFER'
  | 'REJECTED'
  | 'GHOSTED'
  | 'WITHDRAWN'

export interface Company {
  id: number
  companyName: string
  about: string | null
  createdAt: string
  updatedAt: string
}

export interface Job {
  id: number
  jobTitle: string
  jobDescription: string | null
  coverLetter: string | null
  appliedStatus: ApplicationStatus
  appliedDate: string | null
  deadline: string | null
  jobUrl: string | null
  jobSource: string | null
  salaryRange: string | null
  companyId: number
  userId: number
  createdAt: string
  updatedAt: string
}

export interface Interview {
  id: number
  interviewDate: string | null
  roundName: string | null
  notes: string | null
  jobId: number
}

export interface Note {
  id: number
  note: string
  createdAt: string
  jobId: number
}

export interface UpcomingDeadline {
  jobId: number
  jobTitle: string
  companyName: string
  deadline: string
}

export interface DashboardSummary {
  totalApplied: number
  interviews: number
  offers: number
  rejected: number
  upcomingDeadlines: UpcomingDeadline[]
}
