"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { SESSION_COOKIE, getSessionUser, homeFor } from "@/lib/auth";
import { hashPassword, otpCode, passwordsMatch, signSession, uid } from "@/lib/crypto";
import { readStore, updateStore } from "@/lib/db";
import type { ReportType, Role } from "@/types";

export type ActionState = { error?: string; ok?: string; challengeId?: string } | null;

function notify(
  store: ReturnType<typeof readStore>,
  userId: string,
  title: string,
  body: string,
  href: string,
  type: "system" | "case" | "payment" | "message" | "verification" = "system",
) {
  store.notifications.unshift({
    id: uid("ntf"),
    userId,
    type,
    title,
    body,
    href,
    read: false,
    createdAt: new Date().toISOString(),
  });
}

function audit(
  store: ReturnType<typeof readStore>,
  actorId: string,
  action: string,
  target: string,
  detail: string,
) {
  store.auditLogs.unshift({
    id: uid("aud"),
    actorId,
    action,
    target,
    detail,
    createdAt: new Date().toISOString(),
  });
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const store = readStore();
  const user = store.users.find((item) => item.email.toLowerCase() === email);

  if (!user || !passwordsMatch(password, user.passwordHash)) {
    return { error: "Those credentials do not match a Marconza account." };
  }
  if (user.status === "suspended") {
    return { error: "This account is suspended. Contact district command." };
  }

  const challengeId = uid("otp");
  await updateStore((next) => {
    next.otpChallenges = next.otpChallenges.filter((item) => item.userId !== user.id);
    next.otpChallenges.push({
      id: challengeId,
      userId: user.id,
      code: otpCode(),
      purpose: "login",
      expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
    });
    audit(next, user.id, "LOGIN_CHALLENGE", user.id, "OTP issued for sign-in.");
  });

  return { challengeId, ok: "Enter the verification code sent to your email and phone." };
}

export async function verifyOtpAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const challengeId = String(formData.get("challengeId") ?? "");
  const code = String(formData.get("code") ?? "").replace(/\s/g, "");
  const store = readStore();
  const challenge = store.otpChallenges.find((item) => item.id === challengeId);

  if (!challenge || new Date(challenge.expiresAt) < new Date()) {
    return { error: "This code has expired. Sign in again." };
  }
  if (code !== challenge.code) {
    return { error: "Incorrect verification code." };
  }

  const user = store.users.find((item) => item.id === challenge.userId);
  if (!user) return { error: "Account not found." };

  await updateStore((next) => {
    next.otpChallenges = next.otpChallenges.filter((item) => item.id !== challengeId);
    const found = next.users.find((item) => item.id === user.id);
    if (found) found.lastLoginAt = new Date().toISOString();
    audit(next, user.id, "LOGIN_SUCCESS", user.id, "Signed in with OTP.");
  });

  const jar = await cookies();
  jar.set(SESSION_COOKIE, signSession(user.id), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
    secure: process.env.NODE_ENV === "production",
  });

  redirect(homeFor(user.role));
}

export async function registerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const phone = String(formData.get("phone") ?? "").trim();
  const nationalId = String(formData.get("nationalId") ?? "").trim();
  const licenseNumber = String(formData.get("licenseNumber") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const settings = readStore().settings;

  if (!settings.registrationOpen) {
    return { error: "Registration is temporarily closed by district command." };
  }
  if (!name || !email || !phone || !nationalId || password.length < 8) {
    return { error: "Complete all required fields. Password must be at least 8 characters." };
  }
  if (readStore().users.some((item) => item.email.toLowerCase() === email)) {
    return { error: "An account with this email already exists." };
  }

  const challengeId = uid("otp");
  const userId = uid("usr");

  await updateStore((next) => {
    next.users.push({
      id: userId,
      role: "citizen",
      status: "pending",
      verification: "unverified",
      name,
      email,
      phone,
      nationalId,
      licenseNumber,
      passwordHash: hashPassword(password),
      mfaEnabled: true,
      createdAt: new Date().toISOString(),
      documents: [],
    });
    next.otpChallenges.push({
      id: challengeId,
      userId,
      code: otpCode(),
      purpose: "register",
      expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
    });
    audit(next, userId, "USER_REGISTERED", userId, `${name} submitted a new citizen account.`);
    const admins = next.users.filter((item) => item.role === "admin");
    for (const admin of admins) {
      notify(next, admin.id, "New registration", `${name} requested a citizen account.`, "/admin/users", "system");
    }
  });

  return { challengeId, ok: "Account created. Confirm the OTP to finish registration." };
}

