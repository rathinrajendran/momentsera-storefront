"use client";

import * as React from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";

const EVENT = {
  couple: ["Alina", "Daniel"],
  eyebrow: "Together with great joy we invite you to the wedding of",
  date: "12 September 2026",
  dateISO: "2026-09-12T16:00:00+02:00",
  rsvpDeadline: "1 July 2026",
  rsvpDeadlineISO: "2026-07-01T23:59:59+02:00",
  location: "Lake Como, Italy",
  primaryAction: "You're invited",
  quickFacts: [
    { label: "The Date", value: "12 September 2026", icon: "calendar" },
    { label: "The Venue", value: "Lake Como, Italy", icon: "location" },
    { label: "Good Company", value: "Family & Friends", icon: "people" },
    { label: "A Brighter Tomorrow", value: "", icon: "sunrise" },
  ],
  dayTitle: "A celebration filled with love",
  schedule: [
    {
      time: "4:00 PM",
      title: "Ceremony",
      place: "Villa del Balbianello",
    },
    {
      time: "5:00 PM",
      title: "Cocktail Hour",
      place: "On the Terrace",
    },
    {
      time: "7:00 PM",
      title: "Dinner",
      place: "By the Lake",
    },
    {
      time: "9:00 PM",
      title: "Dancing",
      place: "Under the Stars",
    },
  ],
  dressCode: "Garden Elegance",
  dressDescription: "Soft tones, natural textures, and a touch of Italian romance.",
  dressKeywords: ["Elegant", "Refined", "Breathable", "Romantic"],
  dressButton: "See guidelines",
  rsvpTitle: "Kindly reply by 1 July 2026",
  rsvpCopy: "We can't wait to celebrate with you.",
  rsvpButton: "Send your RSVP",
  taglines: ["Same Hearts, Brighter Places", "Good People, Brighter Days", "A more beautiful tomorrow together"],
  signoff: "Alina & Daniel",
  signoffDate: "12.09.2026",
  rsvpUrl: "",
  contactEmail: "",
  images: {
    lake: {
      src: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=2400&q=88",
      alt: "Italian lakeside landscape with mountains and villas",
    },
    terrace: {
      src: "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1800&q=85",
      alt: "Romantic Italian terrace setting overlooking a landscape",
    },
    orchids: {
      src: "https://images.unsplash.com/photo-1566907225472-514a3d2e4c4a?auto=format&fit=crop&w=1000&q=85",
      alt: "Pale orchid flowers in soft natural light",
    },
  },
};

type Attendance = "yes" | "no";

type RSVPForm = {
  name: string;
  email: string;
  attendance: Attendance;
  guests: number;
  message: string;
};

type ChapterId = "arrival" | "promise" | "the-day" | "garden" | "reply" | "closing";

const CHAPTERS: { id: ChapterId; label: string }[] = [
  { id: "arrival", label: "Arrival" },
  { id: "promise", label: "The Promise" },
  { id: "the-day", label: "The Day" },
  { id: "garden", label: "Garden Elegance" },
  { id: "reply", label: "Reply" },
  { id: "closing", label: "Closing" },
];

function Icon({ name, className = "" }: { name: string; className?: string }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.35,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" className={className} {...common}>
      {name === "calendar" && (
        <>
          <rect x="7" y="10" width="26" height="23" rx="1" />
          <path d="M13 6v8M27 6v8M7 17h26M13 23h4m5 0h4m-13 5h4" />
        </>
      )}
      {name === "location" && (
        <>
          <path d="M20 35s11-11.1 11-20A11 11 0 0 0 9 15c0 8.9 11 20 11 20Z" />
          <circle cx="20" cy="15" r="3.5" />
        </>
      )}
      {name === "people" && (
        <>
          <circle cx="15" cy="14" r="5" />
          <circle cx="27" cy="16" r="4" />
          <path d="M5 33c.6-6 4.3-9 10-9s9.4 3 10 9M24 25c5.8-.7 9.8 2.2 10.5 7" />
        </>
      )}
      {name === "sunrise" && (
        <>
          <path d="M5 29h30M9 34h22M12 25a8 8 0 0 1 16 0M20 5v7M7 12l5 5m21-5-5 5M4 21h5m22 0h5" />
        </>
      )}
    </svg>
  );
}

function MoonMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" fill="none" className="moon-mark">
      <path d="M31.8 7.3A18.4 18.4 0 1 0 40.7 31 16.2 16.2 0 0 1 31.8 7.3Z" stroke="currentColor" strokeWidth="1.2" />
      <path d="M7 24h34M24 7v34" stroke="currentColor" strokeWidth=".5" opacity=".35" />
    </svg>
  );
}

function Orchid({ className = "", flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 180 230" fill="none" className={className} style={{ transform: flip ? "scaleX(-1)" : undefined }}>
      <path d="M90 222c-5-42-2-80 6-118" stroke="#8FA38A" strokeWidth="1.5" />
      <path d="M94 167c-31-7-43-23-47-43 25 2 43 14 47 43Z" fill="#8FA38A" fillOpacity=".22" stroke="#8FA38A" strokeWidth="1" />
      <path d="M92 190c24-17 42-18 57-10-12 19-31 26-57 10Z" fill="#8FA38A" fillOpacity=".2" stroke="#8FA38A" strokeWidth="1" />
      <path
        d="M96 104c-30-7-37-33-18-48 9-8 20-5 18 8 4-23 26-24 32-7 6 18-9 36-32 47Z"
        fill="#D9A5B3"
        fillOpacity=".35"
        stroke="#D9A5B3"
        strokeWidth="1.1"
      />
      <path
        d="M96 105c-20-4-42-15-38-34 3-13 17-17 28-6-7-20 8-32 22-24 18 10 8 44-12 64Z"
        fill="#D9A5B3"
        fillOpacity=".23"
        stroke="#D9A5B3"
        strokeWidth="1"
      />
      <path d="M96 105c16-24 38-28 46-12 8 16-9 30-46 12Z" fill="#D9A5B3" fillOpacity=".28" stroke="#D9A5B3" strokeWidth="1" />
      <path d="M96 105c-9 13-7 28 3 30 12 2 18-14 10-27" fill="#D9A5B3" fillOpacity=".45" stroke="#D9A5B3" strokeWidth="1" />
      <circle cx="98" cy="105" r="5" fill="#C8A96A" />
      <path d="M100 98c5-7 12-8 16-4" stroke="#D9A5B3" strokeWidth="1" />
    </svg>
  );
}

