"use client";

import { useRouter } from "next/navigation";
import React, { ReactNode, useState } from "react";
import AuthLayout from "../../components/auth/AuthLayout";
import Link from "next/link";
import PasswordInput from "../../components/auth/PasswordInput";
import GoogleButton from "../../components/auth/GoogleButton";
import { motion } from "framer-motion";
import GridMotion from "../../../components/ui/GridMotion";
import { ChevronLeft } from "lucide-react";
import { useLogin } from "../../../hooks/useLogin";
import { Header } from "../../(marketing)/components/header/Header";
import { createBuyNowEvent, submitOnboarding } from "../../(store)/invites/[eventType]/[inviteKey]/onboarding/actions";

type PendingEvent = {
  action?: "buy_now" | "customize" | string;

  event_type?: string;
  invite_key?: string;

  shortname?: string;
  price?: number | string;
  web_image?: string;

  event_key?: string;

  bride?: string;
  groom?: string;
  event_date?: string;

  created_at?: number;

  [key: string]: unknown;
};
export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const loginMutation = useLogin();

  const isLoading = loginMutation.isPending;

  const dummyImages: string[] = Array.from({ length: 12 }, (_, i) => `https://picsum.photos/seed/${i + 40}/800/800`);

  const items: (string | ReactNode)[] = [
    "Planning",

    <div key="jsx-1" className="font-bold tracking-tighter text-[var(--accent-primary)] uppercase italic">
      Event Setup
    </div>,

    dummyImages[0],

    "Guests",

    <div key="jsx-2" className="font-bold tracking-tighter uppercase italic">
      Invitations
    </div>,

    dummyImages[1],

    "Schedule",

    <div key="jsx-3" className="font-bold tracking-tighter uppercase italic">
      Timeline
    </div>,

    dummyImages[2],

    "Design",

    <div key="jsx-4" className="font-bold tracking-tighter text-[var(--accent-primary)] uppercase italic">
      Theme
    </div>,

    dummyImages[3],
  ];

  /**
   * ============================================================
   * READ PENDING EVENT
   * ============================================================
   *
   * The theme page stores the user's intended action here before
   * sending the user to login.
   *
   * BUY NOW:
   *
   *   theme
   *     ↓
   *   buy now
   *     ↓
   *   login
   *     ↓
   *   create dummy event
   *     ↓
   *   checkout
   *
   * CUSTOMIZE:
   *
   *   theme
   *     ↓
   *   customize
   *     ↓
   *   login
   *     ↓
   *   onboarding
   *     ↓
   *   editor
   */
  function getPendingEvent(): PendingEvent | null {
    if (typeof window === "undefined") {
      return null;
    }

    const raw = sessionStorage.getItem("pending_event");

    if (!raw) {
      return null;
    }

    try {
      const parsed = JSON.parse(raw);

      if (!parsed || typeof parsed !== "object") {
        return null;
      }

      return parsed as PendingEvent;
    } catch (error) {
      console.error("Invalid pending_event:", error);

      sessionStorage.removeItem("pending_event");

      return null;
    }
  }

  /**
   * ============================================================
   * HANDLE LOGIN
   * ============================================================
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setError("");

    try {
      /*
       * ============================================================
       * 1. LOGIN
       * ============================================================
       */
      await loginMutation.mutateAsync({
        email,
        password,
      });

      /*
       * ============================================================
       * 2. READ PENDING ACTION
       * ============================================================
       */
      const rawPending = sessionStorage.getItem("pending_event");

      /*
       * Normal login.
       */
      if (!rawPending) {
        router.replace("/invites");
        return;
      }

      let pending: PendingEvent;

      try {
        const parsed = JSON.parse(rawPending);

        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          throw new Error("Invalid pending event.");
        }

        pending = parsed as PendingEvent;
      } catch (error) {
        console.error("Invalid pending_event:", error);

        sessionStorage.removeItem("pending_event");
        sessionStorage.removeItem("active_event_key");

        throw new Error("Your invitation selection has expired. Please select the theme again.");
      }

      /*
       * ============================================================
       * 3. BUY NOW
       * ============================================================
       *
       * THIS CHECK MUST COME BEFORE ONBOARDING.
       */
      if (pending.action === "buy_now") {
        console.log("BUY NOW FLOW → LOGIN SUCCESS");

        /*
         * Validate invitation.
         */
        if (!pending.invite_key || !pending.event_type) {
          throw new Error("Invalid Buy Now invitation.");
        }

        /*
         * Remove old event.
         */
        sessionStorage.removeItem("active_event_key");

        /*
         * ========================================================
         * CREATE DUMMY EVENT
         * ========================================================
         */
        const result = await createBuyNowEvent({
          invite_key: pending.invite_key,
          event_type: pending.event_type,

          shortname: typeof pending.shortname === "string" ? pending.shortname : "",

          price: typeof pending.price === "number" || typeof pending.price === "string" ? Number(pending.price) : 0,

          web_image: typeof pending.web_image === "string" ? pending.web_image : "",

          bride: typeof pending.bride === "string" && pending.bride.trim() ? pending.bride.trim() : "Bride",

          groom: typeof pending.groom === "string" && pending.groom.trim() ? pending.groom.trim() : "Groom",

          event_date: typeof pending.event_date === "string" && pending.event_date.trim() ? pending.event_date : "2026-12-31",
        });

        /*
         * ========================================================
         * VERIFY EVENT
         * ========================================================
         */
        if (!result?.event_key) {
          throw new Error("Unable to create the invitation event.");
        }

        /*
         * ========================================================
         * SAVE REAL EVENT KEY
         * ========================================================
         */
        sessionStorage.setItem("active_event_key", result.event_key);

        /*
         * Keep Buy Now state.
         */
        sessionStorage.setItem(
          "pending_event",
          JSON.stringify({
            ...pending,
            action: "buy_now",
            event_key: result.event_key,
          }),
        );

        console.log("BUY NOW EVENT CREATED:", result.event_key);

        /*
         * ========================================================
         * DIRECT CHECKOUT
         * ========================================================
         *
         * NEVER onboarding.
         */
        router.replace("/account/checkout");

        return;
      }

      /*
       * ============================================================
       * 4. CUSTOMIZE / OLD WORKFLOW
       * ============================================================
       *
       * Buy Now has already returned above.
       *
       * Therefore everything below is Customize only.
       */
      if (!pending.invite_key || !pending.event_type) {
        sessionStorage.removeItem("pending_event");

        throw new Error("Invalid invitation information. Please select the theme again.");
      }

      /*
       * Existing onboarding data.
       */
      const savedOnboarding = sessionStorage.getItem("onboarding_data");

      if (savedOnboarding) {
        let onboardingData: Record<string, any>;

        try {
          const parsed = JSON.parse(savedOnboarding);

          if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
            throw new Error("Invalid onboarding data.");
          }

          onboardingData = parsed as Record<string, any>;
        } catch (error) {
          console.error("Invalid onboarding_data:", error);

          sessionStorage.removeItem("onboarding_data");

          onboardingData = {};
        }

        if (Object.keys(onboardingData).length > 0) {
          const result = await submitOnboarding(
            {
              invite_key: pending.invite_key,

              event_type: pending.event_type,
            },
            {
              stage: "onboarding",
              data: onboardingData,
            },
          );

          if (!result?.event_key) {
            throw new Error("Unable to create the onboarding event.");
          }

          sessionStorage.setItem("active_event_key", result.event_key);

          sessionStorage.removeItem("pending_event");

          router.replace(`/editor/${result.event_key}`);

          return;
        }
      }

      /*
       * ============================================================
       * NORMAL CUSTOMIZE
       * ============================================================
       */
      router.replace(`/invites/${pending.event_type}/${pending.invite_key}/onboarding`);
    } catch (err: any) {
      console.error("Login flow error:", err);

      setError(err?.message ?? "Login failed. Please try again.");
    }
  };

  return (
    <AuthLayout title="Sign In to Your Account">
      <main className="relative min-h-screen w-full overflow-hidden bg-[var(--background)] text-[var(--text-primary)]">
        <Header />

        <div className="relative z-10 grid h-screen w-full grid-cols-1 pt-[64px] md:grid-cols-12">
          {/* =====================================================
              LEFT SIDE
          ====================================================== */}

          <motion.div
            initial={{
              opacity: 0,
              x: -20,
            }}
            animate={{
              opacity: 1,
              x: 0,
            }}
            transition={{
              duration: 1.2,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative mt-[8px] hidden h-[calc(100vh-113px)] pl-10 md:col-span-7 md:block lg:col-span-8"
          >
            <GridMotion items={items} gradientColor="var(--background)" />

            <div className="absolute bottom-12 left-12 z-30 flex items-center gap-4">
              <div className="h-px w-12 bg-[var(--accent-primary)]" />

              <span className="text-[10px] font-bold tracking-[0.4em] text-[var(--text-muted)] uppercase">Curating Your Moment</span>
            </div>
          </motion.div>

          {/* =====================================================
              RIGHT SIDE
          ====================================================== */}

          <motion.div
            initial={{
              opacity: 0,
              y: 20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.8,
              delay: 0.2,
            }}
            className="col-span-12 flex h-full flex-col justify-between px-10 py-4 md:col-span-5 lg:col-span-4"
          >
            <div className="space-y-12">
              {/* BACK */}

              <button
                type="button"
                onClick={() => {
                  sessionStorage.removeItem("pending_event");

                  router.push("/invites");
                }}
                className="group flex items-center gap-3 text-[10px] font-bold tracking-widest text-[var(--text-muted)] uppercase transition-colors hover:text-[var(--accent-primary)]"
              >
                <ChevronLeft size={16} className="transition-transform group-hover:-translate-x-1" />
                Return to Studio
              </button>

              {/* HEADER */}

              <div>
                <h1 className="mb-3 text-4xl font-bold tracking-tight text-[var(--text-primary)]">Welcome Back</h1>
              </div>

              {/* FORM */}

              <div>
                <form onSubmit={handleSubmit} className="w-full space-y-4">
                  {error && <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-600">{error}</div>}

                  {/* EMAIL */}

                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">Email Address</label>

                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                      required
                      disabled={isLoading}
                    />
                  </div>

                  {/* PASSWORD */}

                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <label className="block text-sm font-medium text-gray-700">Password</label>

                      <Link href="/account/forgot-password" id="forgot-password" className="text-xs text-blue-600 hover:underline">
                        Forgot password?
                      </Link>
                    </div>

                    <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} disabled={isLoading} />
                  </div>

                  {/* SIGN IN */}

                  <button
                    type="submit"
                    className="w-full rounded-md bg-blue-600 px-4 py-2 font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
                    disabled={isLoading}
                  >
                    {isLoading ? "Signing In..." : "Sign In"}
                  </button>
                </form>

                {/* DIVIDER */}

                <div className="relative my-6 flex w-full items-center justify-center">
                  <div className="absolute w-full border-t border-gray-300" />

                  <span className="relative z-10 bg-white px-3 text-xs text-gray-500">OR CONTINUE WITH</span>
                </div>

                {/* GOOGLE */}

                <GoogleButton />

                {/* REGISTER */}

                <p className="text-sm text-[var(--text-secondary)]">
                  Don't have an account?{" "}
                  <Link href="/account/register" className="font-medium text-[var(--accent-primary)] transition-colors hover:opacity-80">
                    Create account
                  </Link>
                </p>
              </div>

              {/* FOOTER */}

              <div className="border-t border-[var(--border-color)] pt-2">
                <nav className="flex gap-4">
                  {[
                    {
                      label: "Privacy Policy",
                      href: "/privacy-policy",
                    },
                    {
                      label: "Terms and Conditions",
                      href: "/terms-and-conditions",
                    },
                  ].map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      className="font-regular w-fit text-xs leading-7 tracking-normal text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-primary)]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </AuthLayout>
  );
}
