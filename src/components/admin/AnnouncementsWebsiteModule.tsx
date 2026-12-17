"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { LocalDatabase } from "@/lib/local-db";
import { formatDateIST } from "@/lib/utils";

interface AnnouncementsWebsiteModuleProps {
  data: LocalDatabase;
  onRefresh: () => Promise<void>;
  onNotify: (type: "success" | "error", text: string) => void;
}

export function AnnouncementsWebsiteModule({
  data,
  onRefresh,
  onNotify,
}: AnnouncementsWebsiteModuleProps) {
  const [annForm, setAnnForm] = useState({
    title: "",
    description: "",
    expires_at: "",
    is_published: true,
  });
  const [hero, setHero] = useState({ ...data.website_content.hero });
  const [about, setAbout] = useState({ ...data.website_content.about });
  const [admissionsStatus, setAdmissionsStatus] = useState({
    ...data.website_content.admissions_status,
  });
  const [director, setDirector] = useState({ ...data.website_content.director });
  const [social, setSocial] = useState({ ...data.website_content.social });
  const [seo, setSeo] = useState({ ...data.website_content.seo });
  const [saving, setSaving] = useState(false);

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...annForm,
          expires_at: annForm.expires_at ? new Date(annForm.expires_at).toISOString() : null,
        }),
      });
      if (!res.ok) {
        onNotify("error", "Failed to publish announcement.");
        return;
      }
      onNotify("success", "Announcement published.");
      setAnnForm({ title: "", description: "", expires_at: "", is_published: true });
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    if (!window.confirm("Delete this announcement?")) return;
    const res = await fetch(`/api/admin/announcements?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      onNotify("error", "Failed to delete announcement.");
      return;
    }
    onNotify("success", "Announcement deleted.");
    await onRefresh();
  };

  const saveSection = async (section_key: string, content: unknown) => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/website", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section_key, content }),
      });
      if (!res.ok) {
        onNotify("error", "Failed to update website section.");
        return;
      }
      onNotify("success", "Website content updated.");
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Announcements */}
      <div className="bg-white border border-surface-border rounded-lg p-6 space-y-5 text-xs">
        <h2 className="font-heading text-base font-semibold text-navy">
          Institutional Announcements
        </h2>
        <form onSubmit={handleCreateAnnouncement} className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-5 border-b border-surface-border">
          <div>
            <label className="block font-medium mb-1">Announcement Title *</label>
            <input required value={annForm.title} onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
          </div>
          <div>
            <label className="block font-medium mb-1">Expiry Date (Optional)</label>
            <input type="datetime-local" value={annForm.expires_at} onChange={(e) => setAnnForm({ ...annForm, expires_at: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-medium mb-1">Description *</label>
            <textarea required rows={2} value={annForm.description} onChange={(e) => setAnnForm({ ...annForm, description: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-navy text-white font-medium">
              <Plus className="w-3.5 h-3.5" />
              <span>Publish Announcement</span>
            </button>
          </div>
        </form>

        <div className="divide-y divide-surface-border">
          {data.announcements.map((a) => (
            <div key={a.id} className="py-3 flex items-start justify-between gap-4">
              <div>
                <p className="font-semibold text-navy">{a.title}</p>
                <p className="text-ink-secondary mt-0.5">{a.description}</p>
                <p className="text-[11px] text-ink-muted mt-1">
                  Published {formatDateIST(a.published_at)}
                  {a.expires_at ? ` • Expires ${formatDateIST(a.expires_at)}` : ""}
                </p>
              </div>
              <button type="button" onClick={() => handleDeleteAnnouncement(a.id)} className="text-ink-secondary hover:text-red-700" aria-label="Delete announcement">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Homepage Hero & Admissions Availability */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
        <div className="bg-white border border-surface-border rounded-lg p-6 space-y-4">
          <h3 className="font-heading text-base font-semibold text-navy">Homepage Hero</h3>
          <div>
            <label className="block font-medium mb-1">Headline</label>
            <input value={hero.headline} onChange={(e) => setHero({ ...hero, headline: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
          </div>
          <div>
            <label className="block font-medium mb-1">Supporting Description</label>
            <textarea rows={2} value={hero.description} onChange={(e) => setHero({ ...hero, description: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
          </div>
          <button type="button" onClick={() => saveSection("hero", hero)} className="px-4 py-2 rounded bg-navy text-white font-medium">
            Save Hero Content
          </button>
        </div>

        <div className="bg-white border border-surface-border rounded-lg p-6 space-y-4">
          <h3 className="font-heading text-base font-semibold text-navy">Admissions Availability</h3>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={admissionsStatus.isOpen} onChange={(e) => setAdmissionsStatus({ ...admissionsStatus, isOpen: e.target.checked })} />
            <span className="font-medium text-navy">Accept online admission applications</span>
          </label>
          <div>
            <label className="block font-medium mb-1">Session Label</label>
            <input value={admissionsStatus.sessionLabel} onChange={(e) => setAdmissionsStatus({ ...admissionsStatus, sessionLabel: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
          </div>
          <div>
            <label className="block font-medium mb-1">Admissions Notice</label>
            <input value={admissionsStatus.note} onChange={(e) => setAdmissionsStatus({ ...admissionsStatus, note: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
          </div>
          <button type="button" onClick={() => saveSection("admissions_status", admissionsStatus)} className="px-4 py-2 rounded bg-navy text-white font-medium">
            Save Admissions Status
          </button>
        </div>
      </div>

      {/* About Section */}
      <div className="bg-white border border-surface-border rounded-lg p-6 space-y-4 text-xs">
        <h3 className="font-heading text-base font-semibold text-navy">About Enlight Content</h3>
        <div>
          <label className="block font-medium mb-1">Introduction</label>
          <textarea rows={2} value={about.intro} onChange={(e) => setAbout({ ...about, intro: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
        </div>
        <div>
          <label className="block font-medium mb-1">Teaching Philosophy</label>
          <textarea rows={2} value={about.philosophy} onChange={(e) => setAbout({ ...about, philosophy: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
        </div>
        <button type="button" onClick={() => saveSection("about", about)} className="px-4 py-2 rounded bg-navy text-white font-medium">
          Save About Content
        </button>
      </div>

      {/* Director, Social & SEO */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
        <div className="bg-white border border-surface-border rounded-lg p-6 space-y-4">
          <h3 className="font-heading text-base font-semibold text-navy">Managing Director</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium mb-1">Full Name</label>
              <input value={director.name} onChange={(e) => setDirector({ ...director, name: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
            </div>
            <div>
              <label className="block font-medium mb-1">Designation</label>
              <input value={director.designation} onChange={(e) => setDirector({ ...director, designation: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
            </div>
          </div>
          <div>
            <label className="block font-medium mb-1">Biography</label>
            <textarea rows={2} value={director.bio} onChange={(e) => setDirector({ ...director, bio: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
          </div>
          <div>
            <label className="block font-medium mb-1">Leadership Quote</label>
            <input value={director.quote} onChange={(e) => setDirector({ ...director, quote: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
          </div>
          <button type="button" onClick={() => saveSection("director", director)} className="px-4 py-2 rounded bg-navy text-white font-medium">
            Save Director Info
          </button>
        </div>

        <div className="bg-white border border-surface-border rounded-lg p-6 space-y-4">
          <h3 className="font-heading text-base font-semibold text-navy">SEO &amp; Social Media Links</h3>
          <div>
            <label className="block font-medium mb-1">SEO Site Title</label>
            <input value={seo.siteTitle} onChange={(e) => setSeo({ ...seo, siteTitle: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
          </div>
          <div>
            <label className="block font-medium mb-1">SEO Meta Description</label>
            <textarea rows={2} value={seo.metaDescription} onChange={(e) => setSeo({ ...seo, metaDescription: e.target.value })} className="w-full px-3 py-2 rounded border border-surface-border" />
          </div>
          <button type="button" onClick={() => saveSection("seo", seo)} className="px-4 py-2 rounded bg-navy text-white font-medium">
            Save SEO Metadata
          </button>
          <div className="pt-3 border-t border-surface-border grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium mb-1">Facebook URL</label>
              <input value={social.facebookUrl} onChange={(e) => setSocial({ ...social, facebookUrl: e.target.value })} placeholder="https://facebook.com/..." className="w-full px-3 py-2 rounded border border-surface-border" />
            </div>
            <div>
              <label className="block font-medium mb-1">Instagram URL</label>
              <input value={social.instagramUrl} onChange={(e) => setSocial({ ...social, instagramUrl: e.target.value })} placeholder="https://instagram.com/..." className="w-full px-3 py-2 rounded border border-surface-border" />
            </div>
          </div>
          <button type="button" onClick={() => saveSection("social", social)} className="px-4 py-2 rounded border border-surface-border text-navy font-medium">
            Save Social Links
          </button>
        </div>
      </div>
    </div>
  );
}
