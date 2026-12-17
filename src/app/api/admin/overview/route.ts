import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getAdminBundle } from "@/lib/repository";
import { getCommunicationProviderStatus, isRazorpayConfigured } from "@/lib/supabase/config";

export async function GET() {
  try {
    const admin = await requireAdmin();
    const bundle = await getAdminBundle();
    return NextResponse.json({
      admin,
      ...bundle,
      integrations: {
        razorpayConfigured: isRazorpayConfigured(),
        razorpayMode: process.env.RAZORPAY_MODE || "test",
        communication: getCommunicationProviderStatus(),
      },
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load dashboard." },
      { status: 500 }
    );
  }
}
