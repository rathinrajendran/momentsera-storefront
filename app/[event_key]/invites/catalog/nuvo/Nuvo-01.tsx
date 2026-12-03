"use client";

import React, { useEffect, useRef, useState } from "react";
import { useInviteData } from "../../../../../hooks/useInviteData";
import GallerySection from "../components/common/GallerySection";
import { getSectionConfig } from "../../../../../utils/section-visibility";
import { useUnlockedSections } from "../../../../../hooks/useUnlockedSections";
import WishesSection from "../components/common/WishesSection";
import AudioPlayer from "../../../../../components/ui/AudioPlayer";
import { ArrowUpRight, CalendarDays, Check, CheckCircle2, Gift, Heart, MapPin, Music2, X } from "lucide-react";

const DUMMY_HERO = "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=90&w=2200";
const DUMMY_GALLERY = [
  "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&q=85&w=1000",
  "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&q=85&w=1000",
];

function getTimeLeft(targetDate: number) {
  const d = Math.max(0, targetDate - Date.now());
  return {
    days: Math.floor(d / 86_400_000),
    hours: Math.floor((d / 3_600_000) % 24),
    minutes: Math.floor((d / 60_000) % 60),
    seconds: Math.floor((d / 1_000) % 60),
  };
}

/** Scroll reveal: opacity + transform only, disabled by prefers-reduced-motion (see global CSS). */
function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -80px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`rv ${on ? "rv-in" : ""} ${className}`}>
      {children}
    </div>
  );
}

