"use client";

import { useRouter } from "next/navigation";
import React, { ReactNode, useState } from "react";
import AuthLayout from "../../components/auth/AuthLayout";
import Link from "next/link";
import PasswordInput from "../../components/auth/PasswordInput";
import GoogleButton from "../../components/auth/GoogleButton";
import { motion } from "framer-motion";
import GridMotion from "../../../components/ui/GridMotion";
import {  Sparkles } from "lucide-react";
import { useLogin } from "../../../hooks/useLogin";
import { createBuyNowEvent, submitOnboarding } from "../../(store)/invites/[eventType]/[inviteKey]/onboarding/actions";
import { toast } from "sonner";
import ActionLink from "../../../components/ui/ActionLink";
import { Input } from "../../../components/ui/input";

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

      // Login API errors are already displayed by useLogin.
      // Display errors from subsequent login workflows here.
      if (!loginMutation.isError) {
        toast.error(err?.message ?? "Something went wrong. Please try again.");
      }
    }
  };

  return (
    <AuthLayout title="Sign In to Your Account">
      <main className="relative min-h-screen w-full overflow-hidden bg-[var(--bg-primary)] text-[var(--text-primary)]">
        {/* <Header /> */}
        <div className="relative z-10 mx-auto grid h-screen w-full max-w-[1800px] grid-cols-1 px-[40px] pt-[40px] md:grid-cols-12">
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
            className="relative hidden h-[calc(100vh-80px)] md:col-span-7 md:block lg:col-span-8"
          >
            <div className="relative h-full max-h-[calc(100vh-80px)]">
              <GridMotion items={items} gradientColor="var(--background) " />
            </div>
            <div className="relative mt-5 hidden items-center gap-4">
              <div className="h-px w-12 bg-[var(--accent-primary)]" />
              <span className="text-[10px] font-bold tracking-[0.4em] text-[var(--text-muted)] uppercase">Curating Your Moment</span>
            </div>
          </motion.div>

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
            className="col-span-12 flex h-full max-h-[calc(100vh-80px)] flex-col justify-center px-10 pr-0 pl-0 md:pl-[40px] md:col-span-5 lg:col-span-4"
          >
            <div className="space-y-12">
              <div>
                <div className="mb-4 flex items-center gap-2">
                  <Sparkles size={14} className="text-[var(--text-muted)]" strokeWidth={1} />
                  <span className="font-regular text-[10px] tracking-[0.2em] text-[var(--text-muted)] uppercase">Sign in</span>
                </div>
                <h1 className="mb-3 text-4xl font-bold tracking-tight text-[var(--text-primary)]">Welcome Back</h1>
                <p className="max-w-[320px] text-sm leading-relaxed text-[var(--text-secondary)]">
                  Sign in to continue creating memorable invitations.
                </p>
              </div>
              <div>
                <form onSubmit={handleSubmit} className="w-full space-y-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">Email Address</label>
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      disabled={isLoading}
                    />
                  </div>
                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <label className="block text-sm font-medium text-gray-700">Password</label>
                      <Link href="/account/forgot-password" id="forgot-password" className="text-xs text-blue-600 hover:underline">
                        Forgot password?
                      </Link>
                    </div>
                    <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} disabled={isLoading} />
                  </div>
                  <ActionLink action="submit" disabled={isLoading} onClick={() => {}} size="md" width="full" curve="sm">
                    {isLoading ? "Signing In..." : "Sign In"}
                  </ActionLink>
                </form>
                <div className="relative my-6 flex w-full items-center justify-center">
                  <div className="absolute w-full border-t border-gray-300" />
                  <span className="relative z-10 bg-white px-3 text-xs text-gray-500">OR CONTINUE WITH</span>
                </div>
                <GoogleButton />
                <p className="pt-2 text-[0.75rem]">
                  Don't have an account?{" "}
                  <Link href="/account/register" className="font-medium text-[var(--accent-primary)] transition-colors hover:opacity-80">
                    Create account
                  </Link>
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </AuthLayout>
  );
}
