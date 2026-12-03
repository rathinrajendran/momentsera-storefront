"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Gift,
  Heart,
  MapPin,
  Music2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";

const WEDDING_DATE = new Date("2026-10-25T16:00:00").getTime();
const BANK_DETAILS = "US1234567890AXISWEDDING2026";

const gallery = [
  "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&q=85&w=1000",
  "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&q=85&w=1000",
  "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&q=85&w=1000",
];

const story = [
  {
    date: "JUNE 2021",
    title: "A chance encounter",
    desc: "A rainy afternoon, a little bookstore café in Seattle, and a conversation that neither of us wanted to end.",
  },
  {
    date: "DECEMBER 2023",
    title: "Somewhere along the way",
    desc: "From winding streets in Europe to quiet mornings at home, every adventure felt a little more like us.",
  },
  {
    date: "AUGUST 2025",
    title: "The easiest yes",
    desc: "Under a blanket of stars in Napa Valley, Alexander asked the question. Sophia already knew her answer.",
  },
];

function getTimeLeft() {
  const difference = Math.max(0, WEDDING_DATE - Date.now());
  return {
    days: Math.floor(difference / 86_400_000),
    hours: Math.floor((difference / 3_600_000) % 24),
    minutes: Math.floor((difference / 60_000) % 60),
    seconds: Math.floor((difference / 1_000) % 60),
  };
}