export async function logoutAction() {
  const user = await getSessionUser();
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  if (user) {
    await updateStore((next) => {
      audit(next, user.id, "LOGOUT", user.id, "Signed out.");
    });
  }
  redirect("/login");
}

export async function createReportAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getSessionUser();
  if (!user) return { error: "Sign in required." };
  if (user.role !== "citizen") return { error: "Only citizens can file public incident reports." };

  const type = (String(formData.get("type") ?? "accident") || "accident") as ReportType;
  const location = String(formData.get("location") ?? "").trim();
  const plateNumber = String(formData.get("plateNumber") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  if (!location || !description) return { error: "Location and description are required." };

  const year = new Date().getFullYear();
  const report = await updateStore((store) => {
    const seq = String(4000 + store.reports.length + 1).padStart(5, "0");
    const created = {
      id: uid("rep"),
      caseNumber: `TP-${year}-${seq}`,
      type,
      status: "submitted" as const,
      reporterId: user.id,
      location,
      plateNumber: plateNumber || "N/A",
      description,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      evidence: [],
    };
    store.reports.unshift(created);
    audit(store, user.id, "REPORT_FILED", created.id, `${created.caseNumber} filed at ${location}.`);
    for (const officer of store.users.filter((item) => item.role === "officer" || item.role === "admin")) {
      notify(store, officer.id, "New incident report", `${created.caseNumber} · ${location}`, `/app/reports/${created.id}`, "case");
    }
    notify(store, user.id, "Report received", `${created.caseNumber} is in the confidential queue.`, `/app/reports/${created.id}`, "case");
    return created;
  });

  revalidatePath("/app");
  redirect(`/app/reports/${report.id}`);
}

export async function updateReportStatusAction(formData: FormData) {
  const user = await getSessionUser();
  if (!user || (user.role !== "officer" && user.role !== "admin")) {
    return;
  }
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as "under_review" | "assigned" | "resolved" | "dismissed";
  await updateStore((store) => {
    const report = store.reports.find((item) => item.id === id);
    if (!report) return;
    report.status = status;
    report.updatedAt = new Date().toISOString();
    if (status === "assigned") report.assignedOfficerId = user.id;
    audit(store, user.id, "CASE_UPDATED", id, `${report.caseNumber} set to ${status}.`);
    notify(store, report.reporterId, "Case update", `${report.caseNumber} is now ${status.replace("_", " ")}.`, `/app/reports/${id}`, "case");
  });
  revalidatePath("/app");
  revalidatePath("/admin");
}

export async function issueTicketAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getSessionUser();
  if (!user || (user.role !== "officer" && user.role !== "admin")) {
    return { error: "Only verified officers can issue fines." };
  }

  const citizenId = String(formData.get("citizenId") ?? "");
  const violation = String(formData.get("violation") ?? "").trim();
  const location = String(formData.get("location") ?? "").trim();
  const amount = Number(formData.get("amount") ?? 0);
  const reportId = String(formData.get("reportId") ?? "") || undefined;
  const dueDays = Number(readStore().settings.fineGraceDays);

  if (!citizenId || !violation || !location || !amount) {
    return { error: "Citizen, violation, location, and amount are required." };
  }

  const ticket = await updateStore((store) => {
    const year = new Date().getFullYear();
    const seq = String(1000 + store.tickets.length + 1).padStart(4, "0");
    const created = {
      id: uid("tkt"),
      ticketNumber: `FN-${year}-${seq}`,
      citizenId,
      officerId: user.id,
      reportId,
      violation,
      location,
      amount,
      currency: "USD" as const,
      status: "unpaid" as const,
      issuedAt: new Date().toISOString(),
      dueAt: new Date(Date.now() + dueDays * 24 * 60 * 60 * 1000).toISOString(),
    };
    store.tickets.unshift(created);
    audit(store, user.id, "TICKET_ISSUED", created.id, `${created.ticketNumber} issued for ${amount} USD.`);
    notify(store, citizenId, "Fine issued", `${created.ticketNumber} · USD ${amount.toFixed(2)}`, `/app/tickets/${created.id}`, "payment");
    return created;
  });

  revalidatePath("/app");
  redirect(`/app/tickets/${ticket.id}`);
}

