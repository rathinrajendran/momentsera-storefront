"use client";

import Image from "next/image";
import { useEffect, useState, useMemo } from "react";

import { useRouter } from "next/navigation";

import { addDays, differenceInSeconds } from "date-fns";

import { motion, type Variants } from "framer-motion";

import {
  Sparkles,
  Languages,
  Clock,
  MapPin,
  Megaphone,
  CalendarDays,
  Shirt,
  Images,
  Music,
  Heart,
  CheckCircle,
  Phone,
  BookHeart,
  CircleHelp,
  LucideIcon,
  ChevronLeftIcon,
  ShieldCheck,
  Palette,
  Rocket,
  Share2,
  Link,
  Lock,
  Smartphone,
  Cloud,
  RefreshCw,
  Users,
  SquarePen,
  Printer,
  Timer,
} from "lucide-react";

import { Header } from "../../../../(marketing)/components/header/Header";

import { Carousel, CarouselContent, CarouselItem } from "../../../../../components/ui/carousel";

import { Footer } from "../../../../(marketing)/components/footer/Footer";

import { Button } from "../../../../../components/ui/button";
import { H2 } from "../../../../../components/ui/H2";
import { H6 } from "../../../../../components/ui/H6";
import { Para } from "../../../../../components/ui/Para";

import { getAccessToken, refreshSession } from "../../../../../lib/api/apiClient";

import { createBuyNowEvent, submitOnboarding } from "./onboarding/actions";

/* ──────────────────────────────────────────
   TOKENS
────────────────────────────────────────── */

const fadeUp: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
  },

  show: {
    opacity: 1,
    y: 0,

    transition: {
      duration: 0.8,
    },
  },
};

/* ──────────────────────────────────────────
   COMPONENT
────────────────────────────────────────── */

