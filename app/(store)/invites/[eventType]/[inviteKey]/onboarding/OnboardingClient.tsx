"use client";

import React, { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import WeddingForm from "./_forms/WeddingForm";
// import BirthdayForm from "./_forms/BirthdayForm";
import GridMotion from "../../../../../../components/ui/GridMotion";
import { Para } from "../../../../../../components/ui/Para";
import CorporateForm from "./_forms/CorporateForm";
import HousewarmingForm from "./_forms/HousewarmingForm";
import AnniversaryForm from "./_forms/AnniversaryForm";

/* ---------------- GRID DATA ---------------- */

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

/* ---------------- FORM MAP ---------------- */

const FORM_MAP: Record<string, React.ComponentType<any>> = {
  wedding: WeddingForm,
  // birthday: BirthdayForm,
  corporate: CorporateForm,
  housewarming: HousewarmingForm,
  anniversary: AnniversaryForm,
};

/* ---------------- COMPONENT ---------------- */

export default function OnboardingClient({ eventType, inviteKey }: { eventType: string; inviteKey: string }) {
  const router = useRouter();
  const popoverContainerRef = React.useRef<HTMLDivElement>(null);
  const SelectedForm = FORM_MAP[eventType];
  if (!SelectedForm) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)] text-red-500">
        Error: Category {eventType} not supported.
      </div>
    );
  }
  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[var(--bg-primary)] text-[var(--text-primary)]">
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
          {/* Overlay */}
          {/* <div
            className="
              absolute
              inset-0
              z-20
              pointer-events-none
              bg-gradient-to-r
              from-transparent
              via-transparent
              to-[var(--background)]
            "
          /> */}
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
          className="col-span-12 flex h-full max-h-[calc(100vh-80px)] flex-col justify-center px-10 pl-0 md:pl-[40px] pr-0 md:col-span-5 lg:col-span-4"
        >
          <div className="space-y-12">
            <div>
              {/* Back Navigation */}
              <button
                onClick={() => router.push("/invites")}
                className="group flex items-center gap-3 text-[10px] font-bold tracking-widest text-[var(--text-muted)] uppercase transition-colors hover:text-[var(--accent-primary)]"
              >
                <ChevronLeft size={16} className="transition-transform group-hover:-translate-x-1" />
                Return to Studio
              </button>
              {/* Header */}
              <div>
                <div className="mb-4 flex items-center gap-2">
                  <Sparkles size={14} className="text-[var(--text-muted)]" strokeWidth={1} />
                  <span className="font-regular text-[10px] tracking-[0.2em] text-[var(--text-muted)] uppercase">Onboarding Phase</span>
                </div>
                <h1 className="mb-3 text-3xl font-bold tracking-tight text-[var(--text-primary)]">Event Details</h1>
                <Para className="max-w-[300px] text-sm leading-relaxed text-[var(--text-secondary)]">
                  Provide the essential details to tailor your digital invitation experience.
                </Para>
              </div>
            </div>
            {/* FORM */}
            <div className="onboarding-form-container">
              <SelectedForm eventType={eventType} inviteKey={inviteKey} popoverContainerRef={popoverContainerRef} />
            </div>
            {/* Footer */}
            {/* <div className="border-t border-[var(--border-color)] pt-8">
              <p className="text-[9px] tracking-widest text-[var(--text-muted)] uppercase">© 2026 moments era.</p>
            </div> */}
          </div>
        </motion.div>
      </div>
    </main>
  );
}