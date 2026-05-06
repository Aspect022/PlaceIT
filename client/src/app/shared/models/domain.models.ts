export type UserRole = 'student' | 'officer' | 'hr';
export type DriveStatus = 'upcoming' | 'open' | 'in_progress' | 'completed';
export type ApplicationStatus = 'applied' | 'shortlisted' | 'r1' | 'r2' | 'r3' | 'offer' | 'rejected';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  collegeId?: string;
  department?: string;
  branch?: string;
  graduationYear?: number;
  cgpa?: number;
  phone?: string;
  skills?: string[];
  resumeUrl?: string;
  isApproved: boolean;
}

export interface Company {
  _id: string;
  name: string;
  website?: string;
  logoUrl?: string;
  isApproved: boolean;
}

export interface Drive {
  _id: string;
  companyId: Company;
  title: string;
  description: string;
  ctc: string;
  jobType: 'FTE' | 'Intern' | 'Both';
  eligibility: {
    minCGPA: number;
    branches: string[];
    graduationYear: number;
  };
  rounds: Array<{ name: string; description?: string }>;
  status: DriveStatus;
  applicationDeadline: string;
  hasApplied?: boolean;
  applicationStatus?: ApplicationStatus;
}

export interface Application {
  _id: string;
  studentId: User;
  driveId: Drive;
  status: ApplicationStatus;
  currentRound: number;
  roundFeedback: Array<{ round: number; note: string; updatedAt: string }>;
  appliedAt: string;
  updatedAt: string;
}

export interface Announcement {
  _id: string;
  title: string;
  body: string;
  attachmentUrl?: string;
  createdAt: string;
}
