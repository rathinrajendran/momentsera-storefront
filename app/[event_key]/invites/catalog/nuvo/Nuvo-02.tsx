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
const SERIF = "serif-display";
const START = new Date(EVENT.startISO).getTime();
const END = new Date(EVENT.endISO).getTime();
const VALID_DATE = !Number.isNaN(START) && !Number.isNaN(END);
const initials = `${EVENT.hosts[0][0]}${EVENT.hosts[1][0]}`;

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
  return {
    Days: Math.floor(d / 864e5),
    Hours: Math.floor(d / 36e5) % 24,
    Minutes: Math.floor(d / 6e4) % 60,
    Seconds: Math.floor(d / 1e3) % 60,
  };
}

/* ============================ Styling tokens ============================ */
const btn =
  "inline-flex min-h-12 items-center justify-center gap-2 px-7 text-[15px] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#86672a] disabled:cursor-not-allowed disabled:opacity-60";
const btnSolid = `${btn} bg-[#1d1b17] text-[#f6f1e7] hover:bg-[#86672a]`;
const btnLine = `${btn} border border-[#1d1b17]/70 text-[#1d1b17] hover:bg-[#1d1b17] hover:text-[#f6f1e7]`;
const input =
  "mt-2 w-full border-0 border-b border-[#1d1b17]/40 bg-transparent px-0 py-3 text-base text-[#1d1b17] outline-none transition-colors placeholder:text-[#6b665b] focus:border-[#86672a] focus-visible:border-[#86672a] aria-[invalid=true]:border-[#9b2c1f]";
const GALLERY_LAYOUT = [
  "md:col-span-7 aspect-[4/5]",
  "md:col-span-5 md:mt-28 aspect-[3/4]",
  "md:col-span-5 aspect-square",
  "md:col-span-7 md:-mt-10 aspect-[16/11]",
];

/* ============================ SVG pieces ============================ */
function Fern({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 400" className={className} fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true" focusable="false">
      <path d="M60 396C57 300 63 200 60 14" />
      {Array.from({ length: 8 }, (_, i) => {
        const y = 360 - i * 42;
        const s = 1 - i * 0.09;
        return (
          <g key={i} fill="currentColor" fillOpacity="0.12">
            <ellipse cx={60 - 24 * s} cy={y} rx={24 * s} ry={7 * s} transform={`rotate(-26 ${60 - 24 * s} ${y})`} />
            <ellipse cx={60 + 24 * s} cy={y - 14} rx={24 * s} ry={7 * s} transform={`rotate(26 ${60 + 24 * s} ${y - 14})`} />
          </g>
        );
      })}
    </svg>
  );
}

function Rule({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 12"
      className={`h-3 w-40 text-[#b9995a] ${className}`}
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M0 6H64M96 6H160" strokeWidth="0.8" />
      <path d="M80 1L85 6L80 11L75 6Z" strokeWidth="0.8" />
    </svg>
  );
}

