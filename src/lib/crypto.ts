import { createHmac, randomBytes, timingSafeEqual } from "crypto";

const PEPPER = process.env.AUTH_SECRET ?? "marconza-traffic-demo-secret";

export function hashPassword(password: string) {
  return createHmac("sha256", PEPPER).update(password).digest("hex");
}

export function passwordsMatch(password: string, hash: string) {
  const incoming = hashPassword(password);
  const a = Buffer.from(incoming);
  const b = Buffer.from(hash);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function uid(prefix: string) {
  return `${prefix}_${randomBytes(6).toString("hex")}`;
}

export function signSession(userId: string) {
  const payload = Buffer.from(
    JSON.stringify({
      userId,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
    }),
  ).toString("base64url");
  const sig = createHmac("sha256", PEPPER).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function readSession(token: string | undefined) {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = createHmac("sha256", PEPPER).update(payload).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as {
      userId: string;
      exp: number;
    };
    if (data.exp < Date.now()) return null;
    return data.userId;
  } catch {
    return null;
  }
}

export function otpCode() {
  return "482910";
}
