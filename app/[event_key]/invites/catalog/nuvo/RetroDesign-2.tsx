"use client";

import React, { useState, useEffect, useRef, useMemo, type FormEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

/* =========================================================
   EVENT CONFIGURATION
   Original event data preserved exactly.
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
    y: 24,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

const stagger = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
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

async function copyToClipboard(value: string) {
  await navigator.clipboard.writeText(value);
}

/* =========================================================
   RETRO DESIGN SYSTEM
========================================================= */

const COLORS = {
  cream: "#F6EFE2",
  paper: "#EDE3D2",
  ink: "#1D1B18",
  orange: "#E86A33",
  teal: "#175A5A",
  mustard: "#D9A441",
  muted: "#71695D",
};

function ArrowIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path d="M4 12H19M12 5L19 12L12 19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" strokeLinejoin="miter" />
    </svg>
  );
}

function Starburst({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className={className}>
      <path d="M60 0L69 43L104 16L78 51L120 60L78 69L104 104L69 78L60 120L51 78L16 104L43 69L0 60L43 51L16 16L51 43Z" fill="currentColor" />
      <circle cx="60" cy="60" r="13" fill={COLORS.cream} />
    </svg>
  );
}

function SunGraphic({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 300 300" fill="none" aria-hidden="true" className={className}>
      <circle cx="150" cy="150" r="115" fill={COLORS.orange} />
      <path d="M35 150H265M44 181H256M65 212H235M95 243H205" stroke={COLORS.cream} strokeWidth="8" />
      <path
        d="M150 35V5M150 295V265M35 150H5M295 150H265M69 69L47 47M253 253L231 231M231 69L253 47M47 253L69 231"
        stroke={COLORS.orange}
        strokeWidth="5"
      />
    </svg>
  );
}

function GeometricMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" fill="none" aria-hidden="true" className={className}>
      <rect x="8" y="8" width="84" height="84" stroke="currentColor" strokeWidth="1.5" />
      <rect x="19" y="19" width="62" height="62" transform="rotate(45 50 50)" stroke="currentColor" strokeWidth="1" />
      <circle cx="50" cy="50" r="15" fill="currentColor" />
    </svg>
  );
}

function Halftone({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`nuvo-halftone pointer-events-none ${className}`} />;
}

function SectionLabel({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <div className={`nuvo-label flex items-center gap-3 ${light ? "text-[#F6EFE2]" : "text-[#175A5A]"}`}>
      <span className="h-[7px] w-[7px] bg-current" />
      {children}
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  light = false,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  light?: boolean;
}) {
  return (
    <div className="mb-16">
      <SectionLabel light={light}>{eyebrow}</SectionLabel>

      <h2
        className={`nuvo-display mt-6 text-[clamp(43px,7vw,86px)] leading-[0.96] tracking-[-0.065em] ${
          light ? "text-[#F6EFE2]" : "text-[#1D1B18]"
        }`}
      >
        {title}
      </h2>

      {description && <p className={`mt-6 max-w-lg text-sm leading-7 ${light ? "text-[#F6EFE2]/75" : "text-[#71695D]"}`}>{description}</p>}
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
      viewport={{
        once: true,
        amount: 0.12,
      }}
      variants={fadeUp}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  );
}

