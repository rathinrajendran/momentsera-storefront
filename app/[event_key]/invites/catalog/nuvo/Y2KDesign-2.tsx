"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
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

/* ============================ Y2K tokens ============================ */
// navy #0B0F1E | chrome #C7CDD8 | cyan #5CF2FF | violet #B49CFF | magenta #FF4FD8 | pearl #F4F6FA
const label = "mono text-xs uppercase tracking-[0.2em] text-[#C7CDD8]";
const btn =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 text-sm font-bold uppercase tracking-[0.14em] transition-[transform,filter,background-color] duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5CF2FF] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60";
const btnChrome = `${btn} chrome-btn text-[#0B0F1E]`;
const btnGlass = `${btn} border border-[#C7CDD8]/60 text-[#F4F6FA] hover:bg-white/10`;
const field =
  "mt-2 w-full rounded-lg border border-[#C7CDD8]/70 bg-[#0B0F1E]/70 px-4 py-3 text-base text-[#F4F6FA] outline-none transition-colors placeholder:text-[#C7CDD8]/70 focus:border-[#5CF2FF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5CF2FF] aria-[invalid=true]:border-[#FF9DB3]";
const ERR = "text-[#FF9DB3]";
const GALLERY_LAYOUT = [
  { span: "md:col-span-7", ratio: "aspect-[4/5]", rot: "md:-rotate-1" },
  { span: "md:col-span-5 md:mt-24", ratio: "aspect-[3/4]", rot: "" },
  { span: "md:col-span-5", ratio: "aspect-square", rot: "" },
  { span: "md:col-span-7 md:-mt-8", ratio: "aspect-[16/11]", rot: "md:rotate-1" },
];

/* ============================ SVG pieces ============================ */
function Sparkle({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" fill="currentColor">
      <path d="M12 0l2 10 10 2-10 2-2 10-2-10L0 12l10-2z" />
    </svg>
  );
}

function Monogram({ className = "" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" focusable="false" fill="none">
      <defs>
        <linearGradient id={`c${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F4F6FA" />
          <stop offset=".48" stopColor="#C7CDD8" />
          <stop offset=".52" stopColor="#7d879b" />
          <stop offset="1" stopColor="#C7CDD8" />
        </linearGradient>
        <linearGradient id={`o${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5CF2FF" />
          <stop offset=".5" stopColor="#B49CFF" />
          <stop offset="1" stopColor="#FF4FD8" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="44" stroke={`url(#c${id})`} strokeWidth="3" />
      <ellipse cx="50" cy="50" rx="46" ry="14" transform="rotate(-24 50 50)" stroke={`url(#o${id})`} strokeWidth="1.5" />
      <text
        x="50"
        y="59"
        textAnchor="middle"
        fontSize="26"
        fontWeight="700"
        fill={`url(#c${id})`}
        style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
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
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

function SectionHead({ index, name, id, title }: { index: string; name: string; id: string; title: string }) {
  return (
    <div className="mb-12">
      <p className={label}>
        {index} / {name}
      </p>
      <h2 id={id} className="disp mt-3 text-[clamp(2.5rem,9vw,6rem)] text-[#F4F6FA]">
        {title}
      </h2>
      <div aria-hidden="true" className="iri-rule mt-6" />
    </div>
  );
}

function PhotoFrame({ photo, layout, index }: { photo: Photo; layout: (typeof GALLERY_LAYOUT)[number]; index: number }) {
  const [failed, setFailed] = useState(false);
  return (
    <Reveal delay={index * 0.08} className={layout.span}>
      <figure className={`rounded-2xl bg-[linear-gradient(135deg,#F4F6FA,#7d879b_45%,#C7CDD8_60%,#B49CFF)] p-[1.5px] ${layout.rot}`}>
        <div className="rounded-[calc(1rem-1px)] bg-[#0B0F1E] p-2 sm:p-3">
          <div className={`relative overflow-hidden rounded-lg bg-[#171e38] ${layout.ratio}`}>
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
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(92,242,255,0.18),transparent_40%,rgba(255,79,216,0.16))]"
                />
              </>
            )}
          </div>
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
  return (
    <div>
      <p className="sr-only">
        The celebration begins on {EVENT.dateLabel} at {EVENT.timeLabel}.
      </p>
      <p aria-hidden="true" className="mono text-[clamp(2rem,9vw,4.5rem)] font-bold text-[#5CF2FF] tabular-nums">
        {now === null ? "---:--:--:--" : `${pad(t.d, 3)}:${pad(t.h)}:${pad(t.m)}:${pad(t.s)}`}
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
        <pre className="mono mt-6 overflow-x-auto rounded-lg border border-[#C7CDD8]/50 bg-[#0B0F1E]/70 p-4 text-sm whitespace-pre-wrap">
          {message}
        </pre>
        <div className="mt-6 flex flex-wrap gap-3">
          {contactEmail && (
            <a className={btnChrome} href={`mailto:${contactEmail}?subject=${subject}&body=${body}`}>
              Open email draft
            </a>
          )}
          {contactPhone && (
            <a className={btnChrome} href={`sms:${contactPhone}?body=${body}`}>
              Open text message
            </a>
          )}
          <button type="button" className={btnGlass} onClick={copyMessage}>
            Copy RSVP message
          </button>
          <button type="button" className={btnGlass} onClick={() => setStatus("idle")}>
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
    <p id={id} className={`mt-1 min-h-5 text-sm font-bold ${ERR}`}>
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
              <span className="flex min-h-14 items-center gap-3 rounded-full border border-[#C7CDD8]/70 bg-[#0B0F1E]/70 px-5 font-bold transition-colors peer-checked:border-transparent peer-checked:bg-[linear-gradient(90deg,#5CF2FF,#B49CFF)] peer-checked:text-[#0B0F1E] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-[#5CF2FF]">
                <span aria-hidden="true" className="flex size-4 items-center justify-center rounded-full border-2 border-current">
                  {v.attending === val && <span className="size-1.5 rounded-full bg-current" />}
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
        <button type="submit" className={btnChrome} disabled={status === "pending"}>
          {status === "pending" ? "Sending..." : EVENT.rsvp.endpointUrl ? "Send reply" : "Prepare my reply"}
        </button>
      </div>
      <p role="alert" className={`min-h-5 font-bold ${ERR}`}>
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
      <button type="button" onClick={toggle} aria-pressed={on} className={`${btnGlass} bg-[#0B0F1E]`}>
        {on ? "Pause music" : "Play music"}
      </button>
      <p role="status" className={`mt-1 text-right text-xs font-bold ${ERR}`}>
        {failed ? "Audio could not play." : ""}
      </p>
    </div>
  );
}

/* ============================ Page ============================ */
const heroContainer: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } } };
const heroItem: Variants = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } } };

