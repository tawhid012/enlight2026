"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Award,
  BookOpen,
  ClipboardList,
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Settings,
  Users,
  X,
} from "lucide-react";
import type { AuthenticatedAdmin } from "@/lib/auth";
import type { LocalDatabase } from "@/lib/local-db";
import { OverviewModule } from "./OverviewModule";
import { StudentsModule } from "./StudentsModule";
import { BatchesModule } from "./BatchesModule";
import { AdmissionsModule } from "./AdmissionsModule";
import { FeesModule } from "./FeesModule";
import { ScholarshipModule } from "./ScholarshipModule";
import { AnnouncementsWebsiteModule } from "./AnnouncementsWebsiteModule";
import { SettingsModule } from "./SettingsModule";

export type AdminModuleKey =
  | "overview"
  | "students"
  | "batches"
  | "admissions"
  | "fees"
  | "scholarship"
  | "announcements"
  | "settings";

export interface AdminIntegrations {
  razorpayConfigured: boolean;
  razorpayMode: string;
  communication: {
    provider: "whatsapp_cloud" | "sms_twilio" | "manual";
    configured: boolean;
  };
}

interface AdminWorkspaceProps {
  admin: AuthenticatedAdmin;
  initialData: LocalDatabase;
  integrations: AdminIntegrations;
}

const SIDEBAR_ITEMS: Array<{
  key: AdminModuleKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "students", label: "Students", icon: Users },
  { key: "batches", label: "Batches", icon: BookOpen },
  { key: "admissions", label: "Admissions", icon: ClipboardList },
  { key: "fees", label: "Fees", icon: CreditCard },
  { key: "scholarship", label: "Scholarship", icon: Award },
  { key: "announcements", label: "Announcements & Website", icon: Megaphone },
  { key: "settings", label: "Settings", icon: Settings },
];

export function AdminWorkspace({
  admin,
  initialData,
  integrations,
}: AdminWorkspaceProps) {
  const router = useRouter();
  const [activeModule, setActiveModule] = useState<AdminModuleKey>("overview");
  const [data, setData] = useState<LocalDatabase>(initialData);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const notify = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 4500);
  };

  const refreshData = async () => {
    const res = await fetch("/api/admin/overview", { cache: "no-store" });
    if (res.status === 401) {
      router.push("/admin/login");
      return;
    }
    if (res.ok) {
      const json = await res.json();
      setData(json);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const activeItem = SIDEBAR_ITEMS.find((i) => i.key === activeModule)!;

  return (
    <div className="min-h-screen bg-surface-soft flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-navy-900/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Fixed Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-navy text-slate-200 flex flex-col justify-between transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          <div className="h-16 px-5 border-b border-navy-700 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Image
                src={data.institution_settings.logo_url || "/images/enlight-logo.png"}
                alt="Enlight Logo"
                width={32}
                height={32}
                className="w-8 h-8 rounded object-cover bg-white"
              />
              <div className="leading-tight">
                <span className="block font-heading text-sm font-semibold text-white">
                  Enlight Admin
                </span>
                <span className="block text-[11px] text-slate-400">
                  {data.institution_settings.academic_session}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-slate-400 hover:text-white"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-3 space-y-1" aria-label="Admin Modules">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeModule === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setActiveModule(item.key);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors text-left ${
                    active
                      ? "bg-enlight-blue text-white"
                      : "text-slate-300 hover:bg-navy-700 hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-navy-700 space-y-2">
          <div className="px-2 py-1">
            <p className="text-xs font-medium text-white truncate">{admin.full_name}</p>
            <p className="text-[11px] text-slate-400 truncate">{admin.email}</p>
          </div>
          <Link
            href="/"
            target="_blank"
            className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-xs text-slate-300 hover:bg-navy-700 hover:text-white transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Public Website</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-xs text-red-200 hover:bg-red-900/40 hover:text-white transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-surface-border px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="lg:hidden p-2 rounded-md border border-surface-border text-navy hover:bg-surface-soft"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-heading text-lg font-semibold text-navy">
              {activeItem.label}
            </h1>
          </div>
          <div className="flex items-center gap-3 text-xs text-ink-secondary">
            <span className="hidden sm:inline">
              Session {data.institution_settings.academic_session}
            </span>
          </div>
        </header>

        {toast && (
          <div className="px-4 sm:px-6 pt-4">
            <div
              role="status"
              className={`px-4 py-3 rounded-md border text-sm flex items-center justify-between ${
                toast.type === "success"
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : "bg-red-50 border-red-200 text-red-900"
              }`}
            >
              <span>{toast.text}</span>
              <button
                type="button"
                onClick={() => setToast(null)}
                className="text-xs underline ml-4"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {activeModule === "overview" && (
            <OverviewModule
              data={data}
              onNavigate={setActiveModule}
            />
          )}
          {activeModule === "students" && (
            <StudentsModule
              data={data}
              onRefresh={refreshData}
              onNotify={notify}
            />
          )}
          {activeModule === "batches" && (
            <BatchesModule
              data={data}
              onRefresh={refreshData}
              onNotify={notify}
            />
          )}
          {activeModule === "admissions" && (
            <AdmissionsModule
              data={data}
              onRefresh={refreshData}
              onNotify={notify}
            />
          )}
          {activeModule === "fees" && (
            <FeesModule
              data={data}
              integrations={integrations}
              onRefresh={refreshData}
              onNotify={notify}
            />
          )}
          {activeModule === "scholarship" && (
            <ScholarshipModule
              data={data}
              onRefresh={refreshData}
              onNotify={notify}
            />
          )}
          {activeModule === "announcements" && (
            <AnnouncementsWebsiteModule
              data={data}
              onRefresh={refreshData}
              onNotify={notify}
            />
          )}
          {activeModule === "settings" && (
            <SettingsModule
              admin={admin}
              data={data}
              integrations={integrations}
              onRefresh={refreshData}
              onNotify={notify}
              onLogout={handleLogout}
            />
          )}
        </main>
      </div>
    </div>
  );
}