export async function payTicketAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getSessionUser();
  if (!user) return { error: "Sign in required." };
  const id = String(formData.get("id") ?? "");
  const method = String(formData.get("method") ?? "ecocash") as "ecocash" | "onemoney" | "bank" | "card";

  const result = await updateStore((store) => {
    const ticket = store.tickets.find((item) => item.id === id);
    if (!ticket) return { error: "Fine not found." };
    if (ticket.citizenId !== user.id && user.role !== "admin") {
      return { error: "You can only pay your own fines." };
    }
    if (ticket.status === "paid" || ticket.status === "waived") {
      return { error: "This fine is already settled." };
    }
    ticket.status = "paid";
    ticket.paidAt = new Date().toISOString();
    ticket.paymentMethod = method;
    ticket.paymentRef = `${method.toUpperCase()}-${Math.floor(10000000 + Math.random() * 89999999)}`;
    audit(store, user.id, "PAYMENT_COMPLETED", ticket.id, `${ticket.ticketNumber} paid via ${method}.`);
    notify(store, ticket.officerId, "Fine paid", `${ticket.ticketNumber} has been settled.`, `/app/tickets/${ticket.id}`, "payment");
    return { ok: ticket.paymentRef };
  });

  if ("error" in result && result.error) return { error: result.error };
  revalidatePath("/app");
  return { ok: `Payment confirmed. Reference ${result.ok}.` };
}

export async function sendMessageAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getSessionUser();
  if (!user) return { error: "Sign in required." };
  if (!readStore().settings.messagingEnabled) {
    return { error: "Messaging is paused by command." };
  }
  const conversationId = String(formData.get("conversationId") ?? "");
  const body = String(formData.get("body") ?? "").trim();
  if (!body) return { error: "Message cannot be empty." };

  await updateStore((store) => {
    const conversation = store.conversations.find((item) => item.id === conversationId);
    if (!conversation || !conversation.participantIds.includes(user.id)) return;
    store.messages.push({
      id: uid("msg"),
      conversationId,
      senderId: user.id,
      body,
      createdAt: new Date().toISOString(),
    });
    for (const participant of conversation.participantIds.filter((id) => id !== user.id)) {
      notify(store, participant, "Secure message", body.slice(0, 80), "/app/messages", "message");
    }
    audit(store, user.id, "MESSAGE_SENT", conversationId, "Encrypted message posted.");
  });

  revalidatePath("/app/messages");
  revalidatePath("/admin");
  return { ok: "Sent." };
}

export async function startConversationAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getSessionUser();
  if (!user) return { error: "Sign in required." };
  const otherId = String(formData.get("otherId") ?? "");
  const title = String(formData.get("title") ?? "Secure channel").trim();
  if (!otherId) return { error: "Select a verified recipient." };

  const conversationId = await updateStore((store) => {
    const existing = store.conversations.find(
      (item) =>
        item.participantIds.includes(user.id) &&
        item.participantIds.includes(otherId) &&
        item.participantIds.length === 2,
    );
    if (existing) return existing.id;
    const created = {
      id: uid("con"),
      title,
      participantIds: [user.id, otherId],
      createdAt: new Date().toISOString(),
    };
    store.conversations.unshift(created);
    audit(store, user.id, "CHANNEL_OPENED", created.id, title);
    return created.id;
  });

  revalidatePath("/app/messages");
  redirect(`/app/messages?c=${conversationId}`);
}

export async function updateProfileAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getSessionUser();
  if (!user) return { error: "Sign in required." };
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const licenseNumber = String(formData.get("licenseNumber") ?? "").trim();
  if (!name || !phone) return { error: "Name and phone are required." };

  await updateStore((store) => {
    const found = store.users.find((item) => item.id === user.id);
    if (!found) return;
    found.name = name;
    found.phone = phone;
    found.licenseNumber = licenseNumber;
    audit(store, user.id, "PROFILE_UPDATED", user.id, "Profile fields updated.");
  });
  revalidatePath("/app/profile");
  return { ok: "Profile saved." };
}

