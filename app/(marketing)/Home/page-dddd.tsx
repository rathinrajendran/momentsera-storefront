"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Image, { type StaticImageData } from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight, Clock3, Heart, LockKeyhole, Music2, Send, Sparkles } from "lucide-react";

import { Header } from "../components/header/Header";
import { Footer } from "../components/footer/Footer";
import mockup from "../../../public/images/banner/mockup.png";
import mockup1 from "../../../public/images/banner/mockup1.png";
import mockup2 from "../../../public/images/banner/mockup2.png";
import grid from "../../../public/images/banner/grid.jpg";
import celeb1 from "../../../public/images/celebrations/1.webp";
import celeb2 from "../../../public/images/celebrations/2.webp";
import celeb3 from "../../../public/images/celebrations/3.webp";
import celeb4 from "../../../public/images/celebrations/4.webp";
import HeartBeat from "../../[event_key]/invites/catalog/components/icons/Heart";

const ease = [0.22, 1, 0.36, 1] as const;

type Slide = {
  number: string;
  category: string;
  title: string;
  accent: string;
  description: string;
  image: StaticImageData;
};

const slides: Slide[] = [
  {
    number: "01",
    category: "WEDDINGS",
    title: "Eternal",
    accent: "moments.",
    description: "An invitation experience for the beginning of forever.",
    image: mockup,
  },
  {
    number: "02",
    category: "BIRTHDAYS",
    title: "Afterglow",
    accent: "stories.",
    description: "A little more magic for the people and memories that matter.",
    image: mockup1,
  },
  {
    number: "03",
    category: "ANNIVERSARIES",
    title: "Heirloom",
    accent: "elegance.",
    description: "Thoughtful details for a day worth remembering.",
    image: mockup2,
  },
  {
    number: "04",
    category: "GATHERINGS",
    title: "Gallery",
    accent: "edition.",
    description: "Your photographs, people and plans—beautifully brought together.",
    image: grid,
  },
];

const features: { title: string; description: string; icon: ReactNode }[] = [
  {
    title: "Welcome music",
    description: "Set the mood from the very first tap.",
    icon: <Music2 />,
  },
  {
    title: "Memory gallery",
    description: "Bring your favourite moments into the story.",
    icon: <Heart />,
  },
  {
    title: "Event countdown",
    description: "Make the anticipation part of the celebration.",
    icon: <Clock3 />,
  },
  {
    title: "Event schedule",
    description: "Keep venues, timings and ceremonies in one place.",
    icon: <Sparkles />,
  },
  {
    title: "Guest wishes",
    description: "A thoughtful place for messages from your people.",
    icon: <HeartBeat />,
  },
  {
    title: "Private details",
    description: "Share selected event information with confidence.",
    icon: <LockKeyhole />,
  },
];

