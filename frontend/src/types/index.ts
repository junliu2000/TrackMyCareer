export type ApplicationStatus =
  | 'WISHLIST'
  | 'APPLIED'
  | 'INTERVIEW'
  | 'OFFER'
  | 'REJECTED'
  | 'GHOSTED'
  | 'WITHDRAWN'

export interface CompanyDto {
  id: number
  companyName: string
  about: string | null
  jobCount: number
  createdAt: string
  updatedAt: string
}

export interface CompanyFormValues {
  companyName: string
  about: string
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

export interface InterviewDto {
  id: number
  interviewDate: string | null
  roundName: string | null
  notes: string | null
  jobId: number
  jobTitle: string
  companyName: string
}

export interface InterviewFormValues {
  jobId: string
  interviewDate: string
  roundName: string
  notes: string
}

export interface JobOption {
  id: number
  jobTitle: string
  companyName: string
}

export interface NoteDto {
  id: number
  note: string
  createdAt: string
  jobId: number
  jobTitle: string
  companyName: string
}

export interface NoteFormValues {
  jobId: string
  note: string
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
