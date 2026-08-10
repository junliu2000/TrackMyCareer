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

export interface JobDto {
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
  companyName: string
  createdAt: string
  updatedAt: string
}

export interface JobFormValues {
  jobTitle: string
  companyName: string
  appliedStatus: ApplicationStatus
  jobDescription: string
  coverLetter: string
  appliedDate: string
  deadline: string
  jobUrl: string
  jobSource: string
  salaryRange: string
}

export interface Page<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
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
