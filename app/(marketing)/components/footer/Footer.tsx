"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { Button } from "../../../../components/ui/button";
import MomentseraLogo from "@/assets/images/logo/MomentseraLogo";
import MLogo from "@/assets/images/logo/MLogo";
import { Para } from "../../../../components/ui/Para";

export function Footer() {
  const currentYear = new Date().getFullYear();
  const [showScrollTop, setShowScrollTop] = useState(false);
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 600);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);
  return (
    <footer className="relative overflow-hidden border-t border-[var(--border-light)] px-6 md:px-20">
      {/* Background Typography */}

      <div className="pointer-events-none absolute right-[-5%] bottom-[-20%] opacity-[0.03] select-none">
        <h2 className="text-[18vw] font-black tracking-[-0.1em] whitespace-nowrap text-[var(--text-primary)] uppercase">Studio.</h2>
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px]">
        {/* TOP */}

        <div className="grid grid-cols-1 gap-12 border-b border-[var(--border-light)] py-10 sm:grid-cols-2 lg:grid-cols-[minmax(260px,1.25fr)_repeat(3,minmax(0,1fr))] lg:gap-8">
          {/* Column 1 */}
          <div className="space-y-6">
            <div className="flex tracking-[0.2rem] text-[var(--accent-primary)]">
              <MomentseraLogo width={126} height={20} fill="bg-[var(--accent-primary)]" className="hidden md:block" />
              <MLogo width={35} height={20} fill="bg-[var(--accent-primary)]" className="block md:hidden" />
            </div>
            <Para>
              A premium digital invitation studio from Kerala, India, creating beautifully crafted experiences for every celebration.
            </Para>
            <Para className="tracking-widest uppercase">Kerala</Para>
          </div>

          {/* Column 2 */}
          <div className="space-y-6">
            <h4 className="text-xs font-medium tracking-widest text-[var(--text-muted)] uppercase">Studio</h4>
            <nav className="flex flex-col gap-4">
              {[
                { label: "Invitations", href: "/invites" },
                { label: "About us", href: "/about-us" },
                { label: "Contact Us", href: "/contact-us" },
              ].map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="w-fit text-xs leading-7 font-light tracking-normal text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-primary)]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Column 3 */}
          <div className="space-y-6">
            <h4 className="text-xs font-medium tracking-widest text-[var(--text-muted)] uppercase">Connect</h4>
            <div className="flex flex-col gap-4">
              {[
                { label: "Instagram", href: "https://instagram.com" },
                { label: "Facebook", href: "https://behance.net" },
                { label: "WhatsApp", href: "https://wa.me/971566955389" },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-fit text-xs leading-7 font-light tracking-normal text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-primary)]"
                >
                  {social.label}
                </a>
              ))}
            </div>
          </div>

          {/* Column 4 */}
          <div className="space-y-6">
            <h4 className="text-xs font-medium tracking-widest text-[var(--text-muted)] uppercase">Legal</h4>
            <div className="flex flex-col gap-4">
              {[
                { label: "Privacy Policy", href: "/privacy-policy" },
                { label: "Terms and Conditions", href: "/terms-and-conditions" },
                { label: "Support", href: "/support" },
              ].map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="w-fit text-xs leading-7 font-light tracking-normal text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-primary)]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* BOTTOM */}

        <div className="flex flex-col items-center justify-between gap-6 py-5">
          <p className="text-xs font-light tracking-normal text-[var(--text-muted)]">© {currentYear} Moments Era. All Rights Reserved.</p>
        </div>
      </div>
      <Button
        type="button"
        onClick={scrollToTop}
        aria-label="Back to top"
        className={`fixed right-6 bottom-6 z-50 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-[var(--border-light)] bg-[var(--bg-primary)] text-[var(--text-primary)] shadow-xl backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-white md:right-8 md:bottom-8 ${
          showScrollTop ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
        } `}
      >
        <ArrowUp size={18} className="transition-transform duration-300 group-hover:-translate-y-0.5" />
      </Button>
    </footer>
  );
}
