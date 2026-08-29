import type { ReportStatus, ReportType, Role, TicketStatus, VerificationStatus } from "@/types";

export function money(amount: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function when(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function day(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

export function roleLabel(role: Role) {
  return {
    citizen: "Citizen",
    officer: "Traffic Officer",
    admin: "Administrator",
    moderator: "Ihame Trust LTD",
  }[role];
}

export function reportTypeLabel(type: ReportType) {
  return {
    accident: "Traffic accident",
    reckless_driving: "Reckless driving",
    signal_violation: "Signal / lights violation",
    illegal_parking: "Illegal parking",
    dui: "Suspected DUI",
    road_hazard: "Road hazard",
    unlicensed_vehicle: "Unlicensed vehicle",
  }[type];
}

export function reportStatusLabel(status: ReportStatus) {
  return {
    submitted: "Submitted",
    under_review: "Under review",
    assigned: "Assigned",
    resolved: "Resolved",
    dismissed: "Dismissed",
  }[status];
}

export function ticketStatusLabel(status: TicketStatus) {
  return {
    unpaid: "Unpaid",
    paid: "Paid",
    overdue: "Overdue",
    waived: "Waived",
  }[status];
}

export function verificationLabel(status: VerificationStatus) {
  return {
    unverified: "Unverified",
    pending: "Pending review",
    verified: "Verified",
    rejected: "Rejected",
  }[status];
}

export function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}
