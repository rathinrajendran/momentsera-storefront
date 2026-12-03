"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type Variants } from "motion/react";

/* ============================ EVENT CONFIG (edit here) ============================ */
type Slot = { time: string; title: string; note: string };
type Photo = { src: string; alt: string };

const EVENT = {
  type: "Wedding",
  title: "The wedding of Meera and Arjun",
  hosts: ["Meera", "Arjun"] as [string, string],
  invitationMessage:
    "Two families, one long table. We would be glad to have you there as we begin our marriage with the people who shaped it.",
  startISO: "2027-02-13T16:30:00+05:30",
  endISO: "2027-02-13T22:30:00+05:30",
  dateLabel: "Saturday, 13 February 2027",
  timeLabel: "4:30 in the evening",
  venue: { name: "Lakeside Courtyard", address: "Marine Drive, Kochi, Kerala 682031" },
  directionsUrl: "https://www.google.com/maps/search/?api=1&query=Lakeside%20Courtyard%2C%20Marine%20Drive%2C%20Kochi%2C%20Kerala%20682031",
  dressCode: "Jewel tones and traditional wear. Soft sandals for the lawn.",
  story: "We met over a delayed train and a shared umbrella. Six years later, the umbrella is still in the hallway.",
  schedule: [
    { time: "4:30 pm", title: "Arrival and welcome drinks", note: "On the lawn, by the lamps" },
    { time: "5:30 pm", title: "Ceremony", note: "Please be seated by 5:20" },
    { time: "7:00 pm", title: "Dinner", note: "Family-style, vegetarian and non-vegetarian" },
    { time: "9:00 pm", title: "Music and dancing", note: "Until the lamps burn low" },
  ] as Slot[],
  gallery: [
    {
      src: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=1000",
      alt: "Couple walking together at golden hour",
    },
    {
      src: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&q=80&w=900",
      alt: "Bride holding a bouquet of white flowers",
    },
    {
      src: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&q=80&w=900",
      alt: "Two rings resting on soft fabric",
    },
    {
      src: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&q=80&w=1000",
      alt: "A long dinner table set outdoors",
    },
  ] as Photo[],
  rsvp: {
    deadline: "10 January 2027",
    endpointUrl: "", // POST target returning 2xx on success. Leave empty if none.
    contactEmail: "hosts@example.com", // used only when endpointUrl is empty
    contactPhone: "", // e.g. "+919876543210"
  },
  audioUrl: "", // optional; the control renders only when set
  closing: "Thank you for being part of our story.",
};

/* ============================ Helpers ============================ */
const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const START = new Date(EVENT.startISO).getTime();
const END = new Date(EVENT.endISO).getTime();
const VALID_DATE = !Number.isNaN(START) && !Number.isNaN(END);
const initials = `${EVENT.hosts[0][0]}${EVENT.hosts[1][0]}`;
const pad = (n: number, w = 2) => String(n).padStart(w, "0");
// Opening line = first sentence of the original message; the rest follows unchanged.
const splitAt = EVENT.invitationMessage.indexOf(". ");
const openingLine = splitAt > -1 ? EVENT.invitationMessage.slice(0, splitAt + 1) : EVENT.invitationMessage;
const restOfMessage = splitAt > -1 ? EVENT.invitationMessage.slice(splitAt + 2) : "";

const icsEscape = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const icsDate = (ms: number) =>
  new Date(ms)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");

