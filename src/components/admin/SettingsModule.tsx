"use client";

import { useState } from "react";
import type { AuthenticatedAdmin } from "@/lib/auth";
import type { LocalDatabase } from "@/lib/local-db";
import type { AdminIntegrations } from "./AdminWorkspace";
import { paiseFromRupees, rupeesFromPaise } from "@/lib/utils";

interface SettingsModuleProps {
  admin: AuthenticatedAdmin;
  data: LocalDatabase;
  integrations: AdminIntegrations;
  onRefresh: () => Promise<void>;
  onNotify: (type: "success" | "error", text: string) => void;
  onLogout: () => Promise<void>;
}

export function SettingsModule({
  admin,
  data,
  integrations,
  onRefresh,
  onNotify,
  onLogout,
}: SettingsModuleProps) {
  const [inst, setInst] = useState({
    ...data.institution_settings,
    default_fee_rupees: String(rupeesFromPaise(data.institution_settings.default_monthly_fee_paise)),
  });
  const [saving, setSaving] = useState(false);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          institution_name: inst.institution_name,
          address: inst.address,
          phone_primary: inst.phone_primary,
          phone_alternate: inst.phone_alternate,
          phone_discrepancy_confirmed: inst.phone_discrepancy_confirmed,
          email: inst.email,
          academic_session: inst.academic_session,
          default_monthly_fee_paise: paiseFromRupees(Number(inst.default_fee_rupees || 0)),
          default_fee_due_day: Number(inst.default_fee_due_day),
          receipt_prefix: inst.receipt_prefix,
        }),
      });
      if (!res.ok) {
        onNotify("error", "Failed to save settings.");
        return;
      }
      onNotify("success", "Institutional settings saved.");
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSaveSettings} className="space-y-6 text-xs">
      {/* Institution */}
      <div className="bg-white border border-surface-border rounded-lg p-6 space-y-4">
        <h2 className="font-heading text-base font-semibold text-navy">Institution Details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-medium mb-1">Institution Name</label>
            <input required value={inst.institution_name} onChange={(e) => setInst({ ...inst, institution_name: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
          </div>
          <div>
            <label className="block font-medium mb-1">Academic Session</label>
            <input required value={inst.academic_session} onChange={(e) => setInst({ ...inst, academic_session: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-medium mb-1">Address</label>
            <input required value={inst.address} onChange={(e) => setInst({ ...inst, address: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
          </div>
          <div>
            <label className="block font-medium mb-1">Verified Primary Phone</label>
            <input required value={inst.phone_primary} onChange={(e) => setInst({ ...inst, phone_primary: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
          </div>
          <div>
            <label className="block font-medium mb-1">Email</label>
            <input type="email" value={inst.email || ""} onChange={(e) => setInst({ ...inst, email: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
          </div>
        </div>
        <label className="flex items-center gap-2 pt-2">
          <input
            type="checkbox"
            checked={inst.phone_discrepancy_confirmed}
            onChange={(e) => setInst({ ...inst, phone_discrepancy_confirmed: e.target.checked })}
          />
          <span className="text-ink-secondary">
            I confirm the primary phone number above is the official contact number (resolving the legacy +91 80114 22499 vs +91 93651 34030 discrepancy).
          </span>
        </label>
      </div>

      {/* Finance */}
      <div className="bg-white border border-surface-border rounded-lg p-6 space-y-4">
        <h2 className="font-heading text-base font-semibold text-navy">Finance &amp; Payment Provider</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-medium mb-1">Default Monthly Fee (INR)</label>
            <input type="number" min="0" required value={inst.default_fee_rupees} onChange={(e) => setInst({ ...inst, default_fee_rupees: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
          </div>
          <div>
            <label className="block font-medium mb-1">Default Due Day (1–28)</label>
            <input type="number" min="1" max="28" required value={inst.default_fee_due_day} onChange={(e) => setInst({ ...inst, default_fee_due_day: Number(e.target.value) })} className="w-full px-3 py-2 rounded border border-surface-border" />
          </div>
          <div>
            <label className="block font-medium mb-1">Receipt Prefix</label>
            <input required value={inst.receipt_prefix} onChange={(e) => setInst({ ...inst, receipt_prefix: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border font-mono" />
          </div>
        </div>
        <div className="p-3 rounded bg-surface-soft border border-surface-border text-ink-secondary">
          <strong>Razorpay Status:</strong>{" "}
          {integrations.razorpayConfigured
            ? `Configured (${integrations.razorpayMode} mode)`
            : "Not configured (server environment variables required)"}
        </div>
      </div>

      {/* Communication & Account */}
      <div className="bg-white border border-surface-border rounded-lg p-6 space-y-4">
        <h2 className="font-heading text-base font-semibold text-navy">Communication &amp; Account</h2>
        <div className="p-3 rounded bg-surface-soft border border-surface-border text-ink-secondary">
          <strong>Messaging Provider:</strong>{" "}
          {integrations.communication.configured
            ? `${integrations.communication.provider} (Active)`
            : "Manual mode (WhatsApp Business / SMS credentials not configured)"}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div>
            <p className="font-medium text-navy">Signed in as {admin.full_name}</p>
            <p className="text-ink-secondary">{admin.email} • Role: {admin.role}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="px-4 py-2 rounded border border-red-200 text-red-700 hover:bg-red-50 font-medium"
          >
            Sign Out
          </button>
        </div>
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={saving} className="px-5 py-2.5 rounded bg-navy text-white font-medium">
          {saving ? "Saving Settings..." : "Save All Settings"}
        </button>
      </div>
    </form>
  );
}
