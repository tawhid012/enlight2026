import { createServerSupabaseClient } from "./supabase/server";
import { createServiceRoleClient } from "./supabase/admin";
import { isSupabaseConfigured } from "./supabase/config";

export interface AuthenticatedAdmin {
  id: string;
  email: string;
  full_name: string;
  role: "super_admin" | "admin";
}

export async function getAuthenticatedAdmin(): Promise<AuthenticatedAdmin | null> {
  if (!isSupabaseConfigured()) return null;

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

export async function requireAdmin(): Promise<AuthenticatedAdmin> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    throw new Error("UNAUTHORIZED");
  }
  return admin;
}
