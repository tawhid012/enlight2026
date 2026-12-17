import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuthenticatedAdmin } from "@/lib/auth";
import { getAdminBundle } from "@/lib/repository";
import { getCommunicationProviderStatus, isRazorpayConfigured } from "@/lib/supabase/config";
import { AdminWorkspace } from "@/components/admin/AdminWorkspace";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminDashboardPage() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const bundle = await getAdminBundle();

  return (
    <AdminWorkspace
      admin={admin}
      initialData={bundle}
      integrations={{
        razorpayConfigured: isRazorpayConfigured(),
        razorpayMode: process.env.RAZORPAY_MODE || "test",
        communication: getCommunicationProviderStatus(),
      }}
    />
  );
}
