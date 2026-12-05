"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Database,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import { SITE } from "@/data/site";

export default function AdminLoginClient({
  dbMode,
}: {
  dbMode: "tidb" | "local";
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid email or password.");
        setLoading(false);
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-cream lg:grid-cols-12">
      {/* Left Heritage Forest Showcase Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-forest-900 p-12 text-cream lg:col-span-5 lg:flex xl:p-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 -top-28 h-96 w-96 rounded-full bg-mustard/18 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-olive/20 blur-3xl"
        />

        <div className="relative z-10 flex items-center justify-between">
          <Link href="/">
            <BrandLogo inverted size="md" />
          </Link>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10.5px] font-semibold ${
              dbMode === "tidb"
                ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                : "border-mustard/40 bg-mustard/15 text-mustard-300"
            }`}
          >
            <Database className="h-3 w-3" />
            {dbMode === "tidb" ? "TiDB Cloud Live" : "Local Store Mode"}
          </span>
        </div>

        <div className="relative z-10 my-auto py-12">
          {/* Decorative glowing golden drop emblem */}
          <div className="mb-8 inline-flex h-20 w-20 items-center justify-center rounded-3xl border border-mustard/35 bg-forest-800/80 shadow-[0_20px_50px_-14px_rgba(214,161,59,0.45)]">
            <svg viewBox="0 0 40 40" className="h-11 w-11" aria-hidden="true">
              <path
                d="M20 4c6.6 9 11 15 11 20.8a11 11 0 0 1-22 0C9 19 13.4 13 20 4z"
                fill="#D6A13B"
              />
              <path
                d="M15.4 25.4a4.6 4.6 0 0 0 4.6 4.6"
                stroke="#FAF6EC"
                strokeWidth="2.1"
                fill="none"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-mustard-300">
            Mill &amp; Store Control Center
          </p>
          <h1 className="mt-3 font-serif text-4xl font-semibold leading-[1.08] text-cream xl:text-5xl">
            Tradition in every{" "}
            <span className="italic font-normal text-mustard-300">drop.</span>
            <br />
            Clarity in every{" "}
            <span className="italic font-normal text-mustard-300">batch.</span>
          </h1>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-cream/72">
            Manage bottled inventory, cold &amp; wood-pressed pricing, festive coupon codes, weekly Vaigai Dam pressing batches, WhatsApp orders, distributor leads, and sub-admin roles — powered by TiDB Cloud Serverless.
          </p>

          <div className="mt-8 grid grid-cols-3 gap-3 border-t border-cream/12 pt-6 text-xs">
            <div>
              <div className="font-serif text-xl font-semibold text-mustard-300">
                15 SKUs
              </div>
              <div className="text-cream/60">6 Oils · 500ml–5L</div>
            </div>
            <div>
              <div className="font-serif text-xl font-semibold text-mustard-300">
                RBAC
              </div>
              <div className="text-cream/60">Sub-admin roles</div>
            </div>
            <div>
              <div className="font-serif text-xl font-semibold text-mustard-300">
                TiDB
              </div>
              <div className="text-cream/60">TLS MySQL cloud</div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-cream/50">
          <div>{SITE.millAddress}</div>
          <div className="mt-1 font-tamil text-[11px] text-mustard-300/75">
            இயற்கையின் தூய்மை · ஒவ்வொரு துளியிலும் பாரம்பரியம்
          </div>
        </div>
      </div>

      {/* Right Login Card */}
      <div className="grain-surface flex flex-col justify-between p-6 sm:p-10 lg:col-span-7">
        <div className="relative z-10 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-charcoal/14 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-forest transition hover:border-forest"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to website
          </Link>
          <div className="lg:hidden">
            <BrandLogo size="sm" />
          </div>
        </div>

        <div className="relative z-10 mx-auto my-auto w-full max-w-md py-10">
          <div className="rounded-[28px] border border-charcoal/10 bg-white/95 p-7 shadow-[0_28px_70px_-34px_rgba(35,75,53,0.28)] sm:p-9">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-forest-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-forest">
              <ShieldCheck className="h-3.5 w-3.5 text-mustard-600" />
              Protected Admin Console
            </div>

            <h2 className="mt-4 font-serif text-3xl font-semibold text-forest">
              Sign in to VIRUPPAM
            </h2>
            <p className="mt-1.5 text-sm text-charcoal-600">
              Enter your super admin or sub-admin credentials to continue.
            </p>

            {error && (
              <div
                role="alert"
                className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-charcoal-600"
                >
                  Email Address
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ennembodi@gmail.com"
                    className="w-full rounded-2xl border border-charcoal/15 bg-cream-100 py-3 pl-10 pr-4 text-sm text-charcoal placeholder:text-charcoal-400/70 transition focus:border-forest focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest/15"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-charcoal-600"
                >
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-2xl border border-charcoal/15 bg-cream-100 py-3 pl-10 pr-11 text-sm text-charcoal placeholder:text-charcoal-400/70 transition focus:border-forest focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-charcoal-400 hover:text-forest"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary mt-2 w-full !py-3.5 disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign in to Admin Panel"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-6 flex items-center justify-between border-t border-charcoal/10 pt-4 text-[11px] text-charcoal-400">
              <span>Salted scrypt + HttpOnly cookie</span>
              <span className="font-semibold text-olive">
                {dbMode === "tidb" ? "TiDB Cloud" : "Local DB"}
              </span>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-center text-[11px] text-charcoal-400">
          {SITE.copyright} · Internal staff access only
        </p>
      </div>
    </div>
  );
}