export default function Nuvo() {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const bubbleY = useTransform(scrollY, [0, 900], [0, reduce ? 0 : -80]);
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
    <div className="scan overflow-x-clip bg-[#0B0F1E] font-[Arial,Helvetica,sans-serif] text-[17px] leading-relaxed text-[#F4F6FA] selection:bg-[#B49CFF]/50">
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
          font-family: Arial, Helvetica, sans-serif;
          font-weight: 800;
          letter-spacing: -0.045em;
          line-height: 0.92;
        }
        .mono {
          font-family: ui-monospace, "Courier New", monospace;
        }
        .serif {
          font-family: Georgia, "Times New Roman", serif;
        }
        .scan {
          background-image: repeating-linear-gradient(0deg, rgba(199, 205, 216, 0.03) 0 1px, transparent 1px 4px);
        }
        .chrome-text {
          background: linear-gradient(180deg, #f4f6fa 0%, #c7cdd8 38%, #7d879b 50%, #c7cdd8 62%, #f4f6fa 100%);
          background-size: 100% 100%;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          padding-bottom: 0.06em;
        }
        .shimmer {
          background: linear-gradient(100deg, #c7cdd8 0%, #f4f6fa 20%, #7d879b 38%, #c7cdd8 50%, #f4f6fa 70%, #c7cdd8 100%);
          background-size: 220% 100%;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          animation: shimmer 7s linear infinite;
        }
        .chrome-btn {
          background: linear-gradient(180deg, #f4f6fa 0%, #c7cdd8 48%, #98a1b4 52%, #c7cdd8 100%);
          box-shadow:
            inset 0 1px 0 #fff,
            0 0 0 1px rgba(244, 246, 250, 0.4);
        }
        .chrome-btn:hover {
          filter: brightness(1.08);
        }
        .iri-rule {
          height: 2px;
          width: min(100%, 22rem);
          background: linear-gradient(90deg, #5cf2ff, #b49cff, #ff4fd8);
          border-radius: 2px;
        }
        .bubble {
          border-radius: 50%;
          background: radial-gradient(
            circle at 30% 28%,
            rgba(244, 246, 250, 0.55),
            rgba(180, 156, 255, 0.22) 38%,
            rgba(92, 242, 255, 0.1) 70%,
            transparent
          );
          border: 1px solid rgba(199, 205, 216, 0.35);
          animation: floaty 12s ease-in-out infinite alternate;
        }
        .ul {
          background: linear-gradient(currentColor, currentColor) 0 100% / 0 1px no-repeat;
          transition: background-size 0.3s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .ul:hover,
        .ul:focus-visible {
          background-size: 100% 1px;
        }
        .cue-bar {
          animation: cue 2.2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }
        @keyframes shimmer {
          to {
            background-position: -220% 0;
          }
        }
        @keyframes floaty {
          from {
            transform: translate3d(0, 0, 0);
          }
          to {
            transform: translate3d(14px, -22px, 0);
          }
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
          .shimmer {
            animation: none;
          }
          .bubble {
            animation: none;
          }
          .cue-bar {
            animation: none;
          }
        }
      `}</style>

      <a href="#main" className="sr-only z-50 bg-[#F4F6FA] px-4 py-3 text-[#0B0F1E] focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>

      <main id="main">
        {/* A. Millennium opening */}
        <header className="relative flex min-h-svh items-center overflow-hidden px-5 py-20 sm:px-12 lg:px-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_70%_20%,rgba(180,156,255,0.28),transparent_70%)]"
          />
          <motion.div style={{ y: bubbleY }} aria-hidden="true" className="pointer-events-none absolute top-24 -right-16 sm:right-[8%]">
            <div className="bubble size-56 sm:size-80" />
          </motion.div>
          <div
            aria-hidden="true"
            className="bubble pointer-events-none absolute bottom-24 left-[55%] hidden size-20 md:block"
            style={{ animationDelay: "-4s" }}
          />
          <Sparkle className="absolute top-28 left-[12%] hidden size-5 text-[#5CF2FF] sm:block" />
          <Sparkle className="absolute right-[14%] bottom-32 hidden size-4 text-[#FF4FD8] sm:block" />
          <motion.div
            variants={heroContainer}
            initial={reduce ? false : "hidden"}
            animate="show"
            className="relative mx-auto w-full max-w-6xl"
          >
            <motion.p variants={heroItem} className={`${label} text-[#5CF2FF]`}>
              INCOMING INVITATION
            </motion.p>
            <h1 className="disp mt-8 text-[clamp(3.25rem,14vw,12rem)]">
              <motion.span variants={heroItem} className="shimmer block">
                {EVENT.hosts[0]}
              </motion.span>
              <motion.span variants={heroItem} className="serif block py-1 text-[0.32em] font-normal tracking-normal text-[#B49CFF] italic">
                and
              </motion.span>
              <motion.span variants={heroItem} className="shimmer block">
                {EVENT.hosts[1]}
              </motion.span>
            </h1>
            <motion.div variants={heroItem} className="mt-10 max-w-md">
              <p className="text-lg">You are invited</p>
              <p className="mono mt-4 text-sm tracking-[0.16em] text-[#C7CDD8] uppercase">{EVENT.dateLabel}</p>
              <p className="text-[#F4F6FA]">
                {EVENT.venue.name}, {EVENT.venue.address}
              </p>
              <a href="#invitation" className={`${btnChrome} mt-8`}>
                Open transmission
              </a>
            </motion.div>
          </motion.div>
          <a href="#invitation" aria-label="Scroll down" className="absolute bottom-4 left-5 p-3 sm:left-12">
            <span className="cue-bar block h-10 w-3 rounded-full border border-[#C7CDD8] bg-[#5CF2FF]/60" />
          </a>
        </header>

        {/* B. Invitation transmission */}
        <section id="invitation" aria-labelledby="inv-h" className="scroll-mt-4 px-5 py-24 sm:px-12 sm:py-36 lg:px-20">
          <div className="mx-auto max-w-6xl">
            <SectionHead index="01" name="MESSAGE" id="inv-h" title="Transmission" />
            <Reveal className="grid gap-10 md:grid-cols-12">
              <p className="text-[clamp(1.75rem,4.2vw,3.25rem)] leading-[1.2] md:col-span-8">{EVENT.invitationMessage}</p>
              <div className="md:col-span-4 md:pt-2">
                <p className="max-w-sm border-l border-[#B49CFF] pl-4 text-[#C7CDD8]">{EVENT.story}</p>
                <p className="chrome-text mt-8 text-2xl font-bold">
                  {EVENT.hosts[0]} and {EVENT.hosts[1]}
                </p>
                <Sparkle className="mt-3 size-4 text-[#FF4FD8]" />
              </div>
            </Reveal>
          </div>
        </section>

        {/* C. Event coordinates */}
        <section
          id="details"
          aria-labelledby="det-h"
          className="scroll-mt-4 border-y border-[#C7CDD8]/25 px-5 py-24 sm:px-12 sm:py-32 lg:px-20"
        >
          <div className="mx-auto max-w-6xl">
            <SectionHead index="02" name="COORDINATES" id="det-h" title="The day" />
            <div className="grid gap-14 md:grid-cols-[1fr_1.2fr] md:gap-20">
              <Reveal>
                <dl className="divide-y divide-[#C7CDD8]/25 border-y border-[#C7CDD8]/25">
                  {[
                    ["DATE", EVENT.dateLabel],
                    ["TIME", EVENT.timeLabel],
                    ["LOCATION", `${EVENT.venue.name}, ${EVENT.venue.address}`],
                    ["DRESS CODE", EVENT.dressCode],
                  ].map(([k, val]) => (
                    <div key={k} className="grid gap-1 py-5 sm:grid-cols-[8rem_1fr] sm:gap-6">
                      <dt className={`${label} pt-1 text-[#5CF2FF]`}>{k}</dt>
                      <dd className="text-lg">{val}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-10 flex flex-wrap gap-3">
                  <a className={btnChrome} href={EVENT.directionsUrl} target="_blank" rel="noopener noreferrer">
                    Get directions
                  </a>
                  <button type="button" onClick={downloadIcs} disabled={!VALID_DATE} className={btnGlass}>
                    Add to calendar
                  </button>
                </div>
              </Reveal>
              <Reveal delay={0.1}>
                <ol className="border-t border-[#C7CDD8]/25">
                  {EVENT.schedule.map((s, i) => (
                    <li
                      key={s.time}
                      className="grid grid-cols-[2.5rem_1fr] gap-4 border-b border-[#C7CDD8]/25 py-5 sm:grid-cols-[2.5rem_8rem_1fr]"
                    >
                      <span className="mono text-sm text-[#B49CFF]">{pad(i + 1)}</span>
                      <time className="mono col-start-2 text-lg font-bold text-[#5CF2FF] sm:col-start-auto">{s.time}</time>
                      <div className="col-start-2 sm:col-start-auto">
                        <p className="text-xl font-bold">{s.title}</p>
                        <p className="text-[#C7CDD8]">{s.note}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </Reveal>
            </div>
          </div>
        </section>

        {/* D. Visual archive */}
        <section id="gallery" aria-labelledby="gal-h" className="scroll-mt-4 px-5 py-24 sm:px-12 sm:py-32 lg:px-20">
          <div className="mx-auto max-w-6xl">
            <SectionHead index="03" name="ARCHIVE" id="gal-h" title="Visual archive" />
            <div className="grid gap-8 md:grid-cols-12 md:gap-10">
              {EVENT.gallery.slice(0, 4).map((p, i) => (
                <PhotoFrame key={p.src} photo={p} index={i} layout={GALLERY_LAYOUT[i] ?? GALLERY_LAYOUT[2]} />
              ))}
            </div>
          </div>
        </section>

        {/* E. RSVP */}
        <section
          id="rsvp"
          aria-labelledby="rsvp-h"
          className="scroll-mt-4 border-t border-[#C7CDD8]/25 px-5 py-24 sm:px-12 sm:py-32 lg:px-20"
        >
          <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
            <Reveal>
              <p className={label}>04 / RESPONSE</p>
              <h2 id="rsvp-h" className="disp mt-3 text-[clamp(2.5rem,9vw,6rem)]">
                Will you join us?
              </h2>
              <div aria-hidden="true" className="iri-rule mt-6" />
              <p className="mt-6 max-w-xs text-lg">Please reply by {EVENT.rsvp.deadline}.</p>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="rounded-2xl border border-[#C7CDD8]/40 bg-white/[0.06] p-6 shadow-[inset_0_1px_0_rgba(244,246,250,0.35)] sm:p-10">
                <div className="mb-8 flex items-center justify-between border-b border-[#C7CDD8]/25 pb-4">
                  <p className={label}>Reply panel</p>
                  <Monogram className="size-10" />
                </div>
                <RsvpForm />
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* F. Closing signal */}
      <footer className="px-5 py-24 sm:px-12 sm:py-32">
        <Reveal className="mx-auto max-w-4xl text-center">
          <p className={label}>05 / SIGNAL</p>
          <div className="mt-8">
            <Countdown />
          </div>
          <p className="mt-10">
            {EVENT.dateLabel}, {EVENT.timeLabel}
            <br />
            {EVENT.venue.name}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button type="button" className={btnChrome} onClick={share}>
              Share this invitation
            </button>
            <a className={btnGlass} href={EVENT.directionsUrl} target="_blank" rel="noopener noreferrer">
              Get directions
            </a>
          </div>
          <p role="status" className="mt-3 min-h-6 text-sm">
            {shareNote}
          </p>
          <p className="disp chrome-text mt-14 text-[clamp(1.75rem,5vw,3.5rem)]">{EVENT.closing}</p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Monogram className="size-16" />
            <p className="serif text-xl italic">
              {EVENT.hosts[0]} and {EVENT.hosts[1]}
            </p>
          </div>
        </Reveal>
      </footer>

      {EVENT.audioUrl && <AudioToggle />}
    </div>
  );
}
