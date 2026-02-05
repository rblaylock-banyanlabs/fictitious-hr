export type CareerEventType =
  | "promotion"
  | "certification"
  | "role_change"
  | "performance_review"
  | "award"
  | "project_milestone"
  | "skill_endorsement"
  | "onboarding";

export type VerificationStatus = "pending" | "verified" | "rejected";
export type EmployeeStatus = "active" | "inactive";

export type EmployeeLevel =
  | "IC1"
  | "IC2"
  | "IC3"
  | "Senior"
  | "Staff"
  | "Lead"
  | "Manager"
  | "Director";

export interface Employee {
  id: string;
  haloId: string | null;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string | null;
  departmentId: string;
  currentTitle: string;
  currentLevel: EmployeeLevel;
  startDate: string; // ISO 8601
  status: EmployeeStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CareerEvent {
  id: string;
  employeeId: string;
  type: CareerEventType;
  title: string;
  description: string | null;
  metadata: Record<string, unknown>;
  occurredAt: string;
  verificationStatus: VerificationStatus;
  haloTransactionHash: string | null;
  createdAt: string;
}

export interface Certification {
  id: string;
  employeeId: string;
  name: string;
  issuingBody: string;
  dateEarned: string;
  expirationDate: string | null;
  verificationUrl: string | null;
  careerEventId: string;
}

export interface PerformanceReview {
  id: string;
  employeeId: string;
  reviewPeriod: string;
  overallRating: 1 | 2 | 3 | 4 | 5;
  strengths: string[];
  growthAreas: string[];
  reviewerName: string;
  careerEventId: string;
}

export interface Department {
  id: string;
  name: string;
  managerId: string | null;
}

export interface Organization {
  id: string;
  name: string;
  industry: string;
  founded: string;
}

export interface VerificationResponse {
  verified: boolean;
  event: CareerEvent;
  organization: {
    id: string;
    name: string;
  };
  employee: {
    id: string;
    name: string;
    currentTitle: string;
    haloId: string | null;
  };
  signature: string;
  timestamp: string;
}
