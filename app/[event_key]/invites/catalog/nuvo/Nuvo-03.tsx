"use client";

import React, { useState, useEffect, useRef, useMemo, type FormEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

/* =========================================================
   EVENT CONFIGURATION
   Edit this object to customize your invitation.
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
   TYPES & HELPERS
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
  hidden: { opacity: 0, y: 35 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
  },
};

const stagger = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15,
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
    `SUMMARY:${escapeICS(EVENT.title)} - ${EVENT.hosts.join(" & ")}`,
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
   REUSABLE COMPONENTS
========================================================= */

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

function Ornament({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className={className}>
      <path d="M60 110C60 75 60 45 60 10" stroke="currentColor" strokeWidth=".7" />
      <path d="M60 80C35 78 25 60 29 44C46 46 59 58 60 80Z" stroke="currentColor" strokeWidth=".7" />
      <path d="M60 58C82 56 96 41 91 25C75 28 62 39 60 58Z" stroke="currentColor" strokeWidth=".7" />
      <path d="M60 101C40 98 34 87 36 76C49 78 57 87 60 101Z" stroke="currentColor" strokeWidth=".7" />
      <path d="M60 91C78 88 87 77 84 65C71 68 63 78 60 91Z" stroke="currentColor" strokeWidth=".7" />
    </svg>
  );
}

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <div className="mb-7 flex items-center justify-center gap-4">
      <span className="h-px w-9 bg-[#b6a17b]" />
      <span className="text-[10px] tracking-[0.35em] text-[#a18b65] uppercase">{children}</span>
      <span className="h-px w-9 bg-[#b6a17b]" />
    </div>
  );
}

