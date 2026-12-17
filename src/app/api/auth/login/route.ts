import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createServiceRoleClient } from "@/lib/supabase/admin";
import { isLocalTestMode, isSupabaseConfigured } from "@/lib/supabase/config";
import { LOCAL_ADMIN_COOKIE_NAME, signLocalAdminToken } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(6),
});

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const rl = checkRateLimit(`login:${ip}`, 15, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please wait and try again." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Valid email and password required." }, { status: 400 });
    }

    if (isSupabaseConfigured()) {
      const supabase = await createServerSupabaseClient();
      if (!supabase) {
        return NextResponse.json({ error: "Authentication service unavailable." }, { status: 503 });
      }
      const { data, error } = await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      });
      if (error || !data.user) {
        return NextResponse.json({ error: "Invalid administrator credentials." }, { status: 401 });
      }

      const adminClient = createServiceRoleClient();
      const { data: profile } = adminClient
        ? await adminClient
            .from("admin_profiles")
            .select("id, email, full_name, role, is_active")
            .eq("id", data.user.id)
            .eq("is_active", true)
            .single()
        : { data: null };

      if (!profile) {
        await supabase.auth.signOut();
        return NextResponse.json(
          { error: "Access denied. This account is not an authorized Enlight administrator." },
          { status: 403 }
        );
      }

      return NextResponse.json({ admin: profile });
    }

    if (isLocalTestMode()) {
      const expectedEmail = process.env.LOCAL_TEST_ADMIN_EMAIL || "admin@enlightcoaching.in";
      const expectedPass = process.env.LOCAL_TEST_ADMIN_PASSWORD || "EnlightAdmin#2026";
      if (
        parsed.data.email.toLowerCase() !== expectedEmail.toLowerCase() ||
        parsed.data.password !== expectedPass
      ) {
        return NextResponse.json({ error: "Invalid administrator credentials." }, { status: 401 });
      }

      const token = signLocalAdminToken(expectedEmail);
      const res = NextResponse.json({
        admin: {
          id: "00000000-0000-4000-8000-000000000001",
          email: expectedEmail,
          full_name: "Enlight Administrator",
          role: "super_admin",
        },
      });
      res.cookies.set(LOCAL_ADMIN_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 8,
      });
      return res;
    }

    return NextResponse.json(
      { error: "Authentication is not configured. Configure Supabase environment variables." },
      { status: 503 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Login failed." },
      { status: 500 }
    );
  }
}