function RetroButton({
  children,
  href,
  onClick,
  variant = "orange",
  className = "",
  type = "button",
  disabled = false,
}: {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "orange" | "teal" | "outline" | "cream";
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  const variants = {
    orange: "bg-[#E86A33] text-[#1D1B18] border-[#E86A33] hover:bg-[#D9A441] hover:border-[#D9A441]",
    teal: "bg-[#175A5A] text-[#F6EFE2] border-[#175A5A] hover:bg-[#1D1B18] hover:border-[#1D1B18]",
    outline: "bg-transparent text-[#1D1B18] border-[#1D1B18] hover:bg-[#1D1B18] hover:text-[#F6EFE2]",
    cream: "bg-[#F6EFE2] text-[#1D1B18] border-[#F6EFE2] hover:bg-[#D9A441] hover:border-[#D9A441]",
  };

  const classes = `nuvo-button nuvo-focus inline-flex min-h-[52px] items-center justify-center gap-5 border px-7 py-4 text-[10px] font-bold tracking-[0.13em] uppercase ${variants[variant]} ${className}`;

  if (href) {
    return (
      <a href={href} className={classes}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${classes} disabled:cursor-not-allowed disabled:opacity-60`}>
      {children}
    </button>
  );
}

function Monogram({ light = false, size = "normal" }: { light?: boolean; size?: "normal" | "large" }) {
  return (
    <div
      className={`relative flex shrink-0 items-center justify-center border-2 ${size === "large" ? "h-24 w-24" : "h-[68px] w-[68px]"} ${
        light ? "border-[#D9A441] text-[#D9A441]" : "border-[#1D1B18] text-[#1D1B18]"
      }`}
    >
      <div className={`absolute inset-[5px] border ${light ? "border-[#D9A441]/50" : "border-[#1D1B18]/40"}`} />

      <span className={`nuvo-serif relative tracking-[-0.13em] italic ${size === "large" ? "text-3xl" : "text-2xl"}`}>
        {EVENT.hosts[0].charAt(0)}
        <span className="relative -top-1 mx-0.5 text-sm">&</span>
        {EVENT.hosts[1].charAt(0)}
      </span>
    </div>
  );
}

/* =========================================================
   IMAGE COMPONENT
========================================================= */

function ImageWithFallback({ image, className = "" }: { image: GalleryImage; className?: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`relative h-full w-full overflow-hidden bg-[#D9A441]/20 ${className}`}>
      {!failed ? (
        <img
          src={image.src}
          alt={image.alt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 ease-out hover:scale-[1.045]"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-[#175A5A]">
          <GeometricMark className="h-20 w-20 text-[#D9A441]" />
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

  const [currentYear, setCurrentYear] = useState("");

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
    setCurrentYear(String(new Date().getFullYear()));
  }, []);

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

      await copyToClipboard(rsvpMessage);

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
      await copyToClipboard(rsvpMessage);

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
        await copyToClipboard(invitationUrl);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2500);
      }
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") {
        try {
          await copyToClipboard(invitationUrl);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2500);
        } catch {
          setCopied(false);
        }
      }
    }
  };

  return (
    <main className="nuvo-retro min-h-screen overflow-hidden bg-[#F6EFE2] text-[#1D1B18]">
      <style jsx global>{`
        /* =========================================
           FOUNDATION
        ========================================= */

        .nuvo-retro {
          --cream: #f6efe2;
          --paper: #ede3d2;
          --ink: #1d1b18;
          --orange: #e86a33;
          --teal: #175a5a;
          --mustard: #d9a441;
          --muted: #71695d;

          font-family: Arial, Helvetica, sans-serif;
          background-color: var(--cream);
          background-image: radial-gradient(rgba(29, 27, 24, 0.07) 0.45px, transparent 0.45px);
          background-size: 7px 7px;
        }

        .nuvo-retro *,
        .nuvo-retro *::before,
        .nuvo-retro *::after {
          box-sizing: border-box;
        }

        .nuvo-display {
          font-family: Arial, Helvetica, sans-serif;
          font-weight: 900;
          letter-spacing: -0.075em;
          text-transform: uppercase;
        }

        .nuvo-serif {
          font-family: Georgia, "Times New Roman", serif;
        }

        .nuvo-mono {
          font-family: ui-monospace, "Courier New", monospace;
        }

        .nuvo-label {
          font-family: ui-monospace, "Courier New", monospace;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.16em;
          text-transform: uppercase;
        }

        .nuvo-focus:focus-visible {
          outline: 3px solid var(--orange);
          outline-offset: 5px;
        }

        .nuvo-link {
          position: relative;
          display: inline-flex;
          align-items: center;
        }

        .nuvo-link::after {
          position: absolute;
          bottom: -5px;
          left: 0;
          width: 100%;
          height: 2px;
          content: "";
          background: currentColor;
          transform: scaleX(0);
          transform-origin: right;
          transition: transform 0.3s ease;
        }

        .nuvo-link:hover::after {
          transform: scaleX(1);
          transform-origin: left;
        }

        .nuvo-button {
          transition:
            transform 0.2s ease,
            background-color 0.2s ease,
            color 0.2s ease,
            border-color 0.2s ease;
        }

        .nuvo-button:hover:not(:disabled) {
          transform: translateY(-2px);
        }

        .nuvo-button:active:not(:disabled) {
          transform: translateY(1px);
        }

        /* =========================================
           TEXTURE & GRAPHICS
        ========================================= */

        .nuvo-halftone {
          background-image: radial-gradient(currentColor 1px, transparent 1px);
          background-size: 7px 7px;
        }

        .nuvo-grid {
          background-image:
            linear-gradient(rgba(29, 27, 24, 0.08) 1px, transparent 1px),
            linear-gradient(90deg, rgba(29, 27, 24, 0.08) 1px, transparent 1px);
          background-size: 32px 32px;
        }

        .nuvo-outline-text {
          color: transparent;
          -webkit-text-stroke: 1.5px var(--cream);
        }

        .nuvo-hero-shape {
          animation: nuvo-drift 8s ease-in-out infinite;
        }

        .nuvo-hero-shape-reverse {
          animation: nuvo-drift 10s ease-in-out infinite reverse;
        }

        @keyframes nuvo-drift {
          0%,
          100% {
            transform: translateY(0) rotate(0deg);
          }
          50% {
            transform: translateY(-12px) rotate(4deg);
          }
        }

        /* =========================================
           HERO
        ========================================= */

        .nuvo-hero {
          position: relative;
          isolation: isolate;
          background: var(--cream);
        }

        .nuvo-hero::before {
          position: absolute;
          inset: 16px;
          z-index: -1;
          border: 1px solid rgba(29, 27, 24, 0.25);
          content: "";
          pointer-events: none;
        }

        .nuvo-hero-photo {
          position: relative;
          border: 1px solid var(--ink);
          background: var(--paper);
          padding: 12px;
          box-shadow: 9px 9px 0 var(--teal);
        }

        .nuvo-hero-photo img {
          filter: saturate(0.9) contrast(1.04);
        }

        /* =========================================
           PANELS
        ========================================= */

        .nuvo-panel {
          border: 1px solid var(--ink);
          background: var(--cream);
        }

        .nuvo-panel-dark {
          border: 1px solid var(--ink);
          background: var(--ink);
          color: var(--cream);
        }

        .nuvo-rule {
          height: 1px;
          background: currentColor;
          opacity: 0.25;
        }

        .nuvo-stamp {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 1px solid currentColor;
        }

        .nuvo-stamp::before {
          position: absolute;
          inset: 5px;
          border: 1px dashed currentColor;
          content: "";
          opacity: 0.55;
        }

        /* =========================================
           GALLERY
        ========================================= */

        .nuvo-photo-mount {
          position: relative;
          border: 1px solid var(--ink);
          background: var(--cream);
          padding: 10px;
        }

        .nuvo-photo-mount img {
          filter: saturate(0.87) contrast(1.02);
        }

        /* =========================================
           RSVP
        ========================================= */

        .nuvo-input {
          width: 100%;
          min-height: 48px;
          border: 1px solid rgba(29, 27, 24, 0.45);
          border-radius: 0;
          background: var(--cream);
          padding: 12px 14px;
          color: var(--ink);
          font-family: Arial, Helvetica, sans-serif;
          font-size: 14px;
          outline: none;
          transition:
            border-color 0.2s ease,
            box-shadow 0.2s ease;
        }

        .nuvo-input:focus {
          border-color: var(--teal);
          box-shadow: 0 0 0 2px rgba(23, 90, 90, 0.15);
        }

        .nuvo-input::placeholder {
          color: #777064;
          opacity: 1;
        }

        .nuvo-input option {
          background: var(--cream);
          color: var(--ink);
        }

        .nuvo-choice {
          display: flex;
          min-height: 52px;
          align-items: center;
          gap: 12px;
          border: 1px solid rgba(29, 27, 24, 0.4);
          padding: 12px 16px;
          cursor: pointer;
          transition:
            background-color 0.2s ease,
            border-color 0.2s ease;
        }

        .nuvo-choice:has(input:checked) {
          border-color: var(--teal);
          background: rgba(23, 90, 90, 0.08);
        }

        .nuvo-choice input {
          width: 17px;
          height: 17px;
          accent-color: var(--teal);
        }

        /* =========================================
           ACCESSIBILITY & RESPONSIVENESS
        ========================================= */

        @media (max-width: 640px) {
          .nuvo-hero::before {
            inset: 9px;
          }

          .nuvo-hero-photo {
            box-shadow: 6px 6px 0 var(--teal);
          }

          .nuvo-hero-shape,
          .nuvo-hero-shape-reverse {
            animation: none;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .nuvo-retro *,
          .nuvo-retro *::before,
          .nuvo-retro *::after {
            scroll-behavior: auto !important;
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }

          .nuvo-hero-shape,
          .nuvo-hero-shape-reverse {
            animation: none !important;
          }
        }
      `}</style>

      {/* ACCESSIBILITY */}

      <a
        href="#main-content"
        className="nuvo-focus fixed top-4 left-4 z-[100] -translate-y-20 bg-[#F6EFE2] px-5 py-3 text-sm focus:translate-y-0"
      >
        Skip to content
      </a>

      {/* =====================================================
          NAVIGATION
      ===================================================== */}

      <header className="absolute top-0 left-0 z-30 w-full px-7 py-7 md:px-12">
        <nav className="mx-auto flex max-w-[1500px] items-center justify-between">
          <a href="#home" aria-label="Return to invitation" className="nuvo-focus flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center bg-[#1D1B18] text-lg font-black text-[#F6EFE2]">N.</span>

            <span className="nuvo-mono hidden text-[9px] font-bold tracking-[0.16em] uppercase sm:block">NUVO / INVITATIONS</span>
          </a>

          <div className="hidden items-center gap-8 md:flex">
            {[
              ["The Letter", "#story"],
              ["The Details", "#details"],
              ["Gallery", "#gallery"],
              ["RSVP", "#rsvp"],
            ].map(([label, href]) => (
              <a key={href} href={href} className="nuvo-focus nuvo-link text-[10px] font-bold tracking-[0.12em] uppercase">
                {label}
              </a>
            ))}
          </div>

          <a
            href="#rsvp"
            className="nuvo-focus border border-[#1D1B18] bg-[#E86A33] px-5 py-3 text-[9px] font-bold tracking-[0.13em] uppercase transition-colors hover:bg-[#D9A441]"
          >
            Kindly Reply ↗
          </a>
        </nav>
      </header>

      {/* =====================================================
          A. HERO — MODERN TRANSMISSION
      ===================================================== */}

      <section id="home" className="nuvo-hero relative flex min-h-[100svh] items-center px-6 pt-32 pb-24 md:px-12">
        <Halftone className="absolute top-28 right-10 z-0 h-40 w-40 text-[#175A5A]/30 md:right-24 md:h-56 md:w-56" />

        <div className="absolute top-[16%] right-[9%] z-0 hidden h-20 w-20 rotate-12 border border-[#E86A33] md:block" />

        <div className="nuvo-hero-shape absolute right-[8%] bottom-[13%] z-0 hidden h-28 w-28 rounded-full bg-[#D9A441] md:block" />

        <div className="relative z-10 mx-auto w-full max-w-[1450px]">
          <motion.div
            initial={reducedMotion ? false : "hidden"}
            animate="visible"
            variants={stagger}
            className="grid items-center gap-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20"
          >
            {/* Hero typography */}

            <div className="relative z-10 pt-5 text-center lg:pt-0 lg:text-left">
              <motion.div variants={fadeUp}>
                <div className="mb-9 flex items-center justify-center gap-3 lg:justify-start">
                  <span className="h-[2px] w-9 bg-[#E86A33]" />

                  <span className="nuvo-label text-[#175A5A]">A personal invitation / 001</span>
                </div>
              </motion.div>

              <motion.div variants={fadeUp}>
                <p className="nuvo-mono mb-5 text-[11px] font-bold tracking-[0.15em] text-[#175A5A] uppercase">{EVENT.type}</p>
              </motion.div>

              <motion.h1 variants={fadeUp} className="nuvo-display text-[clamp(65px,11vw,142px)] leading-[0.79] tracking-[-0.095em]">
                <span className="block">{EVENT.hosts[0]}</span>

                <span className="my-3 block text-[0.55em] leading-none text-[#E86A33]">&</span>

                <span className="block">{EVENT.hosts[1]}</span>
              </motion.h1>

              <motion.div variants={fadeUp}>
                <div className="mt-9 flex items-center justify-center gap-4 lg:justify-start">
                  <span className="h-[3px] w-12 bg-[#175A5A]" />

                  <p className="nuvo-mono text-[10px] font-bold tracking-[0.14em] text-[#175A5A] uppercase">{EVENT.title}</p>
                </div>
              </motion.div>

              <motion.div variants={fadeUp} className="mt-10">
                <div className="mx-auto max-w-md border-y border-[#1D1B18]/30 py-6 lg:mx-0">
                  <p className="nuvo-label text-[#E86A33]">You are invited</p>

                  <p className="nuvo-serif mt-4 text-2xl italic md:text-3xl">{EVENT.dateDisplay}</p>

                  <p className="nuvo-mono mt-3 text-[10px] font-bold tracking-[0.1em] text-[#71695D] uppercase">{EVENT.timeDisplay}</p>

                  <p className="mt-3 text-xs font-bold tracking-[0.12em] uppercase">{EVENT.venue} · Kerala</p>
                </div>
              </motion.div>

              <motion.div variants={fadeUp} className="mt-9 flex flex-wrap items-center justify-center gap-5 lg:justify-start">
                <RetroButton href="#story" variant="orange">
                  Read the invitation
                  <ArrowIcon className="h-4 w-4" />
                </RetroButton>

                <span className="nuvo-mono text-[9px] tracking-[0.1em] text-[#71695D] uppercase">EST. / A DAY TO REMEMBER</span>
              </motion.div>

              <motion.div variants={fadeUp} className="mt-12 flex items-center justify-center gap-5 lg:justify-start">
                <Monogram />

                <div className="text-left">
                  <p className="nuvo-label text-[#175A5A]">With love</p>

                  <p className="nuvo-serif mt-1 text-xl italic">{EVENT.hosts.join(" & ")}</p>
                </div>
              </motion.div>
            </div>

            {/* Hero image composition */}

            <motion.div variants={fadeUp} className="relative mx-auto w-full max-w-[540px] lg:max-w-none">
              <div className="absolute -top-8 -right-8 z-0 hidden h-36 w-36 bg-[#175A5A] md:block" />

              <div className="absolute -bottom-8 -left-8 z-0 hidden h-32 w-32 bg-[#D9A441] md:block" />

              <div className="nuvo-hero-photo relative z-10 mx-auto w-[88%]">
                <div className="relative aspect-[4/5] overflow-hidden">
                  <img
                    src={EVENT.gallery[0].src}
                    alt={EVENT.gallery[0].alt}
                    fetchPriority="high"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#1D1B18]/50 via-transparent to-transparent" />

                  <div className="absolute right-5 bottom-5 left-5 border-t border-[#F6EFE2]/60 pt-4 text-[#F6EFE2]">
                    <p className="nuvo-mono text-[9px] tracking-[0.2em] uppercase">THE SPECIAL EDITION</p>

                    <p className="nuvo-serif mt-2 text-3xl italic">A day to remember.</p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 py-5">
                  <span className="nuvo-mono text-[8px] font-bold tracking-[0.12em] uppercase">{EVENT.hosts.join(" & ")}</span>

                  <span className="nuvo-mono text-[8px] tracking-[0.12em] uppercase">FEB / 2027</span>
                </div>
              </div>

              <div className="nuvo-hero-shape absolute -right-2 bottom-16 z-20 flex h-[86px] w-[86px] rotate-12 items-center justify-center border-2 border-[#1D1B18] bg-[#E86A33] text-center md:-right-6">
                <div>
                  <p className="nuvo-mono text-[8px] font-bold uppercase">SAVE</p>

                  <p className="nuvo-display text-3xl leading-none">14</p>

                  <p className="nuvo-mono text-[8px] font-bold uppercase">FEB</p>
                </div>
              </div>

              <Starburst className="nuvo-hero-shape-reverse absolute -top-12 -left-9 z-20 h-20 w-20 text-[#D9A441] md:-left-14 md:h-28 md:w-28" />
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll indicator */}

        <div className="absolute right-7 bottom-8 left-7 flex items-center justify-between md:right-12 md:left-12">
          <span className="nuvo-mono text-[8px] font-bold tracking-[0.17em] text-[#71695D] uppercase">VOL. 01 — THE CELEBRATION</span>

          <a href="#story" className="nuvo-focus flex items-center gap-3 text-[9px] font-bold tracking-[0.15em] uppercase">
            Scroll to explore
            <span className="flex h-8 w-8 items-center justify-center border border-[#1D1B18]">↓</span>
          </a>
        </div>
      </section>

      {/* =====================================================
          B. INVITATION MESSAGE
      ===================================================== */}

      <section id="main-content" className="relative scroll-mt-10 bg-[#175A5A] px-6 py-28 text-[#F6EFE2] md:px-12 md:py-40">
        <Halftone className="absolute top-12 right-10 h-44 w-44 text-[#F6EFE2]/20" />

        <div id="story" className="relative z-10 mx-auto max-w-6xl">
          <Reveal>
            <div className="grid gap-14 lg:grid-cols-[0.65fr_1.35fr] lg:gap-24">
              <div className="flex flex-col items-start">
                <SectionLabel light>A personal letter / 002</SectionLabel>

                <div className="mt-12">
                  <Monogram light size="large" />
                </div>

                <p className="nuvo-mono mt-8 text-[9px] tracking-[0.18em] text-[#D9A441] uppercase">A note from the hosts</p>

                <div className="mt-8 hidden h-32 w-[2px] bg-[#D9A441] lg:block" />
              </div>

              <div>
                <h2 className="nuvo-display text-[clamp(42px,7vw,84px)] leading-[0.95] tracking-[-0.07em]">
                  Dear Family
                  <br />
                  <span className="text-[#D9A441]">& Friends,</span>
                </h2>

                <div className="my-10 flex items-center gap-4">
                  <span className="h-[3px] w-14 bg-[#E86A33]" />

                  <span className="nuvo-mono text-[9px] tracking-[0.16em] uppercase">WITH LOVE & GRATITUDE</span>
                </div>

                <p className="max-w-2xl text-[15px] leading-[2.1] text-[#F6EFE2]/85 md:text-[17px]">{EVENT.invitation}</p>

                <div className="mt-14 flex flex-wrap items-end justify-between gap-8 border-t border-[#F6EFE2]/30 pt-8">
                  <div>
                    <p className="nuvo-mono text-[9px] tracking-[0.17em] text-[#D9A441] uppercase">With warmest regards,</p>

                    <p className="nuvo-serif mt-4 text-4xl italic">{EVENT.hosts.join(" & ")}</p>
                  </div>

                  <Starburst className="h-16 w-16 text-[#E86A33]" />
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================================
          C. EVENT DETAILS
      ===================================================== */}

      <section id="details" className="scroll-mt-10 px-6 py-28 md:px-12 md:py-36">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <SectionHeading
              eyebrow="Event information / 003"
              title={
                <>
                  Mark the
                  <br />
                  <span className="text-[#E86A33]">occasion.</span>
                </>
              }
              description="Everything you need to know about our special day."
            />
          </Reveal>

          <div className="nuvo-panel">
            {/* Date and venue */}

            <div className="grid md:grid-cols-2">
              <Reveal className="border-b border-[#1D1B18]/30 p-7 md:border-r md:border-b-0 md:p-12">
                <div className="flex items-center justify-between">
                  <SectionLabel>01 / Date & time</SectionLabel>

                  <span className="nuvo-mono text-[9px] text-[#71695D]">SUNDAY</span>
                </div>

                <p className="nuvo-display mt-12 text-[clamp(34px,5vw,60px)] leading-[0.95]">
                  14
                  <span className="text-[#E86A33]">.</span>02
                  <span className="text-[#E86A33]">.</span>27
                </p>

                <h3 className="nuvo-serif mt-6 text-2xl italic">{EVENT.dateDisplay}</h3>

                <p className="nuvo-mono mt-5 text-[10px] font-bold tracking-[0.13em] text-[#175A5A] uppercase">{EVENT.timeDisplay}</p>
              </Reveal>

              <Reveal className="bg-[#D9A441]/20 p-7 md:p-12">
                <div className="flex items-center justify-between">
                  <SectionLabel>02 / Location</SectionLabel>

                  <span className="nuvo-mono text-[9px] text-[#71695D]">KERALA, INDIA</span>
                </div>

                <h3 className="nuvo-display mt-12 text-[clamp(34px,5vw,55px)] leading-[0.95]">{EVENT.venue}</h3>

                <p className="mt-6 max-w-sm text-sm leading-7 text-[#71695D]">{EVENT.address}</p>

                <a
                  href={EVENT.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nuvo-focus nuvo-link mt-8 gap-3 text-[10px] font-bold tracking-[0.12em] uppercase"
                >
                  Get directions
                  <ArrowIcon className="h-4 w-4" />
                </a>
              </Reveal>
            </div>

            <div className="nuvo-rule mx-7 md:mx-12" />

            {/* Dress code and calendar */}

            <div className="flex flex-col justify-between gap-8 p-7 md:flex-row md:items-center md:p-12">
              <div>
                <SectionLabel>03 / Dress code</SectionLabel>

                <h3 className="nuvo-serif mt-5 text-3xl italic md:text-4xl">{EVENT.dressCode}</h3>
              </div>

              <RetroButton onClick={downloadCalendar} variant="teal">
                Add to calendar
                <ArrowIcon className="h-4 w-4" />
              </RetroButton>
            </div>
          </div>

          {/* Secondary information strip */}

          <div className="mt-5 grid grid-cols-2 gap-5 md:grid-cols-4">
            {[
              ["EVENT", EVENT.type],
              ["DATE", "14 FEB 2027"],
              ["TIME", EVENT.timeDisplay],
              ["LOCATION", "KERALA, INDIA"],
            ].map(([label, value]) => (
              <div key={label} className="border-t border-[#1D1B18]/40 pt-4">
                <p className="nuvo-mono text-[8px] font-bold tracking-[0.15em] text-[#175A5A] uppercase">{label}</p>

                <p className="mt-2 text-[11px] leading-5 font-bold">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================
          C. SCHEDULE
      ===================================================== */}

      <section className="relative overflow-hidden bg-[#D9A441] px-6 py-28 md:px-12 md:py-36">
        <div className="nuvo-grid absolute inset-0 opacity-30" />

        <Starburst className="nuvo-hero-shape absolute top-16 right-[-35px] h-44 w-44 text-[#E86A33] md:right-10 md:h-64 md:w-64" />

        <div className="relative z-10 mx-auto max-w-6xl">
          <Reveal>
            <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
              <SectionHeading
                eyebrow="The programme / 004"
                title={
                  <>
                    The day's
                    <br />
                    <span className="text-[#175A5A]">playlist.</span>
                  </>
                }
                description="A little look at how we will celebrate together."
              />

              <div className="hidden pb-16 md:block">
                <GeometricMark className="h-20 w-20 text-[#1D1B18]" />
              </div>
            </div>
          </Reveal>

          <div className="mt-5 border-t-2 border-[#1D1B18]">
            {EVENT.schedule.map((item, index) => (
              <Reveal key={`${item.time}-${item.title}`} delay={index * 0.08}>
                <div className="grid grid-cols-[55px_95px_1fr] items-center gap-3 border-b border-[#1D1B18]/40 py-9 md:grid-cols-[90px_180px_1fr_50px] md:gap-8 md:py-12">
                  <span className="nuvo-mono text-[11px] font-bold">{String(index + 1).padStart(2, "0")}</span>

                  <div>
                    <p className="nuvo-mono text-[10px] font-bold tracking-[0.08em] text-[#175A5A]">{item.time}</p>
                  </div>

                  <div>
                    <h3 className="nuvo-display text-[clamp(22px,4vw,40px)] leading-none">{item.title}</h3>

                    <p className="mt-3 max-w-md text-xs leading-6 text-[#1D1B18]/75">{item.description}</p>
                  </div>

                  <div className="hidden justify-end md:flex">
                    <ArrowIcon className="h-6 w-6" />
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-10 flex items-center justify-between">
            <p className="nuvo-mono text-[9px] font-bold tracking-[0.15em] uppercase">END OF PROGRAMME</p>

            <span className="nuvo-mono text-[9px] font-bold">001 — 004</span>
          </div>
        </div>
      </section>

      {/* =====================================================
          D. VISUAL MEMORIES
      ===================================================== */}

      <section id="gallery" className="scroll-mt-10 px-6 py-28 md:px-12 md:py-40">
        <div className="mx-auto max-w-6xl">
          <Reveal>
            <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
              <SectionHeading
                eyebrow="The visual archive / 005"
                title={
                  <>
                    Moments
                    <br />
                    <span className="text-[#E86A33]">in focus.</span>
                  </>
                }
                description="A collection of beautiful moments."
              />

              <div className="flex items-center gap-3 pb-16">
                <span className="h-[2px] w-10 bg-[#175A5A]" />

                <span className="nuvo-mono text-[9px] font-bold tracking-[0.15em] uppercase">PHOTO COLLECTION</span>
              </div>
            </div>
          </Reveal>

          <div className="grid grid-cols-2 items-start gap-5 md:grid-cols-12 md:gap-9">
            {EVENT.gallery.map((image, index) => {
              const layouts = [
                "col-span-2 md:col-span-7",
                "col-span-1 md:col-span-5 md:mt-24",
                "col-span-1 md:col-span-5 md:-mt-20",
                "col-span-2 md:col-span-7 md:mt-5",
              ];

              const rotations = ["rotate-0", "rotate-[1deg]", "rotate-[-1deg]", "rotate-[0.5deg]"];

              const aspects = ["aspect-[16/10]", "aspect-[3/4]", "aspect-[4/5]", "aspect-[16/10]"];

              return (
                <Reveal key={image.src} className={layouts[index % layouts.length]} delay={index * 0.08}>
                  <div className={`nuvo-photo-mount ${rotations[index % rotations.length]}`}>
                    <div className={`relative overflow-hidden ${aspects[index % aspects.length]}`}>
                      <ImageWithFallback image={image} />
                    </div>

                    <div className="flex items-center justify-between border-t border-[#1D1B18]/30 px-1 pt-4 pb-1">
                      <span className="nuvo-mono text-[9px] font-bold tracking-[0.12em] uppercase">NUVO / ARCHIVE</span>

                      <span className="nuvo-mono text-[10px] font-bold text-[#E86A33]">{String(index + 1).padStart(2, "0")}</span>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================
          E. RSVP RESPONSE
      ===================================================== */}

      <section id="rsvp" className="relative scroll-mt-10 overflow-hidden bg-[#175A5A] px-5 py-28 text-[#F6EFE2] md:px-12 md:py-40">
        <Halftone className="absolute top-20 right-8 h-52 w-52 text-[#F6EFE2]/15" />

        <div className="relative z-10 mx-auto max-w-5xl">
          <Reveal>
            <div className="mb-14 grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
              <div>
                <SectionLabel light>The response / 006</SectionLabel>

                <h2 className="nuvo-display mt-7 text-[clamp(48px,8vw,92px)] leading-[0.9] tracking-[-0.075em]">
                  You're
                  <br />
                  <span className="text-[#D9A441]">on the list?</span>
                </h2>

                <p className="mt-6 max-w-md text-sm leading-7 text-[#F6EFE2]/75">Your presence would be an honour.</p>
              </div>

              <div className="hidden md:block">
                <Starburst className="h-24 w-24 text-[#E86A33]" />
              </div>
            </div>
          </Reveal>

          <Reveal>
            <div className="relative border-2 border-[#F6EFE2] bg-[#F6EFE2] p-6 text-[#1D1B18] md:p-12">
              <div className="absolute top-0 right-0 bg-[#E86A33] px-5 py-3">
                <span className="nuvo-mono text-[9px] font-bold tracking-[0.14em] uppercase">OFFICIAL RESPONSE</span>
              </div>

              <div className="mb-12 flex items-start justify-between gap-5 border-b border-[#1D1B18]/30 pt-10 pb-7 md:pt-4">
                <div>
                  <p className="nuvo-mono text-[9px] font-bold tracking-[0.16em] text-[#175A5A] uppercase">NUVO / RSVP DEPARTMENT</p>

                  <h3 className="nuvo-display mt-3 text-4xl tracking-[-0.06em] md:text-5xl">
                    Reply card<span className="text-[#E86A33]">.</span>
                  </h3>

                  <p className="nuvo-mono mt-3 text-[9px] text-[#71695D]">PLEASE COMPLETE ALL REQUIRED FIELDS</p>
                </div>

                <Monogram />
              </div>

              <form onSubmit={handleRSVP} className="space-y-9">
                {/* Personal details */}

                <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
                  <div>
                    <label htmlFor="guest-name" className="nuvo-mono mb-3 block text-[10px] font-bold tracking-[0.12em] uppercase">
                      01 / Full name *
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
                    <label htmlFor="guest-email" className="nuvo-mono mb-3 block text-[10px] font-bold tracking-[0.12em] uppercase">
                      02 / Email address *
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

                {/* Attendance */}

                <fieldset>
                  <legend className="nuvo-mono mb-5 text-[10px] font-bold tracking-[0.12em] uppercase">03 / Your response</legend>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="nuvo-choice">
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
                      />

                      <span className="nuvo-serif text-lg italic">Joyfully accepts</span>
                    </label>

                    <label className="nuvo-choice">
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
                      />

                      <span className="nuvo-serif text-lg italic">Regretfully declines</span>
                    </label>
                  </div>
                </fieldset>

                {/* Guest count */}

                {rsvp.attendance === "yes" && (
                  <div className="max-w-sm">
                    <label htmlFor="guest-count" className="nuvo-mono mb-3 block text-[10px] font-bold tracking-[0.12em] uppercase">
                      04 / Number of guests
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

                {/* Personal note */}

                <div>
                  <label htmlFor="guest-message" className="nuvo-mono mb-3 block text-[10px] font-bold tracking-[0.12em] uppercase">
                    05 / A personal note (optional)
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
                    rows={4}
                    placeholder="Your kind wishes..."
                    className="nuvo-input nuvo-focus resize-none"
                  />
                </div>

                {/* Submit */}

                <div className="border-t border-[#1D1B18]/30 pt-8">
                  <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
                    <div>
                      <p className="nuvo-mono text-[9px] font-bold tracking-[0.12em] text-[#175A5A] uppercase">TRANSMISSION READY</p>

                      <p className="mt-2 max-w-xs text-[11px] leading-6 text-[#71695D]">
                        Please check your details before sending your response.
                      </p>
                    </div>

                    <RetroButton
                      type="submit"
                      variant="orange"
                      disabled={rsvpStatus === "pending" || rsvpStatus === "success"}
                      className="w-full sm:w-auto"
                    >
                      {rsvpStatus === "pending"
                        ? "Preparing response..."
                        : rsvpStatus === "success"
                          ? "Response submitted"
                          : "Send your reply"}

                      <ArrowIcon className="h-4 w-4" />
                    </RetroButton>
                  </div>

                  {!EVENT.rsvpUrl && !EVENT.contactEmail && (
                    <button
                      type="button"
                      onClick={handleCopyRSVP}
                      className="nuvo-focus mt-6 text-[10px] font-bold tracking-[0.12em] text-[#175A5A] uppercase underline underline-offset-4"
                    >
                      {copied ? "Copied ✓" : "Copy RSVP message"}
                    </button>
                  )}

                  {rsvpFeedback && (
                    <p
                      role="status"
                      aria-live="polite"
                      className={`mt-6 border-l-[3px] px-4 py-3 text-xs leading-6 ${
                        rsvpStatus === "error" ? "border-red-700 bg-red-50 text-red-800" : "border-[#175A5A] bg-[#175A5A]/5 text-[#1D1B18]"
                      }`}
                    >
                      {rsvpFeedback}
                    </p>
                  )}
                </div>
              </form>

              <div className="mt-12 flex items-center justify-between border-t border-[#1D1B18]/30 pt-5">
                <span className="nuvo-mono text-[8px] tracking-[0.12em] text-[#71695D] uppercase">NUVO / RESPONSE CARD</span>

                <span className="nuvo-mono text-[8px] font-bold text-[#175A5A]">NO. 006</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================================
          F. COUNTDOWN
      ===================================================== */}

      <section className="relative overflow-hidden px-6 py-28 md:px-12 md:py-36">
        <div className="absolute top-0 right-0 h-56 w-56 translate-x-1/2 -translate-y-1/2 rounded-full bg-[#D9A441]/20" />

        <div className="relative z-10 mx-auto max-w-5xl">
          <Reveal>
            <div className="text-center">
              <SectionLabel>The days ahead / 007</SectionLabel>

              <h2 className="nuvo-display mt-7 text-[clamp(42px,7vw,82px)] leading-none tracking-[-0.07em]">
                The countdown
                <span className="text-[#E86A33]">.</span>
              </h2>

              <p className="nuvo-serif mt-5 text-xl text-[#175A5A] italic">Until the occasion.</p>

              <div className="mx-auto mt-12 max-w-2xl border-y border-[#1D1B18]/30 py-10">
                {expired ? (
                  <p className="nuvo-serif text-3xl text-[#175A5A] italic">The celebration has begun.</p>
                ) : (
                  <div className="grid grid-cols-4">
                    {[
                      { value: countdown.days, label: "Days" },
                      { value: countdown.hours, label: "Hours" },
                      { value: countdown.minutes, label: "Minutes" },
                      { value: countdown.seconds, label: "Seconds" },
                    ].map((item, index) => (
                      <div key={item.label} className={`px-2 ${index !== 3 ? "border-r border-[#1D1B18]/30" : ""}`}>
                        <p className="nuvo-display text-[clamp(32px,6vw,65px)] leading-none tracking-[-0.07em]">
                          {mounted ? String(item.value).padStart(2, "0") : "--"}
                        </p>

                        <p className="nuvo-mono mt-4 text-[8px] font-bold tracking-[0.1em] text-[#175A5A] uppercase md:text-[10px]">
                          {item.label}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* =====================================================
          CLOSING SIGNATURE
      ===================================================== */}

      <footer className="relative overflow-hidden bg-[#1D1B18] px-6 pt-28 pb-10 text-[#F6EFE2] md:px-12 md:pt-36">
        <div className="nuvo-grid absolute inset-0 opacity-[0.08]" />

        <div className="absolute top-0 right-0 h-72 w-72 translate-x-1/3 -translate-y-1/3 rounded-full bg-[#175A5A] opacity-50" />

        <SunGraphic className="nuvo-hero-shape absolute top-20 left-[-70px] hidden h-56 w-56 opacity-80 md:block" />

        <Halftone className="absolute right-10 bottom-24 h-40 w-40 text-[#D9A441]/30" />

        <Reveal className="relative z-10 mx-auto max-w-4xl text-center">
          <SectionLabel light>With affection & gratitude / 008</SectionLabel>

          <h2 className="nuvo-display mt-12 text-[clamp(48px,9vw,108px)] leading-[0.88] tracking-[-0.08em]">
            Until we
            <br />
            <span className="text-[#E86A33]">meet again.</span>
          </h2>

          <p className="mx-auto mt-10 max-w-xl text-sm leading-8 text-[#F6EFE2]/70">{EVENT.closing}</p>

          <div className="my-14 flex items-center justify-center gap-5">
            <span className="h-px w-16 bg-[#D9A441]" />

            <Starburst className="h-12 w-12 text-[#D9A441]" />

            <span className="h-px w-16 bg-[#D9A441]" />
          </div>

          <div className="flex justify-center">
            <Monogram light size="large" />
          </div>

          <p className="nuvo-serif mt-9 text-4xl italic md:text-5xl">{EVENT.hosts.join(" & ")}</p>

          <p className="nuvo-mono mt-5 text-[9px] font-bold tracking-[0.2em] text-[#D9A441] uppercase">{EVENT.dateDisplay}</p>

          <div className="mt-12 flex flex-wrap justify-center gap-4">
            <RetroButton onClick={handleShare} variant="cream">
              {copied ? "Invitation link copied ✓" : "Share this invitation"}

              <ArrowIcon className="h-4 w-4" />
            </RetroButton>

            <RetroButton href="#home" variant="outline" className="border-[#F6EFE2] text-[#F6EFE2] hover:bg-[#F6EFE2] hover:text-[#1D1B18]">
              Back to top ↑
            </RetroButton>
          </div>
        </Reveal>

        {/* Footer metadata */}

        <div className="relative z-10 mx-auto mt-28 flex max-w-6xl flex-col items-center justify-between gap-5 border-t border-[#F6EFE2]/20 pt-8 text-center md:flex-row">
          <p className="nuvo-mono text-[8px] tracking-[0.15em] text-[#F6EFE2]/55 uppercase">A CELEBRATION PRESERVED IN TIME</p>

          <a href="#home" className="nuvo-focus nuvo-display text-3xl tracking-[-0.1em] text-[#E86A33]">
            N.
          </a>

          <p className="nuvo-mono text-[8px] tracking-[0.15em] text-[#F6EFE2]/55 uppercase">© {currentYear} NUVO INVITATIONS</p>
        </div>

        <div className="relative z-10 mt-8 text-center">
          <p className="nuvo-mono text-[8px] tracking-[0.18em] text-[#F6EFE2]/30 uppercase">MADE WITH LOVE / END OF TRANSMISSION</p>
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
            className="nuvo-focus fixed right-6 bottom-6 z-40 flex h-12 w-12 items-center justify-center border-2 border-[#1D1B18] bg-[#E86A33] text-lg font-bold text-[#1D1B18] transition-colors hover:bg-[#D9A441]"
          >
            {audioPlaying ? "Ⅱ" : "♫"}
          </button>

          {audioError && (
            <span
              role="status"
              className="fixed right-6 bottom-20 z-40 border border-[#F6EFE2] bg-[#1D1B18] px-4 py-3 text-[10px] text-[#F6EFE2]"
            >
              Music unavailable.
            </span>
          )}
        </>
      )}
    </main>
  );
}