function ImageWithFallback({ image, className }: { image: GalleryImage; className?: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-[#e8e2d6] ${className || ""}`}>
      {!failed ? (
        <img
          src={image.src}
          alt={image.alt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-1000 hover:scale-105"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <Ornament className="h-20 w-20 text-[#b6a17b]" />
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

  const countdown = useMemo(() => {
    return {
      days: Math.floor(remaining / (1000 * 60 * 60 * 24)),
      hours: Math.floor((remaining / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((remaining / (1000 * 60)) % 60),
      seconds: Math.floor((remaining / 1000) % 60),
    };
  }, [remaining]);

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

    if (rsvpStatus === "pending") return;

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
      className="min-h-screen overflow-hidden bg-[#f8f6f0] text-[#292920] selection:bg-[#b6a17b] selection:text-white"
      style={
        {
          "--gold": "#b6a17b",
          "--ink": "#292920",
          "--paper": "#f8f6f0",
          "--muted": "#777367",
          fontFamily: "'Helvetica Neue', Arial, sans-serif",
        } as React.CSSProperties
      }
    >
      <style jsx global>{`
        html {
          scroll-behavior: ${reducedMotion ? "auto" : "smooth"};
          scroll-padding-top: 30px;
        }

        body {
          margin: 0;
          background: #f8f6f0;
        }

        .nuvo-serif {
          font-family: "Bodoni MT", "Didot", "Times New Roman", serif;
        }

        .nuvo-script {
          font-family: "Brush Script MT", "Segoe Script", cursive;
        }

        .nuvo-outline {
          -webkit-text-stroke: 1px #b6a17b;
          color: transparent;
        }

        .nuvo-link {
          position: relative;
          display: inline-block;
        }

        .nuvo-link::after {
          position: absolute;
          bottom: -5px;
          left: 0;
          width: 100%;
          height: 1px;
          background: #b6a17b;
          content: "";
          transform: scaleX(0);
          transform-origin: right;
          transition: transform 0.35s ease;
        }

        .nuvo-link:hover::after {
          transform: scaleX(1);
          transform-origin: left;
        }

        .nuvo-focus:focus-visible {
          outline: 2px solid #9b8055;
          outline-offset: 5px;
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            scroll-behavior: auto !important;
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      <a
        href="#main-content"
        className="nuvo-focus fixed top-4 left-4 z-[100] -translate-y-20 bg-white px-5 py-3 text-sm focus:translate-y-0"
      >
        Skip to content
      </a>

      {/* =====================================================
          NAVIGATION
      ===================================================== */}

      <header className="absolute top-0 left-0 z-30 w-full px-6 py-7 md:px-14">
        <nav className="mx-auto flex max-w-[1500px] items-center justify-between">
          <a href="#home" aria-label="Go to homepage" className="nuvo-serif text-xl tracking-[0.15em]">
            N<span className="text-[#b6a17b]">.</span>
          </a>

          <div className="hidden items-center gap-10 text-[9px] tracking-[0.25em] text-[#625e54] uppercase md:flex">
            <a className="nuvo-link nuvo-focus" href="#story">
              Our Story
            </a>
            <a className="nuvo-link nuvo-focus" href="#details">
              The Celebration
            </a>
            <a className="nuvo-link nuvo-focus" href="#gallery">
              Moments
            </a>
            <a className="nuvo-link nuvo-focus" href="#rsvp">
              RSVP
            </a>
          </div>

          <a
            href="#rsvp"
            className="nuvo-focus border border-[#b6a17b] px-5 py-2.5 text-[9px] tracking-[0.2em] uppercase transition-colors hover:bg-[#b6a17b] hover:text-white"
          >
            Respond
          </a>
        </nav>
      </header>

      {/* =====================================================
          HERO
      ===================================================== */}

      <section id="home" className="relative flex min-h-[100svh] items-center justify-center overflow-hidden px-5 pt-32 pb-20">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1519741497674-611481863552?w=2200&q=90"
            alt=""
            fetchPriority="high"
            className="h-full w-full object-cover opacity-[0.12]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#f8f6f0]/80 via-[#f8f6f0]/65 to-[#f8f6f0]" />
        </div>

        <Ornament className="absolute top-32 -left-8 h-48 w-48 rotate-[-25deg] text-[#b6a17b] opacity-40 md:top-36 md:left-12 md:h-72 md:w-72" />

        <Ornament className="absolute -right-8 bottom-24 h-48 w-48 rotate-[155deg] text-[#b6a17b] opacity-40 md:right-12 md:h-72 md:w-72" />

        <motion.div className="relative z-10 mx-auto w-full max-w-5xl text-center" initial="hidden" animate="visible" variants={stagger}>
          <motion.div variants={fadeUp}>
            <div className="mb-8 flex items-center justify-center gap-4">
              <span className="h-px w-8 bg-[#b6a17b]" />
              <p className="text-[10px] tracking-[0.42em] text-[#8e7956] uppercase">You are cordially invited</p>
              <span className="h-px w-8 bg-[#b6a17b]" />
            </div>
          </motion.div>

          <motion.p variants={fadeUp} className="nuvo-serif mb-3 text-[clamp(22px,4vw,38px)] text-[#82745f] italic">
            Together with our families
          </motion.p>

          <motion.h1
            variants={fadeUp}
            className="nuvo-serif flex flex-col items-center text-[clamp(68px,12vw,150px)] leading-[0.85] tracking-[-0.055em]"
          >
            <span>{EVENT.hosts[0]}</span>

            <span className="nuvo-script my-5 text-[clamp(45px,7vw,82px)] font-normal tracking-normal text-[#b6a17b]">&</span>

            <span>{EVENT.hosts[1]}</span>
          </motion.h1>

          <motion.div variants={fadeUp} className="mt-10">
            <div className="mx-auto mb-6 h-px w-20 bg-[#b6a17b]" />

            <p className="text-[10px] tracking-[0.3em] text-[#827d70] uppercase">{EVENT.dateDisplay}</p>

            <p className="mt-2 text-[11px] tracking-[0.15em] text-[#827d70]">{EVENT.venue} · Kerala</p>
          </motion.div>

          <motion.div variants={fadeUp} className="mt-12">
            <a
              href="#story"
              className="nuvo-focus group inline-flex items-center gap-4 border border-[#b6a17b] px-7 py-4 text-[9px] tracking-[0.25em] uppercase transition-all duration-500 hover:bg-[#b6a17b] hover:text-white"
            >
              Discover the celebration
              <span className="transition-transform group-hover:translate-y-1">↓</span>
            </a>
          </motion.div>
        </motion.div>

        <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3">
          <span className="text-[8px] tracking-[0.3em] text-[#999182] uppercase">Scroll to explore</span>
          <motion.span
            animate={reducedMotion ? {} : { y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="h-8 w-px bg-[#b6a17b]"
          />
        </div>
      </section>

      {/* =====================================================
          INTRODUCTION / OUR STORY
      ===================================================== */}

      <section id="main-content" className="relative px-6 py-28 md:px-12 md:py-40">
        <div id="story" className="mx-auto max-w-4xl scroll-mt-10 text-center">
          <Reveal>
            <SectionLabel>Our invitation</SectionLabel>

            <h2 className="nuvo-serif text-[clamp(36px,6vw,75px)] leading-[1.12] tracking-[-0.035em]">
              Some moments are
              <br />
              <span className="text-[#b6a17b] italic">meant to be shared.</span>
            </h2>

            <div className="mx-auto my-10 flex items-center justify-center">
              <Ornament className="h-20 w-20 text-[#b6a17b]" />
            </div>

            <p className="mx-auto max-w-2xl text-[13px] leading-[2.2] tracking-[0.035em] text-[#777367] md:text-[15px]">
              {EVENT.invitation}
            </p>

            <p className="nuvo-script mt-12 text-4xl text-[#b6a17b]">With love, {EVENT.hosts.join(" & ")}</p>
          </Reveal>
        </div>
      </section>

      {/* =====================================================
          FEATURE IMAGE
      ===================================================== */}

      <section className="px-5 md:px-12">
        <Reveal className="relative mx-auto max-w-[1250px]">
          <div className="relative aspect-[4/5] overflow-hidden md:aspect-[16/8]">
            <img
              src="https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=2000&q=90"
              alt="A beautiful wedding celebration"
              loading="lazy"
              className="h-full w-full object-cover"
            />

            <div className="absolute inset-0 bg-black/15" />

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white">
              <span className="mb-5 text-[9px] tracking-[0.4em] uppercase">A day to remember</span>

              <h2 className="nuvo-serif text-[clamp(40px,8vw,100px)] italic">Forever begins</h2>

              <span className="mt-5 h-px w-16 bg-white/70" />
            </div>
          </div>
        </Reveal>
      </section>

      {/* =====================================================
          EVENT DETAILS
      ===================================================== */}

      <section id="details" className="scroll-mt-10 px-6 py-28 md:px-12 md:py-40">
        <div className="mx-auto max-w-6xl">
          <Reveal className="text-center">
            <SectionLabel>The celebration</SectionLabel>

            <h2 className="nuvo-serif text-[clamp(42px,7vw,80px)] tracking-[-0.04em]">
              Save the date<span className="text-[#b6a17b]">.</span>
            </h2>

            <p className="mt-5 text-[10px] tracking-[0.3em] text-[#8a8478] uppercase">A beautiful day awaits</p>
          </Reveal>

          <div className="mt-20 grid grid-cols-1 gap-16 md:grid-cols-3 md:gap-12">
            {[
              {
                number: "01",
                title: "When",
                primary: EVENT.dateDisplay,
                secondary: EVENT.timeDisplay,
              },
              {
                number: "02",
                title: "Where",
                primary: EVENT.venue,
                secondary: EVENT.address,
              },
              {
                number: "03",
                title: "Attire",
                primary: EVENT.dressCode,
                secondary: "Dress beautifully for the occasion.",
              },
            ].map((item, index) => (
              <Reveal key={item.number} delay={index * 0.12}>
                <div className="border-t border-[#c9b99b] pt-6 text-center">
                  <span className="text-[9px] tracking-[0.25em] text-[#b6a17b]">{item.number}</span>

                  <h3 className="nuvo-serif mt-5 text-4xl italic">{item.title}</h3>

                  <p className="mt-5 text-[12px] font-medium tracking-[0.05em]">{item.primary}</p>

                  <p className="mx-auto mt-3 max-w-[250px] text-[11px] leading-7 text-[#8b8579]">{item.secondary}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-16 flex flex-wrap justify-center gap-4">
            <a
              href={EVENT.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="nuvo-focus border border-[#b6a17b] px-8 py-4 text-[9px] tracking-[0.25em] uppercase transition-all hover:bg-[#b6a17b] hover:text-white"
            >
              Get directions ↗
            </a>

            <button
              type="button"
              onClick={downloadCalendar}
              className="nuvo-focus border border-[#d5cbbb] px-8 py-4 text-[9px] tracking-[0.25em] uppercase transition-all hover:border-[#b6a17b] hover:bg-[#b6a17b] hover:text-white"
            >
              Add to calendar +
            </button>
          </Reveal>
        </div>
      </section>

      {/* =====================================================
          SCHEDULE
      ===================================================== */}

      <section className="bg-[#eeece4] px-6 py-28 md:px-12 md:py-36">
        <div className="mx-auto max-w-4xl">
          <Reveal className="mb-20 text-center">
            <SectionLabel>The itinerary</SectionLabel>

            <h2 className="nuvo-serif text-[clamp(40px,6vw,70px)]">
              A day of <span className="text-[#b6a17b] italic">moments.</span>
            </h2>
          </Reveal>

          <div className="relative">
            <div className="absolute top-0 bottom-0 left-[91px] w-px bg-[#cfc3ad] md:left-1/2" />

            {EVENT.schedule.map((item, index) => (
              <Reveal key={item.time} delay={index * 0.08}>
                <div
                  className={`relative mb-14 grid grid-cols-[75px_32px_1fr] items-start gap-4 md:grid-cols-[1fr_50px_1fr] md:gap-8 ${
                    index % 2 === 0 ? "" : "md:[&>div:first-child]:order-3"
                  }`}
                >
                  <div className="pt-2 text-right md:text-right">
                    <span className="text-[10px] tracking-[0.08em] text-[#8d806a]">{item.time}</span>
                  </div>

                  <div className="relative z-10 flex justify-center pt-2">
                    <span className="h-2.5 w-2.5 rounded-full border border-[#a99168] bg-[#f8f6f0]" />
                  </div>

                  <div className="md:pl-1">
                    <h3 className="nuvo-serif text-3xl italic">{item.title}</h3>

                    <p className="mt-3 max-w-xs text-[11px] leading-7 text-[#817b70]">{item.description}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================
          GALLERY
      ===================================================== */}

      <section id="gallery" className="scroll-mt-10 px-5 py-28 md:px-12 md:py-40">
        <div className="mx-auto max-w-6xl">
          <Reveal className="mb-16 text-center">
            <SectionLabel>Visual memories</SectionLabel>

            <h2 className="nuvo-serif text-[clamp(40px,7vw,80px)]">
              Moments of <span className="text-[#b6a17b] italic">love.</span>
            </h2>

            <p className="mt-5 text-[10px] tracking-[0.25em] text-[#8b8579] uppercase">A little glimpse of the beauty that awaits</p>
          </Reveal>

          <div className="grid grid-cols-2 items-start gap-4 md:grid-cols-12 md:gap-6">
            {EVENT.gallery.map((image, index) => {
              const layouts = [
                "col-span-2 aspect-[16/9] md:col-span-7 md:aspect-[5/4]",
                "col-span-1 aspect-[3/4] md:col-span-5 md:mt-20 md:aspect-[3/4]",
                "col-span-1 aspect-[3/4] md:col-span-5 md:-mt-16 md:aspect-[4/5]",
                "col-span-1 aspect-[3/4] md:col-span-7 md:aspect-[5/4]",
              ];

              return (
                <Reveal key={image.src} className={layouts[index % layouts.length]} delay={index * 0.08}>
                  <ImageWithFallback image={image} className="h-full w-full" />
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================
          RSVP
      ===================================================== */}

      <section id="rsvp" className="scroll-mt-10 bg-[#eeece4] px-6 py-28 md:px-12 md:py-40">
        <div className="mx-auto max-w-3xl">
          <Reveal className="mb-14 text-center">
            <SectionLabel>Kindly respond</SectionLabel>

            <h2 className="nuvo-serif text-[clamp(45px,7vw,80px)]">
              Will you <span className="text-[#b6a17b] italic">join us?</span>
            </h2>

            <p className="mx-auto mt-6 max-w-md text-[12px] leading-8 text-[#817b70]">
              We would be delighted to celebrate this special day with you. Kindly let us know if you can make it.
            </p>
          </Reveal>

          <Reveal>
            <form onSubmit={handleRSVP} className="space-y-9">
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                <div>
                  <label htmlFor="guest-name" className="mb-3 block text-[9px] tracking-[0.25em] text-[#82745f] uppercase">
                    Your full name *
                  </label>

                  <input
                    id="guest-name"
                    name="name"
                    autoComplete="name"
                    required
                    value={rsvp.name}
                    onChange={(e) => setRsvp({ ...rsvp, name: e.target.value })}
                    placeholder="Enter your name"
                    className="nuvo-focus h-12 w-full border-b border-[#c7baa4] bg-transparent text-[13px] outline-none placeholder:text-[#aaa395] focus:border-[#9d835a]"
                  />
                </div>

                <div>
                  <label htmlFor="guest-email" className="mb-3 block text-[9px] tracking-[0.25em] text-[#82745f] uppercase">
                    Email address *
                  </label>

                  <input
                    id="guest-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={rsvp.email}
                    onChange={(e) => setRsvp({ ...rsvp, email: e.target.value })}
                    placeholder="Your email address"
                    className="nuvo-focus h-12 w-full border-b border-[#c7baa4] bg-transparent text-[13px] outline-none placeholder:text-[#aaa395] focus:border-[#9d835a]"
                  />
                </div>
              </div>

              <fieldset>
                <legend className="mb-5 text-[9px] tracking-[0.25em] text-[#82745f] uppercase">Will you be attending?</legend>

                <div className="flex flex-wrap gap-8">
                  {[
                    { value: "yes", label: "Joyfully accepts" },
                    { value: "no", label: "Regretfully declines" },
                  ].map((option) => (
                    <label key={option.value} className="flex cursor-pointer items-center gap-3 text-[12px] text-[#625e54]">
                      <input
                        type="radio"
                        name="attendance"
                        value={option.value}
                        checked={rsvp.attendance === option.value}
                        onChange={() =>
                          setRsvp({
                            ...rsvp,
                            attendance: option.value as "yes" | "no",
                          })
                        }
                        className="h-4 w-4 accent-[#a18b65]"
                      />

                      {option.label}
                    </label>
                  ))}
                </div>
              </fieldset>

              {rsvp.attendance === "yes" && (
                <div className="max-w-xs">
                  <label htmlFor="guest-count" className="mb-3 block text-[9px] tracking-[0.25em] text-[#82745f] uppercase">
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
                    className="nuvo-focus h-12 w-full border-b border-[#c7baa4] bg-transparent text-[13px] outline-none"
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
                <label htmlFor="guest-message" className="mb-3 block text-[9px] tracking-[0.25em] text-[#82745f] uppercase">
                  A little message (optional)
                </label>

                <textarea
                  id="guest-message"
                  value={rsvp.message}
                  onChange={(e) => setRsvp({ ...rsvp, message: e.target.value })}
                  rows={3}
                  placeholder="Send your wishes..."
                  className="nuvo-focus w-full resize-none border-b border-[#c7baa4] bg-transparent py-3 text-[13px] outline-none placeholder:text-[#aaa395] focus:border-[#9d835a]"
                />
              </div>

              <div className="pt-3 text-center">
                <button
                  type="submit"
                  disabled={rsvpStatus === "pending" || rsvpStatus === "success"}
                  className="nuvo-focus min-w-[210px] bg-[#a18b65] px-10 py-5 text-[9px] tracking-[0.3em] text-white uppercase transition-all duration-500 hover:bg-[#78684d] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {rsvpStatus === "pending" ? "Please wait..." : rsvpStatus === "success" ? "Response submitted" : "Send your response →"}
                </button>

                {rsvpFeedback && (
                  <p
                    role="status"
                    aria-live="polite"
                    className={`mt-6 text-[11px] leading-6 ${rsvpStatus === "error" ? "text-red-700" : "text-[#716d5d]"}`}
                  >
                    {rsvpFeedback}
                  </p>
                )}

                {copied && <p className="mt-2 text-[10px] text-[#8a7959]">Copied successfully.</p>}
              </div>
            </form>
          </Reveal>
        </div>
      </section>

      {/* =====================================================
          COUNTDOWN
      ===================================================== */}

      <section className="px-6 py-28 md:px-12 md:py-36">
        <Reveal className="mx-auto max-w-4xl text-center">
          <SectionLabel>The countdown</SectionLabel>

          <h2 className="nuvo-serif text-[clamp(40px,6vw,70px)]">
            Until we celebrate<span className="text-[#b6a17b]">.</span>
          </h2>

          {expired ? (
            <p className="nuvo-serif mt-12 text-3xl text-[#a18b65] italic">The celebration has begun.</p>
          ) : (
            <div className="mt-14 grid grid-cols-4 gap-3 md:gap-8">
              {[
                { value: countdown.days, label: "Days" },
                { value: countdown.hours, label: "Hours" },
                { value: countdown.minutes, label: "Minutes" },
                { value: countdown.seconds, label: "Seconds" },
              ].map((item) => (
                <div key={item.label}>
                  <div className="nuvo-serif text-[clamp(35px,8vw,75px)] leading-none">
                    {mounted ? String(item.value).padStart(2, "0") : "--"}
                  </div>

                  <p className="mt-4 text-[8px] tracking-[0.25em] text-[#928a7b] uppercase md:text-[10px]">{item.label}</p>
                </div>
              ))}
            </div>
          )}
        </Reveal>
      </section>

      {/* =====================================================
          CLOSING
      ===================================================== */}

      <footer className="relative overflow-hidden bg-[#292920] px-6 pt-28 pb-12 text-[#f8f6f0] md:px-12 md:pt-36">
        <Ornament className="absolute top-10 -left-10 h-64 w-64 rotate-[-25deg] text-[#b6a17b] opacity-20" />

        <Ornament className="absolute -right-10 bottom-10 h-64 w-64 rotate-[155deg] text-[#b6a17b] opacity-20" />

        <Reveal className="relative z-10 mx-auto max-w-3xl text-center">
          <SectionLabel>With all our love</SectionLabel>

          <h2 className="nuvo-serif text-[clamp(40px,8vw,90px)] leading-[1.1] tracking-[-0.04em]">
            Until we meet,
            <br />
            <span className="text-[#c3ae88] italic">with love.</span>
          </h2>

          <p className="mx-auto mt-9 max-w-lg text-[11px] leading-8 tracking-[0.04em] text-[#b9b5a8]">{EVENT.closing}</p>

          <div className="my-14 flex justify-center">
            <Ornament className="h-24 w-24 text-[#b6a17b]" />
          </div>

          <p className="nuvo-serif text-[clamp(32px,6vw,55px)] tracking-[-0.04em]">
            {EVENT.hosts[0]}
            <span className="mx-3 text-[#b6a17b]">&</span>
            {EVENT.hosts[1]}
          </p>

          <p className="mt-6 text-[9px] tracking-[0.35em] text-[#b6a17b] uppercase">{EVENT.dateDisplay}</p>

          <button
            type="button"
            onClick={handleShare}
            className="nuvo-focus mt-12 inline-flex items-center gap-4 border border-[#8d816b] px-8 py-4 text-[9px] tracking-[0.25em] uppercase transition-colors hover:bg-[#b6a17b] hover:text-white"
          >
            {copied ? "Link copied ✓" : "Share this invitation ↗"}
          </button>
        </Reveal>

        <div className="relative z-10 mx-auto mt-32 flex max-w-6xl flex-col items-center justify-between gap-5 border-t border-white/15 pt-8 text-center md:flex-row md:text-left">
          <p className="text-[9px] tracking-[0.2em] text-[#aaa596] uppercase">Made with love for a beautiful beginning.</p>

          <a href="#home" className="nuvo-focus nuvo-serif text-xl tracking-[0.15em] text-[#c3ae88]">
            N.
          </a>

          <p className="text-[9px] tracking-[0.15em] text-[#aaa596]">© {new Date().getFullYear()} Nuvo Invitations</p>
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
            className="nuvo-focus fixed right-6 bottom-6 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-[#b6a17b] bg-[#f8f6f0] text-lg text-[#8e7956] shadow-sm transition-transform hover:scale-105"
          >
            {audioPlaying ? "Ⅱ" : "♫"}
          </button>

          {audioError && (
            <span role="status" className="fixed right-6 bottom-20 z-40 bg-[#292920] px-4 py-2 text-[10px] text-white">
              Music unavailable.
            </span>
          )}
        </>
      )}
    </main>
  );
}
