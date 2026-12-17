"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Loader2, Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign-in failed.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-soft flex flex-col justify-center items-center px-4">
      <div className="w-full max-w-md bg-white border border-surface-border rounded-lg shadow-sm p-8">
        <div className="flex items-center gap-3 pb-6 border-b border-surface-border">
          <Image
            src="/images/enlight-logo.png"
            alt="Enlight Coaching Centre Logo"
            width={40}
            height={40}
            className="w-10 h-10 rounded-md object-cover border border-surface-border"
          />
          <div>
            <h1 className="font-heading text-lg font-semibold text-navy">
              Enlight Administration
            </h1>
            <p className="text-xs text-ink-secondary">
              Authorized Staff Access Only
            </p>
          </div>
        </div>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          {error && (
            <div
              role="alert"
              className="p-3 rounded-md border border-red-200 bg-red-50 text-xs text-red-800"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="admin_email" className="block text-sm font-medium text-ink-primary mb-1.5">
              Administrator Email
            </label>
            <input
              id="admin_email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@enlightcoaching.in"
              className="w-full px-3.5 py-2.5 rounded-md border border-surface-border text-sm focus:outline-none focus:ring-2 focus:ring-enlight-blue/30 focus:border-enlight-blue"
            />
          </div>

          <div>
            <label htmlFor="admin_password" className="block text-sm font-medium text-ink-primary mb-1.5">
              Password
            </label>
            <input
              id="admin_password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-md border border-surface-border text-sm focus:outline-none focus:ring-2 focus:ring-enlight-blue/30 focus:border-enlight-blue"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-md bg-navy hover:bg-navy-700 disabled:opacity-60 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
            <span>{loading ? "Signing In..." : "Sign In to Dashboard"}</span>
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-surface-border flex items-center justify-between text-xs text-ink-secondary">
          <Link href="/" className="hover:text-navy">
            ← Return to Public Website
          </Link>
          <span>Private Portal</span>
        </div>
      </div>
    </div>
  );
}