function MountainLakeSilhouette() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="lake-silhouette">
      <defs>
        <linearGradient id="lake-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#172333" />
          <stop offset=".55" stopColor="#273341" />
          <stop offset="1" stopColor="#0E171F" />
        </linearGradient>
        <linearGradient id="lake-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#263747" />
          <stop offset="1" stopColor="#101820" />
        </linearGradient>
      </defs>

      <rect width="1600" height="900" fill="url(#lake-sky)" />
      <circle cx="1165" cy="185" r="94" fill="#D9E1E9" opacity=".08" />
      <circle cx="1165" cy="185" r="62" fill="#E6E8E5" opacity=".8" />
      <circle cx="1195" cy="163" r="61" fill="#172333" opacity=".84" />

      <path d="M0 475 185 310 298 397 467 216 618 403 755 275 924 425 1094 265 1284 416 1440 297 1600 420V620H0Z" fill="#202E3A" />
      <path d="m0 510 235-115 158 70 201-164 180 170 187-88 173 111 202-145 264 166v160H0Z" fill="#172530" />
      <path d="M0 520c220-18 356 20 560-4 235-27 385 12 566-4 177-15 329-4 474 16v372H0Z" fill="url(#lake-water)" />

      <path d="M0 576c225-15 389 12 590 0 231-14 409 11 610-2 148-9 270-2 400 7" stroke="#AFC1CF" strokeOpacity=".13" strokeWidth="2" />
      <path
        d="M810 626c125-12 228-8 350 0m-412 31c158-9 251-3 395 3m-516 33c202-6 319 4 487 7"
        stroke="#B7C9D6"
        strokeOpacity=".12"
        strokeWidth="1"
      />

      <path d="M0 497h1600v70c-230-16-410 1-625 5-289 6-601-4-975 7Z" fill="#10191F" />

      <g fill="#111A20">
        <path d="M100 490h230v78H100z" />
        <path d="m85 490 30-23h205l28 23Z" />
        <path d="M140 442h19v48h-19zm54-15h19v63h-19zm55 15h19v48h-19z" />
        <path d="M125 445h220v12H125z" />
        <path d="M104 568h250v12H104z" />

        <path d="M1210 493h290v80h-290z" />
        <path d="m1185 493 42-34h250l47 34Z" />
        <path d="M1250 431h22v62h-22zm70-22h22v84h-22zm75 22h22v62h-22zm75-15h22v77h-22z" />
        <path d="M1225 434h270v12h-270z" />
        <path d="M1200 573h310v12h-310z" />
      </g>

      <g fill="#D7BD82" opacity=".82">
        <rect x="148" y="505" width="5" height="8" />
        <rect x="204" y="505" width="5" height="8" />
        <rect x="265" y="505" width="5" height="8" />
        <rect x="1270" y="510" width="6" height="9" />
        <rect x="1336" y="510" width="6" height="9" />
        <rect x="1407" y="510" width="6" height="9" />
        <rect x="1460" y="510" width="6" height="9" />
      </g>
    </svg>
  );
}

function ChapterLabel({ number, label }: { number: string; label: string }) {
  return (
    <div className="chapter-label">
      <span>{number}</span>
      <span className="chapter-label-line" />
      <span>{label}</span>
    </div>
  );
}

