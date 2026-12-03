"use client";

import React, { useState, useEffect, useRef, useMemo, type FormEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

/* =========================================================
   EVENT CONFIGURATION
   Original event data preserved.
========================================================= */

const EVENT = {
  type: "Wedding Celebration",
  title: "A Celebration of Love",
  hosts: ["Arjun", "Meera"],
  invitation:
    "Together with our families, we invite you to be part of a beautiful beginning. Join us as we celebrate love, laughter, and a lifetime of togetherness.",
  dateISO: "2027-02-14T10:30:00+05:30",
  endDateISO: "2027-02-14T16:00:00+05:30",
  dateDisplay: "Sunday, 14 February 2027",
  timeDisplay: "10:30 AM onwards",
  venue: "The Grand Pavilion",
  address: "Kovalam, Thiruvananthapuram, Kerala, India",
  directionsUrl: "https://maps.google.com/?q=Kovalam+Kerala",
  dressCode: "Traditional Elegance",
  contactEmail: "hello@example.com",
  rsvpUrl: "",
  audioUrl: "",
  closing: "Your presence will make our celebration complete. We cannot wait to create beautiful memories with you.",

  schedule: [
    {
      time: "10:00 AM",
      title: "Guest Arrival",
      description: "Welcome drinks and warm greetings.",
    },
    {
      time: "10:30 AM",
      title: "The Ceremony",
      description: "A beautiful beginning to our forever.",
    },
    {
      time: "12:00 PM",
      title: "Celebration",
      description: "Blessings, photographs and special moments.",
    },
    {
      time: "01:00 PM",
      title: "The Feast",
      description: "A traditional Kerala wedding feast.",
    },
  ],

  gallery: [
    {
      src: "https://images.unsplash.com/photo-1519741497674-611481863552?w=1400&q=85",
      alt: "Romantic wedding ceremony with elegant floral decorations",
    },
    {
      src: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=1200&q=85",
      alt: "Wedding couple celebrating their special day",
    },
    {
      src: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=1200&q=85",
      alt: "Beautiful wedding celebration and floral details",
    },
    {
      src: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1200&q=85",
      alt: "Elegant wedding table decoration",
    },
  ],
};

/* =========================================================
   TYPES & UTILITIES
========================================================= */

type GalleryImage = (typeof EVENT.gallery)[number];

type RSVPForm = {
  name: string;
  email: string;
  attendance: "yes" | "no";
  guests: number;
  message: string;
};

const fadeUp = {
  hidden: {
    opacity: 0,
    y: 22,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.75,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const stagger = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.13,
    },
  },
};

function formatCalendarDate(date: Date) {
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}

function escapeICS(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

function downloadCalendar() {
  const start = new Date(EVENT.dateISO);
  const end = new Date(EVENT.endDateISO);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
    return;
  }

  const description = escapeICS(`${EVENT.title}\n${EVENT.invitation}\nVenue: ${EVENT.venue}, ${EVENT.address}`);

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Nuvo Invitations//Wedding Invitation//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${start.getTime()}@nuvo.invitation`,
    `DTSTAMP:${formatCalendarDate(new Date())}`,
    `DTSTART:${formatCalendarDate(start)}`,
    `DTEND:${formatCalendarDate(end)}`,
    `SUMMARY:${escapeICS(`${EVENT.hosts.join(" & ")} - ${EVENT.title}`)}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${escapeICS(`${EVENT.venue}, ${EVENT.address}`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], {
    type: "text/calendar;charset=utf-8",
  });

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = "wedding-invitation.ics";

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function useCountdown(dateISO: string) {
  const [mounted, setMounted] = useState(false);
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    setMounted(true);

    const update = () => {
      const difference = new Date(dateISO).getTime() - Date.now();
      setRemaining(Math.max(0, difference));
    };

    update();

    const timer = window.setInterval(update, 1000);

    return () => window.clearInterval(timer);
  }, [dateISO]);

  return {
    mounted,
    remaining,
    expired: mounted && remaining <= 0,
  };
}

/* =========================================================
   REUSABLE ORNAMENTS
========================================================= */

function CornerOrnament({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" aria-hidden="true" className={className}>
      <path d="M4 96V4H96" stroke="currentColor" strokeWidth=".8" />
      <path d="M4 75C4 36 36 4 75 4" stroke="currentColor" strokeWidth=".65" />
      <path d="M4 55C4 27 27 4 55 4" stroke="currentColor" strokeWidth=".5" />
      <path d="M12 88C18 67 34 51 55 44" stroke="currentColor" strokeWidth=".7" />
      <path d="M21 70C12 60 13 48 22 42C32 50 31 63 21 70Z" stroke="currentColor" strokeWidth=".7" />
      <path d="M42 49C33 39 35 28 45 22C54 31 52 43 42 49Z" stroke="currentColor" strokeWidth=".7" />
      <path d="M58 28C50 19 53 11 62 7C70 15 67 24 58 28Z" stroke="currentColor" strokeWidth=".7" />
      <circle cx="5" cy="5" r="2" fill="currentColor" />
    </svg>
  );
}

function Botanical({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 150 180" fill="none" aria-hidden="true" className={className}>
      <path d="M74 168C76 120 75 75 74 12" stroke="currentColor" strokeWidth=".85" />

      <path d="M75 127C42 127 23 105 26 79C55 82 74 99 75 127Z" stroke="currentColor" strokeWidth=".85" />

      <path d="M75 105C108 102 129 81 124 54C96 60 78 78 75 105Z" stroke="currentColor" strokeWidth=".85" />

      <path d="M75 76C47 75 35 56 39 35C62 38 74 53 75 76Z" stroke="currentColor" strokeWidth=".85" />

      <path d="M75 55C98 51 109 35 104 17C84 22 76 37 75 55Z" stroke="currentColor" strokeWidth=".85" />

      <path d="M75 127L26 79M75 105L124 54M75 76L39 35M75 55L104 17" stroke="currentColor" strokeWidth=".5" />

      <path d="M74 168C65 156 57 146 44 141" stroke="currentColor" strokeWidth=".65" />

      <path d="M75 149C88 137 99 133 112 133" stroke="currentColor" strokeWidth=".65" />
    </svg>
  );
}

function Divider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-4 ${className}`} aria-hidden="true">
      <span className="h-px flex-1 bg-[#b9a47e]/60" />

      <svg viewBox="0 0 28 18" className="h-4 w-7 text-[#977747]" fill="none">
        <path d="M2 9H10M18 9H26M10 9C10 2 18 2 18 9C18 16 10 16 10 9Z" stroke="currentColor" strokeWidth=".8" />
        <circle cx="14" cy="9" r="1.4" fill="currentColor" />
      </svg>

      <span className="h-px flex-1 bg-[#b9a47e]/60" />
    </div>
  );
}

