// ─── Types ────────────────────────────────────────────────────────────────────

export type ComplaintStatus =
  | "Pending"
  | "Under Review"
  | "Resolved"
  | "Rejected"
  | "Closed";
export type ComplaintPriority = "Low" | "Medium" | "High";
export type ComplaintCategory =
  | "Fraud"
  | "Harassment"
  | "Payment Issue"
  | "No Response"
  | "Misbehavior"
  | "Fake Profile"
  | "Threatening"
  | "Spam"
  | "Case Misconduct"
  | "Other";

export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email?: string;
  profileImage?: string;
}

export interface Complaint {
  _id: string;
  subject: string;
  category: ComplaintCategory;
  description: string;
  evidenceFiles: string[];

  createdByType: "Lawyer" | "Client";
  againstUserType: "Lawyer" | "Client";

  againstUser: User;
  createdBy?: User;

  priority: ComplaintPriority;
  status: ComplaintStatus;
  resolvedAt?: string | null;
  adminNotes?: string | null;
  createdAt: string;
}

export type UserRole = "client" | "lawyer";

export interface ComplaintsPageProps {
  userRole: UserRole;
  userName: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

export const CATEGORIES: ComplaintCategory[] = [
  "Fraud",
  "Harassment",
  "Payment Issue",
  "No Response",
  "Misbehavior",
  "Fake Profile",
  "Threatening",
  "Spam",
  "Case Misconduct",
  "Other",
];

export const STATUS_FILTERS = [
  "All",
  "Pending",
  "Under Review",
  "Resolved",
  "Rejected",
  "Closed",
] as const;

export const STATUS_CONFIG: Record<
  ComplaintStatus,
  {
    color: string;
    bg: string;
    border: string;
    dot: string;
  }
> = {
  Pending: {
    color: "#fbbf24",
    bg: "#451a0315",
    border: "#92400e44",
    dot: "#fbbf24",
  },
  "Under Review": {
    color: "#60a5fa",
    bg: "#1e3a5f15",
    border: "#1e40af44",
    dot: "#60a5fa",
  },
  Resolved: {
    color: "#34d399",
    bg: "#06402015",
    border: "#065f3444",
    dot: "#34d399",
  },
  Rejected: {
    color: "#f87171",
    bg: "#450a0a15",
    border: "#7f1d1d44",
    dot: "#f87171",
  },
  Closed: {
    color: "#9ca3af",
    bg: "#11111115",
    border: "#37373744",
    dot: "#9ca3af",
  },
};

export const PRIORITY_CONFIG: Record<ComplaintPriority, { color: string }> = {
  High: { color: "#f87171" },
  Medium: { color: "#C2902D" },
  Low: { color: "#34d399" },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