function ActionLink({ children, onClick, light = false }: { children: ReactNode; onClick: () => void; light?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group inline-flex items-center gap-3 rounded-full px-5 py-3 text-[10px] font-medium tracking-[.16em] uppercase transition duration-300 hover:-translate-y-0.5 ${
        light ? "bg-white text-[#173d32] hover:bg-[#e9eee8]" : "bg-[#173d32] text-white hover:bg-[#285746]"
      }`}
    >
      {children}
      <span className="grid h-7 w-7 place-items-center rounded-full bg-black/5 transition-transform duration-300 group-hover:rotate-45">
        <ArrowUpRight size={15} strokeWidth={1.5} />
      </span>
    </button>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-[9px] tracking-[.25em] text-[#527065] uppercase">{children}</p>;
}

export default function Home() {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const slide = slides[active];

  const previous = () => setActive((value) => (value - 1 + slides.length) % slides.length);
  const next = () => setActive((value) => (value + 1) % slides.length);

  useEffect(() => {
    if (reduceMotion) return;
    const timer = window.setInterval(() => {
      setActive((value) => (value + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [reduceMotion]);

  const reveal = {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
  };

  return (
    <main className="overflow-hidden bg-[#f8f8f3] text-[#173d32]">
      <Header />

      {/* HERO */}
      <section className="relative min-h-[690px] overflow-hidden bg-[#ffffff] md:min-h-[760px]">
        <div className="relative mx-auto grid min-h-[690px] items-center gap-5 pt-14 pb-20 md:min-h-[760px] md:grid-cols-[.88fr_1.12fr] md:pt-10 md:pb-16 lg:px-10">
          <motion.div initial="hidden" animate="visible" variants={reveal} className="relative z-10 order-2 max-w-xl md:order-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={slide.number}
                initial={reduceMotion ? false : { opacity: 0, y: 18, filter: "blur(5px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -12, filter: "blur(4px)" }}
                transition={{ duration: 0.55, ease }}
              >
                <h1 className="text-[clamp(4.2rem,10vw,2.8rem)] leading-[.78] font-bold tracking-[-.085em]">
                  {slide.title}
                  <span className="mt-3 block [font-family:var(--font-windsong)] text-[.65em] font-normal tracking-[-.055em] text-[#8aa090] capitalize italic">
                    {slide.accent}
                  </span>
                </h1>
                <p className="mt-8 max-w-sm text-sm leading-7 text-[#62756a] md:text-base">{slide.description}</p>
              </motion.div>
            </AnimatePresence>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <ActionLink onClick={() => router.push("/invites")}>Explore invitations</ActionLink>
              <button
                type="button"
                onClick={() => router.push("/about-us")}
                className="group inline-flex items-center gap-2 border-b border-[#b6c3b8] pb-2 text-xs text-[#527065] transition hover:border-[#173d32] hover:text-[#173d32]"
              >
                Our approach{" "}
                <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </div>

            <div className="mt-12 flex items-center gap-4">
              <span className="text-[10px] tracking-[.18em] text-[#8a9a8f]">{slide.number} / 04</span>
              <div className="h-px w-24 overflow-hidden bg-[#dce3db]">
                <motion.div
                  key={slide.number}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 6, ease: "linear" }}
                  className="h-full origin-left bg-[#527965]"
                />
              </div>
              <button
                onClick={previous}
                aria-label="Previous slide"
                className="grid h-9 w-9 place-items-center rounded-full border border-[#dce3db] transition hover:bg-white"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={next}
                aria-label="Next slide"
                className="grid h-9 w-9 place-items-center rounded-full border border-[#dce3db] transition hover:bg-white"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </motion.div>

          <div className="relative order-1 flex h-[330px] items-center justify-center sm:h-[430px] md:order-2 md:h-[650px]">
            <motion.div
              aria-hidden="true"
              animate={reduceMotion ? undefined : { y: [0, -10, 0], rotate: [-2, -1, -2] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-[18%] left-[3%] hidden h-[52%] w-[31%] overflow-hidden p-3 md:block"
            >
              <Image src={slides[(active + 1) % slides.length].image} alt="" fill sizes="20vw" className="object-contain p-2 opacity-70" />
            </motion.div>
            <motion.div
              aria-hidden="true"
              animate={reduceMotion ? undefined : { y: [0, 12, 0], rotate: [3, 2, 3] }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-[23%] right-[1%] hidden h-[48%] w-[29%] overflow-hidden md:block"
            >
              <Image src={slides[(active + 2) % slides.length].image} alt="" fill sizes="20vw" className="object-contain p-2 opacity-70" />
            </motion.div>

            <AnimatePresence mode="wait">
              <motion.div
                key={slide.number}
                initial={reduceMotion ? false : { opacity: 0, scale: 0.94, y: 18, rotate: 2 }}
                animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, scale: 0.97, y: -10 }}
                transition={{ duration: 0.7, ease }}
                className="relative h-[310px] w-[78%] max-w-[490px] sm:h-[420px] md:h-[590px] md:w-[78%]"
              >
                <Image
                  src={slide.image}
                  alt={`${slide.title} digital invitation`}
                  fill
                  priority
                  sizes="(max-width: 768px) 80vw, 45vw"
                  className="object-contain drop-shadow-[0_25px_35px_rgba(23,61,50,0.12)]"
                />
              </motion.div>
            </AnimatePresence>

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.7, duration: 0.5 }}
              className="absolute bottom-[8%] left-[3%] rounded-2xl border border-white/80 bg-white/80 px-4 py-3 shadow-lg shadow-[#173d32]/5 backdrop-blur-md sm:left-[9%] md:bottom-[12%]"
            >
              <p className="text-[8px] tracking-[.2em] text-[#8a9a8f] uppercase">Made personal</p>
              <p className="mt-1 text-xs font-medium">A little piece of your story.</p>
            </motion.div>
            <div className="absolute top-[8%] right-[5%] hidden items-center gap-2 text-[9px] tracking-[.18em] text-[#809487] uppercase sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#8aa990]" /> Designed to be remembered
            </div>
          </div>

          <div className="absolute bottom-5 left-5 hidden items-center gap-2 text-[9px] tracking-[.2em] text-[#8a9a8f] uppercase md:left-12 md:flex lg:left-20">
            <ArrowDown size={13} /> Scroll to discover
          </div>
        </div>
      </section>

      {/* BRAND STATEMENT */}
      <section className="bg-white px-[40px] py-20 md:py-28 text-center">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          variants={reveal}
          className="mx-auto"
        >
          <div>
            <h2 className="text-[2rem] leading-[1] font-semibold tracking-[-.05em]">
              Made <span className="[font-family:var(--font-playwrite_deutschland_lateinische_ausgangsschrift)] font-medium">for</span>
              <br />
              your celebration.
            </h2>
          </div>
          <div className="text-center">
            <p className="max-w-2xl text-base text-[0.85rem] leading-6 text-[#68796e]">
              An invitation should feel like the first chapter of the celebration—not another event link. MomentsEra brings story, design
              and useful guest details into one beautifully composed experience.
            </p>
            <button
              onClick={() => router.push("/about-us")}
              className="mt-6 inline-flex items-center gap-2 text-[0.85rem] tracking-[.01rem] text-[#527065] capitalize transition hover:text-[#173d32]"
            >
              Discover Moments Era <ArrowUpRight size={15} />
            </button>
          </div>
        </motion.div>
      </section>

      {/* COLLECTION */}
      <section className="bg-white px-[40px] py-20 md:py-28">
        <div className="mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={reveal}
            className="flex flex-col justify-between gap-6 md:flex-row md:items-end"
          >
            <div>
              <h2 className="mt-5 text-[2rem] leading-[1] font-semibold tracking-[-.05em]">
                Find <span className="[font-family:var(--font-playwrite_deutschland_lateinische_ausgangsschrift)] font-medium">your</span>{" "}
                <br />
                kind of magic.
              </h2>
            </div>
            <ActionLink onClick={() => router.push("/invites")}>View all invitations</ActionLink>
          </motion.div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {slides.map((item, index) => (
              <motion.button
                key={item.number}
                type="button"
                onClick={() => router.push("/invites")}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.6, delay: index * 0.08, ease }}
                whileHover={reduceMotion ? undefined : { y: -7 }}
                className="group overflow-hidden rounded-[22px] border border-[#e6e9e2] bg-white text-left"
              >
                <div className="relative aspect-[.88] overflow-hidden bg-[#f0f1eb] p-5">
                  <Image
                    src={item.image}
                    alt={`${item.title} invitation design`}
                    fill
                    sizes="(max-width: 768px) 90vw, 25vw"
                    className="object-contain p-4 transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                  <span className="absolute top-4 left-4 rounded-full bg-white/85 px-3 py-2 text-[9px] tracking-[.16em] text-[#60776a] backdrop-blur">
                    {item.number}
                  </span>
                  <span className="absolute right-4 bottom-4 grid h-9 w-9 place-items-center rounded-full bg-white text-[#173d32] transition duration-300 group-hover:rotate-45">
                    <ArrowUpRight size={16} />
                  </span>
                </div>
                <div className="p-5">
                  <Eyebrow>{item.category}</Eyebrow>
                  <h3 className="mt-2 text-2xl font-medium tracking-[-.05em]">{item.title}</h3>
                  <p className="mt-2 text-[0.85rem] leading-5 text-[#7a887e]">{item.description}</p>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* PERSONALISATION */}
      <section className="bg-white px-[40px] py-20 md:py-28">
        <div className="mx-auto grid max-w-[1200px] items-center gap-12 md:grid-cols-2 md:gap-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, ease }}
            className="relative aspect-[.95] overflow-hidden rounded-[28px] bg-[#e9e9df]"
          >
            <Image
              src={celeb1}
              alt="A special celebration captured in a photograph"
              fill
              sizes="(max-width: 768px) 90vw, 45vw"
              className="object-cover transition-transform duration-1000 hover:scale-105"
            />
            <div className="absolute inset-4 rounded-[20px] border border-white/60" />
            <div className="absolute bottom-5 left-5 rounded-xl bg-white/90 px-4 py-3 backdrop-blur">
              <p className="text-[9px] tracking-[.2em] text-[#7c8e82] uppercase">Your story</p>
              <p className="mt-1 text-sm">Thoughtfully, entirely yours.</p>
            </div>
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={reveal}>
            <Eyebrow>03 / Personal by design</Eyebrow>
            <h2 className="mt-5 text-[2rem] leading-[1] font-semibold tracking-[-.05em]">
              Your <span className="[font-family:var(--font-playwrite_deutschland_lateinische_ausgangsschrift)] font-medium">story,</span>{" "}
              <br />
              beautifully told.
            </h2>
            <p className="mt-7 max-w-lg text-sm leading-7 text-[#68796e] md:text-base">
              Choose a collection and shape it around your people, photographs, traditions, timings and the feeling you want your guests to
              remember.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {["Typography", "Colours", "Music", "Gallery", "RSVP"].map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-[#dfe5dd] px-4 py-2 text-[10px] tracking-[.12em] text-[#60776a] uppercase"
                >
                  {item}
                </span>
              ))}
            </div>
            <div className="mt-8">
              <ActionLink onClick={() => router.push("/invites")}>Explore the editor</ActionLink>
            </div>
          </motion.div>
        </div>
      </section>

      {/* GUEST EXPERIENCE */}
      <section className="relative overflow-hidden bg-[#edf2eb] px-[40px] py-20 md:py-28">
        <div className="pointer-events-none absolute top-0 -right-20 h-80 w-80 rounded-full bg-white/70 blur-3xl" />
        <div className="relative mx-auto grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={reveal}
            className="lg:sticky lg:top-24 lg:self-start"
          >
            <Eyebrow>04 / Guest experience</Eyebrow>
            <h2 className="mt-5 text-[2rem] leading-[1] font-semibold tracking-[-.05em]">
              Every <span className="[font-family:var(--font-playwrite_deutschland_lateinische_ausgangsschrift)] font-medium">detail,</span>
              <br />
              in one place.
            </h2>
            <p className="mt-7 max-w-md text-sm leading-7 text-[#68796e] md:text-base">
              From the first welcome to the final wish, give guests everything they need without losing the emotion of the occasion.
            </p>
            <div className="mt-8">
              <ActionLink onClick={() => router.push("/invites")}>Build the experience</ActionLink>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {features.map((feature, index) => (
              <motion.article
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, delay: index * 0.06, ease }}
                whileHover={reduceMotion ? undefined : { y: -4 }}
                className="flex min-h-[190px] flex-col justify-between rounded-[22px] border border-[#dfe7dc] bg-white/80 p-5 transition-colors hover:bg-white"
              >
                <div className="flex items-start justify-between">
                  <span className="text-[10px] tracking-[.18em] text-[#8a9a8f]">0{index + 1}</span>
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-[#edf2eb] text-[#527965] [&>svg]:h-[18px] [&>svg]:w-[18px]">
                    {feature.icon}
                  </span>
                </div>
                <div>
                  <h3 className="text-lg font-medium tracking-[-.04em]">{feature.title}</h3>
                  <p className="mt-2 max-w-xs text-sm leading-6 text-[#7a887e]">{feature.description}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* MEMORY GRID */}
      {/* <section className="px-[40px] py-20 md:py-28">
        <div className="mx-auto max-w-[1280px]">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={reveal}
            className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"
          >
            <div>
              <Eyebrow>05 / The feeling</Eyebrow>
              <h2 className="mt-5 text-[2rem] leading-[1] font-semibold tracking-[-.05em]">
                Keep <span className="[font-family:var(--font-playwrite_deutschland_lateinische_ausgangsschrift)] font-medium">the</span>
                <br />
                memory close.
              </h2>
            </div>
            <button
              onClick={() => router.push("/invites")}
              className="inline-flex w-fit items-center gap-2 border-b border-[#c5d0c6] pb-2 text-[10px] tracking-[.16em] text-[#527065] uppercase transition hover:border-[#173d32]"
            >
              Explore invitations <ArrowUpRight size={15} />
            </button>
          </motion.div>

          <div className="mt-10 grid auto-rows-[65px] grid-cols-12 gap-2 sm:auto-rows-[100px] md:gap-3">
            {[celeb1, celeb2, mockup2, celeb3, grid, celeb4].map((image, index) => {
              const layout = [
                "col-span-7 row-span-4",
                "col-span-5 row-span-3",
                "col-span-5 row-span-4",
                "col-span-4 row-span-3",
                "col-span-5 row-span-3",
                "col-span-7 row-span-3",
              ][index];
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ duration: 0.6, delay: index * 0.05, ease }}
                  className={`group relative overflow-hidden rounded-xl bg-[#e9e9df] sm:rounded-2xl ${layout}`}
                >
                  <Image
                    src={image}
                    alt="MomentsEra celebration inspiration"
                    fill
                    sizes="(max-width: 768px) 50vw, 35vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                </motion.div>
              );
            })}
          </div>
        </div>
      </section> */}

      {/* FINAL CTA */}
      <section className="relative overflow-hidden bg-[#173d32] px-5 py-24 text-center text-white sm:px-8 md:py-32">
        <div className="pointer-events-none absolute top-1/2 left-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute top-1/2 left-1/2 h-[370px] w-[370px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={reveal}
          className="relative mx-auto max-w-4xl"
        >
          <p className="text-[9px] tracking-[.28em] text-white/50 uppercase">06 / Begin</p>
          <h2 className="mt-5 text-[2rem] leading-[1] font-semibold tracking-[-.05em]">
            Make the <span className="[font-family:var(--font-playwrite_deutschland_lateinische_ausgangsschrift)] font-medium">first</span>
            <br />
            impression unforgettable.
          </h2>
          <p className="mx-auto mt-7 max-w-lg text-sm leading-7 text-white/65 md:text-base">
            Choose a design, make it yours, and give your guests one beautiful place to experience the celebration.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ActionLink light onClick={() => router.push("/invites")}>
              Explore invitations
            </ActionLink>
            <button
              type="button"
              onClick={() => router.push("/contact-us")}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-3 text-[10px] tracking-[.16em] text-white uppercase transition hover:bg-white hover:text-[#173d32]"
            >
              Talk to us <Send size={14} />
            </button>
          </div>
        </motion.div>
      </section>

      <Footer />
    </main>
  );
}