function Monogram() {
  return (
    <div className="relative flex h-[76px] w-[76px] items-center justify-center">
      <div className="absolute inset-1 border border-[#977747]" />
      <div className="absolute inset-0 border border-[#977747]/50" />

      <span className="nuvo-serif text-[24px] tracking-[-.12em] text-[#6b3035] italic">
        {EVENT.hosts[0].charAt(0)}
        <span className="relative -top-1 text-[15px] text-[#977747]">&</span>
        {EVENT.hosts[1].charAt(0)}
      </span>
    </div>
  );
}

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <div className="mb-7 flex items-center justify-center gap-4">
      <span className="h-px w-8 bg-[#977747]" />

      <span className="text-[9px] font-medium tracking-[0.32em] text-[#765e42] uppercase">{children}</span>

      <span className="h-px w-8 bg-[#977747]" />
    </div>
  );
}

function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reducedMotion ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      variants={fadeUp}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  );
}

/* =========================================================
   IMAGE COMPONENT
========================================================= */

function ImageWithFallback({ image, className = "" }: { image: GalleryImage; className?: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-[#e4d8c3] ${className}`}>
      {!failed ? (
        <img
          src={image.src}
          alt={image.alt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 ease-out hover:scale-[1.035]"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <Botanical className="h-28 w-28 text-[#977747]" />
        </div>
      )}
    </div>
  );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function Nuvo() {
  const reducedMotion = useReducedMotion();

  const [rsvp, setRsvp] = useState<RSVPForm>({
    name: "",
    email: "",
    attendance: "yes",
    guests: 1,
    message: "",
  });

  const [rsvpStatus, setRsvpStatus] = useState<"idle" | "pending" | "success" | "error">("idle");

  const [rsvpFeedback, setRsvpFeedback] = useState("");
  const [copied, setCopied] = useState(false);

  const audioRef = useRef<HTMLAudioElement>(null);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioError, setAudioError] = useState(false);

  const { mounted, remaining, expired } = useCountdown(EVENT.dateISO);

  const countdown = useMemo(
    () => ({
      days: Math.floor(remaining / 86400000),
      hours: Math.floor((remaining / 3600000) % 24),
      minutes: Math.floor((remaining / 60000) % 60),
      seconds: Math.floor((remaining / 1000) % 60),
    }),
    [remaining],
  );

  const invitationUrl = typeof window !== "undefined" ? window.location.href : "";

  const rsvpMessage = [
    `RSVP - ${EVENT.title}`,
    "",
    `Name: ${rsvp.name}`,
    `Email: ${rsvp.email}`,
    `Attendance: ${rsvp.attendance === "yes" ? "Attending" : "Unable to attend"}`,
    `Number of guests: ${rsvp.attendance === "yes" ? rsvp.guests : 0}`,
    `Message: ${rsvp.message || "None"}`,
  ].join("\n");

  useEffect(() => {
    if (!EVENT.audioUrl || !audioRef.current) return;

    const audio = audioRef.current;

    return () => {
      audio.pause();
      audio.currentTime = 0;
    };
  }, []);

  const handleAudio = async () => {
    if (!audioRef.current) return;

    try {
      if (audioPlaying) {
        audioRef.current.pause();
        setAudioPlaying(false);
      } else {
        await audioRef.current.play();
        setAudioPlaying(true);
        setAudioError(false);
      }
    } catch {
      setAudioError(true);
      setAudioPlaying(false);
    }
  };

  const handleRSVP = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (rsvpStatus === "pending" || rsvpStatus === "success") return;

    if (!rsvp.name.trim() || !rsvp.email.trim()) {
      setRsvpStatus("error");
      setRsvpFeedback("Please complete your name and email address.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rsvp.email)) {
      setRsvpStatus("error");
      setRsvpFeedback("Please enter a valid email address.");
      return;
    }

    setRsvpStatus("pending");
    setRsvpFeedback("");

    try {
      if (EVENT.rsvpUrl) {
        const response = await fetch(EVENT.rsvpUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...rsvp,
            event: EVENT.title,
          }),
        });

        if (!response.ok) {
          throw new Error("Unable to submit your RSVP.");
        }

        setRsvpStatus("success");
        setRsvpFeedback("Your RSVP has been successfully submitted.");
        return;
      }

      if (EVENT.contactEmail) {
        const subject = encodeURIComponent(`RSVP - ${EVENT.title}`);
        const body = encodeURIComponent(rsvpMessage);

        window.location.href = `mailto:${EVENT.contactEmail}?subject=${subject}&body=${body}`;

        setRsvpStatus("idle");
        setRsvpFeedback("Your RSVP message is prepared in your email app. Please send the email to confirm your response.");
        return;
      }

      await navigator.clipboard.writeText(rsvpMessage);

      setRsvpStatus("idle");
      setCopied(true);
      setRsvpFeedback("Your RSVP message has been copied. It has not been submitted.");

      window.setTimeout(() => setCopied(false), 3000);
    } catch {
      setRsvpStatus("error");
      setRsvpFeedback("Something went wrong. Please try again or contact the hosts directly.");
    }
  };

  const handleCopyRSVP = async () => {
    try {
      await navigator.clipboard.writeText(rsvpMessage);
      setCopied(true);
      setRsvpFeedback("Your RSVP message has been copied. It has not been submitted.");
      window.setTimeout(() => setCopied(false), 3000);
    } catch {
      setRsvpFeedback("Clipboard access is unavailable. Please copy your RSVP details manually.");
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: `${EVENT.hosts.join(" & ")} | ${EVENT.title}`,
      text: EVENT.invitation,
      url: invitationUrl,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(invitationUrl);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2500);
      }
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") {
        try {
          await navigator.clipboard.writeText(invitationUrl);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2500);
        } catch {
          setCopied(false);
        }
      }
    }
  };

  return (
    <main
      className="nuvo-vintage min-h-screen overflow-hidden bg-[#F3EBDD] text-[#30271F] selection:bg-[#6B3035] selection:text-[#F3EBDD]"
      style={
        {
          "--paper": "#F3EBDD",
          "--paper-dark": "#E8DCC6",
          "--ink": "#30271F",
          "--wine": "#6B3035",
          "--brass": "#977747",
          fontFamily: "Arial, Helvetica, sans-serif",
        } as React.CSSProperties
      }
    >
      <style jsx global>{`
        .nuvo-vintage {
          background-color: #f3ebdd;
          background-image:
            radial-gradient(ellipse at 20% 20%, rgba(151, 119, 71, 0.035), transparent 45%),
            radial-gradient(ellipse at 85% 75%, rgba(107, 48, 53, 0.025), transparent 40%);
        }

        .nuvo-serif {
          font-family: Georgia, "Times New Roman", serif;
        }

        .nuvo-italic {
          font-family: Georgia, "Times New Roman", serif;
          font-style: italic;
        }

        .nuvo-script {
          font-family: "Brush Script MT", "Segoe Script", cursive;
        }

        .nuvo-small {
          font-size: 9px;
          letter-spacing: 0.28em;
          text-transform: uppercase;
        }

        .nuvo-link {
          position: relative;
          display: inline-block;
        }

        .nuvo-link::after {
          content: "";
          position: absolute;
          bottom: -5px;
          left: 0;
          width: 100%;
          height: 1px;
          background: #6b3035;
          transform: scaleX(0);
          transform-origin: right;
          transition: transform 0.35s ease;
        }

        .nuvo-link:hover::after {
          transform: scaleX(1);
          transform-origin: left;
        }

        .nuvo-focus:focus-visible {
          outline: 2px solid #6b3035;
          outline-offset: 5px;
        }

        .nuvo-frame {
          position: relative;
        }

        .nuvo-frame::before {
          content: "";
          position: absolute;
          inset: 7px;
          border: 1px solid rgba(151, 119, 71, 0.75);
          pointer-events: none;
          z-index: 2;
        }

        .nuvo-double-border {
          border: 1px solid #977747;
          outline: 1px solid rgba(151, 119, 71, 0.5);
          outline-offset: 4px;
        }

        .nuvo-paper {
          background-color: #eee5d5;
          background-image: radial-gradient(circle at 20% 30%, rgba(120, 91, 52, 0.035) 0.6px, transparent 0.8px);
          background-size: 8px 8px;
        }

        .nuvo-photo-mount {
          background: #e8dcc6;
          border: 1px solid rgba(151, 119, 71, 0.55);
          box-shadow: 0 3px 12px rgba(48, 39, 31, 0.08);
        }

        .nuvo-input {
          width: 100%;
          background: transparent;
          border: none;
          border-bottom: 1px solid rgba(151, 119, 71, 0.65);
          color: #30271f;
          padding: 13px 2px;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 14px;
          outline: none;
          border-radius: 0;
          transition: border-color 0.25s ease;
        }

        .nuvo-input:focus {
          border-color: #6b3035;
        }

        .nuvo-input::placeholder {
          color: #82776a;
          opacity: 0.8;
        }

        .nuvo-button {
          border: 1px solid #6b3035;
          background: #6b3035;
          color: #f3ebdd;
          transition:
            background 0.25s ease,
            color 0.25s ease,
            transform 0.25s ease;
        }

        .nuvo-button:hover {
          background: transparent;
          color: #6b3035;
        }

        .nuvo-button:active {
          transform: translateY(1px);
        }

        .nuvo-stamp {
          border: 1px solid #977747;
          outline: 1px dashed rgba(151, 119, 71, 0.75);
          outline-offset: -5px;
        }

        .nuvo-line {
          height: 1px;
          background: rgba(151, 119, 71, 0.5);
        }

        .nuvo-photo {
          filter: saturate(0.84) contrast(0.98);
        }

        @media (max-width: 640px) {
          .nuvo-frame::before {
            inset: 5px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .nuvo-vintage *,
          .nuvo-vintage *::before,
          .nuvo-vintage *::after {
            scroll-behavior: auto !important;
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      {/* ACCESSIBILITY */}

      <a
        href="#main-content"
        className="nuvo-focus fixed top-4 left-4 z-[100] -translate-y-20 bg-[#F3EBDD] px-5 py-3 text-sm focus:translate-y-0"
      >
        Skip to content
      </a>

      {/* =====================================================
          HEADER
      ===================================================== */}

      <header className="absolute top-0 left-0 z-30 w-full px-6 py-7 md:px-14">
        <nav className="mx-auto flex max-w-[1500px] items-center justify-between">
          <a href="#home" aria-label="Return to invitation" className="nuvo-serif text-2xl text-[#6B3035] italic">
            N.
          </a>

          <div className="hidden items-center gap-9 text-[#493b30] md:flex">
            {[
              ["The Letter", "#story"],
              ["The Occasion", "#details"],
              ["Photographs", "#gallery"],
              ["RSVP", "#rsvp"],
            ].map(([label, href]) => (
              <a key={href} href={href} className="nuvo-link nuvo-small nuvo-focus">
                {label}
              </a>
            ))}
          </div>

          <a
            href="#rsvp"
            className="nuvo-focus border border-[#977747] px-5 py-3 text-[9px] tracking-[0.2em] uppercase transition-colors hover:bg-[#6B3035] hover:text-[#F3EBDD]"
          >
            Kindly Reply
          </a>
        </nav>
      </header>

      {/* =====================================================
          HERO — PRINTED INVITATION
      ===================================================== */}

      <section id="home" className="relative flex min-h-[100svh] items-center px-5 pt-28 pb-20 md:px-12">
        <div className="mx-auto w-full max-w-[1450px]">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="relative grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16"
          >
            {/* Editorial invitation */}

            <div className="relative z-10 py-10 text-center lg:py-16 lg:text-left">
              <motion.div variants={fadeUp}>
                <div className="mb-10 flex items-center justify-center gap-4 lg:justify-start">
                  <span className="h-px w-10 bg-[#977747]" />

                  <p className="nuvo-small text-[#6B3035]">A formal announcement</p>

                  <span className="h-px w-10 bg-[#977747] lg:hidden" />
                </div>
              </motion.div>

              <motion.p variants={fadeUp} className="nuvo-serif mb-5 text-xl text-[#715e4b] italic md:text-2xl">
                {EVENT.type}
              </motion.p>

              <motion.h1
                variants={fadeUp}
                className="nuvo-serif text-[clamp(58px,9vw,118px)] leading-[0.87] tracking-[-0.075em] text-[#30271F]"
              >
                <span className="block">{EVENT.hosts[0]}</span>

                <span className="nuvo-italic my-4 block text-[0.62em] font-normal text-[#6B3035]">&amp;</span>

                <span className="block">{EVENT.hosts[1]}</span>
              </motion.h1>

              <motion.div variants={fadeUp} className="mt-10">
                <Divider className="mx-auto max-w-[310px] lg:mx-0" />

                <p className="nuvo-small mt-8 text-[#6B3035]">Request the pleasure of your company</p>

                <p className="nuvo-serif mt-4 text-[17px] text-[#30271F] italic">{EVENT.dateDisplay}</p>

                <p className="mt-2 text-[10px] tracking-[0.17em] text-[#493b30] uppercase">{EVENT.venue} · Kerala</p>
              </motion.div>

              <motion.div variants={fadeUp} className="mt-12">
                <a
                  href="#story"
                  className="nuvo-focus inline-flex items-center gap-5 border border-[#977747] px-7 py-4 text-[9px] tracking-[0.22em] uppercase transition-all hover:bg-[#6B3035] hover:text-[#F3EBDD]"
                >
                  Read the invitation
                  <span aria-hidden="true">↓</span>
                </a>
              </motion.div>

              <motion.div variants={fadeUp} className="mt-12 flex justify-center lg:justify-start">
                <Monogram />
              </motion.div>

              <CornerOrnament className="absolute top-0 left-0 hidden h-24 w-24 text-[#977747]/70 lg:block" />

              <CornerOrnament className="absolute right-0 bottom-0 hidden h-24 w-24 rotate-180 text-[#977747]/70 lg:block" />
            </div>

            {/* Archival photograph */}

            <motion.div variants={fadeUp} className="relative mx-auto w-full max-w-[560px] lg:max-w-none">
              <div className="nuvo-photo-mount relative mx-auto w-[88%] p-3 pb-12 md:p-4 md:pb-14">
                <div className="nuvo-frame aspect-[4/5] overflow-hidden">
                  <img
                    src={EVENT.gallery[0].src}
                    alt={EVENT.gallery[0].alt}
                    fetchPriority="high"
                    className="nuvo-photo h-full w-full object-cover"
                  />
                </div>

                <p className="nuvo-serif mt-5 text-center text-lg text-[#6B3035] italic">A day to remember</p>

                <p className="mt-2 text-center text-[8px] tracking-[0.25em] text-[#493b30] uppercase">{EVENT.hosts.join(" & ")}</p>
              </div>

              <div className="absolute -bottom-7 -left-5 hidden md:block">
                <div className="nuvo-stamp flex h-[100px] w-[100px] rotate-[-8deg] items-center justify-center bg-[#E8DCC6]">
                  <div className="flex h-[84px] w-[84px] flex-col items-center justify-center border border-[#977747]">
                    <span className="nuvo-serif text-2xl text-[#6B3035] italic">N.</span>
                    <span className="text-[7px] tracking-[0.2em] text-[#493b30] uppercase">With love</span>
                  </div>
                </div>
              </div>

              <CornerOrnament className="absolute -top-5 -right-5 h-24 w-24 rotate-90 text-[#977747] md:-top-8 md:-right-8 md:h-32 md:w-32" />
            </motion.div>
          </motion.div>
        </div>

        <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2">
          <span className="nuvo-small text-[8px] text-[#715e4b]">Continue reading</span>

          <span className="h-7 w-px bg-[#977747]" />
        </div>
      </section>

      {/* =====================================================
          INVITATION LETTER
      ===================================================== */}

      <section id="main-content" className="relative px-5 py-28 md:px-12 md:py-40">
        <div id="story" className="mx-auto max-w-5xl scroll-mt-10">
          <Reveal>
            <div className="nuvo-paper relative border border-[#b9a47e]/60 px-7 py-16 md:px-20 md:py-24">
              <CornerOrnament className="absolute top-3 left-3 h-16 w-16 text-[#977747]/70" />

              <CornerOrnament className="absolute top-3 right-3 h-16 w-16 -rotate-90 text-[#977747]/70" />

              <CornerOrnament className="absolute bottom-3 left-3 h-16 w-16 rotate-90 text-[#977747]/70" />

              <CornerOrnament className="absolute right-3 bottom-3 h-16 w-16 rotate-180 text-[#977747]/70" />

              <div className="mx-auto max-w-2xl text-center">
                <SectionLabel>A personal letter</SectionLabel>

                <Monogram />

                <h2 className="nuvo-serif mt-9 text-[clamp(37px,6vw,65px)] leading-tight tracking-[-0.04em]">Dear Family &amp; Friends,</h2>

                <Divider className="mx-auto my-9 max-w-[180px]" />

                <p className="text-[13px] leading-[2.2] tracking-[0.015em] text-[#493b30] md:text-[15px]">{EVENT.invitation}</p>

                <div className="mt-12">
                  <p className="nuvo-serif text-lg text-[#715e4b] italic">With warmest regards,</p>

                  <p className="nuvo-script mt-5 text-4xl text-[#6B3035]">{EVENT.hosts.join(" & ")}</p>
                </div>

                <Botanical className="mx-auto mt-10 h-24 w-24 text-[#977747]" />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================================
          OCCASION DETAILS
      ===================================================== */}

      <section id="details" className="scroll-mt-10 px-6 py-28 md:px-12 md:py-36">
        <div className="mx-auto max-w-6xl">
          <Reveal className="text-center">
            <SectionLabel>Particulars of the occasion</SectionLabel>

            <h2 className="nuvo-serif text-[clamp(44px,7vw,82px)] leading-none tracking-[-0.055em]">The day &amp; the place</h2>

            <p className="nuvo-italic mt-5 text-xl text-[#6B3035]">An occasion to cherish</p>
          </Reveal>

          <div className="mt-20 border-y border-[#977747]/60">
            <Reveal>
              <div className="grid grid-cols-1 md:grid-cols-[0.75fr_1.25fr]">
                <div className="flex flex-col justify-center border-b border-[#977747]/50 py-10 md:border-r md:border-b-0 md:py-16 md:pr-12">
                  <span className="nuvo-small text-[#6B3035]">The date</span>

                  <h3 className="nuvo-serif mt-5 text-4xl leading-tight md:text-5xl">{EVENT.dateDisplay}</h3>

                  <p className="mt-5 text-xs leading-7 text-[#493b30]">{EVENT.timeDisplay}</p>
                </div>

                <div className="flex flex-col justify-center py-10 md:py-16 md:pl-16">
                  <span className="nuvo-small text-[#6B3035]">The venue</span>

                  <h3 className="nuvo-serif mt-5 text-4xl italic md:text-5xl">{EVENT.venue}</h3>

                  <p className="mt-5 max-w-md text-xs leading-7 text-[#493b30]">{EVENT.address}</p>

                  <a
                    href={EVENT.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nuvo-link nuvo-focus mt-7 w-fit text-[9px] tracking-[0.2em] text-[#6B3035] uppercase"
                  >
                    View directions ↗
                  </a>
                </div>
              </div>
            </Reveal>

            <div className="nuvo-line" />

            <Reveal>
              <div className="flex flex-col items-start justify-between gap-8 py-9 md:flex-row md:items-center">
                <div>
                  <span className="nuvo-small text-[#6B3035]">Suggested attire</span>

                  <p className="nuvo-serif mt-3 text-3xl italic">{EVENT.dressCode}</p>
                </div>

                <button
                  type="button"
                  onClick={downloadCalendar}
                  className="nuvo-focus border border-[#977747] px-7 py-4 text-[9px] tracking-[0.2em] uppercase transition-all hover:bg-[#6B3035] hover:text-[#F3EBDD]"
                >
                  Add to calendar +
                </button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* =====================================================
          ORDER OF EVENTS
      ===================================================== */}

      <section className="relative overflow-hidden bg-[#E8DCC6] px-6 py-28 md:px-12 md:py-36">
        <Botanical className="absolute top-20 -left-12 hidden h-64 w-52 text-[#977747]/30 md:block" />

        <Botanical className="absolute -right-12 bottom-10 hidden h-64 w-52 rotate-180 text-[#977747]/30 md:block" />

        <div className="relative z-10 mx-auto max-w-4xl">
          <Reveal className="mb-20 text-center">
            <SectionLabel>The programme</SectionLabel>

            <h2 className="nuvo-serif text-[clamp(44px,7vw,78px)] leading-tight tracking-[-0.04em]">Order of Events</h2>

            <p className="nuvo-italic mt-4 text-lg text-[#6B3035]">The proceedings of the day</p>
          </Reveal>

          <div className="relative">
            <div className="absolute top-0 bottom-0 left-[91px] w-px bg-[#977747]/60 md:left-1/2" />

            {EVENT.schedule.map((item, index) => (
              <Reveal key={item.time} delay={index * 0.1}>
                <div className="relative mb-12 grid grid-cols-[75px_32px_1fr] gap-4 md:grid-cols-[1fr_60px_1fr] md:gap-8">
                  <div className="pt-1 text-right md:pr-6">
                    <span className="nuvo-serif text-[17px] text-[#6B3035] italic">{item.time}</span>
                  </div>

                  <div className="relative z-10 flex justify-center pt-2">
                    <span className="flex h-3 w-3 items-center justify-center border border-[#977747] bg-[#E8DCC6]">
                      <span className="h-1 w-1 bg-[#6B3035]" />
                    </span>
                  </div>

                  <div className="pb-3 md:pl-6">
                    <span className="nuvo-small text-[8px] text-[#765e42]">No. {String(index + 1).padStart(2, "0")}</span>

                    <h3 className="nuvo-serif mt-2 text-3xl leading-tight md:text-4xl">{item.title}</h3>

                    <p className="mt-3 max-w-sm text-[12px] leading-7 text-[#493b30]">{item.description}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Divider className="mx-auto mt-16 max-w-[300px]" />
        </div>
      </section>

      {/* =====================================================
          PHOTOGRAPHIC MEMORIES
      ===================================================== */}

      <section id="gallery" className="scroll-mt-10 px-5 py-28 md:px-12 md:py-40">
        <div className="mx-auto max-w-6xl">
          <Reveal className="mb-20 text-center">
            <SectionLabel>From the album</SectionLabel>

            <h2 className="nuvo-serif text-[clamp(44px,7vw,82px)] tracking-[-0.05em]">Photographs &amp; Poetry</h2>

            <p className="nuvo-italic mt-4 text-lg text-[#6B3035]">A collection of beautiful moments</p>
          </Reveal>

          <div className="grid grid-cols-2 items-start gap-6 md:grid-cols-12 md:gap-10">
            {EVENT.gallery.map((image, index) => {
              const layouts = [
                "col-span-2 md:col-span-7",
                "col-span-1 md:col-span-5 md:mt-20",
                "col-span-1 md:col-span-5 md:-mt-12",
                "col-span-2 md:col-span-7 md:mt-8",
              ];

              const rotations = ["rotate-0", "rotate-[1deg]", "rotate-[-1deg]", "rotate-[0.5deg]"];

              const aspects = ["aspect-[16/10]", "aspect-[3/4]", "aspect-[4/5]", "aspect-[16/10]"];

              return (
                <Reveal key={image.src} className={layouts[index % layouts.length]} delay={index * 0.1}>
                  <div className={`nuvo-photo-mount p-2 pb-3 md:p-3 md:pb-5 ${rotations[index % rotations.length]}`}>
                    <div className={`nuvo-frame overflow-hidden ${aspects[index % aspects.length]}`}>
                      <ImageWithFallback image={image} className="nuvo-photo h-full w-full" />
                    </div>

                    <div className="mt-3 flex items-center justify-between px-1">
                      <span className="nuvo-serif text-sm text-[#6B3035] italic">{EVENT.hosts.join(" & ")}</span>

                      <span className="text-[8px] tracking-[0.18em] text-[#493b30] uppercase">{String(index + 1).padStart(2, "0")}</span>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================
          RSVP CORRESPONDENCE
      ===================================================== */}

      <section id="rsvp" className="scroll-mt-10 bg-[#E8DCC6] px-5 py-28 md:px-12 md:py-40">
        <div className="mx-auto max-w-4xl">
          <Reveal className="mb-16 text-center">
            <SectionLabel>A reply is requested</SectionLabel>

            <h2 className="nuvo-serif text-[clamp(45px,7vw,82px)] tracking-[-0.05em]">Kindly Respond</h2>

            <p className="nuvo-italic mt-4 text-xl text-[#6B3035]">Your presence would be an honour.</p>
          </Reveal>

          <Reveal>
            <div className="nuvo-paper relative border border-[#977747] p-6 md:p-12">
              <CornerOrnament className="absolute top-2 left-2 h-16 w-16 text-[#977747]/70" />

              <CornerOrnament className="absolute top-2 right-2 h-16 w-16 -rotate-90 text-[#977747]/70" />

              <CornerOrnament className="absolute bottom-2 left-2 h-16 w-16 rotate-90 text-[#977747]/70" />

              <CornerOrnament className="absolute right-2 bottom-2 h-16 w-16 rotate-180 text-[#977747]/70" />

              <div className="relative mx-auto max-w-2xl">
                <div className="mb-12 flex items-center justify-between border-b border-[#977747]/50 pb-6">
                  <div>
                    <p className="nuvo-small text-[#6B3035]">Correspondence</p>

                    <p className="nuvo-serif mt-2 text-2xl italic">RSVP Card</p>
                  </div>

                  <div className="nuvo-stamp flex h-[65px] w-[65px] items-center justify-center">
                    <span className="nuvo-serif text-2xl text-[#6B3035] italic">N.</span>
                  </div>
                </div>

                <form onSubmit={handleRSVP} className="space-y-9">
                  <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                    <div>
                      <label htmlFor="guest-name" className="nuvo-small mb-2 block text-[#493b30]">
                        Full name *
                      </label>

                      <input
                        id="guest-name"
                        name="name"
                        autoComplete="name"
                        required
                        value={rsvp.name}
                        onChange={(e) =>
                          setRsvp({
                            ...rsvp,
                            name: e.target.value,
                          })
                        }
                        placeholder="Your name"
                        className="nuvo-input nuvo-focus"
                      />
                    </div>

                    <div>
                      <label htmlFor="guest-email" className="nuvo-small mb-2 block text-[#493b30]">
                        Email address *
                      </label>

                      <input
                        id="guest-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={rsvp.email}
                        onChange={(e) =>
                          setRsvp({
                            ...rsvp,
                            email: e.target.value,
                          })
                        }
                        placeholder="Your email"
                        className="nuvo-input nuvo-focus"
                      />
                    </div>
                  </div>

                  <fieldset>
                    <legend className="nuvo-small mb-5 text-[#493b30]">Your response</legend>

                    <div className="flex flex-col gap-5 sm:flex-row sm:gap-12">
                      <label className="flex cursor-pointer items-center gap-3 text-[13px]">
                        <input
                          type="radio"
                          name="attendance"
                          value="yes"
                          checked={rsvp.attendance === "yes"}
                          onChange={() =>
                            setRsvp({
                              ...rsvp,
                              attendance: "yes",
                            })
                          }
                          className="h-4 w-4 accent-[#6B3035]"
                        />

                        <span className="nuvo-serif text-lg italic">Joyfully accepts</span>
                      </label>

                      <label className="flex cursor-pointer items-center gap-3 text-[13px]">
                        <input
                          type="radio"
                          name="attendance"
                          value="no"
                          checked={rsvp.attendance === "no"}
                          onChange={() =>
                            setRsvp({
                              ...rsvp,
                              attendance: "no",
                            })
                          }
                          className="h-4 w-4 accent-[#6B3035]"
                        />

                        <span className="nuvo-serif text-lg italic">Regretfully declines</span>
                      </label>
                    </div>
                  </fieldset>

                  {rsvp.attendance === "yes" && (
                    <div className="max-w-xs">
                      <label htmlFor="guest-count" className="nuvo-small mb-2 block text-[#493b30]">
                        Number of guests
                      </label>

                      <select
                        id="guest-count"
                        value={rsvp.guests}
                        onChange={(e) =>
                          setRsvp({
                            ...rsvp,
                            guests: Number(e.target.value),
                          })
                        }
                        className="nuvo-input nuvo-focus"
                      >
                        {[1, 2, 3, 4, 5, 6].map((number) => (
                          <option key={number} value={number}>
                            {number} {number === 1 ? "Guest" : "Guests"}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label htmlFor="guest-message" className="nuvo-small mb-2 block text-[#493b30]">
                      A personal note (optional)
                    </label>

                    <textarea
                      id="guest-message"
                      value={rsvp.message}
                      onChange={(e) =>
                        setRsvp({
                          ...rsvp,
                          message: e.target.value,
                        })
                      }
                      rows={3}
                      placeholder="Your kind wishes..."
                      className="nuvo-input nuvo-focus resize-none"
                    />
                  </div>

                  <div className="border-t border-[#977747]/50 pt-8 text-center">
                    <button
                      type="submit"
                      disabled={rsvpStatus === "pending" || rsvpStatus === "success"}
                      className="nuvo-button nuvo-focus nuvo-stamp min-h-[54px] min-w-[220px] px-9 py-4 text-[9px] tracking-[0.25em] uppercase disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {rsvpStatus === "pending"
                        ? "Preparing response..."
                        : rsvpStatus === "success"
                          ? "Response submitted"
                          : "Send your reply →"}
                    </button>

                    {!EVENT.rsvpUrl && !EVENT.contactEmail && (
                      <button
                        type="button"
                        onClick={handleCopyRSVP}
                        className="nuvo-focus mt-5 block w-full text-[9px] tracking-[0.2em] text-[#6B3035] uppercase underline underline-offset-4"
                      >
                        {copied ? "Copied ✓" : "Copy RSVP message"}
                      </button>
                    )}

                    {rsvpFeedback && (
                      <p
                        role="status"
                        aria-live="polite"
                        className={`mt-6 text-[11px] leading-7 ${rsvpStatus === "error" ? "text-red-800" : "text-[#493b30]"}`}
                      >
                        {rsvpFeedback}
                      </p>
                    )}
                  </div>
                </form>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================================
          COUNTDOWN
      ===================================================== */}

      <section className="px-6 py-28 md:px-12 md:py-36">
        <Reveal className="mx-auto max-w-4xl text-center">
          <SectionLabel>The days ahead</SectionLabel>

          <h2 className="nuvo-serif text-[clamp(43px,7vw,78px)] tracking-[-0.05em]">Until the occasion</h2>

          <Divider className="mx-auto my-10 max-w-[260px]" />

          {expired ? (
            <p className="nuvo-serif text-3xl text-[#6B3035] italic">The celebration has begun.</p>
          ) : (
            <div className="mx-auto grid max-w-2xl grid-cols-4 gap-3">
              {[
                { value: countdown.days, label: "Days" },
                { value: countdown.hours, label: "Hours" },
                { value: countdown.minutes, label: "Minutes" },
                { value: countdown.seconds, label: "Seconds" },
              ].map((item) => (
                <div key={item.label} className="border-r border-[#977747]/40 last:border-r-0">
                  <p className="nuvo-serif text-[clamp(36px,7vw,70px)] leading-none">
                    {mounted ? String(item.value).padStart(2, "0") : "--"}
                  </p>

                  <p className="nuvo-small mt-4 text-[8px] text-[#493b30] md:text-[9px]">{item.label}</p>
                </div>
              ))}
            </div>
          )}
        </Reveal>
      </section>

      {/* =====================================================
          CLOSING SIGNATURE
      ===================================================== */}

      <footer className="relative overflow-hidden bg-[#30271F] px-6 pt-28 pb-10 text-[#F3EBDD] md:px-12 md:pt-36">
        <CornerOrnament className="absolute top-4 left-4 h-28 w-28 text-[#977747]/60" />

        <CornerOrnament className="absolute top-4 right-4 h-28 w-28 -rotate-90 text-[#977747]/60" />

        <CornerOrnament className="absolute bottom-4 left-4 h-28 w-28 rotate-90 text-[#977747]/60" />

        <CornerOrnament className="absolute right-4 bottom-4 h-28 w-28 rotate-180 text-[#977747]/60" />

        <Reveal className="relative z-10 mx-auto max-w-3xl text-center">
          <SectionLabel>With affection & gratitude</SectionLabel>

          <h2 className="nuvo-serif text-[clamp(43px,8vw,88px)] leading-[1.05] tracking-[-0.05em]">
            Until we meet
            <br />
            <span className="nuvo-italic text-[#C4A77D]">with love.</span>
          </h2>

          <p className="mx-auto mt-10 max-w-xl text-[12px] leading-[2.2] tracking-[0.02em] text-[#E0D4C0]">{EVENT.closing}</p>

          <Divider className="mx-auto my-12 max-w-[250px]" />

          <div className="flex justify-center">
            <div className="flex h-[90px] w-[90px] items-center justify-center border border-[#977747] outline outline-1 outline-offset-4 outline-[#977747]/50">
              <span className="nuvo-serif text-3xl tracking-[-0.1em] text-[#C4A77D] italic">
                {EVENT.hosts[0].charAt(0)}
                <span className="text-lg">&amp;</span>
                {EVENT.hosts[1].charAt(0)}
              </span>
            </div>
          </div>

          <p className="nuvo-serif mt-10 text-[clamp(30px,5vw,48px)] italic">{EVENT.hosts.join(" & ")}</p>

          <p className="nuvo-small mt-5 text-[#C4A77D]">{EVENT.dateDisplay}</p>

          <button
            type="button"
            onClick={handleShare}
            className="nuvo-focus mt-12 border border-[#977747] px-8 py-4 text-[9px] tracking-[0.25em] text-[#F3EBDD] uppercase transition-all hover:bg-[#977747] hover:text-[#30271F]"
          >
            {copied ? "Invitation link copied ✓" : "Share this invitation ↗"}
          </button>
        </Reveal>

        <div className="relative z-10 mx-auto mt-28 flex max-w-6xl flex-col items-center justify-between gap-5 border-t border-[#977747]/40 pt-8 text-center md:flex-row">
          <p className="text-[8px] tracking-[0.2em] text-[#D0C0A8] uppercase">A celebration preserved in time</p>

          <a href="#home" className="nuvo-focus nuvo-serif text-2xl text-[#C4A77D] italic">
            N.
          </a>

          <p className="text-[8px] tracking-[0.15em] text-[#D0C0A8] uppercase">© {new Date().getFullYear()} Nuvo Invitations</p>
        </div>
      </footer>

      {/* =====================================================
          OPTIONAL AUDIO
      ===================================================== */}

      {EVENT.audioUrl && (
        <>
          <audio
            ref={audioRef}
            src={EVENT.audioUrl}
            loop
            preload="none"
            onError={() => {
              setAudioError(true);
              setAudioPlaying(false);
            }}
            onPause={() => setAudioPlaying(false)}
            onPlay={() => setAudioPlaying(true)}
          />

          <button
            type="button"
            onClick={handleAudio}
            aria-label={audioPlaying ? "Pause music" : "Play music"}
            aria-pressed={audioPlaying}
            className="nuvo-focus nuvo-stamp fixed right-6 bottom-6 z-40 flex h-12 w-12 items-center justify-center bg-[#F3EBDD] text-xl text-[#6B3035] transition-colors hover:bg-[#E8DCC6]"
          >
            {audioPlaying ? "Ⅱ" : "♫"}
          </button>

          {audioError && (
            <span role="status" className="fixed right-6 bottom-20 z-40 bg-[#30271F] px-4 py-2 text-[10px] text-[#F3EBDD]">
              Music unavailable.
            </span>
          )}
        </>
      )}
    </main>
  );
}
