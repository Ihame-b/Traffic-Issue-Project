export type Role = "citizen" | "officer" | "admin" | "moderator";
export type AccountStatus = "pending" | "active" | "suspended";
export type VerificationStatus = "unverified" | "pending" | "verified" | "rejected";
export type ReportStatus =
  | "submitted"
  | "under_review"
  | "assigned"
  | "resolved"
  | "dismissed";
export type ReportType =
  | "accident"
  | "reckless_driving"
  | "signal_violation"
  | "illegal_parking"
  | "dui"
  | "road_hazard"
  | "unlicensed_vehicle";
export type TicketStatus = "unpaid" | "paid" | "overdue" | "waived";
export type PaymentMethod = "ecocash" | "onemoney" | "bank" | "card";
export type NotificationType = "system" | "case" | "payment" | "message" | "verification";

export type User = {
  id: string;
  role: Role;
  status: AccountStatus;
  verification: VerificationStatus;
  name: string;
  email: string;
  phone: string;
  nationalId: string;
  licenseNumber: string;
  unit?: string;
  rank?: string;
  passwordHash: string;
  mfaEnabled: boolean;
  createdAt: string;
  lastLoginAt?: string;
  documents: IdentityDocument[];
};

export type IdentityDocument = {
  id: string;
  kind: "national_id" | "drivers_license" | "vehicle_reg";
  filename: string;
  url: string;
  uploadedAt: string;
};

export type Report = {
  id: string;
  caseNumber: string;
  type: ReportType;
  status: ReportStatus;
  reporterId: string;
  assignedOfficerId?: string;
  location: string;
  plateNumber: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  evidence: string[];
};

export type Ticket = {
  id: string;
  ticketNumber: string;
  citizenId: string;
  officerId: string;
  reportId?: string;
  violation: string;
  location: string;
  amount: number;
  currency: "USD";
  status: TicketStatus;
  issuedAt: string;
  dueAt: string;
  paidAt?: string;
  paymentMethod?: PaymentMethod;
  paymentRef?: string;
};

export type Conversation = {
  id: string;
  title: string;
  participantIds: string[];
  caseNumber?: string;
  createdAt: string;
};

export type Message = {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  createdAt: string;
};

export type AppNotification = {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  href: string;
  read: boolean;
  createdAt: string;
};

export type AuditLog = {
  id: string;
  actorId: string;
  action: string;
  target: string;
  detail: string;
  createdAt: string;
};

export type OtpChallenge = {
  id: string;
  userId: string;
  code: string;
  purpose: "login" | "register" | "mfa";
  expiresAt: string;
};

export type SystemSettings = {
  orgName: string;
  district: string;
  supportEmail: string;
  supportPhone: string;
  fineGraceDays: number;
  registrationOpen: boolean;
  messagingEnabled: boolean;
};

export type Store = {
  users: User[];
  reports: Report[];
  tickets: Ticket[];
  conversations: Conversation[];
  messages: Message[];
  notifications: AppNotification[];
  auditLogs: AuditLog[];
  otpChallenges: OtpChallenge[];
  settings: SystemSettings;
};