export default function Nuvo({ data, eventKey, design, settings }: { data: any; eventKey: string; design?: any; settings: any }) {
  const invite = useInviteData(data);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpGuests, setRsvpGuests] = useState("1");
  const [rsvpAttending, setRsvpAttending] = useState("yes");
  const [rsvpError, setRsvpError] = useState("");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [showGiftModal, setShowGiftModal] = useState(false);
  const [copiedBank, setCopiedBank] = useState(false);
  const wishesContainerRef = useRef<HTMLElement | null>(null);
  const [wishRefreshKey, setWishRefreshKey] = useState(0);

  const firstName = invite.firstName || invite.announcement?.bride?.name || "Bride";
  const secondName = invite.secondName || invite.announcement?.groom?.name || "Groom";
  const heroImage = invite.heroImage || invite.media?.main?.file_url || DUMMY_HERO;
  const primaryFunction = invite.primaryFunction || invite.eventFunctions?.[0];
  const eventFunctions = invite.eventFunctions?.length ? invite.eventFunctions : primaryFunction ? [primaryFunction] : [];
  const primaryDate = primaryFunction?.startTime
    ? new Date(primaryFunction.startTime)
    : primaryFunction?.date
      ? new Date(primaryFunction.date)
      : null;
  const validDate = primaryDate && !Number.isNaN(primaryDate.getTime());
  const weddingDate = validDate ? primaryDate!.getTime() : Date.now();
  const primaryDateLabel = validDate ? primaryDate!.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : "";
  const primaryVenue = primaryFunction?.locationName || "";
  const bankDetails = data?.gift?.bank_details || data?.gifts?.bank_details || "";
  const galleryConfig = getSectionConfig(settings?.section_visibility, "gallery");
  const wishesConfig = getSectionConfig(settings?.section_visibility, "wishes");
  const { unlockedSections, setUnlockedSections } = useUnlockedSections(eventKey);
  const initials = `${firstName.charAt(0)} & ${secondName.charAt(0)}`;

  useEffect(() => {
    setTimeLeft(getTimeLeft(weddingDate));
    const t = window.setInterval(() => setTimeLeft(getTimeLeft(weddingDate)), 1000);
    return () => window.clearInterval(t);
  }, [weddingDate]);

  useEffect(() => {
    if (!showGiftModal) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setShowGiftModal(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showGiftModal]);

  const handleRsvpSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!rsvpName.trim()) {
      setRsvpError("Enter your name so we know who is replying.");
      return;
    }
    setRsvpError("");
    setRsvpSubmitted(true);
  };
  const copyBankDetails = async () => {
    if (!bankDetails) return;
    try {
      await navigator.clipboard.writeText(bankDetails);
      setCopiedBank(true);
      window.setTimeout(() => setCopiedBank(false), 2200);
    } catch {
      setCopiedBank(false);
    }
  };
  const countdown = [
    ["days", timeLeft.days],
    ["hours", timeLeft.hours],
    ["minutes", timeLeft.minutes],
    ["seconds", timeLeft.seconds],
  ] as const;

  const field =
    "mt-2 w-full border border-[#a9b3a5]/50 bg-[#1b2a22] px-4 py-3 text-[#eee8d8] outline-none transition-colors focus:border-[#c99a4b] disabled:opacity-40";
  const btnSolid =
    "inline-flex min-h-12 items-center justify-center gap-2 bg-[#c99a4b] px-7 text-[#1b2a22] transition-colors hover:bg-[#eee8d8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c99a4b]";

  return (
    <main className="min-h-screen overflow-hidden bg-[#1b2a22] font-sans text-[#eee8d8] selection:bg-[#c99a4b]/40">
      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap");
        html {
          scroll-behavior: smooth;
        }
        .disp {
          font-family: "Instrument Serif", Georgia, serif;
          font-weight: 400;
          letter-spacing: -0.01em;
        }
        .rv {
          opacity: 0;
          transform: translateY(24px);
          transition:
            opacity 0.85s cubic-bezier(0.22, 1, 0.36, 1),
            transform 0.85s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .rv-in {
          opacity: 1;
          transform: none;
        }
        .ln {
          display: block;
          overflow: hidden;
          padding-bottom: 0.08em;
        }
        .ln > span {
          display: block;
          transform: translateY(110%);
          animation: nuvo-rise 0.9s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .fade-in {
          opacity: 0;
          animation: nuvo-fade 1.1s forwards;
        }
        .glow {
          animation: nuvo-drift 14s ease-in-out infinite alternate;
          will-change: transform;
        }
        .grain::after {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          opacity: 0.08;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.8' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
        }
        @keyframes nuvo-rise {
          to {
            transform: none;
          }
        }
        @keyframes nuvo-fade {
          to {
            opacity: 1;
          }
        }
        @keyframes nuvo-drift {
          from {
            transform: translate3d(-4%, 0, 0);
          }
          to {
            transform: translate3d(4%, 6%, 0);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          html {
            scroll-behavior: auto;
          }
          .rv {
            opacity: 1;
            transform: none;
            transition: none;
          }
          .ln > span {
            transform: none;
            animation: none;
          }
          .fade-in {
            opacity: 1;
            animation: none;
          }
          .glow {
            animation: none;
          }
        }
      `}</style>

      {/* Nav */}
      <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-5 sm:px-10 lg:px-16">
        <a href="#home" aria-label={`${firstName} and ${secondName}, home`} className="disp text-2xl">
          {initials}
        </a>
        <nav aria-label="Sections" className="hidden items-center gap-8 text-sm text-[#eee8d8]/80 md:flex">
          <a className="transition hover:text-[#c99a4b]" href="#story">
            Our story
          </a>
          <a className="transition hover:text-[#c99a4b]" href="#details">
            The day
          </a>
          <a className="transition hover:text-[#c99a4b]" href="#rsvp">
            RSVP
          </a>
        </nav>
        <a href="#rsvp" className="border border-[#c99a4b] px-5 py-2 text-sm transition-colors hover:bg-[#c99a4b] hover:text-[#1b2a22]">
          Reply
        </a>
      </header>

      {/* Hero */}
      <section id="home" className="grain relative flex min-h-svh items-center justify-center overflow-hidden px-5 text-center">
        <img src={heroImage} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover opacity-40" />
        <div
          aria-hidden
          className="glow absolute top-[34%] left-1/2 -mt-[45vmax] -ml-[45vmax] h-[90vmax] w-[90vmax] rounded-full bg-[radial-gradient(closest-side,rgba(201,154,75,0.25),transparent)]"
        />
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(27,42,34,0.2)_30%,rgba(10,16,12,0.85))]" />
        <div className="relative">
          <p className="fade-in text-[#c99a4b]" style={{ animationDelay: "0.2s" }}>
            Together with our families, you are invited
          </p>
          <h1 className="disp mt-6 text-[clamp(4.5rem,18vw,14rem)] leading-[0.92]">
            <span className="ln">
              <span style={{ animationDelay: "0.5s" }}>{firstName}</span>
            </span>
            <span className="ln">
              <span className="disp text-[0.45em] leading-[1.2] text-[#c99a4b] italic" style={{ animationDelay: "0.65s" }}>
                and
              </span>
            </span>
            <span className="ln">
              <span style={{ animationDelay: "0.8s" }}>{secondName}</span>
            </span>
          </h1>
          <p className="fade-in mt-8 text-lg text-[#a9b3a5]" style={{ animationDelay: "1.5s" }}>
            {primaryDateLabel || "Wedding day"}
            {primaryVenue ? `, ${primaryVenue}` : ""}
          </p>
        </div>
        <a href="#invitation" aria-label="Scroll to invitation" className="absolute bottom-6 left-1/2 -translate-x-1/2 p-4">
          <span className="block h-14 w-px bg-[#c99a4b]" />
        </a>
      </section>

      {/* Invitation */}
      <section id="invitation" className="px-6 py-28 text-center sm:py-40">
        <Reveal className="mx-auto max-w-4xl">
          <Heart className="mx-auto mb-8 h-5 w-5 stroke-[1.2] text-[#c99a4b]" aria-hidden />
          <blockquote className="disp text-[clamp(1.9rem,4.5vw,3.5rem)] leading-[1.15]">
            {invite.announcement?.invitationMessage || "Two lives, two hearts, one beautiful story still unfolding."}
          </blockquote>
          <p className="mt-8 text-[#a9b3a5]">{invite.announcement?.openingLine || "We would love to have you there."}</p>
        </Reveal>
      </section>

      {/* Couple */}
      <section aria-label="The couple" className="bg-[#25382e] px-5 py-24 sm:px-10 sm:py-32">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-2 lg:gap-20">
          {[
            {
              name: firstName,
              role: "The bride",
              image: invite?.media?.bride?.file_url || invite?.announcement?.bride?.image || DUMMY_GALLERY[0],
              description: invite?.announcement?.bride?.description,
            },
            {
              name: secondName,
              role: "The groom",
              image: invite?.media?.groom?.file_url || invite?.announcement?.groom?.image || DUMMY_GALLERY[1],
              description: invite?.announcement?.groom?.description,
            },
          ].map((p, i) => (
            <Reveal key={p.role} delay={i * 120} className={i === 1 ? "md:mt-20" : ""}>
              <article className="group">
                <div className="relative aspect-[4/5] overflow-hidden bg-[#1b2a22]">
                  <img
                    src={p.image}
                    alt={`${p.name}, ${p.role.toLowerCase()}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
                <h2 className="disp mt-6 text-5xl">{p.name}</h2>
                <p className="mt-1 text-[#c99a4b]">{p.role}</p>
                <p className="mt-4 max-w-md text-[#a9b3a5]">
                  {p.description || "A beautiful story, shared with the people who matter most."}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Countdown */}
      <section aria-labelledby="cd-h" className="px-5 py-24 text-center sm:py-32">
        <Reveal>
          <h2 id="cd-h" className="disp text-5xl sm:text-7xl">
            Until we say “I do”
          </h2>
          <dl className="mt-12 flex justify-center gap-6 sm:gap-14" aria-label="Time until the wedding">
            {countdown.map(([label, value]) => (
              <div key={label} className="flex min-w-14 flex-col-reverse">
                <dt className="text-sm text-[#a9b3a5]">{label}</dt>
                <dd className="disp text-5xl tabular-nums sm:text-7xl">{String(value).padStart(2, "0")}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      {/* Story */}
      <section id="story" className="bg-[#25382e] px-6 py-24 sm:py-32">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-[.8fr_1.2fr] md:gap-20">
          <Reveal className="md:sticky md:top-20 md:self-start">
            <h2 className="disp text-6xl leading-[1] sm:text-8xl">How we got here</h2>
            <p className="mt-6 max-w-sm text-[#a9b3a5]">
              From a chance hello to a forever kind of love, these are a few moments that brought us here.
            </p>
          </Reveal>
          <Reveal>
            <ol className="border-t border-[#a9b3a5]/25">
              {(invite.story?.length
                ? invite.story
                : invite.loveStory?.length
                  ? invite.loveStory
                  : [
                      {
                        date: primaryDateLabel || "The big day",
                        title: "A new chapter",
                        desc: invite.announcement?.invitationMessage || `The beginning of forever for ${firstName} and ${secondName}.`,
                      },
                    ]
              ).map((step: any, i: number) => (
                <li
                  key={`${step.date || step.event_date || "step"}-${i}`}
                  className="grid gap-2 border-b border-[#a9b3a5]/25 py-8 sm:grid-cols-[9rem_1fr] sm:gap-8"
                >
                  <time className="disp text-2xl text-[#c99a4b]">{step.date || step.event_date || ""}</time>
                  <div>
                    <h3 className="disp text-3xl sm:text-4xl">{step.title || step.heading || "Our story"}</h3>
                    <p className="mt-3 max-w-lg text-[#a9b3a5]">{step.desc || step.description || step.content || ""}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      {/* Event details */}
      <section id="details" className="px-5 py-24 sm:px-10 sm:py-32">
        <div className="mx-auto max-w-6xl">
          <Reveal className="mb-14 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <h2 className="disp text-6xl sm:text-8xl">The celebration</h2>
            <p className="max-w-xs text-[#a9b3a5]">{primaryDateLabel ? `Save the date: ${primaryDateLabel}.` : "Details coming soon."}</p>
          </Reveal>
          <div className="grid border-t border-l border-[#a9b3a5]/25 md:grid-cols-2">
            {eventFunctions.map((fn: any, i: number) => {
              const date = fn.startTime ? new Date(fn.startTime) : fn.date ? new Date(fn.date) : null;
              const dateText =
                date && !Number.isNaN(date.getTime())
                  ? date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })
                  : "";
              const timeText = fn.startTime
                ? new Date(fn.startTime).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
                : "";
              return (
                <article key={fn.function_key || fn.id || `${fn.title}-${i}`} className="border-r border-b border-[#a9b3a5]/25 p-6 sm:p-10">
                  <div className="flex items-start justify-between">
                    <h3 className="disp text-4xl">{fn.title || "Wedding event"}</h3>
                    {i === 0 ? (
                      <CalendarDays className="h-5 w-5 text-[#c99a4b]" aria-hidden />
                    ) : (
                      <Heart className="h-5 w-5 text-[#c99a4b]" aria-hidden />
                    )}
                  </div>
                  <p className="mt-3 text-[#c99a4b]">
                    {dateText}
                    {timeText ? `, ${timeText}` : ""}
                  </p>
                  <div className="mt-6 space-y-3 border-t border-[#a9b3a5]/20 pt-6 text-[#a9b3a5]">
                    {fn.locationName && (
                      <p className="flex gap-3">
                        <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#c99a4b]" aria-hidden />
                        {fn.locationName}
                      </p>
                    )}
                    {fn.description && (
                      <p className="flex gap-3">
                        <Music2 className="mt-1 h-4 w-4 shrink-0 text-[#c99a4b]" aria-hidden />
                        {fn.description}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Gallery: kept on a light band so the shared component renders as designed */}
      {!galleryConfig.hidden && (
        <section id="gallery" className="bg-[#eee8d8] px-5 py-24 text-[#1b2a22] sm:px-10 sm:py-32">
          <div className="mx-auto max-w-6xl">
            <h2 className="disp mb-12 text-5xl sm:text-7xl">In good company</h2>
            <GallerySection
              animationKey="nuvo-modern"
              getMotionProps={(delay: number) => ({ transition: { delay } })}
              layout={invite.galleryLayout}
              urls={invite.galleryUrls}
              fallback={heroImage}
              title="Gallery"
              isProtected={galleryConfig.protected}
              password={galleryConfig.password}
              unlockedSections={unlockedSections}
              setUnlockedSections={setUnlockedSections}
            />
          </div>
        </section>
      )}

      {/* Music */}
      <section id="music" className="px-5 py-20 sm:px-10 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="disp mb-8 text-5xl sm:text-6xl">Press play</h2>
          <AudioPlayer
            src={data?.music?.background_audio ?? ""}
            name={data?.music?.background_audio_name ?? "Our soundtrack"}
            cover={heroImage}
            variant={data?.music?.audio_player_variant}
            allowMute={data?.music?.allow_mute ?? true}
            loop={data?.music?.loop_music ?? true}
            fadeIn={data?.music?.fade_in ?? false}
            fadeOut={data?.music?.fade_out ?? false}
            volume={data?.music?.volume_level ?? 60}
          />
        </div>
      </section>

      {/* Wishes */}
      {!wishesConfig.hidden && (
        <section id="wishes" className="bg-[#eee8d8] px-5 py-20 text-[#1b2a22] sm:px-10 sm:py-24">
          <div className="mx-auto max-w-6xl">
            <WishesSection
              animationKey="nuvo-modern"
              getMotionProps={(delay: number) => ({ transition: { delay } })}
              eventKey={eventKey}
              wishesRaw={invite.wishesRaw}
              wishesContainerRef={wishesContainerRef}
              wishRefreshKey={wishRefreshKey}
              setWishRefreshKey={setWishRefreshKey}
              title={invite.wishesTitle ?? "Best Wishes"}
              isIcon={false}
              isProtected={wishesConfig.protected}
              password={wishesConfig.password}
              unlockedSections={unlockedSections}
              setUnlockedSections={setUnlockedSections}
            />
          </div>
        </section>
      )}

      {/* RSVP */}
      <section id="rsvp" aria-labelledby="rsvp-h" className="bg-[#25382e] px-5 py-24 sm:px-10 sm:py-32">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_.9fr] lg:gap-24">
          <Reveal className="flex flex-col justify-center">
            <h2 id="rsvp-h" className="disp text-6xl leading-[1] sm:text-8xl">
              Will you join us?
            </h2>
            <p className="mt-6 max-w-md text-[#a9b3a5]">
              We hope you can celebrate with us. Please reply by{" "}
              {invite.rsvpDeadline || data?.rsvp?.deadline || "the date noted in your invitation"}.
            </p>
            <button
              onClick={() => setShowGiftModal(true)}
              className="mt-8 inline-flex w-fit items-center gap-2 border-b border-[#c99a4b] pb-1 transition-colors hover:text-[#c99a4b]"
            >
              Wedding wishes and registry <ArrowUpRight className="h-4 w-4" aria-hidden />
            </button>
          </Reveal>

          <div className="bg-[#1b2a22] p-6 sm:p-10">
            {!rsvpSubmitted ? (
              <form onSubmit={handleRsvpSubmit} noValidate className="grid gap-6">
                <h3 className="disp text-4xl">Your reply</h3>
                <div>
                  <label htmlFor="rsvp-name">Full name</label>
                  <input
                    id="rsvp-name"
                    type="text"
                    autoComplete="name"
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    aria-invalid={!!rsvpError}
                    aria-describedby="rsvp-name-err"
                    className={field}
                  />
                  <p id="rsvp-name-err" role="alert" className="mt-1 text-sm text-[#f0b49a]">
                    {rsvpError}
                  </p>
                </div>
                <div>
                  <label htmlFor="rsvp-attending">Will you be joining us?</label>
                  <select id="rsvp-attending" value={rsvpAttending} onChange={(e) => setRsvpAttending(e.target.value)} className={field}>
                    <option value="yes">Joyfully accept</option>
                    <option value="no">Regretfully decline</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="rsvp-guests">Number of guests</label>
                  <select
                    id="rsvp-guests"
                    value={rsvpGuests}
                    onChange={(e) => setRsvpGuests(e.target.value)}
                    disabled={rsvpAttending === "no"}
                    className={field}
                  >
                    {[1, 2, 3].map((n) => (
                      <option key={n} value={String(n)}>
                        {n} {n === 1 ? "guest" : "guests"}
                      </option>
                    ))}
                  </select>
                </div>
                <button type="submit" className={`${btnSolid} justify-between`}>
                  Send your reply <ArrowUpRight className="h-4 w-4" aria-hidden />
                </button>
                <p className="text-center text-sm text-[#a9b3a5]">
                  With love, {firstName} and {secondName}
                </p>
              </form>
            ) : (
              <div role="status" className="flex min-h-[360px] flex-col items-center justify-center text-center">
                <CheckCircle2 className="h-10 w-10 text-[#c99a4b]" aria-hidden />
                <h3 className="disp mt-6 text-4xl">Thank you, {rsvpName}.</h3>
                <p className="mt-4 max-w-sm text-[#a9b3a5]">
                  {rsvpAttending === "yes"
                    ? `We’re so happy you’ll be celebrating with us${rsvpGuests === "1" ? "" : ` with ${rsvpGuests} guests`}.`
                    : "Thank you for letting us know. You’ll be missed and will be in our thoughts."}
                </p>
                <button
                  onClick={() => setRsvpSubmitted(false)}
                  className="mt-7 border-b border-[#c99a4b] pb-1 transition-colors hover:text-[#c99a4b]"
                >
                  Edit reply
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-5 py-16 text-center">
        <a href="#home" className="disp text-4xl">
          {firstName} <span className="text-[#c99a4b] italic">and</span> {secondName}
        </a>
        <p className="mt-4 text-[#a9b3a5]">
          {primaryDateLabel || "Wedding day"}
          {primaryVenue ? `, ${primaryVenue}` : ""}
        </p>
        <p className="mt-10 text-sm text-[#a9b3a5]/70">Thank you for being part of our story.</p>
      </footer>

      {/* Registry modal */}
      {showGiftModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onMouseDown={(e) => e.target === e.currentTarget && setShowGiftModal(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="registry-title"
            className="relative w-full max-w-lg bg-[#1b2a22] p-7 shadow-2xl sm:p-10"
          >
            <button
              onClick={() => setShowGiftModal(false)}
              aria-label="Close registry"
              className="absolute top-4 right-4 p-2 text-[#a9b3a5] transition-colors hover:text-[#eee8d8]"
            >
              <X className="h-5 w-5" />
            </button>
            <Gift className="mx-auto h-6 w-6 text-[#c99a4b]" aria-hidden />
            <h3 id="registry-title" className="disp mt-4 text-center text-4xl">
              A little wedding wish
            </h3>
            <p className="mx-auto mt-4 max-w-sm text-center text-[#a9b3a5]">
              Your presence is the greatest gift. If you’d like to contribute to our future home or honeymoon, details are below.
            </p>
            <div className="mt-8 border border-[#a9b3a5]/30 p-5">
              <p className="text-[#c99a4b]">Bank transfer details</p>
              <p className="mt-3 font-mono text-sm break-all">{bankDetails || "Gift details have not been provided."}</p>
              {bankDetails && (
                <button onClick={copyBankDetails} className="mt-4 inline-flex items-center gap-2 transition-colors hover:text-[#c99a4b]">
                  {copiedBank ? <Check className="h-4 w-4" /> : <Gift className="h-4 w-4" />}
                  {copiedBank ? "Copied" : "Copy details"}
                </button>
              )}
            </div>
            <button onClick={() => setShowGiftModal(false)} className={`${btnSolid} mt-6 w-full`}>
              Close
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
