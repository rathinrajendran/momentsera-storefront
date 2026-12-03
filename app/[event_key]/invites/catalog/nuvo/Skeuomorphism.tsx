"use client";

import React, { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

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

type PanelId = "invitation" | "details" | "schedule" | "memories" | "rsvp" | "directions";

type RSVP = {
  name: string;
  email: string;
  attendance: "yes" | "no";
  guests: number;
  message: string;
};

type Feedback = {
  type: "success" | "error" | "info";
  message: string;
} | null;

const INITIAL_RSVP: RSVP = {
  name: "",
  email: "",
  attendance: "yes",
  guests: 1,
  message: "",
};

const PANELS: {
  id: PanelId;
  label: string;
  number: string;
  icon: string;
}[] = [
  { id: "invitation", label: "Invitation", number: "01", icon: "✉" },
  { id: "details", label: "Details", number: "02", icon: "◇" },
  { id: "schedule", label: "Schedule", number: "03", icon: "☷" },
  { id: "memories", label: "Memories", number: "04", icon: "▧" },
  { id: "rsvp", label: "RSVP", number: "05", icon: "✎" },
  { id: "directions", label: "Directions", number: "06", icon: "⌖" },
];

function buildRSVPMessage(rsvp: RSVP) {
  return [
    `RSVP - ${EVENT.title}`,
    "",
    `Name: ${rsvp.name}`,
    `Email: ${rsvp.email}`,
    `Attendance: ${rsvp.attendance === "yes" ? "Attending" : "Unable to attend"}`,
    `Guests: ${rsvp.attendance === "yes" ? rsvp.guests : 0}`,
    `Message: ${rsvp.message.trim() || "None"}`,
  ].join("\n");
}

function escapeICS(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

function formatICSDate(date: Date) {
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}

function downloadCalendarInvite() {
  const start = new Date(EVENT.dateISO);
  const end = new Date(EVENT.endDateISO);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
    return;
  }

  const description = [EVENT.title, EVENT.invitation, `Venue: ${EVENT.venue}, ${EVENT.address}`].join("\n");

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Nuvo Invitations//The Velvet Invitation Case//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${Date.now()}@nuvo-invitations`,
    `DTSTAMP:${formatICSDate(new Date())}`,
    `DTSTART:${formatICSDate(start)}`,
    `DTEND:${formatICSDate(end)}`,
    `SUMMARY:${escapeICS(`${EVENT.hosts.join(" & ")} - ${EVENT.title}`)}`,
    `DESCRIPTION:${escapeICS(description)}`,
    `LOCATION:${escapeICS(`${EVENT.venue}, ${EVENT.address}`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], {
    type: "text/calendar;charset=utf-8",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "wedding-invitation.ics";
  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function formatCountdown(milliseconds: number) {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));

  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

function MaterialIcon({ name, className = "" }: { name: string; className?: string }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...common}>
      {name === "arrow" && (
        <>
          <path d="M5 12h14" />
          <path d="m13 6 6 6-6 6" />
        </>
      )}
      {name === "close" && (
        <>
          <path d="m6 6 12 12" />
          <path d="M18 6 6 18" />
        </>
      )}
      {name === "calendar" && (
        <>
          <rect x="3.5" y="5" width="17" height="16" rx="2" />
          <path d="M7.5 3v4M16.5 3v4M3.5 10h17" />
          <path d="M8 14h2M14 14h2M8 17h2" />
        </>
      )}
      {name === "map" && (
        <>
          <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z" />
          <path d="M9 3v15M15 6v15" />
        </>
      )}
      {name === "left" && (
        <>
          <path d="M19 12H5" />
          <path d="m11 18-6-6 6-6" />
        </>
      )}
      {name === "right" && (
        <>
          <path d="M5 12h14" />
          <path d="m13 6 6 6-6 6" />
        </>
      )}
      {name === "pin" && (
        <>
          <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
          <circle cx="12" cy="10" r="2.2" />
        </>
      )}
      {name === "music" && (
        <>
          <path d="M9 18V5l11-2v13" />
          <circle cx="6" cy="18" r="3" />
          <circle cx="17" cy="16" r="3" />
        </>
      )}
    </svg>
  );
}

function BrassRule() {
  return <div className="brass-rule" aria-hidden="true" />;
}

function BrassSeal({ initials }: { initials: string }) {
  return (
    <div className="brass-seal" aria-hidden="true">
      <div className="seal-inner">
        <span>{initials}</span>
        <i />
      </div>
    </div>
  );
}

function PanelHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return (
    <header className="panel-heading">
      <div className="engraved-label">{eyebrow}</div>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      <BrassRule />
    </header>
  );
}

function TactileButton({
  children,
  onClick,
  variant = "brass",
  type = "button",
  disabled = false,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "brass" | "dark" | "light";
  type?: "button" | "submit";
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`tactile-button ${variant} ${className}`}>
      <span>{children}</span>
    </button>
  );
}

export default function Nuvo() {
  const reducedMotion = useReducedMotion();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const caseRef = useRef<HTMLDivElement | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [activePanel, setActivePanel] = useState<PanelId>("invitation");
  const [rsvp, setRsvp] = useState<RSVP>(INITIAL_RSVP);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [copied, setCopied] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [countdown, setCountdown] = useState<ReturnType<typeof formatCountdown> | null>(null);

  useEffect(() => {
    const updateCountdown = () => {
      const target = new Date(EVENT.dateISO).getTime();
      setCountdown(formatCountdown(target - Date.now()));
    };

    updateCountdown();
    const timer = window.setInterval(updateCountdown, 1000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    caseRef.current?.focus({ preventScroll: true });
  }, [isOpen]);

  const openInvitation = () => {
    setIsOpen(true);
    setActivePanel("invitation");
  };

  const updateRSVP = <K extends keyof RSVP>(key: K, value: RSVP[K]) => {
    setRsvp((current) => ({ ...current, [key]: value }));
    setFeedback(null);
  };

  const copyRSVPMessage = async () => {
    try {
      await navigator.clipboard.writeText(buildRSVPMessage(rsvp));
      setCopied(true);
      setFeedback({
        type: "info",
        message: "Your RSVP message has been copied. It has not been submitted or received.",
      });
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setFeedback({
        type: "error",
        message: "Unable to copy automatically. Please try again.",
      });
    }
  };

  const handleRSVP = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    if (!rsvp.name.trim() || !rsvp.email.trim()) {
      setFeedback({
        type: "error",
        message: "Please enter your name and email address.",
      });
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(rsvp.email)) {
      setFeedback({
        type: "error",
        message: "Please enter a valid email address.",
      });
      return;
    }

    if (EVENT.rsvpUrl) {
      setPending(true);

      try {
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
          throw new Error("RSVP submission failed.");
        }

        setFeedback({
          type: "success",
          message: "Your RSVP has been successfully submitted.",
        });
        setRsvp(INITIAL_RSVP);
      } catch {
        setFeedback({
          type: "error",
          message: "Your RSVP could not be submitted. Please try again or contact us directly.",
        });
      } finally {
        setPending(false);
      }

      return;
    }

    if (EVENT.contactEmail) {
      const subject = encodeURIComponent(`RSVP - ${EVENT.title}`);
      const body = encodeURIComponent(buildRSVPMessage(rsvp));

      window.location.href = `mailto:${EVENT.contactEmail}?subject=${subject}&body=${body}`;

      setFeedback({
        type: "info",
        message: "Your RSVP message is prepared in your email app. Please send the email to confirm your response.",
      });

      return;
    }

    await copyRSVPMessage();
  };

  const handleShare = async () => {
    const shareData = {
      title: EVENT.title,
      text: `${EVENT.hosts.join(" & ")} invite you to ${EVENT.title}.`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareData.url);
        setFeedback({
          type: "info",
          message: "Invitation link copied to your clipboard.",
        });
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;

      setFeedback({
        type: "error",
        message: "Unable to share the invitation. Please try again.",
      });
    }
  };

  const toggleAudio = async () => {
    if (!EVENT.audioUrl) return;

    if (!audioRef.current) {
      audioRef.current = new Audio(EVENT.audioUrl);
      audioRef.current.loop = true;
    }

    try {
      if (audioPlaying) {
        audioRef.current.pause();
        setAudioPlaying(false);
      } else {
        await audioRef.current.play();
        setAudioPlaying(true);
      }
    } catch {
      setFeedback({
        type: "error",
        message: "Unable to play the invitation audio.",
      });
    }
  };

  const changePhoto = (direction: number) => {
    setPhotoIndex((current) => (current + direction + EVENT.gallery.length) % EVENT.gallery.length);
  };

  const countdownComplete =
    countdown !== null && countdown.days === 0 && countdown.hours === 0 && countdown.minutes === 0 && countdown.seconds === 0;

  const initials = EVENT.hosts.map((host) => host[0]).join(" & ");

  return (
    <main className="nuvo-case">
      <style>{`
        .nuvo-case {
          --velvet: #1A1714;
          --walnut: #3B2A1F;
          --ivory: #F5EFE2;
          --brass: #B08A47;
          --brass-light: #D7BA7D;
          --oxblood: #5D262B;
          --satin: #C9C2B6;
          --ink: #28231E;
          --ink-soft: #635A4F;
          min-height: 100vh;
          padding: 34px 24px;
          overflow: hidden;
          color: var(--ivory);
          font-family: Arial, Helvetica, sans-serif;
          background:
            radial-gradient(ellipse at 50% 44%, rgba(112,79,51,.36), transparent 49%),
            radial-gradient(ellipse at 50% 100%, rgba(0,0,0,.72), transparent 55%),
            linear-gradient(135deg, #211A16, #100E0D 58%, #211812);
          isolation: isolate;
          -webkit-font-smoothing: antialiased;
        }

        .nuvo-case *,
        .nuvo-case *::before,
        .nuvo-case *::after {
          box-sizing: border-box;
        }

        .nuvo-case button,
        .nuvo-case input,
        .nuvo-case textarea,
        .nuvo-case select {
          font: inherit;
        }

        .nuvo-case button,
        .nuvo-case a {
          -webkit-tap-highlight-color: transparent;
        }

        .nuvo-case button:focus-visible,
        .nuvo-case a:focus-visible,
        .nuvo-case input:focus-visible,
        .nuvo-case textarea:focus-visible,
        .nuvo-case select:focus-visible {
          outline: 2px solid var(--brass-light);
          outline-offset: 4px;
        }

        .nuvo-case button:disabled {
          cursor: not-allowed;
          opacity: .6;
        }

        .material-stage {
          position: relative;
          display: flex;
          min-height: calc(100svh - 68px);
          align-items: center;
          justify-content: center;
          padding: 44px 0;
          isolation: isolate;
        }

        .material-stage::before {
          position: absolute;
          z-index: -2;
          content: "";
          inset: 0;
          opacity: .25;
          pointer-events: none;
          background:
            repeating-linear-gradient(
              93deg,
              transparent 0,
              rgba(255,255,255,.018) 1px,
              transparent 2px,
              transparent 8px
            ),
            repeating-linear-gradient(
              3deg,
              transparent 0,
              rgba(0,0,0,.1) 1px,
              transparent 2px,
              transparent 7px
            );
          mask-image: radial-gradient(ellipse, black, transparent 78%);
        }

        .stage-light {
          position: absolute;
          z-index: -1;
          top: 4%;
          left: 17%;
          width: 62%;
          height: 52%;
          pointer-events: none;
          background: radial-gradient(ellipse, rgba(213,177,119,.11), transparent 70%);
        }

        .stage-caption {
          position: absolute;
          top: 12px;
          left: 50%;
          display: flex;
          align-items: center;
          gap: 13px;
          color: rgba(218,199,166,.63);
          font-family: ui-monospace, "Courier New", monospace;
          font-size: 9px;
          letter-spacing: .22em;
          text-transform: uppercase;
          transform: translateX(-50%);
          white-space: nowrap;
        }

        .stage-caption::before,
        .stage-caption::after {
          content: "";
          width: 30px;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(176,138,71,.7));
        }

        .stage-caption::after {
          transform: rotate(180deg);
        }

        .case-object {
          position: relative;
          width: min(1040px, 100%);
          outline: none;
        }

        .closed-case-wrap {
          display: flex;
          justify-content: center;
          perspective: 1200px;
        }

        .closed-case {
          position: relative;
          width: min(510px, 100%);
          min-height: 580px;
          padding: 15px;
          border: 1px solid rgba(212,181,125,.43);
          border-radius: 17px;
          background:
            linear-gradient(135deg, rgba(255,255,255,.08), transparent 17%),
            linear-gradient(150deg, #38302B 0%, #201B18 28%, #161311 74%, #30241C 100%);
          box-shadow:
            inset 0 1px 1px rgba(255,255,255,.16),
            inset 0 -2px 5px rgba(0,0,0,.8),
            0 8px 12px rgba(0,0,0,.28),
            0 28px 50px rgba(0,0,0,.46),
            0 70px 110px rgba(0,0,0,.27);
          transform-style: preserve-3d;
        }

        .closed-case::before {
          position: absolute;
          content: "";
          inset: 9px;
          border: 1px solid rgba(176,138,71,.34);
          border-radius: 11px;
          pointer-events: none;
        }

        .closed-case::after {
          position: absolute;
          content: "";
          inset: 0;
          border-radius: inherit;
          pointer-events: none;
          opacity: .15;
          background:
            repeating-linear-gradient(
              115deg,
              transparent 0,
              rgba(255,255,255,.07) 1px,
              transparent 2px,
              transparent 5px
            );
        }

        .case-lid {
          position: absolute;
          z-index: 1;
          inset: 0;
          border-radius: inherit;
          pointer-events: none;
          background: linear-gradient(135deg, rgba(255,255,255,.08), transparent 22%);
        }

        .closed-case-content {
          position: relative;
          z-index: 2;
          display: flex;
          min-height: 548px;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 40px 25px;
          text-align: center;
        }

        .case-corner {
          position: absolute;
          width: 25px;
          height: 25px;
          border-color: rgba(206,174,113,.68);
          border-style: solid;
        }

        .case-corner.tl {
          top: 22px;
          left: 22px;
          border-width: 1px 0 0 1px;
        }

        .case-corner.tr {
          top: 22px;
          right: 22px;
          border-width: 1px 1px 0 0;
        }

        .case-corner.bl {
          bottom: 22px;
          left: 22px;
          border-width: 0 0 1px 1px;
        }

        .case-corner.br {
          right: 22px;
          bottom: 22px;
          border-width: 0 1px 1px 0;
        }

        .case-monogram {
          display: grid;
          width: 94px;
          height: 94px;
          place-items: center;
          margin-bottom: 31px;
          border: 1px solid rgba(215,186,125,.75);
          border-radius: 50%;
          background:
            radial-gradient(circle at 35% 24%, rgba(255,255,255,.2), transparent 36%),
            linear-gradient(145deg, #D4B778, #87642E 46%, #D7BC83 73%, #74532A);
          box-shadow:
            inset 0 2px 3px rgba(255,255,255,.5),
            inset 0 -3px 5px rgba(56,35,12,.55),
            0 5px 15px rgba(0,0,0,.45);
          color: #342315;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 25px;
          font-weight: 700;
          text-shadow: 0 1px rgba(255,255,255,.35);
        }

        .case-kicker {
          margin-bottom: 15px;
          color: #C9AA70;
          font-family: ui-monospace, "Courier New", monospace;
          font-size: 9px;
          letter-spacing: .28em;
          text-transform: uppercase;
        }

        .case-title {
          max-width: 380px;
          margin: 0;
          color: #F3E7CE;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(31px, 5vw, 45px);
          font-weight: 400;
          line-height: 1.15;
          text-shadow: 0 2px 4px rgba(0,0,0,.7);
        }

        .case-hosts {
          margin: 18px 0 30px;
          color: #D2BD98;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 18px;
          font-style: italic;
        }

        .case-plate {
          position: relative;
          display: inline-flex;
          min-width: 210px;
          min-height: 54px;
          align-items: center;
          justify-content: center;
          padding: 12px 24px;
          border: 1px solid #D1B57C;
          border-radius: 4px;
          background:
            linear-gradient(115deg, rgba(255,255,255,.55), transparent 26%, rgba(69,45,16,.2) 70%),
            linear-gradient(135deg, #E0C68F, #A17B3D 45%, #D9BD83 75%, #8C672F);
          box-shadow:
            inset 0 1px 2px rgba(255,255,255,.8),
            inset 0 -2px 3px rgba(75,49,18,.35),
            0 4px 9px rgba(0,0,0,.35);
          color: #392919;
          font-family: ui-monospace, "Courier New", monospace;
          font-size: 10px;
          letter-spacing: .15em;
          text-transform: uppercase;
          text-shadow: 0 1px rgba(255,255,255,.45);
        }

        .case-latch {
          position: absolute;
          right: 50%;
          bottom: -19px;
          z-index: 5;
          display: grid;
          width: 64px;
          height: 64px;
          place-items: center;
          border: 1px solid rgba(236,210,153,.8);
          border-radius: 50%;
          background:
            radial-gradient(circle at 34% 24%, #F0DCA8, transparent 38%),
            linear-gradient(140deg, #D4B578, #8C682F 48%, #E2C58C);
          box-shadow:
            inset 0 2px 3px rgba(255,255,255,.6),
            inset 0 -3px 4px rgba(73,49,19,.55),
            0 5px 13px rgba(0,0,0,.5);
          color: #49351D;
          transform: translateX(50%);
        }

        .latch-inner {
          display: grid;
          width: 35px;
          height: 35px;
          place-items: center;
          border: 1px solid rgba(86,59,25,.45);
          border-radius: 50%;
          box-shadow: inset 0 1px 2px rgba(255,255,255,.5);
          font-family: Georgia, "Times New Roman", serif;
          font-size: 18px;
        }

        .open-case-button {
          display: flex;
          min-height: 52px;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-top: 48px;
          padding: 0 25px;
          border: 1px solid rgba(220,190,133,.8);
          border-radius: 5px;
          color: #352819;
          background: linear-gradient(180deg, #E4CC99, #B08A47 55%, #967039);
          box-shadow:
            inset 0 1px 1px rgba(255,255,255,.7),
            inset 0 -2px 2px rgba(79,50,19,.35),
            0 5px 12px rgba(0,0,0,.4);
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .open-case-button:hover {
          transform: translateY(-2px);
          box-shadow:
            inset 0 1px 1px rgba(255,255,255,.7),
            0 8px 18px rgba(0,0,0,.42);
        }

        .open-case-button:active {
          transform: translateY(1px);
          box-shadow: inset 0 3px 5px rgba(54,34,12,.3);
        }

        .skip-link {
          display: inline-block;
          margin-top: 17px;
          color: #BDAE95;
          font-size: 11px;
          text-decoration: underline !important;
          text-decoration-color: rgba(189,174,149,.45) !important;
          text-underline-offset: 4px;
        }

        .skip-link:hover {
          color: var(--ivory);
        }

        .open-object {
          display: grid;
          grid-template-columns: 84px minmax(0, 1fr);
          min-height: 650px;
          padding: 13px;
          border: 1px solid rgba(203,170,111,.55);
          border-radius: 13px;
          background:
            linear-gradient(145deg, rgba(255,255,255,.09), transparent 18%),
            linear-gradient(145deg, #39312C, #211B18 50%, #30241C);
          box-shadow:
            inset 0 1px rgba(255,255,255,.2),
            inset 0 -3px 8px rgba(0,0,0,.7),
            0 12px 22px rgba(0,0,0,.32),
            0 35px 75px rgba(0,0,0,.55);
        }

        .inner-lining {
          position: relative;
          display: contents;
        }

        .side-rail {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 9px;
          padding: 13px 8px;
          border: 1px solid rgba(211,187,146,.28);
          border-radius: 7px 0 0 7px;
          background:
            linear-gradient(90deg, rgba(255,255,255,.06), transparent 30%),
            linear-gradient(180deg, #27221F, #181513);
          box-shadow: inset -2px 0 4px rgba(0,0,0,.35);
        }

        .rail-monogram {
          display: grid;
          width: 43px;
          height: 43px;
          flex: 0 0 auto;
          place-items: center;
          margin-bottom: 12px;
          border: 1px solid rgba(196,158,88,.65);
          border-radius: 50%;
          color: #D5B879;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 12px;
          box-shadow: inset 0 1px rgba(255,255,255,.13), 0 2px 5px rgba(0,0,0,.3);
        }

        .rail-button {
          position: relative;
          display: flex;
          width: 100%;
          min-height: 61px;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 5px;
          padding: 6px 3px;
          border: 1px solid transparent;
          border-radius: 5px;
          color: #9F9483;
          background: transparent;
          cursor: pointer;
          transition: background .2s ease, color .2s ease, box-shadow .2s ease;
        }

        .rail-button:hover {
          color: #E4D2AF;
          background: rgba(255,255,255,.035);
        }

        .rail-button[aria-current="page"] {
          border-color: rgba(191,151,82,.47);
          color: #E4CA91;
          background: linear-gradient(145deg, rgba(207,173,109,.17), rgba(69,49,29,.2));
          box-shadow:
            inset 0 1px rgba(255,255,255,.1),
            0 2px 5px rgba(0,0,0,.3);
        }

        .rail-icon {
          font-family: Georgia, "Times New Roman", serif;
          font-size: 20px;
          line-height: 1;
        }

        .rail-text {
          font-size: 9px;
          letter-spacing: .01em;
        }

        .rail-number {
          color: #84745D;
          font-family: ui-monospace, "Courier New", monospace;
          font-size: 8px;
        }

        .rail-bottom {
          width: 26px;
          height: 1px;
          margin-top: auto;
          background: linear-gradient(90deg, transparent, var(--brass), transparent);
        }

        .panel-well {
          position: relative;
          min-width: 0;
          min-height: 622px;
          overflow: hidden;
          padding: 21px;
          border: 1px solid rgba(225,209,179,.48);
          border-radius: 0 7px 7px 0;
          background:
            radial-gradient(ellipse at 16% 0%, rgba(255,255,255,.65), transparent 35%),
            linear-gradient(145deg, #D9D1C2, #C8BFAF 48%, #B8AD9C);
          box-shadow:
            inset 0 2px 5px rgba(255,255,255,.75),
            inset 0 -4px 10px rgba(68,52,33,.16);
          color: var(--ink);
        }

        .panel-well::before {
          position: absolute;
          z-index: 0;
          content: "";
          inset: 0;
          opacity: .18;
          pointer-events: none;
          background:
            repeating-linear-gradient(0deg, transparent 0, rgba(80,61,38,.09) 1px, transparent 2px, transparent 5px),
            repeating-linear-gradient(90deg, transparent 0, rgba(255,255,255,.15) 1px, transparent 2px, transparent 7px);
        }

        .panel-well::after {
          position: absolute;
          z-index: 0;
          content: "";
          inset: 8px;
          border: 1px solid rgba(118,94,58,.2);
          pointer-events: none;
        }

        .panel-content {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 760px;
          min-height: 578px;
          margin: 0 auto;
          padding: 28px clamp(18px, 4vw, 44px);
        }

        .panel-heading {
          position: relative;
          margin-bottom: 27px;
        }

        .engraved-label {
          margin-bottom: 10px;
          color: #85683B;
          font-family: ui-monospace, "Courier New", monospace;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: .2em;
          text-transform: uppercase;
        }

        .panel-heading h2 {
          margin: 0;
          color: #30261E;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(29px, 4vw, 42px);
          font-weight: 400;
          line-height: 1.1;
          letter-spacing: -.035em;
        }

        .panel-heading p {
          max-width: 500px;
          margin: 12px 0 0;
          color: #665B4F;
          font-size: 13px;
          line-height: 1.7;
        }

        .brass-rule {
          width: 100%;
          height: 1px;
          margin-top: 22px;
          background: linear-gradient(90deg, #98743C, rgba(176,138,71,.4), transparent);
        }

        .invitation-card {
          position: relative;
          max-width: 590px;
          margin: 4px auto 0;
          padding: clamp(25px, 4vw, 44px);
          border: 1px solid rgba(146,117,72,.55);
          background:
            linear-gradient(135deg, rgba(255,255,255,.8), transparent 30%),
            linear-gradient(145deg, #FFFDF6, #F5EFE2 62%, #EDE3D1);
          box-shadow:
            inset 0 1px 0 rgba(255,255,255,.95),
            inset 0 -1px 0 rgba(119,87,44,.12),
            0 3px 6px rgba(60,44,26,.12),
            0 12px 25px rgba(60,44,26,.13);
          text-align: center;
        }

        .invitation-card::before {
          position: absolute;
          content: "";
          inset: 9px;
          border: 1px solid rgba(176,138,71,.32);
          pointer-events: none;
        }

        .invitation-card::after {
          position: absolute;
          content: "";
          inset: 0;
          opacity: .16;
          pointer-events: none;
          background: repeating-linear-gradient(0deg, transparent, rgba(97,72,41,.08) 1px, transparent 2px, transparent 5px);
        }

        .card-content {
          position: relative;
          z-index: 1;
        }

        .card-ornament {
          width: 48px;
          height: 48px;
          margin: 0 auto 18px;
          color: #9B7942;
        }

        .invitation-small {
          color: #967644;
          font-family: ui-monospace, "Courier New", monospace;
          font-size: 9px;
          letter-spacing: .19em;
          text-transform: uppercase;
        }

        .invitation-title {
          margin: 15px 0 8px;
          color: #392B20;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(29px, 4.5vw, 43px);
          font-weight: 400;
          line-height: 1.1;
        }

        .invitation-hosts {
          margin: 10px 0 20px;
          color: #795B35;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 20px;
          font-style: italic;
        }

        .invitation-copy {
          max-width: 440px;
          margin: 0 auto;
          color: #4F453A;
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(15px, 2vw, 18px);
          line-height: 1.85;
        }

        .card-event-date {
          margin: 24px 0 0;
          color: #8A6939;
          font-family: ui-monospace, "Courier New", monospace;
          font-size: 10px;
          letter-spacing: .12em;
          text-transform: uppercase;
        }

        .card-signature {
          margin: 19px 0 0;
          color: #6B4B31;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 17px;
          font-style: italic;
        }

        .card-seal {
          position: absolute;
          right: 20px;
          bottom: -25px;
          z-index: 3;
          width: 51px;
          height: 51px;
        }

        .brass-seal {
          display: grid;
          width: 100%;
          height: 100%;
          place-items: center;
          border: 1px solid rgba(233,206,153,.9);
          border-radius: 50%;
          background:
            radial-gradient(circle at 32% 24%, #F1DCA9, transparent 38%),
            linear-gradient(145deg, #D4B578, #8E692F 48%, #D9BC7F);
          box-shadow:
            inset 0 2px 3px rgba(255,255,255,.7),
            inset 0 -3px 4px rgba(69,44,16,.5),
            0 4px 9px rgba(53,39,22,.3);
          color: #4C351C;
        }

        .seal-inner {
          display: grid;
          width: 70%;
          height: 70%;
          place-items: center;
          border: 1px solid rgba(75,49,20,.55);
          border-radius: 50%;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 11px;
          font-weight: 700;
        }

        .invitation-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-top: 30px;
          color: #7D6B53;
          font-family: ui-monospace, "Courier New", monospace;
          font-size: 9px;
          letter-spacing: .1em;
          text-transform: uppercase;
        }

        .closing-note {
          max-width: 540px;
          margin: 26px auto 0;
          color: #655A4E;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 15px;
          font-style: italic;
          line-height: 1.75;
          text-align: center;
        }

        .countdown-strip {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 22px;
          margin-top: 22px;
          color: #735A37;
        }

        .countdown-item {
          display: flex;
          align-items: baseline;
          gap: 5px;
          font-family: ui-monospace, "Courier New", monospace;
          font-size: 12px;
        }

        .countdown-item strong {
          color: #4A3826;
          font-size: 18px;
          font-weight: 500;
          font-variant-numeric: tabular-nums;
        }

        .tactile-button {
          position: relative;
          display: inline-flex;
          min-height: 43px;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 0 18px;
          border: 1px solid rgba(115,81,37,.65);
          border-radius: 4px;
          color: #332518;
          background:
            linear-gradient(135deg, rgba(255,255,255,.52), transparent 38%),
            linear-gradient(180deg, #D8BD87, #B08A47 58%, #97703A);
          box-shadow:
            inset 0 1px 1px rgba(255,255,255,.8),
            inset 0 -2px 2px rgba(73,48,18,.3),
            0 3px 5px rgba(49,36,22,.22);
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
          transition: transform .18s ease, box-shadow .18s ease, filter .18s ease;
        }

        .tactile-button:hover {
          transform: translateY(-2px);
          filter: brightness(1.05);
          box-shadow:
            inset 0 1px 1px rgba(255,255,255,.8),
            0 6px 10px rgba(49,36,22,.23);
        }

        .tactile-button:active {
          transform: translateY(1px);
          box-shadow:
            inset 0 2px 4px rgba(67,43,17,.35),
            0 1px 2px rgba(49,36,22,.18);
        }

        .tactile-button.dark {
          border-color: rgba(65,48,34,.8);
          color: #F3E8D5;
          background: linear-gradient(180deg, #554538, #30241C);
          box-shadow: inset 0 1px rgba(255,255,255,.13), 0 3px 5px rgba(0,0,0,.25);
        }

        .tactile-button.light {
          border-color: rgba(135,107,67,.5);
          color: #4A3826;
          background: linear-gradient(180deg, #FFFDF7, #E8DDC9);
          box-shadow: inset 0 1px rgba(255,255,255,.95), 0 2px 4px rgba(49,36,22,.15);
        }

        .plaque {
          position: relative;
          overflow: hidden;
          padding: 26px;
          border: 1px solid #9D7A42;
          border-radius: 5px;
          background:
            linear-gradient(120deg, rgba(255,255,255,.55), transparent 25%, rgba(77,53,22,.12) 78%),
            linear-gradient(145deg, #E0C68F, #B18B4C 48%, #D6B97E);
          box-shadow:
            inset 0 1px 2px rgba(255,255,255,.8),
            inset 0 -3px 5px rgba(84,57,21,.28),
            0 6px 12px rgba(66,49,29,.17);
        }

        .plaque::before {
          position: absolute;
          content: "";
          inset: 7px;
          border: 1px solid rgba(91,64,28,.38);
          pointer-events: none;
        }

        .plaque-heading {
          position: relative;
          z-index: 1;
          margin-bottom: 21px;
          color: #4A3520;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 22px;
          text-align: center;
        }

        .plaque-grid {
          position: relative;
          z-index: 1;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0 22px;
        }

        .plaque-field {
          padding: 16px 0;
          border-top: 1px solid rgba(83,60,30,.32);
        }

        .plaque-label {
          display: block;
          margin-bottom: 8px;
          color: #72542E;
          font-family: ui-monospace, "Courier New", monospace;
          font-size: 9px;
          letter-spacing: .16em;
          text-transform: uppercase;
        }

        .plaque-value {
          color: #35271B;
          font-size: 15px;
          font-weight: 600;
          line-height: 1.55;
        }

        .plaque-value.small {
          font-size: 12px;
          font-weight: 400;
        }

        .plaque-actions {
          position: relative;
          z-index: 1;
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 16px;
        }

        .itinerary {
          position: relative;
          padding: 8px 0 8px 25px;
        }

        .itinerary::before {
          position: absolute;
          top: 15px;
          bottom: 20px;
          left: 6px;
          width: 2px;
          content: "";
          background: linear-gradient(180deg, #D0B578, #98703B, #D0B578);
          box-shadow: 1px 0 rgba(255,255,255,.45);
        }

        .itinerary-item {
          position: relative;
          display: grid;
          grid-template-columns: 104px 1fr;
          gap: 17px;
          padding: 14px 15px 17px;
          margin-bottom: 10px;
          border: 1px solid rgba(132,104,63,.28);
          border-radius: 3px;
          background: linear-gradient(135deg, rgba(255,255,255,.6), rgba(244,237,222,.88));
          box-shadow:
            inset 0 1px rgba(255,255,255,.85),
            0 3px 6px rgba(65,49,29,.08);
        }

        .itinerary-item::before {
          position: absolute;
          top: 22px;
          left: -26px;
          width: 10px;
          height: 10px;
          content: "";
          border: 2px solid #8D6A36;
          border-radius: 50%;
          background: #E8D8B6;
          box-shadow: 0 0 0 3px rgba(176,138,71,.15);
        }

        .itinerary-time {
          color: #876638;
          font-family: ui-monospace, "Courier New", monospace;
          font-size: 10px;
          letter-spacing: .04em;
        }

        .itinerary-title {
          margin: 0 0 5px;
          color: #392D21;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 17px;
          font-weight: 600;
        }

        .itinerary-description {
          margin: 0;
          color: #6B6053;
          font-size: 12px;
          line-height: 1.65;
        }

        .photo-locket {
          position: relative;
          max-width: 530px;
          margin: 0 auto;
          padding: 15px 15px 19px;
          border: 1px solid #94703A;
          border-radius: 8px;
          background:
            linear-gradient(135deg, rgba(255,255,255,.55), transparent 24%),
            linear-gradient(145deg, #D9BD82, #9D763B 48%, #C9A66B);
          box-shadow:
            inset 0 1px 2px rgba(255,255,255,.8),
            inset 0 -3px 5px rgba(76,51,20,.35),
            0 7px 16px rgba(63,45,26,.24),
            0 16px 25px rgba(63,45,26,.12);
        }

        .locket-inner {
          position: relative;
          padding: 10px;
          border: 1px solid rgba(77,53,24,.62);
          background: linear-gradient(145deg, #3A3026, #1E1915);
          box-shadow: inset 0 2px 4px rgba(0,0,0,.55);
        }

        .locket-photo {
          display: block;
          width: 100%;
          aspect-ratio: 4 / 3;
          object-fit: cover;
          border: 4px solid #D8C69F;
          background: #D8C69F;
          box-shadow:
            inset 0 0 0 1px rgba(74,54,31,.5),
            0 2px 5px rgba(0,0,0,.3);
        }

        .locket-controls {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 14px 2px 0;
        }

        .locket-count {
          color: #4B351D;
          font-family: ui-monospace, "Courier New", monospace;
          font-size: 10px;
          letter-spacing: .1em;
        }

        .locket-arrow {
          display: grid;
          width: 37px;
          height: 37px;
          place-items: center;
          border: 1px solid rgba(89,62,27,.75);
          border-radius: 50%;
          color: #49331C;
          background: linear-gradient(145deg, #E8D4A5, #A57C3D);
          box-shadow: inset 0 1px rgba(255,255,255,.7), 0 2px 4px rgba(50,36,19,.25);
          cursor: pointer;
          transition: transform .2s ease;
        }

        .locket-arrow:hover {
          transform: translateY(-2px);
        }

        .photo-thumbnails {
          display: flex;
          justify-content: center;
          gap: 12px;
          margin-top: 20px;
        }

        .photo-thumb {
          width: 58px;
          height: 58px;
          padding: 3px;
          border: 1px solid rgba(120,91,49,.48);
          background: linear-gradient(145deg, #DCC38F, #A47C42);
          box-shadow: 0 2px 5px rgba(45,33,20,.15);
          cursor: pointer;
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .photo-thumb img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .photo-thumb[aria-pressed="true"] {
          transform: translateY(-4px);
          box-shadow: 0 5px 9px rgba(45,33,20,.28);
          outline: 2px solid #805C2C;
          outline-offset: 2px;
        }

        .reply-card {
          position: relative;
          padding: clamp(21px, 3.5vw, 34px);
          border: 1px solid rgba(149,119,72,.52);
          background:
            linear-gradient(135deg, rgba(255,255,255,.72), transparent 28%),
            linear-gradient(145deg, #FFFDF7, #F2EADB);
          box-shadow:
            inset 0 1px rgba(255,255,255,.95),
            inset 0 -1px rgba(110,83,45,.1),
            0 5px 12px rgba(58,43,27,.12),
            0 13px 25px rgba(58,43,27,.1);
        }

        .reply-card::before {
          position: absolute;
          content: "";
          inset: 8px;
          border: 1px solid rgba(176,138,71,.3);
          pointer-events: none;
        }

        .reply-card-content {
          position: relative;
          z-index: 1;
        }

        .reply-card-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding-bottom: 15px;
          margin-bottom: 19px;
          border-bottom: 1px solid rgba(145,113,67,.35);
        }

        .reply-card-heading strong {
          color: #463626;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 21px;
          font-weight: 400;
        }

        .reply-card-heading span {
          color: #987744;
          font-family: ui-monospace, "Courier New", monospace;
          font-size: 9px;
          letter-spacing: .1em;
        }

        .reply-form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 17px 20px;
        }

        .reply-field {
          display: flex;
          min-width: 0;
          flex-direction: column;
          gap: 7px;
        }

        .reply-field.full {
          grid-column: 1 / -1;
        }

        .reply-field label,
        .reply-label {
          color: #78613F;
          font-family: ui-monospace, "Courier New", monospace;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: .1em;
          text-transform: uppercase;
        }

        .reply-control {
          width: 100%;
          min-height: 39px;
          padding: 8px 3px;
          border: 0;
          border-bottom: 1px solid rgba(129,100,57,.55);
          border-radius: 0;
          color: #33281E;
          background: transparent;
          outline: none;
          font-size: 13px;
          transition: border-color .2s ease;
        }

        .reply-control::placeholder {
          color: #A79A86;
        }

        .reply-control:focus {
          border-bottom: 2px solid #9C743A;
          box-shadow: none;
        }

        textarea.reply-control {
          min-height: 68px;
          resize: vertical;
        }

        .reply-attendance {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
        }

        .reply-choice {
          position: relative;
          display: inline-flex;
          min-height: 38px;
          align-items: center;
          gap: 8px;
          padding: 0 12px;
          border: 1px solid rgba(131,100,55,.48);
          border-radius: 3px;
          color: #756044;
          background: linear-gradient(180deg, #FBF7ED, #EDE3D1);
          box-shadow: inset 0 1px rgba(255,255,255,.9), 0 2px 3px rgba(59,43,24,.08);
          font-size: 11px;
          cursor: pointer;
        }

        .reply-choice.selected {
          border-color: #98713B;
          color: #47331F;
          background: linear-gradient(180deg, #E9D6AE, #D0B47A);
          box-shadow: inset 0 1px rgba(255,255,255,.75), inset 0 -1px rgba(100,69,29,.15);
        }

        .reply-choice input {
          position: absolute;
          width: 1px;
          height: 1px;
          opacity: 0;
        }

        .reply-choice:has(input:focus-visible) {
          outline: 2px solid #8A6634;
          outline-offset: 3px;
        }

        .reply-submit-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 22px;
        }

        .wax-submit {
          display: inline-flex;
          min-height: 49px;
          align-items: center;
          justify-content: center;
          gap: 11px;
          padding: 0 20px;
          border: 1px solid #7A3336;
          border-radius: 4px;
          color: #F8EDE0;
          background:
            radial-gradient(circle at 28% 18%, rgba(255,255,255,.2), transparent 40%),
            linear-gradient(145deg, #884349, #5D262B 60%, #401B20);
          box-shadow:
            inset 0 1px rgba(255,255,255,.24),
            inset 0 -2px 3px rgba(36,10,14,.45),
            0 4px 8px rgba(49,27,23,.25);
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .wax-submit:hover {
          transform: translateY(-2px);
          box-shadow: inset 0 1px rgba(255,255,255,.24), 0 7px 12px rgba(49,27,23,.25);
        }

        .wax-submit:active {
          transform: translateY(1px);
          box-shadow: inset 0 3px 5px rgba(36,10,14,.4);
        }

        .reply-footnote {
          margin: 13px 0 0;
          color: #81715B;
          font-size: 10px;
          line-height: 1.6;
        }

        .form-feedback {
          position: relative;
          z-index: 1;
          margin-top: 15px;
          padding: 10px 12px;
          border: 1px solid rgba(132,100,55,.35);
          color: #59472F;
          background: rgba(216,197,158,.22);
          font-size: 11px;
          line-height: 1.6;
        }

        .form-feedback.success {
          border-color: rgba(58,111,75,.45);
          color: #315D3B;
          background: rgba(101,151,104,.12);
        }

        .form-feedback.error {
          border-color: rgba(143,60,60,.4);
          color: #762E31;
          background: rgba(161,69,69,.1);
        }

        .form-feedback.info {
          border-color: rgba(132,100,55,.35);
          color: #59472F;
        }

        .directions-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr) 190px;
          align-items: center;
          gap: 24px;
        }

        .travel-plaque {
          padding: 22px;
          border: 1px solid rgba(135,104,59,.5);
          background: linear-gradient(145deg, #FDF9EF, #E9DECA);
          box-shadow: inset 0 1px rgba(255,255,255,.9), 0 4px 9px rgba(61,45,27,.1);
        }

        .travel-name {
          margin: 0 0 10px;
          color: #3C2C1E;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 23px;
          font-weight: 400;
        }

        .travel-address {
          margin: 0;
          color: #6B5D4D;
          font-size: 13px;
          line-height: 1.8;
        }

        .compass {
          position: relative;
          display: grid;
          width: 164px;
          height: 164px;
          place-items: center;
          justify-self: center;
          border: 5px ridge #B08A47;
          border-radius: 50%;
          background:
            radial-gradient(circle at 30% 22%, rgba(255,255,255,.4), transparent 38%),
            linear-gradient(145deg, #D9BF8A, #98713B 50%, #D6B77A);
          box-shadow:
            inset 0 2px 4px rgba(255,255,255,.7),
            inset 0 -5px 7px rgba(68,44,17,.4),
            0 7px 15px rgba(48,35,21,.24);
        }

        .compass-face {
          position: relative;
          display: grid;
          width: 124px;
          height: 124px;
          place-items: center;
          border: 2px solid #6F512D;
          border-radius: 50%;
          background:
            radial-gradient(circle, #F6EBD2, #D7C39D);
          box-shadow: inset 0 2px 4px rgba(70,48,23,.2);
        }

        .compass-face::before,
        .compass-face::after {
          position: absolute;
          content: "";
          background: rgba(103,77,43,.45);
        }

        .compass-face::before {
          width: 1px;
          height: 105px;
        }

        .compass-face::after {
          width: 105px;
          height: 1px;
        }

        .compass-north {
          position: absolute;
          top: 8px;
          color: #704D2C;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 10px;
          font-weight: 700;
        }

        .compass-needle {
          position: relative;
          z-index: 2;
          width: 0;
          height: 0;
          border-right: 13px solid transparent;
          border-bottom: 45px solid #6A292B;
          border-left: 13px solid transparent;
          filter: drop-shadow(1px 2px 1px rgba(0,0,0,.25));
          transform: translateY(-5px);
        }

        .compass-needle::after {
          position: absolute;
          top: 45px;
          left: -13px;
          content: "";
          width: 0;
          height: 0;
          border-top: 45px solid #A98A54;
          border-right: 13px solid transparent;
          border-left: 13px solid transparent;
        }

        .compass-center {
          position: absolute;
          z-index: 3;
          width: 12px;
          height: 12px;
          border: 2px solid #5D4428;
          border-radius: 50%;
          background: #D5B77D;
          box-shadow: 0 1px 2px rgba(0,0,0,.35);
        }

        .travel-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 18px;
        }

        .object-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          margin-top: 17px;
          color: rgba(222,204,171,.62);
          font-family: ui-monospace, "Courier New", monospace;
          font-size: 8px;
          letter-spacing: .12em;
          text-transform: uppercase;
        }

        .object-footer button {
          padding: 5px;
          border: 0;
          color: inherit;
          background: transparent;
          cursor: pointer;
        }

        .object-footer button:hover {
          color: #F0D8A6;
        }

        .object-nav-label {
          display: none;
        }

        @media (max-width: 760px) {
          .nuvo-case {
            padding: 20px 14px;
          }

          .material-stage {
            min-height: calc(100svh - 40px);
            align-items: center;
            padding: 42px 0 26px;
          }

          .stage-caption {
            top: 8px;
            font-size: 8px;
          }

          .closed-case {
            width: min(460px, 100%);
            min-height: 535px;
          }

          .closed-case-content {
            min-height: 503px;
          }

          .open-object {
            display: flex;
            flex-direction: column;
            min-height: 0;
            padding: 9px;
          }

          .inner-lining {
            display: flex;
            min-height: 0;
            flex-direction: column;
          }

          .side-rail {
            order: 2;
            display: flex;
            flex-direction: row;
            justify-content: space-between;
            gap: 3px;
            padding: 8px 5px;
            border-radius: 0 0 6px 6px;
            border-top: 1px solid rgba(211,187,146,.25);
            box-shadow: inset 0 2px 4px rgba(0,0,0,.25);
          }

          .rail-monogram,
          .rail-bottom {
            display: none;
          }

          .rail-button {
            flex: 1;
            min-width: 0;
            min-height: 55px;
            gap: 3px;
            padding: 5px 1px;
          }

          .rail-icon {
            font-size: 18px;
          }

          .rail-text {
            font-size: 8px;
          }

          .rail-number {
            display: none;
          }

          .panel-well {
            order: 1;
            min-height: 0;
            border-radius: 6px 6px 0 0;
          }

          .panel-content {
            min-height: 0;
            padding: 25px 17px;
          }

          .object-footer {
            margin-top: 12px;
          }

          .directions-layout {
            grid-template-columns: 1fr;
          }

          .compass {
            width: 140px;
            height: 140px;
          }

          .compass-face {
            width: 108px;
            height: 108px;
          }

          .compass-face::before {
            height: 90px;
          }

          .compass-face::after {
            width: 90px;
          }
        }

        @media (max-width: 480px) {
          .nuvo-case {
            padding: 14px 9px;
          }

          .material-stage {
            min-height: calc(100svh - 28px);
            padding: 42px 0 15px;
          }

          .stage-caption {
            font-size: 7px;
            letter-spacing: .14em;
          }

          .stage-caption::before,
          .stage-caption::after {
            width: 17px;
          }

          .closed-case {
            min-height: 510px;
            padding: 11px;
          }

          .closed-case-content {
            min-height: 488px;
            padding: 32px 17px;
          }

          .case-monogram {
            width: 79px;
            height: 79px;
            margin-bottom: 25px;
            font-size: 22px;
          }

          .case-title {
            font-size: clamp(29px, 9vw, 38px);
          }

          .case-hosts {
            font-size: 16px;
          }

          .open-case-button {
            margin-top: 42px;
          }

          .case-corner.tl,
          .case-corner.tr {
            top: 17px;
          }

          .case-corner.bl,
          .case-corner.br {
            bottom: 17px;
          }

          .case-corner.tl,
          .case-corner.bl {
            left: 17px;
          }

          .case-corner.tr,
          .case-corner.br {
            right: 17px;
          }

          .open-object {
            padding: 6px;
          }

          .side-rail {
            gap: 1px;
            padding: 7px 2px;
          }

          .rail-button {
            min-height: 52px;
          }

          .rail-text {
            font-size: 7px;
          }

          .rail-icon {
            font-size: 17px;
          }

          .panel-content {
            padding: 23px 12px;
          }

          .panel-heading h2 {
            font-size: 31px;
          }

          .invitation-card {
            padding: 29px 20px;
          }

          .invitation-copy {
            font-size: 15px;
          }

          .invitation-title {
            font-size: 31px;
          }

          .countdown-strip {
            gap: 11px;
          }

          .countdown-item {
            gap: 3px;
            font-size: 9px;
          }

          .countdown-item strong {
            font-size: 15px;
          }

          .plaque {
            padding: 21px 16px;
          }

          .plaque-grid {
            grid-template-columns: 1fr;
          }

          .plaque-field {
            padding: 12px 0;
          }

          .itinerary {
            padding-left: 20px;
          }

          .itinerary-item {
            grid-template-columns: 1fr;
            gap: 6px;
            padding: 12px;
          }

          .itinerary-item::before {
            left: -21px;
          }

          .reply-form-grid {
            grid-template-columns: 1fr;
            gap: 15px;
          }

          .reply-field.full {
            grid-column: auto;
          }

          .reply-submit-row {
            align-items: stretch;
            flex-direction: column;
          }

          .wax-submit {
            width: 100%;
          }

          .photo-thumbnails {
            gap: 8px;
          }

          .photo-thumb {
            width: 50px;
            height: 50px;
          }

          .object-footer {
            font-size: 7px;
            letter-spacing: .06em;
          }
        }

        @media (max-width: 340px) {
          .rail-text {
            font-size: 6px;
          }

          .rail-icon {
            font-size: 15px;
          }

          .closed-case {
            min-height: 490px;
          }

          .closed-case-content {
            min-height: 468px;
          }

          .countdown-strip {
            gap: 7px;
          }

          .countdown-item strong {
            font-size: 14px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .nuvo-case *,
          .nuvo-case *::before,
          .nuvo-case *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
            scroll-behavior: auto !important;
          }
        }
      `}</style>

      <div className="material-stage">
        <div className="stage-light" aria-hidden="true" />

        <div className="stage-caption" aria-hidden="true">
          Nuvo / Private correspondence
        </div>

        <div className="case-object" ref={caseRef} tabIndex={-1}>
          <AnimatePresence mode="wait" initial={false}>
            {!isOpen ? (
              <motion.div
                key="closed-case"
                className="closed-case-wrap"
                initial={reducedMotion ? false : { opacity: 0, y: 18, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  reducedMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        y: -12,
                        scale: 0.97,
                        transition: { duration: 0.28 },
                      }
                }
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="closed-case">
                  <div className="case-lid" aria-hidden="true" />
                  <span className="case-corner tl" />
                  <span className="case-corner tr" />
                  <span className="case-corner bl" />
                  <span className="case-corner br" />

                  <div className="closed-case-content">
                    <div className="case-monogram">{initials}</div>
                    <div className="case-kicker">{EVENT.type}</div>
                    <h1 className="case-title">{EVENT.title}</h1>
                    <p className="case-hosts">{EVENT.hosts.join(" & ")}</p>

                    <div className="case-plate">{EVENT.dateDisplay}</div>

                    <button type="button" className="open-case-button" onClick={openInvitation}>
                      Open invitation
                      <MaterialIcon name="arrow" className="h-4 w-4" />
                    </button>

                    <button type="button" className="skip-link" onClick={openInvitation}>
                      Skip to invitation
                    </button>
                  </div>

                  <div className="case-latch" aria-hidden="true">
                    <div className="latch-inner">N</div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="open-case"
                className="open-object"
                initial={
                  reducedMotion
                    ? false
                    : {
                        opacity: 0,
                        y: 20,
                        scale: 0.97,
                      }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                transition={{
                  duration: reducedMotion ? 0.1 : 0.6,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <div className="inner-lining">
                  <nav className="side-rail" aria-label="Invitation panels">
                    <div className="rail-monogram">{initials}</div>

                    {PANELS.map((panel) => (
                      <button
                        type="button"
                        key={panel.id}
                        className="rail-button"
                        aria-current={activePanel === panel.id ? "page" : undefined}
                        aria-label={panel.label}
                        onClick={() => {
                          setActivePanel(panel.id);
                          setFeedback(null);
                        }}
                      >
                        <span className="rail-icon">{panel.icon}</span>
                        <span className="rail-text">{panel.label}</span>
                        <span className="rail-number">{panel.number}</span>
                      </button>
                    ))}

                    <div className="rail-bottom" />
                  </nav>

                  <div className="panel-well">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.section
                        key={activePanel}
                        className="panel-content"
                        initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -5 }}
                        transition={{ duration: reducedMotion ? 0.1 : 0.22 }}
                      >
                        {activePanel === "invitation" && (
                          <div>
                            <PanelHeading
                              eyebrow="A personal invitation"
                              title="A note for you"
                              description="A celebration, thoughtfully prepared and shared with love."
                            />

                            <article className="invitation-card">
                              <div className="card-content">
                                <svg className="card-ornament" viewBox="0 0 48 48" fill="none" aria-hidden="true">
                                  <circle cx="24" cy="24" r="19" stroke="#9B7942" strokeWidth="1" />
                                  <circle cx="24" cy="24" r="15" stroke="#B08A47" strokeWidth=".7" />
                                  <path d="M24 9v30M9 24h30M14 14l20 20M34 14 14 34" stroke="#A17A40" strokeWidth=".6" />
                                  <path d="M24 15c-5 4-6 8 0 18 6-10 5-14 0-18Z" stroke="#806035" strokeWidth="1" />
                                </svg>

                                <div className="invitation-small">Together with our families</div>

                                <h2 className="invitation-title">{EVENT.title}</h2>

                                <div className="invitation-hosts">{EVENT.hosts.join(" & ")}</div>

                                <BrassRule />

                                <p className="invitation-copy">{EVENT.invitation}</p>

                                <div className="card-event-date">
                                  {EVENT.dateDisplay}
                                  <br />
                                  {EVENT.timeDisplay}
                                </div>

                                <div className="card-signature">With love, {EVENT.hosts.join(" & ")}</div>
                              </div>

                              <div className="card-seal">
                                <BrassSeal initials={initials} />
                              </div>
                            </article>

                            <div className="invitation-bottom">
                              <span>{EVENT.type}</span>
                              <span>By invitation</span>
                            </div>

                            <p className="closing-note">{EVENT.closing}</p>

                            <div className="countdown-strip">
                              {countdown ? (
                                countdownComplete ? (
                                  <span className="engraved-label">The celebration has begun.</span>
                                ) : (
                                  <>
                                    <div className="countdown-item">
                                      <strong>{countdown.days}</strong> days
                                    </div>
                                    <div className="countdown-item">
                                      <strong>{String(countdown.hours).padStart(2, "0")}</strong> hrs
                                    </div>
                                    <div className="countdown-item">
                                      <strong>{String(countdown.minutes).padStart(2, "0")}</strong> min
                                    </div>
                                    <div className="countdown-item">
                                      <strong>{String(countdown.seconds).padStart(2, "0")}</strong> sec
                                    </div>
                                  </>
                                )
                              ) : (
                                <span className="engraved-label">Counting down</span>
                              )}
                            </div>
                          </div>
                        )}

                        {activePanel === "details" && (
                          <div>
                            <PanelHeading
                              eyebrow="Engraved event details"
                              title="The particulars"
                              description="The date, time and details of our gathering."
                            />

                            <div className="plaque">
                              <h3 className="plaque-heading">{EVENT.title}</h3>

                              <div className="plaque-grid">
                                <div className="plaque-field">
                                  <span className="plaque-label">Date</span>
                                  <div className="plaque-value">{EVENT.dateDisplay}</div>
                                </div>

                                <div className="plaque-field">
                                  <span className="plaque-label">Time</span>
                                  <div className="plaque-value">{EVENT.timeDisplay}</div>
                                </div>

                                <div className="plaque-field">
                                  <span className="plaque-label">Venue</span>
                                  <div className="plaque-value">{EVENT.venue}</div>
                                  <div className="plaque-value small">{EVENT.address}</div>
                                </div>

                                <div className="plaque-field">
                                  <span className="plaque-label">Dress code</span>
                                  <div className="plaque-value">{EVENT.dressCode}</div>
                                </div>
                              </div>

                              <div className="plaque-actions">
                                <TactileButton onClick={() => setActivePanel("directions")} variant="dark">
                                  <MaterialIcon name="pin" className="h-4 w-4" />
                                  Venue directions
                                </TactileButton>

                                <TactileButton onClick={downloadCalendarInvite}>
                                  <MaterialIcon name="calendar" className="h-4 w-4" />
                                  Add to calendar
                                </TactileButton>
                              </div>
                            </div>
                          </div>
                        )}

                        {activePanel === "schedule" && (
                          <div>
                            <PanelHeading
                              eyebrow="The order of celebration"
                              title="The itinerary"
                              description="A few moments throughout the day, in the order they unfold."
                            />

                            <div className="itinerary">
                              {EVENT.schedule.map((item, index) => (
                                <div className="itinerary-item" key={`${item.time}-${item.title}`}>
                                  <div className="itinerary-time">{item.time}</div>
                                  <div>
                                    <h3 className="itinerary-title">{item.title}</h3>
                                    <p className="itinerary-description">{item.description}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {activePanel === "memories" && (
                          <div>
                            <PanelHeading
                              eyebrow="A collection of moments"
                              title="The photo locket"
                              description="A small collection of images to set the mood for the celebration."
                            />

                            <div className="photo-locket">
                              <div className="locket-inner">
                                <AnimatePresence mode="wait">
                                  <motion.img
                                    key={photoIndex}
                                    className="locket-photo"
                                    src={EVENT.gallery[photoIndex].src}
                                    alt={EVENT.gallery[photoIndex].alt}
                                    width="1200"
                                    height="900"
                                    loading="lazy"
                                    decoding="async"
                                    initial={reducedMotion ? false : { opacity: 0.6, scale: 0.985 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                  />
                                </AnimatePresence>
                              </div>

                              <div className="locket-controls">
                                <button
                                  type="button"
                                  className="locket-arrow"
                                  onClick={() => changePhoto(-1)}
                                  aria-label="Previous photograph"
                                >
                                  <MaterialIcon name="left" className="h-4 w-4" />
                                </button>

                                <span className="locket-count">
                                  PHOTOGRAPH {String(photoIndex + 1).padStart(2, "0")} / {String(EVENT.gallery.length).padStart(2, "0")}
                                </span>

                                <button type="button" className="locket-arrow" onClick={() => changePhoto(1)} aria-label="Next photograph">
                                  <MaterialIcon name="right" className="h-4 w-4" />
                                </button>
                              </div>
                            </div>

                            <div className="photo-thumbnails" aria-label="Choose photograph">
                              {EVENT.gallery.map((photo, index) => (
                                <button
                                  type="button"
                                  key={photo.src}
                                  className="photo-thumb"
                                  aria-label={`Show photograph ${index + 1}: ${photo.alt}`}
                                  aria-pressed={photoIndex === index}
                                  onClick={() => setPhotoIndex(index)}
                                >
                                  <img src={photo.src} alt="" loading="lazy" decoding="async" width="120" height="120" />
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {activePanel === "rsvp" && (
                          <div>
                            <PanelHeading
                              eyebrow="A reply would be lovely"
                              title="Your response"
                              description="Kindly let us know if you will be joining the celebration."
                            />

                            <form className="reply-card" onSubmit={handleRSVP}>
                              <div className="reply-card-content">
                                <div className="reply-card-heading">
                                  <strong>Reply card</strong>
                                  <span>RSVP / 2027</span>
                                </div>

                                <div className="reply-form-grid">
                                  <div className="reply-field">
                                    <label htmlFor="rsvp-name">Your name</label>
                                    <input
                                      id="rsvp-name"
                                      className="reply-control"
                                      type="text"
                                      autoComplete="name"
                                      placeholder="Full name"
                                      value={rsvp.name}
                                      onChange={(event) => updateRSVP("name", event.target.value)}
                                      required
                                    />
                                  </div>

                                  <div className="reply-field">
                                    <label htmlFor="rsvp-email">Email address</label>
                                    <input
                                      id="rsvp-email"
                                      className="reply-control"
                                      type="email"
                                      autoComplete="email"
                                      placeholder="Email address"
                                      value={rsvp.email}
                                      onChange={(event) => updateRSVP("email", event.target.value)}
                                      required
                                    />
                                  </div>

                                  <div className="reply-field full">
                                    <span className="reply-label">Kindly indicate</span>

                                    <div className="reply-attendance">
                                      <label className={`reply-choice ${rsvp.attendance === "yes" ? "selected" : ""}`}>
                                        <input
                                          type="radio"
                                          name="attendance"
                                          value="yes"
                                          checked={rsvp.attendance === "yes"}
                                          onChange={() => updateRSVP("attendance", "yes")}
                                        />
                                        ✓ Joyfully accepts
                                      </label>

                                      <label className={`reply-choice ${rsvp.attendance === "no" ? "selected" : ""}`}>
                                        <input
                                          type="radio"
                                          name="attendance"
                                          value="no"
                                          checked={rsvp.attendance === "no"}
                                          onChange={() => updateRSVP("attendance", "no")}
                                        />
                                        Regretfully declines
                                      </label>
                                    </div>
                                  </div>

                                  {rsvp.attendance === "yes" && (
                                    <div className="reply-field">
                                      <label htmlFor="rsvp-guests">Number of guests</label>
                                      <select
                                        id="rsvp-guests"
                                        className="reply-control"
                                        value={rsvp.guests}
                                        onChange={(event) => updateRSVP("guests", Number(event.target.value))}
                                      >
                                        {[1, 2, 3, 4, 5, 6].map((count) => (
                                          <option key={count} value={count}>
                                            {count} {count === 1 ? "Guest" : "Guests"}
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                  )}

                                  <div className="reply-field full">
                                    <label htmlFor="rsvp-message">A message (optional)</label>
                                    <textarea
                                      id="rsvp-message"
                                      className="reply-control"
                                      placeholder="A little note..."
                                      value={rsvp.message}
                                      onChange={(event) => updateRSVP("message", event.target.value)}
                                    />
                                  </div>
                                </div>

                                <div className="reply-submit-row">
                                  <button type="submit" className="wax-submit" disabled={pending}>
                                    {pending ? "Preparing response..." : "Send your response"}
                                    <MaterialIcon name="arrow" className="h-4 w-4" />
                                  </button>

                                  {!EVENT.rsvpUrl && !EVENT.contactEmail && (
                                    <TactileButton variant="light" onClick={copyRSVPMessage}>
                                      {copied ? "Copied" : "Copy RSVP message"}
                                    </TactileButton>
                                  )}
                                </div>

                                {!EVENT.rsvpUrl && EVENT.contactEmail && (
                                  <p className="reply-footnote">
                                    Your response will be prepared in your email app. Send the email to confirm your RSVP.
                                  </p>
                                )}

                                {feedback && (
                                  <div className={`form-feedback ${feedback.type}`} role="status" aria-live="polite">
                                    {feedback.message}
                                  </div>
                                )}
                              </div>
                            </form>
                          </div>
                        )}

                        {activePanel === "directions" && (
                          <div>
                            <PanelHeading
                              eyebrow="The way to the celebration"
                              title="Find your way"
                              description="Your destination, marked and ready."
                            />

                            <div className="directions-layout">
                              <div>
                                <div className="travel-plaque">
                                  <div className="engraved-label">Destination</div>
                                  <h3 className="travel-name">{EVENT.venue}</h3>
                                  <p className="travel-address">{EVENT.address}</p>
                                </div>

                                <div className="travel-actions">
                                  <a href={EVENT.directionsUrl} target="_blank" rel="noopener noreferrer" className="tactile-button">
                                    <MaterialIcon name="map" className="h-4 w-4" />
                                    Open map
                                    <MaterialIcon name="arrow" className="h-4 w-4" />
                                  </a>
                                </div>
                              </div>

                              <div className="compass" aria-label="Decorative compass">
                                <div className="compass-face">
                                  <span className="compass-north">N</span>
                                  <div className="compass-needle" />
                                  <div className="compass-center" />
                                </div>
                              </div>
                            </div>

                            <BrassRule />

                            <div className="plaque-grid" style={{ marginTop: 12 }}>
                              <div className="plaque-field">
                                <span className="plaque-label">Date</span>
                                <div className="plaque-value">{EVENT.dateDisplay}</div>
                              </div>
                              <div className="plaque-field">
                                <span className="plaque-label">Arrival</span>
                                <div className="plaque-value">{EVENT.timeDisplay}</div>
                              </div>
                            </div>
                          </div>
                        )}
                      </motion.section>
                    </AnimatePresence>
                  </div>
                </div>

                <div className="object-footer">
                  <span>Nuvo / {EVENT.type}</span>
                  <button type="button" onClick={() => setIsOpen(false)} aria-label="Close invitation case">
                    Close case ×
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {EVENT.audioUrl && (
        <button
          type="button"
          onClick={toggleAudio}
          className="audio-control"
          aria-pressed={audioPlaying}
          aria-label={audioPlaying ? "Pause invitation audio" : "Play invitation audio"}
        >
          <MaterialIcon name="music" className="h-4 w-4" />
          {audioPlaying ? "Pause music" : "Play music"}
        </button>
      )}

      <footer className="case-footer">
        <span>NUVO INVITATIONS</span>
        <span>{EVENT.hosts.join(" & ")}</span>
        <button type="button" onClick={handleShare}>
          Share invitation ↗
        </button>
      </footer>

      <style>{`
        .audio-control {
          position: fixed;
          right: 20px;
          bottom: 20px;
          z-index: 10;
          display: inline-flex;
          min-height: 42px;
          align-items: center;
          gap: 9px;
          padding: 0 14px;
          border: 1px solid rgba(203,170,111,.48);
          border-radius: 4px;
          color: #E8D8B7;
          background: linear-gradient(145deg, #39312A, #1D1814);
          box-shadow: inset 0 1px rgba(255,255,255,.12), 0 4px 10px rgba(0,0,0,.35);
          font-size: 10px;
          cursor: pointer;
        }

        .case-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          width: min(1040px, 100%);
          margin: 8px auto 0;
          padding-top: 15px;
          border-top: 1px solid rgba(203,170,111,.17);
          color: rgba(219,202,172,.53);
          font-family: ui-monospace, "Courier New", monospace;
          font-size: 8px;
          letter-spacing: .15em;
          text-transform: uppercase;
        }

        .case-footer button {
          padding: 6px 0;
          border: 0;
          color: rgba(219,202,172,.7);
          background: transparent;
          font: inherit;
          letter-spacing: inherit;
          text-transform: inherit;
          cursor: pointer;
        }

        .case-footer button:hover {
          color: #E4C98E;
        }

        @media (max-width: 480px) {
          .case-footer {
            flex-wrap: wrap;
            justify-content: center;
            gap: 8px 18px;
            font-size: 7px;
          }

          .audio-control {
            right: 10px;
            bottom: 10px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .audio-control,
          .case-footer button {
            transition: none !important;
          }
        }
      `}</style>
    </main>
  );
}