export default function Nuvo() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [timeLeft, setTimeLeft] = useState(getTimeLeft);
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpGuests, setRsvpGuests] = useState("1");
  const [rsvpAttending, setRsvpAttending] = useState("yes");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [showGiftModal, setShowGiftModal] = useState(false);
  const [copiedBank, setCopiedBank] = useState(false);

  useEffect(() => {
    const audio = new Audio("https://assets.mixkit.co/music/preview/mixkit-serene-view-443.mp3");
    audio.loop = true;
    audio.volume = 0.35;
    audioRef.current = audio;
    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setTimeLeft(getTimeLeft()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!showGiftModal) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowGiftModal(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showGiftModal]);

  const toggleMusic = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }
    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  };

  const handleRsvpSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!rsvpName.trim()) return;
    setRsvpSubmitted(true);
  };

  const copyBankDetails = async () => {
    try {
      await navigator.clipboard.writeText(BANK_DETAILS);
      setCopiedBank(true);
      window.setTimeout(() => setCopiedBank(false), 2200);
    } catch {
      setCopiedBank(false);
    }
  };

  const countdown = [
    { label: "Days", value: timeLeft.days },
    { label: "Hours", value: timeLeft.hours },
    { label: "Minutes", value: timeLeft.minutes },
    { label: "Seconds", value: timeLeft.seconds },
  ];

  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f5f0] font-sans text-[#252821] selection:bg-[#c5a878]/30">
      <style jsx global>{`
        html {
          scroll-behavior: smooth;
        }
        @keyframes rise-in {
          from {
            opacity: 0;
            transform: translateY(22px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes soft-pulse {
          0%,
          100% {
            opacity: 0.65;
          }
          50% {
            opacity: 1;
          }
        }
        .rise-in {
          animation: rise-in 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) both;
        }
        .rise-delay-1 {
          animation-delay: 0.12s;
        }
        .rise-delay-2 {
          animation-delay: 0.24s;
        }
        .editorial-serif {
          font-family: Georgia, "Times New Roman", serif;
        }
        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            scroll-behavior: auto !important;
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      {/* Minimal navigation */}
      <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-5 text-white sm:px-10 lg:px-16">
        <a href="#home" aria-label="Sophia and Alexander home" className="editorial-serif text-xl tracking-wide">
          S <span className="text-[#e2c9a0] italic">&</span> A<span className="text-[#e2c9a0]">.</span>
        </a>
        <nav className="hidden items-center gap-8 text-[10px] tracking-[.22em] text-white/80 uppercase md:flex">
          <a className="transition hover:text-white" href="#story">
            Our story
          </a>
          <a className="transition hover:text-white" href="#details">
            The day
          </a>
          <a className="transition hover:text-white" href="#rsvp">
            RSVP
          </a>
        </nav>
        <a
          href="#rsvp"
          className="rounded-full border border-white/45 px-4 py-2 text-[10px] tracking-[.18em] uppercase transition hover:bg-white hover:text-[#252821] sm:px-5"
        >
          Join us <ArrowUpRight className="ml-1 inline h-3 w-3" />
        </a>
      </header>

      {/* Hero */}
      <section
        id="home"
        className="relative flex h-[100svh] max-h-[1100px] min-h-[760px] items-end justify-center overflow-hidden bg-[#30352d] px-5 pt-28 pb-16 text-center sm:pb-20"
      >
        <div
          className="absolute inset-0 scale-[1.03] bg-cover bg-center"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=90&w=2200')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/20 to-black/65" />
        <div className="absolute inset-0 bg-[#22281f]/10" />
        <div className="relative z-10 mx-auto w-full max-w-5xl text-white">
          <p className="rise-in mb-6 text-[10px] tracking-[.36em] text-white/80 uppercase sm:text-xs">Together with our families</p>
          <h1 className="editorial-serif rise-in rise-delay-1 text-[clamp(3.5rem,10vw,8.8rem)] leading-[.88] tracking-[-.055em]">
            Sophia <span className="font-normal text-[#e5cda6] italic">&</span>
            <br className="sm:hidden" /> Alexander
          </h1>
          <p className="rise-in rise-delay-2 mt-8 text-[10px] tracking-[.24em] text-white/85 uppercase sm:text-xs">
            October 25, 2026 <span className="mx-2 text-[#e5cda6]">·</span> Napa Valley, California
          </p>
          <a
            href="#invitation"
            className="rise-in rise-delay-2 mx-auto mt-12 inline-flex items-center gap-3 border-b border-white/50 pb-2 text-[10px] tracking-[.2em] uppercase transition hover:border-[#e5cda6] hover:text-[#e5cda6]"
          >
            Discover our day <ArrowDownRight className="h-4 w-4" />
          </a>
        </div>
        <div className="absolute bottom-7 left-6 hidden text-[9px] tracking-[.22em] text-white/60 uppercase [writing-mode:vertical-rl] sm:block">
          A celebration of love · 2026
        </div>
      </section>

      {/* Invitation */}
      <section id="invitation" className="px-6 py-24 text-center sm:py-32">
        <div className="mx-auto max-w-3xl">
          <Heart className="mx-auto mb-7 h-5 w-5 stroke-[1.2] text-[#ad8e60]" />
          <p className="mb-5 text-[10px] tracking-[.28em] text-[#8c8b7f] uppercase">A little note from us</p>
          <blockquote className="editorial-serif text-3xl leading-[1.35] tracking-[-.025em] text-[#34382f] sm:text-5xl sm:leading-[1.25]">
            “Two lives, two hearts, one beautiful story still unfolding.”
          </blockquote>
          <div className="mx-auto mt-8 h-px w-12 bg-[#c5a878]" />
          <p className="mt-5 text-xs text-[#77796f]">We would love to have you there.</p>
        </div>
      </section>

      {/* Couple profiles */}
      <section className="px-5 pb-24 sm:px-10 sm:pb-32">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-2 md:gap-8 lg:gap-16">
          <article className="group">
            <div className="relative mx-auto aspect-[4/5] max-w-[520px] overflow-hidden bg-[#e4e0d6]">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=85&w=1100"
                alt="Sophia Laurent"
                className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.035]"
              />
              <span className="absolute bottom-4 left-4 bg-[#f7f5f0]/90 px-3 py-2 text-[9px] tracking-[.22em] text-[#45483d] uppercase">
                The bride
              </span>
            </div>
            <div className="mx-auto max-w-[520px] pt-6 sm:pt-8">
              <p className="mb-2 text-[9px] tracking-[.25em] text-[#9b8058] uppercase">01 / Meet Sophia</p>
              <h2 className="editorial-serif text-4xl tracking-[-.035em] sm:text-5xl">Sophia Laurent</h2>
              <p className="mt-4 max-w-md text-sm leading-7 text-[#77796f]">
                Daughter of Mr. & Mrs. Laurent. A lover of modern art, thoughtful spaces, and slow mornings with a good coffee.
              </p>
            </div>
          </article>
          <article className="group md:mt-24">
            <div className="relative mx-auto aspect-[4/5] max-w-[520px] overflow-hidden bg-[#e4e0d6]">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=85&w=1100"
                alt="Alexander Vance"
                className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.035]"
              />
              <span className="absolute bottom-4 left-4 bg-[#f7f5f0]/90 px-3 py-2 text-[9px] tracking-[.22em] text-[#45483d] uppercase">
                The groom
              </span>
            </div>
            <div className="mx-auto max-w-[520px] pt-6 sm:pt-8">
              <p className="mb-2 text-[9px] tracking-[.25em] text-[#9b8058] uppercase">02 / Meet Alexander</p>
              <h2 className="editorial-serif text-4xl tracking-[-.035em] sm:text-5xl">Alexander Vance</h2>
              <p className="mt-4 max-w-md text-sm leading-7 text-[#77796f]">
                Son of Mr. & Mrs. Vance. An enthusiastic traveller, classical guitarist, and believer that the best things are better
                shared.
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* Countdown */}
      <section className="relative overflow-hidden bg-[#eae8df] px-5 py-20 sm:py-28">
        <div className="absolute -top-28 -right-20 h-80 w-80 rounded-full border border-[#c8b99f]/40" />
        <div className="absolute -top-16 -right-8 h-56 w-56 rounded-full border border-[#c8b99f]/40" />
        <div className="relative mx-auto max-w-5xl text-center">
          <p className="mb-4 text-[10px] tracking-[.3em] text-[#8e795b] uppercase">The day is getting closer</p>
          <h2 className="editorial-serif text-4xl tracking-[-.04em] sm:text-6xl">Until we say “I do”</h2>
          <div className="mx-auto mt-10 grid max-w-3xl grid-cols-2 border-t border-l border-[#cfc8b9] sm:grid-cols-4">
            {countdown.map((item) => (
              <div key={item.label} className="border-r border-b border-[#cfc8b9] px-4 py-7 sm:py-9">
                <div className="editorial-serif text-5xl tracking-[-.04em] tabular-nums sm:text-6xl">
                  {String(item.value).padStart(2, "0")}
                </div>
                <p className="mt-3 text-[9px] tracking-[.22em] text-[#7d7e72] uppercase">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story */}
      <section id="story" className="px-6 py-24 sm:py-32">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-[.8fr_1.2fr] md:gap-20">
          <div className="md:sticky md:top-20 md:self-start">
            <p className="mb-4 text-[10px] tracking-[.3em] text-[#9b8058] uppercase">A few favourite chapters</p>
            <h2 className="editorial-serif text-5xl leading-[1.05] tracking-[-.045em] sm:text-7xl">
              How it all
              <br />
              <span className="text-[#9b8058] italic">began.</span>
            </h2>
            <p className="mt-6 max-w-sm text-sm leading-7 text-[#77796f]">
              From a chance hello to a forever kind of love, these are a few moments that brought us here.
            </p>
          </div>
          <div className="border-t border-[#d9d5ca]">
            {story.map((step, index) => (
              <article key={step.date} className="grid gap-3 border-b border-[#d9d5ca] py-8 sm:grid-cols-[125px_1fr] sm:gap-8 sm:py-10">
                <p className="pt-1 text-[9px] tracking-[.2em] text-[#9b8058] uppercase">{step.date}</p>
                <div>
                  <span className="mb-3 block text-xs text-[#a4a295]">0{index + 1}</span>
                  <h3 className="editorial-serif text-3xl tracking-[-.025em] sm:text-4xl">{step.title}</h3>
                  <p className="mt-3 max-w-lg text-sm leading-7 text-[#77796f]">{step.desc}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Event details */}
      <section id="details" className="bg-[#30382f] px-5 py-20 text-[#f7f5f0] sm:px-10 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 flex flex-col justify-between gap-5 sm:mb-16 sm:flex-row sm:items-end">
            <div>
              <p className="mb-4 text-[10px] tracking-[.3em] text-[#d4bd98] uppercase">Save the date · 25.10.2026</p>
              <h2 className="editorial-serif text-5xl tracking-[-.04em] sm:text-7xl">The celebration</h2>
            </div>
            <p className="max-w-xs text-sm leading-6 text-white/60">
              A day full of good people, happy tears, and memories we’ll keep forever.
            </p>
          </div>
          <div className="grid border-t border-l border-white/20 md:grid-cols-2">
            <article className="border-r border-b border-white/20 p-6 sm:p-10 lg:p-12">
              <div className="flex items-center justify-between">
                <span className="text-[9px] tracking-[.25em] text-[#d4bd98] uppercase">01 / The vows</span>
                <CalendarDays className="h-5 w-5 text-[#d4bd98]" />
              </div>
              <h3 className="editorial-serif mt-8 text-3xl sm:text-4xl">The Ceremony</h3>
              <p className="mt-3 text-sm text-white/60">Sunday, October 25 · 4:00–5:30 PM</p>
              <div className="mt-8 space-y-3 border-t border-white/15 pt-6 text-sm text-white/80">
                <p className="flex gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#d4bd98]" />
                  The Glasshouse Conservatory, Napa, CA
                </p>
                <p className="flex gap-3">
                  <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-[#d4bd98]" />
                  Please arrive by 3:30 PM
                </p>
              </div>
              <p className="mt-7 text-xs leading-6 text-white/50">
                Dress code: Formal / Black-tie optional. Garden-friendly footwear recommended.
              </p>
            </article>
            <article className="border-r border-b border-white/20 p-6 sm:p-10 lg:p-12">
              <div className="flex items-center justify-between">
                <span className="text-[9px] tracking-[.25em] text-[#d4bd98] uppercase">02 / The party</span>
                <Heart className="h-5 w-5 text-[#d4bd98]" />
              </div>
              <h3 className="editorial-serif mt-8 text-3xl sm:text-4xl">The Reception</h3>
              <p className="mt-3 text-sm text-white/60">Sunday, October 25 · 6:30 PM till late</p>
              <div className="mt-8 space-y-3 border-t border-white/15 pt-6 text-sm text-white/80">
                <p className="flex gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#d4bd98]" />
                  Vintners Grand Ballroom, Napa, CA
                </p>
                <p className="flex gap-3">
                  <Music2 className="mt-0.5 h-4 w-4 shrink-0 text-[#d4bd98]" />
                  Dinner, live music, and dancing
                </p>
              </div>
              <p className="mt-7 text-xs leading-6 text-white/50">Come ready for a wonderful evening with our favourite people.</p>
            </article>
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="px-5 py-24 sm:px-10 sm:py-32">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 flex items-end justify-between gap-4 sm:mb-14">
            <div>
              <p className="mb-3 text-[10px] tracking-[.3em] text-[#9b8058] uppercase">Little moments, big memories</p>
              <h2 className="editorial-serif text-4xl tracking-[-.04em] sm:text-6xl">In good company</h2>
            </div>
            <span className="hidden text-[9px] tracking-[.2em] text-[#8a8b80] uppercase sm:block">A glimpse into our world</span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
            {gallery.map((src, index) => (
              <div key={src} className={`group relative overflow-hidden bg-[#e4e0d6] ${index === 1 ? "mt-8 sm:mt-12" : ""}`}>
                <img
                  src={src}
                  alt={`Wedding inspiration moment ${index + 1}`}
                  loading="lazy"
                  className="aspect-[4/5] h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                />
                <span className="absolute bottom-3 left-3 text-[9px] tracking-[.2em] text-white uppercase drop-shadow">
                  Moment 0{index + 1}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RSVP */}
      <section id="rsvp" className="bg-[#eae8df] px-5 py-20 sm:px-10 sm:py-28">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_.9fr] lg:gap-24">
          <div className="flex flex-col justify-center">
            <p className="mb-4 text-[10px] tracking-[.3em] text-[#9b8058] uppercase">It wouldn’t be the same without you</p>
            <h2 className="editorial-serif text-5xl leading-[1.02] tracking-[-.045em] sm:text-7xl">
              Will you be
              <br />
              <span className="text-[#9b8058] italic">there?</span>
            </h2>
            <p className="mt-6 max-w-md text-sm leading-7 text-[#77796f]">
              We hope you can celebrate with us. Kindly reply by September 15, 2026.
            </p>
            <button
              onClick={() => setShowGiftModal(true)}
              className="mt-8 inline-flex w-fit items-center gap-2 border-b border-[#a38b68] pb-2 text-[10px] tracking-[.18em] text-[#5b5e52] uppercase transition hover:text-[#9b8058]"
            >
              Wedding wishes & registry <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="bg-[#f7f5f0] p-6 sm:p-10 lg:p-12">
            {!rsvpSubmitted ? (
              <form onSubmit={handleRsvpSubmit} className="space-y-7">
                <div className="mb-8 border-b border-[#d9d5ca] pb-5">
                  <p className="text-[9px] tracking-[.25em] text-[#9b8058] uppercase">Kindly respond</p>
                  <h3 className="editorial-serif mt-2 text-3xl">Your RSVP</h3>
                </div>
                <div>
                  <label htmlFor="rsvp-name" className="mb-2 block text-[9px] tracking-[.2em] text-[#77796f] uppercase">
                    Your full name
                  </label>
                  <input
                    id="rsvp-name"
                    type="text"
                    required
                    value={rsvpName}
                    onChange={(event) => setRsvpName(event.target.value)}
                    placeholder="Enter your name"
                    className="w-full border-b border-[#cfc8b9] bg-transparent px-0 py-3 text-sm transition outline-none placeholder:text-[#aaa99e] focus:border-[#8d7656]"
                  />
                </div>
                <div>
                  <label htmlFor="rsvp-attending" className="mb-2 block text-[9px] tracking-[.2em] text-[#77796f] uppercase">
                    Will you be joining us?
                  </label>
                  <select
                    id="rsvp-attending"
                    value={rsvpAttending}
                    onChange={(event) => setRsvpAttending(event.target.value)}
                    className="w-full border-b border-[#cfc8b9] bg-transparent px-0 py-3 text-sm outline-none focus:border-[#8d7656]"
                  >
                    <option value="yes">Joyfully accepts</option>
                    <option value="no">Regretfully declines</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="rsvp-guests" className="mb-2 block text-[9px] tracking-[.2em] text-[#77796f] uppercase">
                    Number of guests
                  </label>
                  <select
                    id="rsvp-guests"
                    value={rsvpGuests}
                    onChange={(event) => setRsvpGuests(event.target.value)}
                    disabled={rsvpAttending === "no"}
                    className="w-full border-b border-[#cfc8b9] bg-transparent px-0 py-3 text-sm outline-none focus:border-[#8d7656] disabled:opacity-40"
                  >
                    <option value="1">1 guest</option>
                    <option value="2">2 guests</option>
                    <option value="3">3 guests</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="group flex w-full items-center justify-between bg-[#30382f] px-5 py-4 text-[10px] tracking-[.2em] text-white uppercase transition hover:bg-[#4b5847]"
                >
                  <span>Send your response</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
                <p className="text-center text-[10px] leading-5 text-[#8a8b80]">With love, Sophia & Alexander</p>
              </form>
            ) : (
              <div className="flex min-h-[360px] flex-col items-center justify-center text-center">
                <CheckCircle2 className="h-10 w-10 text-[#8c9a7b]" />
                <p className="mt-6 text-[9px] tracking-[.25em] text-[#9b8058] uppercase">Response noted</p>
                <h3 className="editorial-serif mt-3 text-4xl">Thank you, {rsvpName}.</h3>
                <p className="mt-4 max-w-sm text-sm leading-7 text-[#77796f]">
                  {rsvpAttending === "yes"
                    ? `We’re so happy you’ll be celebrating with us${rsvpGuests === "1" ? "" : ` with ${rsvpGuests} guests`}.`
                    : "Thank you for letting us know. You’ll be missed and will be in our thoughts."}
                </p>
                <button
                  onClick={() => {
                    setRsvpSubmitted(false);
                  }}
                  className="mt-7 border-b border-[#a38b68] pb-1 text-[9px] tracking-[.2em] text-[#5b5e52] uppercase"
                >
                  Edit response
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#30382f] px-5 py-12 text-center text-white sm:py-16">
        <a href="#home" className="editorial-serif text-3xl tracking-wide">
          Sophia <span className="text-[#d4bd98] italic">&</span> Alexander
        </a>
        <p className="mt-4 text-[9px] tracking-[.25em] text-white/50 uppercase">October 25, 2026 · Napa Valley</p>
        <div className="mx-auto my-7 h-px w-10 bg-[#d4bd98]/60" />
        <p className="text-[9px] tracking-[.18em] text-white/40 uppercase">Made with love · For our favourite people</p>
      </footer>

      {/* Floating music control */}
      <button
        onClick={toggleMusic}
        aria-label={isPlaying ? "Pause wedding music" : "Play wedding music"}
        className="fixed right-5 bottom-5 z-40 flex h-12 items-center gap-2 rounded-full border border-white/60 bg-[#f7f5f0]/90 px-4 text-[9px] tracking-[.15em] text-[#30382f] uppercase shadow-lg backdrop-blur-md transition hover:bg-white sm:right-7 sm:bottom-7"
      >
        {isPlaying ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        {isPlaying ? "Pause music" : "Play music"}
      </button>

      {/* Registry modal */}
      {showGiftModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171b16]/65 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowGiftModal(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="registry-title"
            className="relative w-full max-w-lg bg-[#f7f5f0] p-7 shadow-2xl sm:p-10"
          >
            <button
              onClick={() => setShowGiftModal(false)}
              aria-label="Close registry"
              className="absolute top-4 right-4 p-2 text-[#77796f] transition hover:text-[#252821]"
            >
              <X className="h-5 w-5" />
            </button>
            <Gift className="mx-auto h-6 w-6 text-[#9b8058]" />
            <p className="mt-5 text-center text-[9px] tracking-[.25em] text-[#9b8058] uppercase">Your kindness means everything</p>
            <h3 id="registry-title" className="editorial-serif mt-3 text-center text-4xl">
              A little wedding wish
            </h3>
            <p className="mx-auto mt-4 max-w-sm text-center text-sm leading-7 text-[#77796f]">
              Your presence is the greatest gift. If you’d like to contribute to our future home or honeymoon, details are below.
            </p>
            <div className="mt-8 border border-[#d9d5ca] p-5">
              <p className="text-[9px] tracking-[.2em] text-[#9b8058] uppercase">Bank transfer details</p>
              <p className="mt-3 font-mono text-sm break-all text-[#34382f]">{BANK_DETAILS}</p>
              <button
                onClick={copyBankDetails}
                className="mt-4 inline-flex items-center gap-2 text-[10px] tracking-[.18em] text-[#5b5e52] uppercase transition hover:text-[#9b8058]"
              >
                {copiedBank ? <Check className="h-3.5 w-3.5" /> : <Gift className="h-3.5 w-3.5" />}
                {copiedBank ? "Copied to clipboard" : "Copy details"}
              </button>
            </div>
            <button
              onClick={() => setShowGiftModal(false)}
              className="mt-6 w-full bg-[#30382f] px-5 py-4 text-[10px] tracking-[.2em] text-white uppercase transition hover:bg-[#4b5847]"
            >
              Close
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