function Monogram({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" stroke="currentColor" aria-hidden="true" focusable="false">
      <circle cx="50" cy="50" r="46" strokeWidth="0.8" />
      <circle cx="50" cy="50" r="41" strokeWidth="0.4" />
      <text
        x="50"
        y="58"
        textAnchor="middle"
        fontSize="26"
        fill="currentColor"
        stroke="none"
        style={{ fontFamily: "Georgia, serif", fontStyle: "italic" }}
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
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -80px 0px" }}
      transition={{ duration: 0.85, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

function GalleryImage({ photo, className, index }: { photo: Photo; className: string; index: number }) {
  const [failed, setFailed] = useState(false);
  const reduce = useReducedMotion();
  return (
    <Reveal delay={index * 0.08} className={`relative overflow-hidden bg-[#e7dfcd] ${className}`}>
      {failed ? (
        <div role="img" aria-label={photo.alt} className="flex h-full w-full items-center justify-center text-[#86672a]">
          <Monogram className="h-24 w-24" />
        </div>
      ) : (
        <motion.img
          src={photo.src}
          alt={photo.alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
          initial={reduce ? false : { scale: 1.08 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.4, ease: EASE }}
        />
      )}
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
  if (now !== null && now >= START) return <p className={`${SERIF} text-4xl sm:text-6xl`}>The celebration has begun.</p>;
  const left = timeLeft(now === null ? 0 : START - now);
  return (
    <div>
      <p className="sr-only">
        The celebration begins on {EVENT.dateLabel} at {EVENT.timeLabel}.
      </p>
      <dl aria-hidden="true" className="flex justify-center gap-5 sm:gap-12">
        {Object.entries(left).map(([label, v]) => (
          <div key={label} className="flex min-w-14 flex-col-reverse">
            <dt className="text-sm text-[#5f5a4f]">{label}</dt>
            <dd className={`${SERIF} text-5xl tabular-nums sm:text-7xl`}>{now === null ? "--" : String(v).padStart(2, "0")}</dd>
          </div>
        ))}
      </dl>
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
        <p className={`${SERIF} text-4xl`}>Thank you, {v.name.trim()}.</p>
        <p className="mt-3 text-[#4a463d]">Your reply has been received.</p>
      </div>
    );

  if (status === "prepared") {
    const subject = encodeURIComponent(`RSVP: ${EVENT.title}`);
    const body = encodeURIComponent(message);
    const { contactEmail, contactPhone } = EVENT.rsvp;
    return (
      <div role="status">
        <p className={`${SERIF} text-4xl`}>Your reply is ready, but not sent.</p>
        <p className="mt-3 text-[#4a463d]">
          {contactEmail || contactPhone
            ? "Send it to the hosts using one of the options below."
            : "Copy it and send it to the hosts yourself."}{" "}
          Nothing has been submitted yet.
        </p>
        <pre className="mt-6 overflow-x-auto border-l border-[#b9995a] pl-4 text-sm whitespace-pre-wrap text-[#1d1b17]">{message}</pre>
        <div className="mt-6 flex flex-wrap gap-3">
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
        <p aria-live="polite" className="mt-3 text-sm text-[#4a463d]">
          {copy === "copied" && "Copied to your clipboard. It has not been submitted."}
          {copy === "failed" && "Copying was blocked. Select the text above and copy it manually."}
        </p>
      </div>
    );
  }

  const err = (id: string, m?: string) => (
    <p id={id} className="mt-1 min-h-5 text-sm text-[#9b2c1f]">
      {m}
    </p>
  );
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6">
      <div>
        <label htmlFor="rsvp-name">Full name</label>
        <input
          id="rsvp-name"
          className={input}
          autoComplete="name"
          value={v.name}
          onChange={set("name")}
          aria-invalid={!!errors.name}
          aria-describedby="rsvp-name-e"
        />
        {err("rsvp-name-e", errors.name)}
      </div>
      <div>
        <label htmlFor="rsvp-email">Email</label>
        <input
          id="rsvp-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          className={input}
          value={v.email}
          onChange={set("email")}
          aria-invalid={!!errors.email}
          aria-describedby="rsvp-email-e"
        />
        {err("rsvp-email-e", errors.email)}
      </div>
      <fieldset aria-describedby="rsvp-att-e">
        <legend>Will you attend?</legend>
        <div className="mt-3 flex flex-wrap gap-6">
          {(
            [
              ["yes", "Joyfully accept"],
              ["no", "Regretfully decline"],
            ] as const
          ).map(([val, label]) => (
            <label key={val} className="flex min-h-11 items-center gap-3">
              <input
                id={`rsvp-${val}`}
                type="radio"
                name="attending"
                value={val}
                checked={v.attending === val}
                onChange={set("attending")}
                className="size-5 accent-[#1d1b17]"
              />
              {label}
            </label>
          ))}
        </div>
        {err("rsvp-att-e", errors.attending)}
      </fieldset>
      {v.attending === "yes" && (
        <div>
          <label htmlFor="rsvp-guests">Number of guests, including you</label>
          <select id="rsvp-guests" className={input} value={v.guests} onChange={set("guests")}>
            {[1, 2, 3, 4].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
      )}
      <div>
        <label htmlFor="rsvp-message">A note for us (optional)</label>
        <textarea id="rsvp-message" rows={3} className={input} value={v.message} onChange={set("message")} />
      </div>
      <div>
        <button type="submit" className={btnSolid} disabled={status === "pending"}>
          {status === "pending" ? "Sending..." : EVENT.rsvp.endpointUrl ? "Send reply" : "Prepare my reply"}
        </button>
      </div>
      <p role="alert" className="min-h-5 text-[#9b2c1f]">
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
      <button type="button" onClick={toggle} aria-pressed={on} className={`${btnLine} bg-[#f6f1e7]`}>
        {on ? "Pause music" : "Play music"}
      </button>
      <p role="status" className="mt-1 text-right text-xs text-[#9b2c1f]">
        {failed ? "Audio could not play." : ""}
      </p>
    </div>
  );
}

/* ============================ Page ============================ */
const heroContainer: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.14, delayChildren: 0.15 } } };
const heroItem: Variants = { hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } } };

export default function Nuvo() {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const fernY = useTransform(scrollY, [0, 900], [0, reduce ? 0 : -70]);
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
    <div className="bg-[#f6f1e7] font-sans text-[17px] leading-relaxed text-[#1d1b17] selection:bg-[#c9ad6f]/40">
      <style jsx global>{`
        html {
          scroll-padding-top: 1rem;
        }
        @media (prefers-reduced-motion: no-preference) {
          html {
            scroll-behavior: smooth;
          }
        }
        .${SERIF} {
          font-family: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif;
          font-weight: 400;
          letter-spacing: -0.015em;
          line-height: 1;
        }
        .cue-line {
          animation: cue 2.4s cubic-bezier(0.22, 1, 0.36, 1) infinite;
          transform-origin: top;
        }
        @keyframes cue {
          0% {
            transform: scaleY(0);
          }
          50% {
            transform: scaleY(1);
          }
          100% {
            transform: scaleY(1);
            opacity: 0;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .cue-line {
            animation: none;
          }
        }
      `}</style>

      <a href="#main" className="sr-only z-50 bg-[#1d1b17] px-4 py-3 text-[#f6f1e7] focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>

      <main id="main">
        {/* A. Hero */}
        <header className="relative flex min-h-svh items-center overflow-hidden px-6 py-20 sm:px-12 lg:px-20">
          <motion.div
            style={{ y: fernY }}
            className="pointer-events-none absolute top-0 -right-6 hidden h-[110%] text-[#86672a] sm:block md:right-10"
          >
            <Fern className="h-full w-auto opacity-60" />
          </motion.div>
          <motion.div
            variants={heroContainer}
            initial={reduce ? false : "hidden"}
            animate="show"
            className="relative mx-auto w-full max-w-6xl"
          >
            <motion.div variants={heroItem} className="flex items-center gap-4 text-[#86672a]">
              <Monogram className="size-14" />
              <p>You are invited</p>
            </motion.div>
            <h1 className={`${SERIF} mt-10 text-[clamp(4.25rem,17vw,14rem)]`}>
              <motion.span variants={heroItem} className="block">
                {EVENT.hosts[0]}
              </motion.span>
              <motion.span variants={heroItem} className="block pl-[0.6em] text-[#86672a] italic">
                and {EVENT.hosts[1]}
              </motion.span>
            </h1>
            <motion.div variants={heroItem} className="mt-10 max-w-md">
              <Rule />
              <p className={`${SERIF} mt-5 text-3xl`}>{EVENT.dateLabel}</p>
              <p className="mt-2 text-[#4a463d]">
                {EVENT.venue.name}, {EVENT.venue.address}
              </p>
              <a href="#invitation" className={`${btnSolid} mt-8`}>
                Discover the celebration
              </a>
            </motion.div>
          </motion.div>
          <a href="#invitation" aria-label="Scroll down" className="absolute bottom-6 left-1/2 -translate-x-1/2 p-3">
            <span className="cue-line block h-12 w-px bg-[#86672a]" />
          </a>
        </header>

        {/* B. Invitation */}
        <section id="invitation" aria-labelledby="inv-h" className="scroll-mt-4 px-6 py-28 sm:px-12 sm:py-40 lg:px-20">
          <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-12">
            <Reveal className="md:col-span-3">
              <h2 id="inv-h" className="text-[#86672a]">
                With love, to you
              </h2>
            </Reveal>
            <Reveal delay={0.1} className="md:col-span-9">
              <p className={`${SERIF} text-[clamp(2rem,5vw,4rem)] !leading-[1.12]`}>{EVENT.invitationMessage}</p>
              <p className="mt-8 max-w-lg text-[#4a463d]">{EVENT.story}</p>
            </Reveal>
          </div>
        </section>

        {/* C. Details and schedule */}
        <section id="details" aria-labelledby="det-h" className="scroll-mt-4 bg-[#ece4d2] px-6 py-24 sm:px-12 sm:py-32 lg:px-20">
          <div className="mx-auto grid max-w-6xl gap-16 md:grid-cols-[1fr_1.2fr] md:gap-24">
            <Reveal>
              <h2 id="det-h" className={`${SERIF} text-6xl sm:text-8xl`}>
                The day
              </h2>
              <dl className="mt-10 space-y-6">
                <div>
                  <dt className="text-[#86672a]">When</dt>
                  <dd>
                    {EVENT.dateLabel}, {EVENT.timeLabel}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#86672a]">Where</dt>
                  <dd>
                    {EVENT.venue.name}
                    <br />
                    {EVENT.venue.address}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#86672a]">What to wear</dt>
                  <dd>{EVENT.dressCode}</dd>
                </div>
              </dl>
              <div className="mt-10 flex flex-wrap gap-3">
                <a className={btnSolid} href={EVENT.directionsUrl} target="_blank" rel="noopener noreferrer">
                  Get directions
                </a>
                <button type="button" className={btnLine} onClick={downloadIcs} disabled={!VALID_DATE}>
                  Add to calendar
                </button>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <ol className="relative border-l border-[#b9995a]/70 pl-8">
                {EVENT.schedule.map((s) => (
                  <li key={s.time} className="relative pb-10 last:pb-0">
                    <span
                      aria-hidden="true"
                      className="absolute top-2 -left-[2.4rem] size-3 rotate-45 border border-[#86672a] bg-[#ece4d2]"
                    />
                    <time className={`${SERIF} text-3xl text-[#86672a]`}>{s.time}</time>
                    <p className="mt-1 text-xl">{s.title}</p>
                    <p className="text-[#4a463d]">{s.note}</p>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
        </section>

        {/* D. Gallery */}
        <section id="gallery" aria-labelledby="gal-h" className="scroll-mt-4 px-6 py-24 sm:px-12 sm:py-32 lg:px-20">
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <h2 id="gal-h" className={`${SERIF} mb-12 text-6xl sm:text-8xl`}>
                Moments
              </h2>
            </Reveal>
            <div className="grid gap-4 md:grid-cols-12 md:gap-6">
              {EVENT.gallery.slice(0, 4).map((p, i) => (
                <GalleryImage key={p.src} photo={p} index={i} className={GALLERY_LAYOUT[i] ?? "aspect-[4/3] md:col-span-6"} />
              ))}
            </div>
          </div>
        </section>

        {/* E. RSVP */}
        <section id="rsvp" aria-labelledby="rsvp-h" className="scroll-mt-4 bg-[#ece4d2] px-6 py-24 sm:px-12 sm:py-32 lg:px-20">
          <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-[1fr_1fr] md:gap-24">
            <Reveal>
              <h2 id="rsvp-h" className={`${SERIF} text-6xl sm:text-8xl`}>
                Will you join us?
              </h2>
              <p className="mt-6 max-w-sm text-[#4a463d]">Please reply by {EVENT.rsvp.deadline}.</p>
            </Reveal>
            <Reveal delay={0.1}>
              <RsvpForm />
            </Reveal>
          </div>
        </section>
      </main>

      {/* F. Closing */}
      <footer className="px-6 py-28 text-center sm:px-12">
        <Reveal>
          <Rule className="mx-auto" />
          <h2 className={`${SERIF} mt-8 text-5xl sm:text-7xl`}>Until then</h2>
          <div className="mt-12">
            <Countdown />
          </div>
          <p className="mt-10 text-[#4a463d]">
            {EVENT.dateLabel}, {EVENT.timeLabel}
            <br />
            {EVENT.venue.name}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button type="button" className={btnSolid} onClick={share}>
              Share this invitation
            </button>
            <a className={btnLine} href={EVENT.directionsUrl} target="_blank" rel="noopener noreferrer">
              Get directions
            </a>
          </div>
          <p role="status" className="mt-3 min-h-6 text-sm text-[#4a463d]">
            {shareNote}
          </p>
          <p className={`${SERIF} mt-12 text-3xl`}>{EVENT.closing}</p>
          <Monogram className="mx-auto mt-10 size-16 text-[#86672a]" />
          <p className="mt-3 text-sm text-[#4a463d]">
            {EVENT.hosts[0]} and {EVENT.hosts[1]}
          </p>
        </Reveal>
      </footer>

      {EVENT.audioUrl && <AudioToggle />}
    </div>
  );
}