function downloadIcs() {
  if (!VALID_DATE) return;
  const body = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Nuvo//Invitation//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${icsDate(START)}-nuvo@invitation`,
    `DTSTAMP:${icsDate(Date.now())}`,
    `DTSTART:${icsDate(START)}`,
    `DTEND:${icsDate(END)}`,
    `SUMMARY:${icsEscape(EVENT.title)}`,
    `LOCATION:${icsEscape(`${EVENT.venue.name}, ${EVENT.venue.address}`)}`,
    `DESCRIPTION:${icsEscape(EVENT.invitationMessage)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([body], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "invitation.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function timeLeft(ms: number) {
  const d = Math.max(0, ms);
  return { d: Math.floor(d / 864e5), h: Math.floor(d / 36e5) % 24, m: Math.floor(d / 6e4) % 60, s: Math.floor(d / 1e3) % 60 };
}

/* ============================ Retro tokens (1980s) ============================ */
// cream #F6EFE2 | ink #1D1B18 | sunset #E86A33 | teal #175A5A | mustard #D9A441
const label = "mono text-xs uppercase tracking-[0.18em]";
const btn =
  "retro-btn inline-flex min-h-12 items-center justify-center gap-2 border-2 border-[#1d1b18] px-6 text-sm font-bold uppercase tracking-[0.12em] transition-[transform,background-color,color,box-shadow] duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#175a5a] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none disabled:cursor-not-allowed disabled:opacity-60";
const btnSolid = `${btn} bg-[#1d1b18] text-[#f6efe2] shadow-[4px_4px_0_#e86a33] hover:bg-[#e86a33] hover:text-[#1d1b18] hover:shadow-[4px_4px_0_#1d1b18]`;
const btnLine = `${btn} bg-[#f6efe2] text-[#1d1b18] shadow-[4px_4px_0_#175a5a] hover:bg-[#d9a441] hover:shadow-[4px_4px_0_#1d1b18]`;
const field =
  "mt-2 w-full border-2 border-[#1d1b18] bg-[#fbf7ee] px-4 py-3 text-base text-[#1d1b18] outline-none transition-shadow placeholder:text-[#5c564b] focus:shadow-[4px_4px_0_#175a5a] aria-[invalid=true]:border-[#a4261a]";
const GALLERY_LAYOUT = [
  { span: "md:col-span-7", ratio: "aspect-[4/5]", rot: "md:-rotate-2" },
  { span: "md:col-span-5 md:mt-24", ratio: "aspect-[3/4]", rot: "" },
  { span: "md:col-span-5", ratio: "aspect-square", rot: "" },
  { span: "md:col-span-7 md:-mt-8", ratio: "aspect-[16/11]", rot: "md:rotate-1" },
];

/* ============================ SVG pieces ============================ */
function Sun({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="sun-clip">
          <circle cx="200" cy="200" r="190" />
        </clipPath>
      </defs>
      <g clipPath="url(#sun-clip)">
        <rect width="400" height="400" fill="#e86a33" />
        <rect y="40" width="400" height="90" fill="#d9a441" />
        {[215, 250, 285, 322, 360].map((y, i) => (
          <rect key={y} y={y} width="400" height={4 + i * 4} fill="#f6efe2" />
        ))}
      </g>
      <circle cx="200" cy="200" r="190" fill="none" stroke="#1d1b18" strokeWidth="3" />
    </svg>
  );
}

function Dots({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 80 80" aria-hidden="true" focusable="false" fill="currentColor">
      {Array.from({ length: 25 }, (_, i) => (
        <circle key={i} cx={8 + (i % 5) * 16} cy={8 + Math.floor(i / 5) * 16} r="3" />
      ))}
    </svg>
  );
}

function Monogram({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" focusable="false">
      <rect x="4" y="4" width="92" height="92" fill="#175a5a" stroke="#1d1b18" strokeWidth="3" />
      <circle cx="50" cy="50" r="34" fill="#d9a441" stroke="#1d1b18" strokeWidth="3" />
      <text
        x="50"
        y="60"
        textAnchor="middle"
        fontSize="30"
        fontWeight="900"
        fill="#1d1b18"
        style={{ fontFamily: "Arial Black, Helvetica, Arial, sans-serif" }}
      >
        {initials}
      </text>
    </svg>
  );
}

/* ============================ Subcomponents ============================ */
function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -80px 0px" }}
      transition={{ duration: 0.6, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

function SectionHead({ index, id, title, tone = "text-[#1d1b18]" }: { index: string; id: string; title: string; tone?: string }) {
  return (
    <div className="mb-12 flex items-end gap-4 border-b-2 border-[#1d1b18] pb-4">
      <span className={`${label} pb-2`}>{index}</span>
      <h2 id={id} className={`disp text-[clamp(2.5rem,9vw,6.5rem)] ${tone}`}>
        {title}
      </h2>
    </div>
  );
}

function Photo({ photo, layout, index }: { photo: Photo; layout: (typeof GALLERY_LAYOUT)[number]; index: number }) {
  const [failed, setFailed] = useState(false);
  return (
    <Reveal delay={index * 0.08} className={layout.span}>
      <figure className={`border-2 border-[#1d1b18] bg-[#fbf7ee] p-3 shadow-[6px_6px_0_#175a5a] sm:p-4 ${layout.rot}`}>
        <div className={`relative overflow-hidden bg-[#d9a441] ${layout.ratio}`}>
          {failed ? (
            <div role="img" aria-label={photo.alt} className="flex h-full w-full items-center justify-center">
              <Monogram className="size-24" />
            </div>
          ) : (
            <>
              <img
                src={photo.src}
                alt={photo.alt}
                loading="lazy"
                decoding="async"
                onError={() => setFailed(true)}
                className="absolute inset-0 h-full w-full object-cover saturate-[0.9] sepia-[0.15]"
              />
              <div aria-hidden="true" className="halftone pointer-events-none absolute inset-0 mix-blend-multiply" />
            </>
          )}
        </div>
      </figure>
    </Reveal>
  );
}

function Countdown() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  if (!VALID_DATE) return null;
  if (now !== null && now >= START) return <p className="disp text-4xl sm:text-6xl">The celebration has begun.</p>;
  const t = timeLeft(now === null ? 0 : START - now);
  const ready = now !== null;
  return (
    <div>
      <p className="sr-only">
        The celebration begins on {EVENT.dateLabel} at {EVENT.timeLabel}.
      </p>
      <p aria-hidden="true" className="disp text-[clamp(2.25rem,10vw,6rem)] text-[#175a5a] tabular-nums">
        {ready ? `${pad(t.d, 3)}:${pad(t.h)}:${pad(t.m)}:${pad(t.s)}` : "---:--:--:--"}
      </p>
      <p aria-hidden="true" className={`${label} mt-2`}>
        days : hours : minutes : seconds
      </p>
    </div>
  );
}

type Values = { name: string; email: string; attending: "" | "yes" | "no"; guests: string; message: string };
type Status = "idle" | "pending" | "success" | "error" | "prepared";

function RsvpForm() {
  const [v, setV] = useState<Values>({ name: "", email: "", attending: "", guests: "1", message: "" });
  const [errors, setErrors] = useState<Partial<Record<"name" | "email" | "attending", string>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [copy, setCopy] = useState<"idle" | "copied" | "failed">("idle");
  const set = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setV((p) => ({ ...p, [k]: e.target.value }));

  const message = [
    `RSVP for ${EVENT.title}`,
    `Name: ${v.name.trim()}`,
    `Email: ${v.email.trim()}`,
    `Reply: ${v.attending === "yes" ? `Joyfully accepts (${v.guests} ${v.guests === "1" ? "guest" : "guests"})` : "Regretfully declines"}`,
    v.message.trim() ? `Note: ${v.message.trim()}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "pending") return;
    const next: typeof errors = {};
    if (!v.name.trim()) next.name = "Enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) next.email = "Enter a valid email address, such as name@example.com.";
    if (!v.attending) next.attending = "Choose whether you can attend.";
    setErrors(next);
    const first = (["name", "email", "attending"] as const).find((k) => next[k]);
    if (first) {
      document.getElementById(first === "attending" ? "rsvp-yes" : `rsvp-${first}`)?.focus();
      return;
    }
    if (!EVENT.rsvp.endpointUrl) {
      setStatus("prepared");
      return;
    }
    setStatus("pending");
    try {
      const res = await fetch(EVENT.rsvp.endpointUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...v, event: EVENT.title }),
      });
      setStatus(res.ok ? "success" : "error");
    } catch {
      setStatus("error");
    }
  }

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message);
      setCopy("copied");
    } catch {
      setCopy("failed");
    }
  }

  if (status === "success")
    return (
      <div role="status">
        <p className="disp text-4xl">Thank you, {v.name.trim()}.</p>
        <p className="mt-3">Your reply has been received.</p>
      </div>
    );

  if (status === "prepared") {
    const subject = encodeURIComponent(`RSVP: ${EVENT.title}`);
    const body = encodeURIComponent(message);
    const { contactEmail, contactPhone } = EVENT.rsvp;
    return (
      <div role="status">
        <p className="disp text-4xl">Ready, but not sent.</p>
        <p className="mt-3">
          {contactEmail || contactPhone
            ? "Send it to the hosts using one of the options below."
            : "Copy it and send it to the hosts yourself."}{" "}
          Nothing has been submitted yet.
        </p>
        <pre className="mono mt-6 overflow-x-auto border-2 border-dashed border-[#1d1b18] bg-[#fbf7ee] p-4 text-sm whitespace-pre-wrap">
          {message}
        </pre>
        <div className="mt-6 flex flex-wrap gap-4">
          {contactEmail && (
            <a className={btnSolid} href={`mailto:${contactEmail}?subject=${subject}&body=${body}`}>
              Open email draft
            </a>
          )}
          {contactPhone && (
            <a className={btnSolid} href={`sms:${contactPhone}?body=${body}`}>
              Open text message
            </a>
          )}
          <button type="button" className={btnLine} onClick={copyMessage}>
            Copy RSVP message
          </button>
          <button type="button" className={btnLine} onClick={() => setStatus("idle")}>
            Edit reply
          </button>
        </div>
        <p aria-live="polite" className="mt-3 text-sm">
          {copy === "copied" && "Copied to your clipboard. It has not been submitted."}
          {copy === "failed" && "Copying was blocked. Select the text above and copy it manually."}
        </p>
      </div>
    );
  }

  const err = (id: string, m?: string) => (
    <p id={id} className="mt-1 min-h-5 text-sm font-bold text-[#a4261a]">
      {m}
    </p>
  );
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6">
      <div>
        <label htmlFor="rsvp-name" className={label}>
          Full name
        </label>
        <input
          id="rsvp-name"
          className={field}
          autoComplete="name"
          value={v.name}
          onChange={set("name")}
          aria-invalid={!!errors.name}
          aria-describedby="rsvp-name-e"
        />
        {err("rsvp-name-e", errors.name)}
      </div>
      <div>
        <label htmlFor="rsvp-email" className={label}>
          Email
        </label>
        <input
          id="rsvp-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          className={field}
          value={v.email}
          onChange={set("email")}
          aria-invalid={!!errors.email}
          aria-describedby="rsvp-email-e"
        />
        {err("rsvp-email-e", errors.email)}
      </div>
      <fieldset aria-describedby="rsvp-att-e">
        <legend className={label}>Will you attend?</legend>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {(
            [
              ["yes", "Joyfully accept"],
              ["no", "Regretfully decline"],
            ] as const
          ).map(([val, text]) => (
            <label key={val} className="relative block cursor-pointer">
              <input
                id={`rsvp-${val}`}
                type="radio"
                name="attending"
                value={val}
                checked={v.attending === val}
                onChange={set("attending")}
                className="peer sr-only"
              />
              <span className="flex min-h-14 items-center gap-3 border-2 border-[#1d1b18] bg-[#fbf7ee] px-4 font-bold transition-colors peer-checked:bg-[#1d1b18] peer-checked:text-[#f6efe2] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-[#175a5a]">
                <span aria-hidden="true" className="size-4 border-2 border-current">
                  {v.attending === val && <span className="block size-full bg-[#e86a33]" />}
                </span>
                {text}
              </span>
            </label>
          ))}
        </div>
        {err("rsvp-att-e", errors.attending)}
      </fieldset>
      {v.attending === "yes" && (
        <div>
          <label htmlFor="rsvp-guests" className={label}>
            Number of guests, including you
          </label>
          <select id="rsvp-guests" className={field} value={v.guests} onChange={set("guests")}>
            {[1, 2, 3, 4].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
      )}
      <div>
        <label htmlFor="rsvp-message" className={label}>
          A note for us (optional)
        </label>
        <textarea id="rsvp-message" rows={3} className={field} value={v.message} onChange={set("message")} />
      </div>
      <div>
        <button type="submit" className={btnSolid} disabled={status === "pending"}>
          {status === "pending" ? "Sending..." : EVENT.rsvp.endpointUrl ? "Send reply" : "Prepare my reply"}
        </button>
      </div>
      <p role="alert" className="min-h-5 font-bold text-[#a4261a]">
        {status === "error" && "Your reply was not sent. Check your connection and try again. Your answers are still here."}
      </p>
    </form>
  );
}

function AudioToggle() {
  const ref = useRef<HTMLAudioElement | null>(null);
  const [on, setOn] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const a = ref.current;
    return () => a?.pause();
  }, []);
  const toggle = useCallback(async () => {
    const a = ref.current;
    if (!a) return;
    if (on) {
      a.pause();
      setOn(false);
      return;
    }
    try {
      await a.play();
      setOn(true);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [on]);
  return (
    <div className="fixed right-4 bottom-4 z-30">
      <audio ref={ref} src={EVENT.audioUrl} loop preload="none" onError={() => setFailed(true)} />
      <button type="button" onClick={toggle} aria-pressed={on} className={btnLine}>
        {on ? "Pause music" : "Play music"}
      </button>
      <p role="status" className="mt-1 text-right text-xs font-bold text-[#a4261a]">
        {failed ? "Audio could not play." : ""}
      </p>
    </div>
  );
}

/* ============================ Page ============================ */
const heroContainer: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } } };
const heroItem: Variants = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } };

export default function Nuvo() {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const sunY = useTransform(scrollY, [0, 900], [0, reduce ? 0 : 90]);
  const blockY = useTransform(scrollY, [0, 900], [0, reduce ? 0 : -50]);
  const [shareNote, setShareNote] = useState("");

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: EVENT.title, text: EVENT.invitationMessage, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShareNote("Link copied.");
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError")) setShareNote("Could not share. Copy the link from your address bar.");
    }
  }

  return (
    <div className="scan overflow-x-clip bg-[#f6efe2] font-[Arial,Helvetica,sans-serif] text-[17px] leading-relaxed text-[#1d1b18] selection:bg-[#d9a441]">
      <style jsx global>{`
        html {
          scroll-padding-top: 1rem;
        }
        @media (prefers-reduced-motion: no-preference) {
          html {
            scroll-behavior: smooth;
          }
        }
        .disp {
          font-family: "Arial Black", Helvetica, Arial, sans-serif;
          font-weight: 900;
          text-transform: uppercase;
          letter-spacing: -0.035em;
          line-height: 0.9;
        }
        .mono {
          font-family: ui-monospace, "Courier New", monospace;
        }
        .serif {
          font-family: Georgia, "Times New Roman", serif;
        }
        .scan {
          background-image: repeating-linear-gradient(0deg, rgba(29, 27, 24, 0.035) 0 1px, transparent 1px 3px);
        }
        .halftone {
          background-image: radial-gradient(rgba(23, 90, 90, 0.35) 1px, transparent 1.4px);
          background-size: 5px 5px;
          opacity: 0.5;
        }
        .ul {
          background: linear-gradient(currentColor, currentColor) 0 100% / 0 2px no-repeat;
          transition: background-size 0.3s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .ul:hover,
        .ul:focus-visible {
          background-size: 100% 2px;
        }
        .cue-bar {
          animation: cue 2s steps(6) infinite;
        }
        @keyframes cue {
          0% {
            transform: translateY(-6px);
            opacity: 0;
          }
          40% {
            opacity: 1;
          }
          100% {
            transform: translateY(8px);
            opacity: 0;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .cue-bar {
            animation: none;
          }
          .retro-btn {
            transition: none;
          }
        }
      `}</style>

      <a href="#main" className="sr-only z-50 bg-[#1d1b18] px-4 py-3 text-[#f6efe2] focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>

      <main id="main">
        {/* A. Retro opening */}
        <header className="relative flex min-h-svh items-center overflow-hidden border-b-2 border-[#1d1b18] px-5 py-20 sm:px-12 lg:px-20">
          <motion.div
            style={{ y: sunY }}
            aria-hidden="true"
            className="pointer-events-none absolute top-16 -right-24 w-[min(95vw,38rem)] opacity-90 sm:right-8 sm:opacity-100"
          >
            <Sun className="w-full" />
          </motion.div>
          <motion.div
            style={{ y: blockY }}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-12 left-[42%] hidden h-24 w-40 border-2 border-[#1d1b18] bg-[#175a5a] md:block"
          />
          <Dots className="absolute right-8 bottom-10 hidden size-24 text-[#1d1b18] md:block" />
          <motion.div
            variants={heroContainer}
            initial={reduce ? false : "hidden"}
            animate="show"
            className="relative mx-auto w-full max-w-6xl"
          >
            <motion.p variants={heroItem} className={`${label} inline-block border-2 border-[#1d1b18] bg-[#d9a441] px-3 py-1`}>
              You are invited
            </motion.p>
            <h1 className="disp mt-8 text-[clamp(3rem,13.5vw,12rem)]">
              <motion.span variants={heroItem} className="block">
                {EVENT.hosts[0]}
              </motion.span>
              <motion.span
                variants={heroItem}
                className="serif block py-2 text-[0.38em] font-normal tracking-normal text-[#175a5a] normal-case italic"
              >
                and
              </motion.span>
              <motion.span variants={heroItem} className="block">
                {EVENT.hosts[1]}
              </motion.span>
            </h1>
            <motion.div variants={heroItem} className="mt-10 max-w-md border-t-2 border-[#1d1b18] pt-4">
              <p className="text-xl font-bold">{EVENT.dateLabel}</p>
              <p>
                {EVENT.venue.name}, {EVENT.venue.address}
              </p>
              <a href="#invitation" className={`${btnSolid} mt-8`}>
                Read the invitation
              </a>
            </motion.div>
          </motion.div>
          <a href="#invitation" aria-label="Scroll down" className="absolute bottom-4 left-5 p-3 sm:left-12">
            <span className="cue-bar block h-10 w-3 border-2 border-[#1d1b18] bg-[#e86a33]" />
          </a>
        </header>

        {/* B. Invitation */}
        <section id="invitation" aria-labelledby="inv-h" className="scroll-mt-4 px-5 py-24 sm:px-12 sm:py-36 lg:px-20">
          <div className="mx-auto max-w-6xl">
            <SectionHead index="01" id="inv-h" title="The invitation" />
            <Reveal className="grid gap-10 md:grid-cols-12">
              <p className="disp text-[clamp(2.25rem,7vw,5.5rem)] text-[#e86a33] md:col-span-8">{openingLine}</p>
              <div className="md:col-span-4 md:pt-3">
                {restOfMessage && <p className="serif text-xl">{restOfMessage}</p>}
                <p className="mt-6 max-w-sm border-l-4 border-[#d9a441] pl-4">{EVENT.story}</p>
                <p className="mono mt-8 text-sm tracking-[0.18em] uppercase">
                  {EVENT.hosts[0]} + {EVENT.hosts[1]}
                </p>
              </div>
            </Reveal>
          </div>
        </section>

        {/* C. Details and schedule */}
        <section
          id="details"
          aria-labelledby="det-h"
          className="scroll-mt-4 border-y-2 border-[#1d1b18] bg-[#175a5a] px-5 py-24 text-[#f6efe2] sm:px-12 sm:py-32 lg:px-20"
        >
          <div className="mx-auto max-w-6xl">
            <div className="mb-12 flex items-end gap-4 border-b-2 border-[#f6efe2] pb-4">
              <span className={`${label} pb-2`}>02</span>
              <h2 id="det-h" className="disp text-[clamp(2.5rem,9vw,6.5rem)] text-[#d9a441]">
                The day
              </h2>
            </div>
            <div className="grid gap-14 md:grid-cols-[1fr_1.2fr] md:gap-20">
              <Reveal>
                <dl className="divide-y-2 divide-[#f6efe2]/40 border-y-2 border-[#f6efe2]/40">
                  {[
                    ["When", `${EVENT.dateLabel}, ${EVENT.timeLabel}`],
                    ["Where", `${EVENT.venue.name}, ${EVENT.venue.address}`],
                    ["Dress code", EVENT.dressCode],
                  ].map(([k, val]) => (
                    <div key={k} className="grid gap-1 py-5 sm:grid-cols-[7rem_1fr] sm:gap-6">
                      <dt className={`${label} pt-1 text-[#d9a441]`}>{k}</dt>
                      <dd className="text-lg">{val}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-10 flex flex-wrap gap-4">
                  <a
                    className={`${btn} bg-[#d9a441] text-[#1d1b18] shadow-[4px_4px_0_#1d1b18] hover:bg-[#f6efe2]`}
                    href={EVENT.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Get directions
                  </a>
                  <button
                    type="button"
                    onClick={downloadIcs}
                    disabled={!VALID_DATE}
                    className={`${btn} !border-[#f6efe2] bg-transparent text-[#f6efe2] shadow-[4px_4px_0_#e86a33] hover:bg-[#f6efe2] hover:text-[#1d1b18]`}
                  >
                    Add to calendar
                  </button>
                </div>
              </Reveal>
              <Reveal delay={0.1}>
                <ol className="border-t-2 border-[#f6efe2]/40">
                  {EVENT.schedule.map((s, i) => (
                    <li
                      key={s.time}
                      className="grid grid-cols-[3rem_1fr] gap-4 border-b-2 border-[#f6efe2]/40 py-5 sm:grid-cols-[3rem_8rem_1fr]"
                    >
                      <span className="mono text-sm text-[#d9a441]">{pad(i + 1)}</span>
                      <time className="mono col-start-2 text-lg font-bold sm:col-start-auto">{s.time}</time>
                      <div className="col-start-2 sm:col-start-auto">
                        <p className="text-xl font-bold">{s.title}</p>
                        <p>{s.note}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </Reveal>
            </div>
          </div>
        </section>

        {/* D. Visual memories */}
        <section id="gallery" aria-labelledby="gal-h" className="scroll-mt-4 px-5 py-24 sm:px-12 sm:py-32 lg:px-20">
          <div className="mx-auto max-w-6xl">
            <SectionHead index="03" id="gal-h" title="Memories" />
            <div className="grid gap-8 md:grid-cols-12 md:gap-10">
              {EVENT.gallery.slice(0, 4).map((p, i) => (
                <Photo key={p.src} photo={p} index={i} layout={GALLERY_LAYOUT[i] ?? GALLERY_LAYOUT[2]} />
              ))}
            </div>
          </div>
        </section>

        {/* E. RSVP */}
        <section
          id="rsvp"
          aria-labelledby="rsvp-h"
          className="scroll-mt-4 border-y-2 border-[#1d1b18] bg-[#d9a441] px-5 py-24 sm:px-12 sm:py-32 lg:px-20"
        >
          <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
            <Reveal>
              <p className={label}>04</p>
              <h2 id="rsvp-h" className="disp mt-3 text-[clamp(2.5rem,9vw,6.5rem)]">
                Will you join us?
              </h2>
              <p className="mt-6 max-w-xs text-lg font-bold">Please reply by {EVENT.rsvp.deadline}.</p>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="border-2 border-[#1d1b18] bg-[#f6efe2] p-6 shadow-[8px_8px_0_#1d1b18] sm:p-10">
                <div className="mb-8 flex items-center justify-between border-b-2 border-[#1d1b18] pb-4">
                  <p className="disp text-2xl">Reply card</p>
                  <Monogram className="size-10" />
                </div>
                <RsvpForm />
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* F. Closing */}
      <footer className="px-5 py-24 sm:px-12 sm:py-32">
        <Reveal className="mx-auto max-w-4xl text-center">
          <p className={label}>See you there</p>
          <div className="mt-8">
            <Countdown />
          </div>
          <p className="mt-10">
            {EVENT.dateLabel}, {EVENT.timeLabel}
            <br />
            {EVENT.venue.name}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <button type="button" className={btnSolid} onClick={share}>
              Share this invitation
            </button>
            <a className={btnLine} href={EVENT.directionsUrl} target="_blank" rel="noopener noreferrer">
              Get directions
            </a>
          </div>
          <p role="status" className="mt-3 min-h-6 text-sm">
            {shareNote}
          </p>
          <p className="disp mt-14 text-[clamp(1.75rem,5vw,3.5rem)] text-[#e86a33]">{EVENT.closing}</p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Monogram className="size-14" />
            <p className="serif text-xl italic">
              {EVENT.hosts[0]} and {EVENT.hosts[1]}
            </p>
          </div>
          <div aria-hidden="true" className="mx-auto mt-10 flex h-3 w-40">
            <span className="flex-1 bg-[#e86a33]" />
            <span className="flex-1 bg-[#d9a441]" />
            <span className="flex-1 bg-[#175a5a]" />
          </div>
        </Reveal>
      </footer>

      {EVENT.audioUrl && <AudioToggle />}
    </div>
  );
}
