import crypto from "node:crypto";
import { cookies } from "next/headers";
import { createServerSupabaseClient } from "./supabase/server";
import { createServiceRoleClient } from "./supabase/admin";
import { isLocalTestMode, isSupabaseConfigured } from "./supabase/config";

export interface AuthenticatedAdmin {
  id: string;
  email: string;
  full_name: string;
  role: "super_admin" | "admin";
}

const LOCAL_SESSION_COOKIE = "enlight_local_admin_session";

function getLocalSessionSecret(): string {
  return process.env.CRON_SECRET || "enlight-local-test-secret-do-not-use-in-prod";
}

export function signLocalAdminToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({ email, iat: Date.now() })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getLocalSessionSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyLocalAdminToken(token: string): { email: string } | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto
    .createHmac("sha256", getLocalSessionSecret())
    .update(payload)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf-8"));
    if (typeof decoded.email === "string") {
      return { email: decoded.email };
    }
    return null;
  } catch {
    return null;
  }
}

export async function getAuthenticatedAdmin(): Promise<AuthenticatedAdmin | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return null;
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) return null;

    const adminClient = createServiceRoleClient();
    if (!adminClient) return null;
    const { data: profile } = await adminClient
      .from("admin_profiles")
      .select("id, email, full_name, role, is_active")
      .eq("id", user.id)
      .eq("is_active", true)
      .single();

    if (!profile) return null;
    return {
      id: profile.id,
      email: profile.email,
      full_name: profile.full_name,
      role: profile.role,
    };
  }

  if (isLocalTestMode()) {
    const cookieStore = await cookies();
    const token = cookieStore.get(LOCAL_SESSION_COOKIE)?.value;
    if (!token) return null;
    const parsed = verifyLocalAdminToken(token);
    if (!parsed) return null;
    return {
      id: "00000000-0000-4000-8000-000000000001",
      email: parsed.email,
      full_name: "Enlight Administrator",
      role: "super_admin",
    };
  }

  return null;
}

export async function requireAdmin(): Promise<AuthenticatedAdmin> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    throw new Error("UNAUTHORIZED");
  }
  return admin;
}

export const LOCAL_ADMIN_COOKIE_NAME = LOCAL_SESSION_COOKIE;