function RSVPForm({ onCopy }: { onCopy: (form: RSVPForm) => Promise<void> }) {
  const [form, setForm] = React.useState<RSVPForm>({
    name: "",
    email: "",
    attendance: "yes",
    guests: 1,
    message: "",
  });
  const [error, setError] = React.useState("");
  const [status, setStatus] = React.useState("");
  const [copying, setCopying] = React.useState(false);

  const update = (field: keyof RSVPForm, value: string | number) => {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
    setStatus("");
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setStatus("");

    if (!form.name.trim()) {
      setError("Please enter your name.");
      return;
    }

    if (!form.email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!EVENT.rsvpUrl) {
      setError("There is no online RSVP endpoint configured. Use the copy action below to prepare your response.");
      return;
    }

    setCopying(true);

    try {
      const response = await fetch(EVENT.rsvpUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          guests: form.attendance === "yes" ? form.guests : 0,
          event: `${EVENT.couple.join(" & ")} — Wedding`,
        }),
      });

      if (!response.ok) {
        throw new Error("Submission failed.");
      }

      setStatus("Thank you. Your RSVP has been submitted.");
      setForm({
        name: "",
        email: "",
        attendance: "yes",
        guests: 1,
        message: "",
      });
    } catch {
      setError("Your response could not be submitted. Please try again.");
    } finally {
      setCopying(false);
    }
  };

  const copyResponse = async () => {
    setError("");
    setStatus("");

    if (!form.name.trim()) {
      setError("Please enter your name before copying your RSVP.");
      return;
    }

    if (!form.email.trim()) {
      setError("Please enter your email address before copying.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    const message = [
      "Wedding RSVP — Alina & Daniel",
      `Name: ${form.name.trim()}`,
      `Email: ${form.email.trim()}`,
      `Attendance: ${form.attendance === "yes" ? "Joyfully accepts" : "Regretfully declines"}`,
      `Guest count: ${form.attendance === "yes" ? form.guests : 0}`,
      `Message: ${form.message.trim() || "None"}`,
      `Event date: ${EVENT.date}`,
      `Location: ${EVENT.location}`,
    ].join("\n");

    setCopying(true);

    try {
      await onCopy({
        ...form,
        guests: form.attendance === "yes" ? form.guests : 0,
      });

      await navigator.clipboard.writeText(message);
      setStatus("Your RSVP message has been copied. It has not been submitted or received.");
    } catch {
      setError("We couldn't access your clipboard. Please check your browser permissions and try again.");
    } finally {
      setCopying(false);
    }
  };

  return (
    <form className="reply-form" onSubmit={submit} noValidate>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="guest-name">Your name</label>
          <input
            id="guest-name"
            name="name"
            type="text"
            autoComplete="name"
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            placeholder="Full name"
            required
          />
        </div>

        <div className="field">
          <label htmlFor="guest-email">Email address</label>
          <input
            id="guest-email"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
            placeholder="name@example.com"
            required
          />
        </div>

        <fieldset className="field field-full attendance-field">
          <legend>Will you be joining us?</legend>

          <div className="attendance-options">
            <label className="attendance-option">
              <input
                type="radio"
                name="attendance"
                value="yes"
                checked={form.attendance === "yes"}
                onChange={() => update("attendance", "yes")}
              />
              <span>Joyfully accepts</span>
            </label>

            <label className="attendance-option">
              <input
                type="radio"
                name="attendance"
                value="no"
                checked={form.attendance === "no"}
                onChange={() => update("attendance", "no")}
              />
              <span>Regretfully declines</span>
            </label>
          </div>
        </fieldset>

        {form.attendance === "yes" && (
          <div className="field">
            <label htmlFor="guest-count">Number of guests</label>
            <select id="guest-count" name="guests" value={form.guests} onChange={(event) => update("guests", Number(event.target.value))}>
              {[1, 2, 3, 4, 5, 6].map((count) => (
                <option value={count} key={count}>
                  {count} {count === 1 ? "guest" : "guests"}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="field field-full">
          <label htmlFor="guest-message">A little note (optional)</label>
          <textarea
            id="guest-message"
            name="message"
            rows={3}
            value={form.message}
            onChange={(event) => update("message", event.target.value)}
            placeholder="Leave a message for Alina & Daniel"
          />
        </div>
      </div>

      {error && (
        <p className="form-feedback form-error" role="alert">
          {error}
        </p>
      )}

      {status && (
        <p className="form-feedback form-success" role="status">
          {status}
        </p>
      )}

      <div className="reply-actions">
        {EVENT.rsvpUrl ? (
          <button type="submit" className="button button-primary" disabled={copying}>
            {copying ? "Sending..." : EVENT.rsvpButton}
            <span aria-hidden="true">↗</span>
          </button>
        ) : (
          <button type="button" className="button button-primary" onClick={copyResponse} disabled={copying}>
            {copying ? "Preparing..." : "Copy RSVP message"}
            <span aria-hidden="true">↗</span>
          </button>
        )}
      </div>

      {!EVENT.rsvpUrl && (
        <p className="reply-note">
          Your response will only be copied to your clipboard. It will not be submitted or received by the hosts.
        </p>
      )}
    </form>
  );
}

export default function Nuvo() {
  const reduceMotion = useReducedMotion();
  const [activeChapter, setActiveChapter] = React.useState<ChapterId>("arrival");
  const [guidelinesOpen, setGuidelinesOpen] = React.useState(false);
  const [dateState, setDateState] = React.useState<{
    eventPassed: boolean;
    deadlinePassed: boolean;
  } | null>(null);

  const dayRef = React.useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: dayRef,
    offset: ["start 75%", "end 35%"],
  });

  const timelineProgress = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 24,
    mass: 0.4,
  });

  const timelineScale = useTransform(timelineProgress, [0, 1], [0.08, 1]);

  React.useEffect(() => {
    const now = Date.now();

    setDateState({
      eventPassed: now >= new Date(EVENT.dateISO).getTime(),
      deadlinePassed: now >= new Date(EVENT.rsvpDeadlineISO).getTime(),
    });
  }, []);

  React.useEffect(() => {
    const nodes = CHAPTERS.map((chapter) => document.getElementById(chapter.id)).filter(Boolean) as HTMLElement[];

    if (!nodes.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (current?.target.id) {
          setActiveChapter(current.target.id as ChapterId);
        }
      },
      {
        rootMargin: "-30% 0px -40% 0px",
        threshold: [0.1, 0.25, 0.45, 0.65],
      },
    );

    nodes.forEach((node) => observer.observe(node));

    return () => observer.disconnect();
  }, []);

  const navigateTo = (id: ChapterId) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  const copyRSVP = async (_form: RSVPForm) => {
    // Clipboard handling is performed by the RSVP form.
    return Promise.resolve();
  };

  return (
    <main className="midnight-invitation">
      <style>{`
        :root {
          --night: #0E1116;
          --night-raised: #151A21;
          --night-panel: #1C222B;
          --ivory: #ECE8E1;
          --secondary: #B9B3A8;
          --moon: #C9D6E8;
          --orchid: #D9A5B3;
          --sage: #8FA38A;
          --candle: #C8A96A;
          --line: rgba(201,214,232,.18);
          --line-warm: rgba(201,214,232,.3);
        }

        * {
          box-sizing: border-box;
        }

        html {
          scroll-behavior: ${reduceMotion ? "auto" : "smooth"};
          background: var(--night);
        }

        body {
          margin: 0;
          background: var(--night);
        }

        button, input, textarea, select {
          font: inherit;
        }

        button, a {
          -webkit-tap-highlight-color: transparent;
        }

        button:focus-visible,
        a:focus-visible,
        input:focus-visible,
        textarea:focus-visible,
        select:focus-visible {
          outline: 2px solid var(--moon);
          outline-offset: 4px;
        }

        .midnight-invitation {
          position: relative;
          min-height: 100vh;
          overflow: clip;
          color: var(--ivory);
          background: var(--night);
          font-family: Arial, Helvetica, sans-serif;
          font-size: 15px;
          line-height: 1.65;
          isolation: isolate;
        }

        .midnight-invitation::before {
          content: "";
          position: fixed;
          z-index: -1;
          inset: 0;
          pointer-events: none;
          opacity: .16;
          background-image:
            repeating-linear-gradient(
              0deg,
              transparent 0,
              rgba(255,255,255,.018) 1px,
              transparent 2px,
              transparent 5px
            );
        }

        .skip-link {
          position: fixed;
          z-index: 200;
          top: 12px;
          left: 12px;
          padding: 12px 16px;
          transform: translateY(-160%);
          color: var(--night);
          background: var(--moon);
          text-decoration: none;
        }

        .skip-link:focus {
          transform: translateY(0);
        }

        .chapter {
          position: relative;
          display: flex;
          align-items: center;
          min-height: 100svh;
          padding: 110px clamp(28px, 10vw, 170px);
          scroll-margin-top: 0;
          isolation: isolate;
        }

        .chapter-inner {
          position: relative;
          z-index: 2;
          width: min(100%, 1050px);
          margin: 0 auto;
        }

        .chapter-label {
          display: flex;
          align-items: center;
          gap: 13px;
          margin-bottom: 28px;
          color: var(--moon);
          font-size: 9px;
          font-weight: 500;
          letter-spacing: .24em;
          line-height: 1.4;
          text-transform: uppercase;
        }

        .chapter-label > span:first-child {
          color: var(--orchid);
          font-size: 10px;
          letter-spacing: .16em;
        }

        .chapter-label-line {
          width: 42px;
          height: 1px;
          background: rgba(201,214,232,.42);
        }

        .serif {
          font-family: Georgia, "Times New Roman", serif;
          font-weight: 400;
        }

        .eyebrow {
          margin: 0;
          color: var(--moon);
          font-size: 10px;
          letter-spacing: .22em;
          line-height: 1.9;
          text-transform: uppercase;
        }

        .muted {
          color: var(--secondary);
        }

        .skip-to-content {
          position: absolute;
          top: 20px;
          left: 20px;
          z-index: 4;
          color: var(--moon);
          font-size: 10px;
          letter-spacing: .14em;
          text-decoration: none;
          text-transform: uppercase;
        }

        .skip-to-content:hover {
          color: var(--ivory);
        }

        /* Arrival */

        .arrival {
          min-height: 100svh;
          justify-content: center;
          padding: 90px 25px;
          overflow: hidden;
          background:
            radial-gradient(ellipse at 73% 20%, rgba(201,214,232,.12), transparent 25%),
            linear-gradient(180deg, #18222E 0%, #111923 45%, #0E1116 100%);
        }

        .arrival-photo {
          position: absolute;
          z-index: -3;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 53%;
          opacity: .52;
          filter: saturate(.55) brightness(.65);
        }

        .arrival-overlay {
          position: absolute;
          z-index: -2;
          inset: 0;
          background:
            linear-gradient(180deg, rgba(9,14,20,.3), rgba(9,14,20,.55) 45%, #0E1116 100%),
            linear-gradient(90deg, rgba(9,14,20,.4), transparent 55%, rgba(9,14,20,.28));
        }

        .arrival-moon {
          position: absolute;
          top: 11%;
          right: 17%;
          width: clamp(85px, 13vw, 155px);
          aspect-ratio: 1;
          border-radius: 50%;
          background: radial-gradient(circle at 38% 35%, #E3E8EB, #AAB9C7 72%);
          opacity: .75;
          box-shadow: 0 0 45px rgba(201,214,232,.16);
        }

        .arrival-moon::after {
          content: "";
          position: absolute;
          top: -8%;
          left: 23%;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: #17222D;
          opacity: .86;
        }

        .arrival-mist {
          position: absolute;
          z-index: -1;
          right: -15%;
          bottom: 12%;
          width: 80%;
          height: 180px;
          background: linear-gradient(90deg, transparent, rgba(190,205,217,.07), transparent);
          filter: blur(20px);
          animation: mist-drift 24s ease-in-out infinite alternate;
          pointer-events: none;
        }

        .arrival-content {
          width: min(100%, 850px);
          margin: 20px auto 0;
          text-align: center;
        }

        .arrival-eyebrow {
          max-width: 430px;
          margin: 0 auto 29px;
          color: #D5DCE2;
          font-size: 10px;
          letter-spacing: .19em;
          line-height: 2.1;
          text-transform: uppercase;
        }

        .arrival-title {
          margin: 0;
          color: var(--ivory);
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(65px, 11.8vw, 148px);
          font-weight: 400;
          letter-spacing: -.065em;
          line-height: .9;
          text-wrap: balance;
        }

        .arrival-title .ampersand {
          color: var(--orchid);
          font-size: .82em;
          font-style: italic;
          padding: 0 .06em;
        }

        .arrival-subtitle {
          margin: 33px 0 0;
          color: #D6D9D8;
          font-size: 10px;
          letter-spacing: .28em;
          text-transform: uppercase;
        }

        .arrival-location {
          margin: 7px 0 0;
          color: var(--moon);
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(17px, 2vw, 22px);
          font-style: italic;
          letter-spacing: .04em;
        }

        .arrival-divider {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 15px;
          margin: 29px auto;
        }

        .arrival-divider span {
          width: 48px;
          height: 1px;
          background: rgba(201,214,232,.48);
        }

        .arrival-divider svg {
          width: 21px;
          height: 21px;
          color: var(--orchid);
        }

        .button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 20px;
          min-height: 50px;
          padding: 0 25px;
          border: 1px solid rgba(201,214,232,.6);
          border-radius: 0;
          color: var(--ivory);
          background: rgba(21,26,33,.58);
          font-size: 10px;
          font-weight: 500;
          letter-spacing: .18em;
          text-decoration: none;
          text-transform: uppercase;
          cursor: pointer;
          transition: background .25s ease, border-color .25s ease, transform .25s ease;
        }

        .button:hover:not(:disabled) {
          transform: translateY(-2px);
          border-color: var(--moon);
          background: rgba(201,214,232,.13);
        }

        .button-primary {
          border-color: var(--moon);
          color: #111923;
          background: var(--moon);
        }

        .button-primary:hover:not(:disabled) {
          color: #111923;
          background: #E0E6EB;
        }

        .button:disabled {
          opacity: .55;
          cursor: not-allowed;
        }

        .arrival-scroll {
          position: absolute;
          bottom: 34px;
          left: 50%;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          transform: translateX(-50%);
          color: rgba(236,232,225,.68);
          font-size: 8px;
          letter-spacing: .2em;
          text-transform: uppercase;
        }

        .arrival-scroll::after {
          content: "";
          width: 1px;
          height: 35px;
          background: linear-gradient(var(--moon), transparent);
        }

        /* Progress rail */

        .chapter-rail {
          position: fixed;
          z-index: 30;
          top: 50%;
          left: 24px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 19px;
          transform: translateY(-50%);
        }

        .rail-item {
          position: relative;
          display: grid;
          width: 34px;
          height: 34px;
          place-items: center;
          border: 0;
          color: #8C929B;
          background: transparent;
          cursor: pointer;
        }

        .rail-dot {
          display: block;
          width: 7px;
          height: 7px;
          border: 1px solid rgba(201,214,232,.68);
          border-radius: 50%;
          background: var(--night);
          transition: transform .3s ease, background .3s ease, box-shadow .3s ease;
        }

        .rail-item[aria-current="step"] .rail-dot {
          transform: scale(1.45);
          border-color: var(--orchid);
          background: var(--orchid);
          box-shadow: 0 0 14px rgba(217,165,179,.45);
        }

        .rail-tooltip {
          position: absolute;
          left: 39px;
          top: 50%;
          padding: 6px 9px;
          transform: translateY(-50%);
          border: 1px solid var(--line);
          color: var(--ivory);
          background: var(--night-raised);
          font-size: 9px;
          letter-spacing: .1em;
          white-space: nowrap;
          opacity: 0;
          pointer-events: none;
          transition: opacity .2s ease;
        }

        .rail-item:hover .rail-tooltip,
        .rail-item:focus-visible .rail-tooltip {
          opacity: 1;
        }

        /* Promise */

        .promise {
          background:
            radial-gradient(ellipse at 15% 50%, rgba(143,163,138,.055), transparent 38%),
            var(--night);
        }

        .promise .chapter-inner {
          max-width: 1050px;
        }

        .promise-copy {
          max-width: 660px;
          margin: 0 0 68px auto;
          text-align: right;
        }

        .promise-copy h2 {
          margin: 19px 0 0;
          color: var(--ivory);
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(35px, 5.5vw, 63px);
          font-weight: 400;
          line-height: 1.15;
          letter-spacing: -.035em;
        }

        .promise-copy .promise-intro {
          max-width: 500px;
          margin: 24px 0 0 auto;
          color: var(--secondary);
          font-size: 16px;
          line-height: 1.9;
        }

        .fact-row {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          border-top: 1px solid var(--line-warm);
          border-bottom: 1px solid var(--line-warm);
        }

        .fact {
          min-height: 185px;
          padding: 30px 18px;
          text-align: center;
        }

        .fact + .fact {
          border-left: 1px solid var(--line);
        }

        .fact-icon {
          width: 35px;
          height: 35px;
          margin: 0 auto 17px;
          color: var(--sage);
        }

        .fact:nth-child(2) .fact-icon {
          color: var(--moon);
        }

        .fact:nth-child(3) .fact-icon {
          color: var(--orchid);
        }

        .fact:nth-child(4) .fact-icon {
          color: var(--candle);
        }

        .fact-label {
          margin: 0;
          color: var(--secondary);
          font-size: 9px;
          letter-spacing: .19em;
          text-transform: uppercase;
        }

        .fact-value {
          margin: 9px 0 0;
          color: var(--ivory);
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(15px, 1.7vw, 20px);
          line-height: 1.5;
        }

        .promise-tagline {
          margin: 47px 0 0;
          color: var(--orchid);
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(23px, 3.5vw, 37px);
          font-style: italic;
          text-align: center;
        }

        /* The Day */

        .the-day {
          display: block;
          min-height: 100svh;
          padding-top: 120px;
          padding-bottom: 130px;
          background:
            radial-gradient(ellipse at 50% 42%, rgba(201,214,232,.055), transparent 54%),
            #121820;
        }

        .day-heading {
          max-width: 750px;
          margin: 0 auto 105px;
          text-align: center;
        }

        .day-heading h2 {
          margin: 19px 0 0;
          color: var(--ivory);
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(42px, 6.8vw, 77px);
          font-weight: 400;
          line-height: 1.08;
          letter-spacing: -.04em;
        }

        .day-heading p:last-child {
          margin: 20px 0 0;
          color: var(--secondary);
          font-family: Georgia, "Times New Roman", serif;
          font-size: 19px;
          font-style: italic;
        }

        .timeline {
          position: relative;
          width: min(100%, 1120px);
          margin: 0 auto;
          padding-top: 37px;
        }

        .timeline-track {
          position: absolute;
          top: 0;
          right: 4%;
          left: 4%;
          height: 1px;
          background: rgba(201,214,232,.2);
        }

        .timeline-fill {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 1px;
          transform-origin: left center;
          background: linear-gradient(90deg, var(--sage), var(--moon), var(--orchid));
          box-shadow: 0 0 12px rgba(201,214,232,.28);
        }

        .timeline-items {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
        }

        .timeline-item {
          position: relative;
          min-height: 190px;
          padding: 0 20px;
          text-align: center;
        }

        .timeline-marker {
          position: absolute;
          top: -44px;
          left: 50%;
          width: 13px;
          height: 13px;
          transform: translateX(-50%) rotate(45deg);
          border: 1px solid var(--moon);
          background: #121820;
          box-shadow: 0 0 14px rgba(201,214,232,.16);
        }

        .timeline-item:nth-child(1) .timeline-marker {
          border-color: var(--sage);
        }

        .timeline-item:nth-child(4) .timeline-marker {
          border-color: var(--orchid);
        }

        .timeline-time {
          margin: 0 0 16px;
          color: var(--moon);
          font-size: 10px;
          letter-spacing: .2em;
        }

        .timeline-item h3 {
          margin: 0;
          color: var(--ivory);
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(21px, 2.5vw, 28px);
          font-weight: 400;
        }

        .timeline-place {
          margin: 10px 0 0;
          color: var(--secondary);
          font-size: 12px;
          line-height: 1.7;
        }

        .day-tagline {
          margin: 70px 0 0;
          color: var(--orchid);
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(23px, 3vw, 32px);
          font-style: italic;
          text-align: center;
        }

        /* Garden Elegance */

        .garden {
          background:
            radial-gradient(ellipse at 80% 45%, rgba(143,163,138,.09), transparent 40%),
            var(--night);
        }

        .garden-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(250px, .8fr);
          align-items: center;
          gap: clamp(45px, 9vw, 120px);
        }

        .garden-copy h2 {
          margin: 17px 0 20px;
          color: var(--ivory);
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(43px, 6vw, 70px);
          font-weight: 400;
          line-height: 1;
          letter-spacing: -.045em;
        }

        .garden-description {
          max-width: 440px;
          margin: 0;
          color: var(--secondary);
          font-size: 16px;
          line-height: 1.9;
        }

        .keyword-list {
          display: flex;
          flex-wrap: wrap;
          gap: 9px 20px;
          margin: 29px 0 35px;
          padding: 0;
          list-style: none;
        }

        .keyword-list li {
          display: flex;
          align-items: center;
          gap: 9px;
          color: var(--ivory);
          font-size: 10px;
          letter-spacing: .12em;
          text-transform: uppercase;
        }

        .keyword-list li::before {
          content: "";
          width: 5px;
          height: 5px;
          transform: rotate(45deg);
          background: var(--sage);
        }

        .garden-art {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 430px;
          border: 1px solid var(--line);
          background:
            radial-gradient(ellipse at 50% 50%, rgba(143,163,138,.11), transparent 64%),
            var(--night-raised);
        }

        .garden-art::before,
        .garden-art::after {
          content: "";
          position: absolute;
          inset: 17px;
          border: 1px solid rgba(201,214,232,.1);
          pointer-events: none;
        }

        .garden-art::after {
          inset: 28px;
          border-style: dashed;
          opacity: .45;
        }

        .garment-illustrations {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: end;
          justify-content: center;
          gap: 30px;
          width: 100%;
          padding: 28px;
        }

        .garment-illustrations svg {
          width: min(42%, 170px);
          height: auto;
          overflow: visible;
        }

        .garment-caption {
          position: absolute;
          right: 0;
          bottom: 24px;
          left: 0;
          color: var(--secondary);
          font-size: 8px;
          letter-spacing: .22em;
          text-align: center;
          text-transform: uppercase;
        }

        .disclosure {
          max-width: 510px;
          margin-top: 22px;
          border-top: 1px solid var(--line);
        }

        .disclosure button {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          min-height: 48px;
          padding: 10px 0;
          border: 0;
          color: var(--moon);
          background: transparent;
          font-size: 10px;
          letter-spacing: .14em;
          text-align: left;
          text-transform: uppercase;
          cursor: pointer;
        }

        .disclosure button span:last-child {
          color: var(--orchid);
          font-size: 18px;
        }

        .disclosure-content {
          padding: 0 0 18px;
          color: var(--secondary);
          font-size: 13px;
          line-height: 1.8;
        }

        .garden-tagline {
          margin: 50px 0 0;
          color: var(--orchid);
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(21px, 3vw, 29px);
          font-style: italic;
        }

        /* Reply */

        .reply {
          background: #151B23;
        }

        .reply-layout {
          display: grid;
          grid-template-columns: minmax(260px, .82fr) minmax(0, 1.18fr);
          align-items: stretch;
          gap: 0;
          border: 1px solid var(--line);
          background: var(--night-raised);
        }

        .reply-image-wrap {
          position: relative;
          min-height: 650px;
          overflow: hidden;
          background: #202832;
        }

        .reply-image-wrap img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          filter: saturate(.55) brightness(.72);
        }

        .reply-image-wrap::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, transparent 40%, rgba(9,14,20,.78));
        }

        .reply-image-caption {
          position: absolute;
          z-index: 2;
          right: 25px;
          bottom: 25px;
          left: 25px;
          color: #E6E3DD;
          font-family: Georgia, "Times New Roman", serif;
          font-size: 20px;
          font-style: italic;
        }

        .reply-content {
          padding: clamp(28px, 5vw, 62px);
        }

        .reply-content h2 {
          margin: 18px 0 0;
          color: var(--ivory);
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(34px, 4.5vw, 49px);
          font-weight: 400;
          line-height: 1.12;
        }

        .reply-content > p {
          margin: 15px 0 34px;
          color: var(--secondary);
          font-family: Georgia, "Times New Roman", serif;
          font-size: 18px;
          font-style: italic;
        }

        .deadline-note {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          margin: 0 0 30px;
          padding: 9px 12px;
          border: 1px solid rgba(217,165,179,.34);
          color: #E3C0C9;
          font-size: 9px;
          letter-spacing: .1em;
          text-transform: uppercase;
        }

        .deadline-note svg {
          width: 15px;
          height: 15px;
        }

        .reply-closed {
          margin: -15px 0 28px;
          color: #E3C0C9;
          font-size: 12px;
          line-height: 1.7;
        }

        .reply-form {
          width: 100%;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 22px 18px;
        }

        .field {
          display: flex;
          min-width: 0;
          flex-direction: column;
          gap: 8px;
          padding: 0;
          border: 0;
        }

        .field-full {
          grid-column: 1 / -1;
        }

        .field label,
        .field legend {
          color: var(--moon);
          font-size: 9px;
          letter-spacing: .15em;
          text-transform: uppercase;
        }

        .field input,
        .field select,
        .field textarea {
          width: 100%;
          min-height: 45px;
          padding: 11px 12px;
          border: 1px solid rgba(201,214,232,.23);
          border-radius: 0;
          color: var(--ivory);
          background: #10151C;
          font-family: Arial, Helvetica, sans-serif;
          font-size: 13px;
        }

        .field input::placeholder,
        .field textarea::placeholder {
          color: #A9A59E;
          opacity: 1;
        }

        .field select {
          color-scheme: dark;
        }

        .field textarea {
          min-height: 85px;
          resize: vertical;
        }

        .attendance-options {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }

        .attendance-option {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          min-height: 44px;
          padding: 0 12px;
          border: 1px solid rgba(201,214,232,.23);
          color: var(--ivory) !important;
          background: #10151C;
          font-size: 9px !important;
          letter-spacing: .04em !important;
          cursor: pointer;
        }

        .attendance-option:has(input:checked) {
          border-color: var(--orchid);
          background: rgba(217,165,179,.08);
        }

        .attendance-option input {
          width: 14px;
          min-height: 14px;
          height: 14px;
          margin: 0;
          accent-color: var(--orchid);
        }

        .reply-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 28px;
        }

        .reply-actions .button {
          width: 100%;
          min-height: 52px;
        }

        .reply-note {
          margin: 16px 0 0;
          color: var(--secondary);
          font-size: 11px;
          line-height: 1.7;
        }

        .form-feedback {
          margin: 17px 0 0;
          font-size: 12px;
          line-height: 1.7;
        }

        .form-error {
          color: #F0B9C2;
        }

        .form-success {
          color: #B9D0B5;
        }

        /* Closing */

        .closing {
          min-height: 100svh;
          justify-content: center;
          overflow: hidden;
          background:
            radial-gradient(ellipse at 50% 55%, rgba(217,165,179,.08), transparent 34%),
            radial-gradient(ellipse at 50% 100%, rgba(143,163,138,.08), transparent 42%),
            var(--night);
          text-align: center;
        }

        .closing-inner {
          position: relative;
          width: min(100%, 850px);
          margin: 0 auto;
          padding: 50px 20px;
        }

        .closing-orchid {
          position: absolute;
          top: 50%;
          width: clamp(105px, 19vw, 205px);
          opacity: .78;
          filter: drop-shadow(0 0 13px rgba(217,165,179,.1));
          transform: translateY(-50%);
          pointer-events: none;
        }

        .closing-orchid-left {
          left: -5%;
        }

        .closing-orchid-right {
          right: -5%;
        }

        .closing-moon {
          display: flex;
          justify-content: center;
          margin-bottom: 32px;
          color: var(--moon);
        }

        .closing-moon svg {
          width: 37px;
          height: 37px;
        }

        .closing-tagline {
          position: relative;
          z-index: 1;
          margin: 0 auto;
          color: var(--ivory);
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(31px, 6vw, 65px);
          font-weight: 400;
          font-style: italic;
          letter-spacing: -.035em;
          line-height: 1.28;
          text-wrap: balance;
        }

        .closing-secondary {
          position: relative;
          z-index: 1;
          margin: 27px 0 0;
          color: var(--orchid);
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(19px, 3vw, 28px);
          font-style: italic;
        }

        .closing-rule {
          width: 80px;
          height: 1px;
          margin: 37px auto;
          background: var(--moon);
          opacity: .55;
        }

        .closing-signature {
          margin: 0;
          color: var(--ivory);
          font-family: Georgia, "Times New Roman", serif;
          font-size: clamp(26px, 4vw, 38px);
          font-weight: 400;
          letter-spacing: .03em;
        }

        .closing-date {
          margin: 11px 0 0;
          color: var(--moon);
          font-size: 9px;
          letter-spacing: .3em;
        }

        .closing-footer {
          position: absolute;
          right: 0;
          bottom: -60px;
          left: 0;
          color: var(--secondary);
          font-size: 8px;
          letter-spacing: .2em;
          text-transform: uppercase;
        }

        /* Mobile progress */

        .mobile-progress {
          display: none;
        }

        @keyframes mist-drift {
          from { transform: translate3d(-4%, 0, 0); opacity: .45; }
          to { transform: translate3d(5%, -9px, 0); opacity: .8; }
        }

        @media (max-width: 900px) {
          .chapter {
            padding-right: 65px;
            padding-left: 65px;
          }

          .chapter-rail {
            left: 12px;
          }

          .garden-layout {
            gap: 35px;
          }

          .reply-layout {
            grid-template-columns: minmax(220px, .7fr) minmax(0, 1.3fr);
          }

          .reply-content {
            padding: 30px;
          }

          .reply-image-wrap {
            min-height: 620px;
          }
        }

        @media (max-width: 700px) {
          .chapter {
            min-height: auto;
            padding: 95px 25px;
          }

          .arrival {
            min-height: 100svh;
            padding: 85px 20px 100px;
          }

          .arrival-moon {
            top: 12%;
            right: 12%;
            width: 83px;
          }

          .arrival-photo {
            object-position: 54% center;
          }

          .arrival-content {
            margin-top: 15px;
          }

          .arrival-eyebrow {
            max-width: 300px;
            font-size: 9px;
          }

          .arrival-title {
            font-size: clamp(64px, 16vw, 100px);
          }

          .arrival-subtitle {
            margin-top: 25px;
          }

          .chapter-rail {
            display: none;
          }

          .promise {
            min-height: 100svh;
            align-items: center;
          }

          .promise-copy {
            margin: 0 0 45px;
            text-align: left;
          }

          .promise-copy .promise-intro {
            margin-left: 0;
          }

          .fact-row {
            grid-template-columns: 1fr 1fr;
          }

          .fact {
            min-height: 155px;
            padding: 22px 12px;
          }

          .fact:nth-child(3) {
            border-left: 0;
          }

          .fact:nth-child(n+3) {
            border-top: 1px solid var(--line);
          }

          .promise-tagline {
            margin-top: 36px;
          }

          .the-day {
            min-height: auto;
            padding-top: 100px;
            padding-bottom: 100px;
          }

          .day-heading {
            margin-bottom: 60px;
          }

          .timeline {
            padding: 0 0 0 25px;
          }

          .timeline-track {
            top: 5px;
            bottom: 5px;
            left: 5px;
            width: 1px;
            height: auto;
          }

          .timeline-fill {
            top: 0;
            bottom: auto;
            left: 0;
            width: 1px;
            height: 100%;
            transform-origin: top center;
            transform: scaleY(var(--timeline-progress, 1));
          }

          .timeline-items {
            display: flex;
            flex-direction: column;
            gap: 0;
          }

          .timeline-item {
            min-height: 145px;
            padding: 0 0 35px 27px;
            text-align: left;
          }

          .timeline-marker {
            top: 5px;
            left: -25px;
            width: 11px;
            height: 11px;
          }

          .timeline-time {
            margin-bottom: 8px;
          }

          .timeline-item h3 {
            font-size: 25px;
          }

          .day-tagline {
            margin-top: 30px;
            text-align: left;
          }

          .garden-layout {
            grid-template-columns: 1fr;
            gap: 40px;
          }

          .garden-art {
            min-height: 330px;
          }

          .garden-tagline {
            margin-top: 37px;
          }

          .reply-layout {
            grid-template-columns: 1fr;
          }

          .reply-image-wrap {
            min-height: 260px;
            aspect-ratio: 16 / 9;
          }

          .reply-content {
            padding: 30px 22px;
          }

          .closing {
            min-height: 100svh;
            padding: 90px 20px 120px;
          }

          .closing-inner {
            padding: 30px 8px;
          }

          .closing-orchid {
            top: auto;
            bottom: -65px;
            width: 125px;
            transform: none;
            opacity: .55;
          }

          .closing-orchid-left {
            left: -22px;
          }

          .closing-orchid-right {
            right: -22px;
          }

          .closing-footer {
            bottom: -95px;
          }

          .mobile-progress {
            position: fixed;
            z-index: 40;
            right: 0;
            bottom: 0;
            left: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 17px;
            min-height: 58px;
            padding: 8px 15px calc(8px + env(safe-area-inset-bottom));
            border-top: 1px solid rgba(201,214,232,.17);
            background: rgba(14,17,22,.96);
          }

          .mobile-progress button {
            display: grid;
            width: 30px;
            height: 30px;
            place-items: center;
            border: 0;
            background: transparent;
            cursor: pointer;
          }

          .mobile-progress-dot {
            width: 6px;
            height: 6px;
            border: 1px solid var(--moon);
            border-radius: 50%;
            background: transparent;
          }

          .mobile-progress button[aria-current="step"] .mobile-progress-dot {
            width: 9px;
            height: 9px;
            border-color: var(--orchid);
            background: var(--orchid);
            box-shadow: 0 0 10px rgba(217,165,179,.4);
          }
        }

        @media (max-width: 420px) {
          .chapter {
            padding-right: 20px;
            padding-left: 20px;
          }

          .arrival {
            padding-right: 15px;
            padding-left: 15px;
          }

          .arrival-title {
            font-size: clamp(57px, 16vw, 76px);
          }

          .arrival-eyebrow {
            letter-spacing: .14em;
          }

          .arrival-moon {
            top: 10%;
            right: 10%;
            width: 66px;
          }

          .fact {
            min-height: 145px;
            padding-inline: 8px;
          }

          .fact-value {
            font-size: 15px;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .field-full {
            grid-column: auto;
          }

          .attendance-options {
            flex-direction: column;
          }

          .attendance-option {
            width: 100%;
          }

          .garden-art {
            min-height: 280px;
          }

          .mobile-progress {
            gap: 12px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            scroll-behavior: auto !important;
            animation: none !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>

      <a className="skip-link" href="#promise">
        Skip to invitation content
      </a>

      {/* Chapter 01 — Arrival */}
      <section id="arrival" className="chapter arrival" aria-labelledby="arrival-title">
        <img
          className="arrival-photo"
          src={EVENT.images.lake.src}
          alt={EVENT.images.lake.alt}
          fetchPriority="high"
          width="2400"
          height="1600"
        />

        <div className="arrival-overlay" />
        <div className="arrival-moon" aria-hidden="true" />
        {!reduceMotion && <div className="arrival-mist" />}

        <motion.div
          className="arrival-content"
          initial={{ opacity: 0, y: reduceMotion ? 0 : 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduceMotion ? 0 : 1.1,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <p className="arrival-eyebrow">{EVENT.eyebrow}</p>

          <h1 id="arrival-title" className="arrival-title">
            {EVENT.couple[0]}
            <span className="ampersand"> & </span>
            {EVENT.couple[1]}
          </h1>

          <p className="arrival-subtitle">{EVENT.date}</p>
          <p className="arrival-location">{EVENT.location}</p>

          <div className="arrival-divider">
            <span />
            <MoonMark />
            <span />
          </div>

          <button type="button" className="button button-primary" onClick={() => navigateTo("promise")}>
            {EVENT.primaryAction}
            <span aria-hidden="true">↓</span>
          </button>
        </motion.div>

        <div className="arrival-scroll" aria-hidden="true">
          Scroll to discover
        </div>
      </section>

      {/* Desktop chapter rail */}
      <nav className="chapter-rail" aria-label="Invitation chapters">
        {CHAPTERS.map((chapter, index) => (
          <button
            key={chapter.id}
            type="button"
            className="rail-item"
            aria-label={`Go to ${chapter.label}`}
            aria-current={activeChapter === chapter.id ? "step" : undefined}
            onClick={() => navigateTo(chapter.id)}
          >
            <span className="rail-dot" />
            <span className="rail-tooltip">{chapter.label}</span>
          </button>
        ))}
      </nav>

      {/* Chapter 02 — The Promise */}
      <section id="promise" className="chapter promise" aria-labelledby="promise-title">
        <div className="chapter-inner">
          <ChapterLabel number="01 / 06" label="The Promise" />

          <motion.div
            className="promise-copy"
            initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: reduceMotion ? 0 : 0.7 }}
          >
            <p className="eyebrow">{EVENT.eyebrow}</p>
            <h2 id="promise-title" className="serif">
              A night to remember.
              <br />A promise to cherish.
            </h2>
            <p className="promise-intro">
              Two hearts, one beautiful beginning, and the people who make every moment brighter. We would love to share this evening with
              you.
            </p>
          </motion.div>

          <div className="fact-row">
            {EVENT.quickFacts.map((fact, index) => (
              <motion.div
                className="fact"
                key={fact.label}
                initial={{ opacity: 0, y: reduceMotion ? 0 : 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.5,
                  delay: reduceMotion ? 0 : index * 0.08,
                }}
              >
                <Icon name={fact.icon} className="fact-icon" />
                <p className="fact-label">{fact.label}</p>
                {fact.value && <p className="fact-value">{fact.value}</p>}
              </motion.div>
            ))}
          </div>

          <p className="promise-tagline">{EVENT.taglines[0]}</p>
        </div>
      </section>

      {/* Chapter 03 — The Day */}
      <section id="the-day" ref={dayRef} className="chapter the-day" aria-labelledby="day-title">
        <div className="chapter-inner">
          <ChapterLabel number="02 / 06" label="The Day" />

          <div className="day-heading">
            <p className="eyebrow">12 September · Lake Como</p>
            <h2 id="day-title" className="serif">
              {EVENT.dayTitle}
            </h2>
            <p>From the first hello to the last dance.</p>
          </div>

          <div className="timeline">
            <div className="timeline-track" aria-hidden="true">
              <motion.div
                className="timeline-fill"
                style={
                  {
                    scaleX: timelineScale,
                  } as React.CSSProperties
                }
              />
            </div>

            <div className="timeline-items">
              {EVENT.schedule.map((item, index) => (
                <motion.article
                  className="timeline-item"
                  key={item.time}
                  initial={{
                    opacity: 0,
                    y: reduceMotion ? 0 : 20,
                  }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.6,
                    delay: reduceMotion ? 0 : index * 0.1,
                  }}
                >
                  <span className="timeline-marker" aria-hidden="true" />
                  <p className="timeline-time">{item.time}</p>
                  <h3>{item.title}</h3>
                  <p className="timeline-place">{item.place}</p>
                </motion.article>
              ))}
            </div>
          </div>

          <p className="day-tagline">{EVENT.taglines[1]}</p>
        </div>
      </section>

      {/* Chapter 04 — Garden Elegance */}
      <section id="garden" className="chapter garden" aria-labelledby="garden-title">
        <div className="chapter-inner">
          <ChapterLabel number="03 / 06" label="The Dress Code" />

          <div className="garden-layout">
            <div className="garden-copy">
              <p className="eyebrow">A note on attire</p>
              <h2 id="garden-title" className="serif">
                {EVENT.dressCode}
              </h2>
              <p className="garden-description">{EVENT.dressDescription}</p>

              <ul className="keyword-list">
                {EVENT.dressKeywords.map((keyword) => (
                  <li key={keyword}>{keyword}</li>
                ))}
              </ul>

              <button
                type="button"
                className="button"
                aria-expanded={guidelinesOpen}
                aria-controls="dress-guidelines"
                onClick={() => setGuidelinesOpen((open) => !open)}
              >
                {EVENT.dressButton}
                <span aria-hidden="true">{guidelinesOpen ? "−" : "+"}</span>
              </button>

              <div className="disclosure">
                <button
                  type="button"
                  aria-expanded={guidelinesOpen}
                  aria-controls="dress-guidelines"
                  onClick={() => setGuidelinesOpen((open) => !open)}
                >
                  <span>Guidelines</span>
                  <span aria-hidden="true">{guidelinesOpen ? "−" : "+"}</span>
                </button>

                {guidelinesOpen && (
                  <div id="dress-guidelines" className="disclosure-content">
                    {EVENT.dressDescription}
                    <br />
                    {EVENT.dressKeywords.join(" · ")}.
                  </div>
                )}
              </div>

              <p className="garden-tagline">{EVENT.taglines[2]}</p>
            </div>

            <div className="garden-art" aria-label="Illustrations representing elegant formal attire" role="img">
              <div className="garment-illustrations">
                {/* Suit silhouette */}
                <svg viewBox="0 0 170 260" fill="none" aria-hidden="true">
                  <path
                    d="M55 28 85 17l30 11 29 35-21 17-15-15 7 171H55l7-171-15 15-21-17 29-35Z"
                    stroke="#8FA38A"
                    strokeWidth="1.4"
                    fill="#8FA38A"
                    fillOpacity=".08"
                  />
                  <path d="m55 28 30 40 30-40M85 68v168M62 65l23 22 23-22" stroke="#8FA38A" strokeWidth="1.2" />
                  <path d="m85 68-11 18 11 20 11-20-11-18Z" stroke="#C9D6E8" strokeWidth="1" />
                  <path d="M62 238h46M61 125h18m15 0h18" stroke="#8FA38A" strokeWidth="1" />
                </svg>

                {/* Gown silhouette */}
                <svg viewBox="0 0 170 260" fill="none" aria-hidden="true">
                  <path
                    d="M72 18h26l10 32-11 22 54 164H19L73 72 62 50l10-32Z"
                    stroke="#D9A5B3"
                    strokeWidth="1.4"
                    fill="#D9A5B3"
                    fillOpacity=".08"
                  />
                  <path d="M72 18c0 13 26 13 26 0M73 72l12 20 12-20M85 92v142" stroke="#D9A5B3" strokeWidth="1.1" />
                  <path d="M51 136c23 11 45 11 68 0M37 181c31 12 65 12 96 0" stroke="#D9A5B3" strokeWidth=".8" opacity=".65" />
                </svg>
              </div>
              <span className="garment-caption">An evening in the garden</span>
            </div>
          </div>
        </div>
      </section>

      {/* Chapter 05 — Reply */}
      <section id="reply" className="chapter reply" aria-labelledby="reply-title">
        <div className="chapter-inner">
          <ChapterLabel number="04 / 06" label="Your Reply" />

          <div className="reply-layout">
            <div className="reply-image-wrap">
              <img
                src={EVENT.images.terrace.src}
                alt={EVENT.images.terrace.alt}
                loading="lazy"
                decoding="async"
                width="1800"
                height="1200"
              />
              <p className="reply-image-caption">A place, a moment, a memory to share.</p>
            </div>

            <div className="reply-content">
              <p className="eyebrow">A little note from us</p>
              <h2 id="reply-title" className="serif">
                {EVENT.rsvpTitle}
              </h2>
              <p>{EVENT.rsvpCopy}</p>

              <div className="deadline-note">
                <Icon name="calendar" />
                <span>Reply by {EVENT.rsvpDeadline}</span>
              </div>

              {dateState?.deadlinePassed && (
                <p className="reply-closed" role="status">
                  Replies are now closed.
                </p>
              )}

              <RSVPForm onCopy={copyRSVP} />
            </div>
          </div>
        </div>
      </section>

      {/* Chapter 06 — Closing */}
      <section id="closing" className="chapter closing" aria-labelledby="closing-title">
        <div className="closing-inner">
          <Orchid className="closing-orchid closing-orchid-left" />
          <Orchid className="closing-orchid closing-orchid-right" flip />

          <div className="closing-moon">
            <MoonMark />
          </div>

          <p className="eyebrow">Until we meet beneath the stars</p>

          <h2 id="closing-title" className="closing-tagline">
            {EVENT.taglines[2]}
          </h2>

          <p className="closing-secondary">{EVENT.taglines[1]}</p>

          <div className="closing-rule" />

          <p className="closing-signature">{EVENT.signoff}</p>
          <p className="closing-date">{EVENT.signoffDate}</p>

          <p className="closing-footer">
            {EVENT.location} · {EVENT.date}
          </p>
        </div>
      </section>

      {/* Mobile chapter indicators */}
      <nav className="mobile-progress" aria-label="Invitation chapter progress">
        {CHAPTERS.map((chapter) => (
          <button
            key={chapter.id}
            type="button"
            aria-label={`Go to ${chapter.label}`}
            aria-current={activeChapter === chapter.id ? "step" : undefined}
            onClick={() => navigateTo(chapter.id)}
          >
            <span className="mobile-progress-dot" />
          </button>
        ))}
      </nav>
    </main>
  );
}