export async function submitVerificationAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getSessionUser();
  if (!user) return { error: "Sign in required." };
  const kind = String(formData.get("kind") ?? "drivers_license") as "national_id" | "drivers_license" | "vehicle_reg";
  const filename = String(formData.get("filename") ?? "document.pdf").trim() || "document.pdf";

  await updateStore((store) => {
    const found = store.users.find((item) => item.id === user.id);
    if (!found) return;
    found.documents.push({
      id: uid("doc"),
      kind,
      filename,
      url: "/uploads/.gitkeep",
      uploadedAt: new Date().toISOString(),
    });
    found.verification = "pending";
    audit(store, user.id, "DOCUMENT_UPLOADED", user.id, `${kind} submitted for review.`);
    for (const admin of store.users.filter((item) => item.role === "admin" || item.role === "moderator")) {
      notify(store, admin.id, "Verification queue", `${found.name} uploaded ${kind.replace("_", " ")}.`, "/admin/verification", "verification");
    }
  });
  revalidatePath("/app/profile");
  revalidatePath("/admin/verification");
  return { ok: "Document queued for confidential review." };
}

export async function markNotificationsReadAction() {
  const user = await getSessionUser();
  if (!user) return;
  await updateStore((store) => {
    for (const item of store.notifications.filter((n) => n.userId === user.id)) {
      item.read = true;
    }
  });
  revalidatePath("/app");
  revalidatePath("/admin");
}

export async function setUserStatusAction(formData: FormData) {
  const actor = await getSessionUser();
  if (!actor || (actor.role !== "admin" && actor.role !== "moderator")) return;
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as "active" | "suspended" | "pending";
  await updateStore((store) => {
    const found = store.users.find((item) => item.id === id);
    if (!found || found.role === "admin") return;
    found.status = status;
    audit(store, actor.id, "USER_STATUS", id, `${found.name} set to ${status}.`);
    notify(store, id, "Account update", `Your account is now ${status}.`, "/app/profile", "system");
  });
  revalidatePath("/admin");
}

export async function setVerificationAction(formData: FormData) {
  const actor = await getSessionUser();
  if (!actor || (actor.role !== "admin" && actor.role !== "moderator" && actor.role !== "officer")) return;
  const id = String(formData.get("id") ?? "");
  const verification = String(formData.get("verification") ?? "") as "verified" | "rejected" | "pending";
  await updateStore((store) => {
    const found = store.users.find((item) => item.id === id);
    if (!found) return;
    found.verification = verification;
    if (verification === "verified") found.status = "active";
    audit(store, actor.id, "IDENTITY_REVIEW", id, `${found.name} identity ${verification}.`);
    notify(
      store,
      id,
      "Identity review",
      verification === "verified" ? "Your identity is verified. You can use secure channels." : "Your documents were not accepted. Please resubmit.",
      "/app/profile",
      "verification",
    );
  });
  revalidatePath("/admin");
  revalidatePath("/app/profile");
}

export async function setRoleAction(formData: FormData) {
  const actor = await getSessionUser();
  if (!actor || actor.role !== "admin") return;
  const id = String(formData.get("id") ?? "");
  const role = String(formData.get("role") ?? "") as Role;
  await updateStore((store) => {
    const found = store.users.find((item) => item.id === id);
    if (!found || found.id === actor.id) return;
    found.role = role;
    audit(store, actor.id, "ROLE_CHANGED", id, `${found.name} role set to ${role}.`);
  });
  revalidatePath("/admin");
}

export async function updateSettingsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const actor = await getSessionUser();
  if (!actor || actor.role !== "admin") return { error: "Administrators only." };
  await updateStore((store) => {
    store.settings.orgName = String(formData.get("orgName") ?? store.settings.orgName);
    store.settings.district = String(formData.get("district") ?? store.settings.district);
    store.settings.supportEmail = String(formData.get("supportEmail") ?? store.settings.supportEmail);
    store.settings.supportPhone = String(formData.get("supportPhone") ?? store.settings.supportPhone);
    store.settings.fineGraceDays = Number(formData.get("fineGraceDays") ?? store.settings.fineGraceDays);
    store.settings.registrationOpen = formData.get("registrationOpen") === "on";
    store.settings.messagingEnabled = formData.get("messagingEnabled") === "on";
    audit(store, actor.id, "SETTINGS_UPDATED", "system", "Command configuration updated.");
  });
  revalidatePath("/admin");
  return { ok: "Command settings saved." };
}

export async function resetDemoAction() {
  const actor = await getSessionUser();
  if (!actor || actor.role !== "admin") return;
  const { resetStore } = await import("@/lib/db");
  resetStore();
  revalidatePath("/");
}
