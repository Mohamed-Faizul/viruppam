"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ArrowRight, Menu, Phone, X } from "lucide-react";
import BrandLogo from "./BrandLogo";
import { NAV_LINKS, SITE } from "@/data/site";

export default function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [announcement, setAnnouncement] = useState<string>(SITE.announcement);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    let active = true;
    fetch("/api/public/config")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.announcement) {
          setAnnouncement(String(data.announcement));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      {/* Top Heritage Announcement Strip */}
      <div className="relative z-50 bg-forest-900 text-cream">
        <div className="container-x flex h-9 items-center justify-center gap-3 text-center text-[11px] font-medium tracking-[0.12em] text-cream/90 sm:text-xs">
          <span className="h-1.5 w-1.5 rounded-full bg-mustard animate-pulse" />
          <p className="truncate">{announcement}</p>
          <Link
            href="/distributor"
            className="hidden items-center gap-1 text-mustard-300 underline-offset-4 hover:underline md:inline-flex"
          >
            Apply <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header
        className={`sticky top-0 z-50 w-full transition-[background-color,box-shadow,backdrop-filter] duration-300 ${
          scrolled
            ? "bg-cream/92 shadow-[0_6px_30px_-14px_rgba(39,40,32,0.16)] backdrop-blur-md"
            : "bg-cream/75 backdrop-blur-sm"
        }`}
      >
        <div className="container-x flex h-[74px] items-center justify-between gap-4">
          <Link href="/" aria-label="VIRUPPAM home">
            <BrandLogo />
          </Link>

          <nav className="hidden items-center gap-6 lg:flex" aria-label="Main">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  data-active={active}
                  className={`link-underline py-1 text-sm font-medium transition-colors ${
                    active
                      ? "text-forest"
                      : "text-charcoal-600 hover:text-forest"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-4 lg:flex">
            <a
              href={SITE.phoneHref}
              className="flex items-center gap-2 text-sm font-medium text-forest transition-colors hover:text-mustard-600"
              aria-label={`Call ${SITE.phone}`}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-mustard-100 text-mustard-600">
                <Phone className="h-3.5 w-3.5" />
              </span>
              <span className="hidden xl:inline">{SITE.phone}</span>
            </a>
            <Link href="/products" className="btn-primary group !py-2.5 !px-5">
              Explore Our Oils
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-forest transition hover:bg-forest/5 lg:hidden"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>

        {/* Hairline liquid-gold scroll progress bar */}
        <motion.div
          style={{ scaleX }}
          className="h-[2px] w-full origin-left bg-gradient-to-r from-mustard-600 via-mustard to-mustard-300"
        />
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 top-[110px] z-40 border-b border-charcoal/10 bg-cream/98 shadow-2xl backdrop-blur-xl lg:hidden"
          >
            <nav className="container-x flex flex-col gap-1 py-6">
              {NAV_LINKS.map((link, i) => {
                const active =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);
                return (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.035 }}
                  >
                    <Link
                      href={link.href}
                      className={`flex items-center justify-between rounded-2xl px-4 py-3 text-base font-medium transition ${
                        active
                          ? "bg-forest-50 text-forest"
                          : "text-charcoal hover:bg-cream-200/70"
                      }`}
                    >
                      {link.label}
                      <ArrowRight className="h-4 w-4 opacity-40" />
                    </Link>
                  </motion.div>
                );
              })}

              <div className="mt-4 flex flex-col gap-3 border-t border-charcoal/10 pt-4">
                <a
                  href={SITE.phoneHref}
                  className="flex items-center justify-center gap-2 rounded-full border border-forest/20 py-3 text-sm font-medium text-forest"
                >
                  <Phone className="h-4 w-4 text-mustard-600" />
                  {SITE.phone}
                </a>
                <Link href="/products" className="btn-primary w-full">
                  Explore Our Oils
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