export default function InviteInner({ invite }: any) {
  const router = useRouter();

  const [mounted, setMounted] = useState(false);

  const [secondsLeft, setSecondsLeft] = useState(0);

  const [checkingAuth, setCheckingAuth] = useState(false);

  const targetDate = useMemo(() => addDays(new Date(), 5), []);

  /* ─────────────────────────────
     ICON MAP
  ───────────────────────────── */

  const iconMap: Record<string, LucideIcon> = {
    megaphone: Megaphone,
    "calendar-days": CalendarDays,
    clock: Clock,
    shirt: Shirt,
    images: Images,
    music: Music,
    heart: Heart,
    "check-circle": CheckCircle,
    link: Link,
    lock: Lock,
    printer: Printer,
    palette: Palette,
    timer: Timer,
    "map-pin": MapPin,
    phone: Phone,
    "book-heart": BookHeart,
    "circle-help": CircleHelp,
    languages: Languages,
    rocket: Rocket,
    "shield-check": ShieldCheck,
    "share-2": Share2,
    smartphone: Smartphone,
    cloud: Cloud,
    "refresh-cw": RefreshCw,
    users: Users,
    "square-pen": SquarePen,
  };

  /* ─────────────────────────────
     COUNTDOWN
  ───────────────────────────── */

  useEffect(() => {
    setMounted(true);

    const updateCountdown = () => {
      const diff = differenceInSeconds(targetDate, new Date());

      setSecondsLeft(diff > 0 ? diff : 0);
    };

    updateCountdown();

    const timer = setInterval(updateCountdown, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  const timeLeft = useMemo(
    () => ({
      days: Math.floor(secondsLeft / (3600 * 24)),

      hours: Math.floor((secondsLeft % (3600 * 24)) / 3600),

      minutes: Math.floor((secondsLeft % 3600) / 60),

      seconds: secondsLeft % 60,
    }),
    [secondsLeft],
  );

  /* ─────────────────────────────
     CUSTOMIZE
  ───────────────────────────── */

  const handleBuy = async () => {
    if (checkingAuth) {
      return;
    }

    setCheckingAuth(true);

    try {
      /**
       * Save the user's intent before
       * any authentication redirect.
       */
      sessionStorage.setItem(
        "pending_event",
        JSON.stringify({
          invite_key: invite.invite_key,

          event_type: invite.main_category,

          created_at: Date.now(),
        }),
      );

      /**
       * IMPORTANT:
       *
       * We do NOT check authentication
       * while the public page loads.
       *
       * Authentication is checked only
       * after the user clicks Customize.
       */
      let token = getAccessToken();

      /**
       * Memory token is missing.
       *
       * Now, and only now, try the
       * HttpOnly refresh cookie.
       */
      if (!token) {
        try {
          const result = await refreshSession();

          token = result?.accessToken ?? getAccessToken();
        } catch {
          token = null;
        }
      }

      /**
       * Anonymous user.
       */
      if (!token) {
        router.push("/account/login");

        return;
      }

      /**
       * Authenticated user.
       */
      const onboarding = sessionStorage.getItem("onboarding_data");

      if (onboarding) {
        try {
          const result = await submitOnboarding(
            {
              invite_key: invite.invite_key,

              event_type: invite.main_category,
            },
            {
              stage: "onboarding",

              data: JSON.parse(onboarding),
            },
          );

          /**
           * Existing onboarding data
           * can directly open the editor.
           */
          router.push(`/editor/${result.event_key}`);

          return;
        } catch (error) {
          console.error("Existing onboarding submission failed:", error);

          /**
           * If the stored onboarding data
           * is invalid/expired, continue
           * through the normal onboarding page.
           */
        }
      }

      router.push(`/invites/${invite.main_category}/${invite.invite_key}/onboarding`);
    } catch (error) {
      console.error("Customize failed:", error);

      router.push("/account/login");
    } finally {
      setCheckingAuth(false);
    }
  };

  /* ─────────────────────────────
     BUY NOW
  ───────────────────────────── */

  const handleBuyNow = async () => {
    if (checkingAuth) {
      return;
    }

    setCheckingAuth(true);

    try {
      /*
       * ============================================================
       * 1. SAVE BUY NOW INTENT
       * ============================================================
       *
       * This MUST contain action: "buy_now".
       *
       * LoginPage uses this value to distinguish Buy Now
       * from Customize.
       */
      const pendingEvent = {
        invite_key: invite.invite_key,
        event_type: invite.main_category,

        action: "buy_now" as const,

        // Checkout display information
        shortname: invite.shortname,
        price: invite.price,
        web_image: invite.web_image,

        created_at: Date.now(),
      };

      sessionStorage.setItem("pending_event", JSON.stringify(pendingEvent));

      /*
       * A previous Customize event must never be reused.
       */
      sessionStorage.removeItem("active_event_key");

      /*
       * ============================================================
       * 2. CHECK AUTHENTICATION
       * ============================================================
       */
      let token = getAccessToken();

      if (!token) {
        try {
          const refreshed = await refreshSession();

          token = refreshed?.accessToken ?? getAccessToken();
        } catch {
          token = null;
        }
      }

      /*
       * ============================================================
       * 3. NOT LOGGED IN
       * ============================================================
       *
       * DO NOT create an event here.
       *
       * Login page will create the event after authentication.
       */
      if (!token) {
        router.replace("/account/login");
        return;
      }

      /*
       * ============================================================
       * 4. ALREADY LOGGED IN
       * ============================================================
       *
       * Create dummy event immediately.
       *
       * IMPORTANT:
       * Do NOT check onboarding_data here.
       * Buy Now never uses onboarding.
       */
      const result = await createBuyNowEvent({
        invite_key: invite.invite_key,
        event_type: invite.main_category,

        shortname: invite.shortname,
        price: invite.price,
        web_image: invite.web_image,

        bride: "Bride",
        groom: "Groom",
        event_date: "2026-12-31",
      } as Parameters<typeof createBuyNowEvent>[0]);

      /*
       * ============================================================
       * 5. VERIFY EVENT
       * ============================================================
       */
      if (!result?.event_key) {
        throw new Error("Unable to create the invitation event.");
      }

      /*
       * ============================================================
       * 6. SAVE REAL EVENT KEY
       * ============================================================
       */
      sessionStorage.setItem("active_event_key", result.event_key);

      /*
       * Keep Buy Now state.
       */
      sessionStorage.setItem(
        "pending_event",
        JSON.stringify({
          ...pendingEvent,
          action: "buy_now",
          event_key: result.event_key,
        }),
      );

      /*
       * ============================================================
       * 7. DIRECTLY TO CHECKOUT
       * ============================================================
       */
      router.replace("/account/checkout");
    } catch (error) {
      console.error("Buy Now failed:", error);

      alert(error instanceof Error ? error.message : "Unable to continue.");
    } finally {
      setCheckingAuth(false);
    }
  };

  /* ─────────────────────────────
     BACK
  ───────────────────────────── */

  const handleBack = () => {
    router.push("/invites/");
  };

  if (!mounted) {
    return null;
  }

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[var(--background)] text-[var(--text-primary)] selection:bg-[var(--accent-primary)] selection:text-white">
      <Header />

      {/* ─────────────────────────────
          ARCHITECTURE LINES
      ───────────────────────────── */}

      <div className="fixed inset-0 z-0">
        <div className="absolute top-0 right-1/4 h-full w-px bg-[var(--border-color)]" />
      </div>

      {/* ─────────────────────────────
          CONTENT
      ───────────────────────────── */}

      <div className="relative z-10 mx-auto max-w-[1800px] px-6 pt-[20vh] pb-32 md:px-12 xl:px-20">
        {/* ─────────────────────────
            HERO
        ───────────────────────── */}

        <div className="grid grid-cols-1 items-start gap-16 md:grid-cols-12">
          {/* LEFT */}

          <div className="md:col-span-5 lg:col-span-5">
            <button
              type="button"
              className="mb-2 -ml-1 flex h-8 w-auto cursor-pointer items-center justify-center text-xs"
              onClick={handleBack}
            >
              <ChevronLeftIcon strokeWidth={1} className="h-5 w-5" />
              Back to invites
            </button>

            <motion.div initial="hidden" animate="show" variants={fadeUp}>
              <H6>
                {invite?.main_category}
                {" • "}
                {invite?.style_category}
              </H6>

              <H2 className="capitalize">{invite.shortname}</H2>

              <Para className="mt-8 max-w-[500px] text-[var(--text-secondary)]">{invite?.description}</Para>

              {/* Pricing */}

              <div className="mt-12 flex flex-col gap-6">
                <div className="flex items-baseline gap-3">
                  <span className="text-[10px] font-medium tracking-widest text-[var(--text-muted)] uppercase">Standard License</span>

                  <span className="text-3xl leading-[0.92] font-black tracking-[-0.06em]">₹{invite?.price}</span>
                </div>

                {/* Actions */}

                <div className="flex flex-wrap gap-4">
                  <Button
                    type="button"
                    onClick={handleBuy}
                    disabled={checkingAuth}
                    className="premium-button rounded-full px-6 py-5 text-xs font-black tracking-[0.2em] uppercase disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {checkingAuth ? "Checking..." : "Customize"}
                  </Button>

                  <Button
                    type="button"
                    className="rounded-full border border-black bg-white px-6 py-5 text-xs font-black tracking-[0.2em] text-black uppercase transition-all hover:border-[var(--accent-primary)] hover:text-white"
                    onClick={handleBuyNow}
                    disabled={checkingAuth}
                  >
                    {checkingAuth ? "Preparing..." : "Buy Now"}
                  </Button>
                </div>
              </div>

              {/* Audio */}

              <div className="group mt-16 flex cursor-pointer items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[var(--border-color)] bg-white transition-all group-hover:border-[var(--accent-primary)]" />

                <div>
                  <p className="text-[10px] font-bold tracking-widest uppercase">Atmospheric Audio</p>

                  <p className="mt-1 text-[10px] tracking-widest text-[var(--text-muted)] uppercase">Included in Theme</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* RIGHT */}

          <div className="md:col-span-7 lg:col-span-7">
            <motion.div
              initial={{
                opacity: 0,
                scale: 0.95,
              }}
              animate={{
                opacity: 1,
                scale: 1,
              }}
              transition={{
                duration: 1,
              }}
              className="relative aspect-[16/10] overflow-hidden rounded-[40px] border border-[var(--border-color)] bg-white shadow-sm"
            >
              <Carousel className="h-full w-full">
                <CarouselContent>
                  {Array.from({
                    length: 4,
                  }).map((_, i) => (
                    <CarouselItem key={i}>
                      <div className="relative h-[600px] w-full">
                        <Image
                          src={`https://picsum.photos/seed/${i + 100}/1600/1000`}
                          alt={`${invite.shortname} preview ${i + 1}`}
                          fill
                          priority={i === 0}
                          className="object-cover transition-transform duration-700 hover:scale-[1.02]"
                        />
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>

              {/* Badge */}

              <div className="absolute right-8 bottom-8 flex items-center gap-3 rounded-full border border-[var(--border-color)] bg-white px-6 py-3 shadow-sm">
                <Sparkles size={14} className="text-[var(--accent-primary)]" />

                <span className="text-[10px] font-bold tracking-[0.2em] uppercase">2026 Studio Build</span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* ─────────────────────────
            COUNTDOWN
        ───────────────────────── */}

        <div className="mt-40 border-t border-[var(--border-color)] pt-20">
          <div className="flex flex-col items-center justify-between gap-12 md:flex-row">
            <div className="md:w-1/3">
              <h2 className="text-4xl leading-[0.9] font-bold tracking-tighter uppercase">
                The Countdown
                <br />
                <span className="text-[var(--accent-primary)]">Experience.</span>
              </h2>

              <p className="mt-4 max-w-[300px] text-sm leading-relaxed text-[var(--text-secondary)]">
                A real-time ticker designed to build anticipation for your digital event launch.
              </p>
            </div>

            <div className="flex w-full max-w-2xl flex-1 justify-between">
              {Object.entries(timeLeft).map(([label, value]) => (
                <div key={label} className="text-center">
                  <span className="block text-[clamp(3rem,8vw,6rem)] leading-none font-black tracking-[-0.08em]">
                    {String(value).padStart(2, "0")}
                  </span>

                  <span className="mt-4 block text-[10px] font-bold tracking-[0.3em] text-[var(--text-muted)] uppercase">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ─────────────────────────
            HIGHLIGHTS
        ───────────────────────── */}

        <div className="mt-40 grid grid-cols-1 gap-4 md:grid-cols-4">
          {invite.highlights?.map((feature: any, index: number) => {
            const Icon = iconMap[feature.icon] ?? Sparkles;

            const large = index % 3 === 0;

            return (
              <div
                key={feature.feature_key ?? `${feature.name}-${index}`}
                className={`rounded-[40px] border border-[var(--border-color)] bg-white p-10 transition-all hover:border-[var(--accent-primary)] ${
                  large ? "md:col-span-2" : ""
                } `}
              >
                <div className="flex h-full flex-col justify-between">
                  <Icon size={32} className="text-[var(--accent-primary)]" />

                  <div className="mt-20">
                    <h3 className={`font-bold tracking-tight ${large ? "text-2xl" : "text-xl"} `}>{feature.name}</h3>

                    <p className="mt-2 text-sm text-[var(--text-secondary)]">{feature.description}</p>
                  </div>
                </div>
              </div>
            );
          })}

          <div className="my-8 h-px bg-[var(--border-color)] md:col-span-4" />
        </div>

        {/* ─────────────────────────
            FEATURES
        ───────────────────────── */}

        <div className="mt-40 grid grid-cols-1 gap-4 md:grid-cols-4">
          {invite.features?.map((feature: any, index: number) => {
            const Icon = iconMap[feature.icon] ?? Sparkles;

            const large = index % 3 === 0;

            return (
              <div
                key={feature.feature_key ?? `${feature.name}-${index}`}
                className={`rounded-[40px] border border-[var(--border-color)] bg-white p-10 transition-all hover:border-[var(--accent-primary)] ${
                  large ? "md:col-span-2" : ""
                } `}
              >
                <div className="flex h-full flex-col justify-between">
                  <Icon size={32} strokeWidth={1} className={large ? "text-[var(--accent-primary)]" : "text-[var(--text-muted)]"} />

                  <div className="mt-20">
                    <h3 className="text-2xl font-bold tracking-tight">{feature.name}</h3>

                    <p className="mt-2 text-sm text-[var(--text-secondary)]">{feature.description}</p>
                  </div>
                </div>
              </div>
            );
          })}

          <div className="my-8 h-px bg-[var(--border-color)] md:col-span-4" />
        </div>
      </div>

      <Footer />
    </main>
  );
}
