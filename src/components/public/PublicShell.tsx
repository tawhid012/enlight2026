import type { ReactNode } from "react";
import { getPublicSiteData } from "@/lib/repository";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";

export async function PublicShell({ children }: { children: ReactNode }) {
  const data = await getPublicSiteData();
  const latestAnnouncement = data.announcements[0] ?? null;

  return (
    <div className="min-h-screen flex flex-col bg-white overflow-x-clip">
      <SiteHeader
        institution={data.institution}
        latestAnnouncement={latestAnnouncement}
      />
      <main className="flex-1">{children}</main>
      <SiteFooter
        institution={data.institution}
        batches={data.batches}
        social={data.content.social}
      />
    </div>
  );
}
