"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Image, { type StaticImageData } from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Heart,
  HeartIcon,
  LockKeyhole,
  Music2,
  Send,
  Sparkles,
} from "lucide-react";
import { Header } from "../components/header/Header";
import { Footer } from "../components/footer/Footer";
import mockup from "../../../public/images/banner/mockup.png";
import mockup1 from "../../../public/images/banner/mockup1.png";
import mockup2 from "../../../public/images/banner/mockup2.png";
import grid from "../../../public/images/banner/grid.jpg";
import celeb1 from "../../../public/images/celebrations/1.webp";
import homeBg from "../../../public/images/home/bg/1.webp";
import { Marquee } from "../../../components/ui/marquee";
import { Para } from "../../../components/ui/Para";
import { H2 } from "../../../components/ui/H2";
import { Span } from "../../../components/ui/Span";
import ActionLink from "../../../components/ui/ActionLink";

const ease = [0.22, 1, 0.36, 1] as const;

type Slide = {
  number: string;
  category: string;
  title: string;
  accent: string;
  bal?: string;
  description: string;
  image: StaticImageData;
};

const slides: Slide[] = [
  {
    number: "01",
    category: "INVITATION DESIGN",
    title: "The beauty",
    accent: "of",
    bal: "every celebration.",
    description:
      "Explore beautifully crafted digital invitations with elegant designs and thoughtful details that make every celebration truly special.",
    image: mockup,
  },
  {
    number: "02",
    category: "PERSONALISATION",
    title: "Made for",
    accent: "your",
    bal: "kind of beautiful.",
    description:
      "Add your personal touch with beautiful layouts, meaningful photos, favourite music and thoughtful details that make every invitation uniquely yours.",
    image: mockup1,
  },
  {
    number: "03",
    category: "GUEST EXPERIENCE",
    title: "Everything",
    accent: "in",
    bal: "one beautiful place.",
    description:
      "Keep everything your guests need in one place, from event locations and schedules to live countdowns and important details.",
    image: mockup2,
  },
  {
    number: "04",
    category: "SHARED MEMORIES",
    title: "A collection",
    accent: "of",
    bal: "moments to remember.",
    description:
      "Collect heartfelt wishes, share beautiful photographs and preserve precious memories with everyone who makes your celebration special.",
    image: grid,
  },
];

const features: { title: string; description: string; icon: ReactNode }[] = [
  {
    title: "Welcome music",
    description: "Set the mood from the very first tap.",
    icon: <Music2 strokeWidth={1.5} />,
  },
  {
    title: "Memory gallery",
    description: "Bring your favourite moments into the story.",
    icon: <Heart strokeWidth={1.5} />,
  },
  {
    title: "Event countdown",
    description: "Make the anticipation part of the celebration.",
    icon: <Clock3 strokeWidth={1.5} />,
  },
  {
    title: "Event schedule",
    description: "Keep venues, timings and ceremonies in one place.",
    icon: <Sparkles strokeWidth={1.5} />,
  },
  {
    title: "Guest wishes",
    description: "A thoughtful place for messages from your people.",
    icon: <HeartIcon strokeWidth={1.5} />,
  },
  {
    title: "Private details",
    description: "Share selected event information with confidence.",
    icon: <LockKeyhole strokeWidth={1.5} />,
  },
];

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
    // <main className="overflow-hidden bg-[var(--bg-primary)] text-[#173d32]">
    <main className="overflow-hidden bg-[var(--bg-primary)]">
      <Header />

      {/* HERO */}
      <section
        className="relative z-10 mx-auto max-w-[1800px] px-[72px] py-10"
        style={{
          backgroundImage: `url(${homeBg.src})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="mx-auto grid items-center gap-12 md:grid-cols-2 md:gap-2 lg:grid-cols-[35%_65%]">
          <motion.div initial="hidden" animate="visible" variants={reveal} className="relative z-10 order-2 max-w-xl md:order-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={slide.title}
                initial={reduceMotion ? false : { opacity: 0, y: 18, filter: "blur(5px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -12, filter: "blur(4px)" }}
                transition={{ duration: 0.55, ease }}
                className="relative flex flex-col gap-5"
              >
                <H2 variant="larger">
                  {slide.title}{" "}
                  <Span variant="accent" className="-mb-5 text-4xl font-light tracking-tighter">
                    {slide.accent}
                  </Span>
                  <br></br>
                  {slide.bal}
                </H2>
                <Para variant="large" className="font-regular">
                  {slide.description}
                </Para>
                <div className="flex flex-wrap items-center gap-5">
                  <ActionLink onClick={() => router.push("/invites")}>Explore invitations</ActionLink>
                  <ActionLink onClick={() => router.push("/invites")} variant="link">
                    Our approach
                  </ActionLink>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="mt-12 hidden items-center gap-4">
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
            <div className="absolute -bottom-30 left-0 hidden items-center gap-2 text-[9px] tracking-[.2em] text-[#8a9a8f] uppercase md:left-0 md:flex lg:left-0">
              <ArrowDown size={13} /> Scroll to discover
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
              className="absolute bottom-[8%] left-[3%] rounded-lg border border-white/80 bg-black bg-white/80 px-4 py-3 shadow-lg shadow-[#173d32]/5 backdrop-blur-md sm:left-[9%] md:bottom-[12%]"
            >
              <p className="text-[8px] tracking-[.2em] text-[#8a9a8f] uppercase">Made personal</p>
              <p className="mt-1 text-xs font-medium">A little piece of your story.</p>
            </motion.div>
            <div className="absolute top-[8%] right-[5%] hidden items-center gap-2 text-[9px] tracking-[.18em] text-[#809487] uppercase sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#8aa990]" /> Designed to be remembered
            </div>
          </div>
        </div>
      </section>
      <Marquee />
      {/* BRAND STATEMENT */}
      <section className="relative z-10 mx-auto max-w-[1800px] px-[5vw] pt-1  0 pb-10">
        <div className="mx-auto grid gap-12 md:grid-cols-1 md:gap-20">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.25 }} variants={reveal} className="">
            <div className="flex flex-col justify-center gap-5 text-center">
              <H2 align="center">
                Made <Span variant="accent">for</Span>
                <br />
                your celebration.
              </H2>
              <Para className="m-auto max-w-2xl" align="center">
                An invitation is the first chapter of a celebration, not just an event link. Moments Era brings together storytelling,
                thoughtful design and essential guest details to create a beautiful invitation experience.
              </Para>
              <div>
                <ActionLink onClick={() => router.push("/invites")} variant="link" className="inline-flex">
                  Discover moments era
                </ActionLink>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* COLLECTION */}
      <section className="relative z-10 mx-auto max-w-[1800px] px-[5vw] py-30">
        <div className="mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={reveal}
            className="flex flex-col justify-between gap-6 md:flex-row md:items-end"
          >
            <div>
              <H2>
                Find <Span variant="accent">your</Span> <br />
                kind of magic.
              </H2>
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
                className="group overflow-hidden rounded-[22px] border border-[var(--border-light)] bg-white text-left"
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
                  <H2 variant="medium">{item.title}</H2>
                  <Para>{item.description}</Para>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* PERSONALISATION */}
      <section className="relative z-10 mx-auto max-w-[1800px] px-[5vw] pt-10 pb-30">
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
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={reveal}
            className="flex flex-col gap-5"
          >
            <H2>
              Your <Span variant="accent">story,</Span> <br />
              beautifully told.
            </H2>
            <Para>
              Choose a collection and shape it around your people, photographs, traditions, timings and the feeling you want your guests to
              remember.
            </Para>
            <div className="flex flex-wrap gap-2">
              {["Typography", "Colours", "Music", "Gallery", "RSVP"].map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-[var(--border-light)] px-4 py-2 text-[0.6rem] tracking-widest text-[var(--accent-primary)] uppercase"
                >
                  {item}
                </span>
              ))}
            </div>
            <div>
              <ActionLink onClick={() => router.push("/invites")}>Explore the editor</ActionLink>
            </div>
          </motion.div>
        </div>
      </section>

      {/* GUEST EXPERIENCE */}
      <section className="relative z-10 mx-auto max-w-[1800px] overflow-hidden px-[5vw] pt-10 pb-30">
        {/* <div className="pointer-events-none absolute top-0 right-50 h-80 w-80 rounded-full bg-black/10 blur-3xl" /> */}
        <div className="relative mx-auto grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={reveal}
            className="flex flex-col justify-center gap-5"
          >
            <H2>
              Every <Span variant="accent">detail,</Span>
              <br />
              in one place.
            </H2>
            <Para>
              From the first welcome to the final wish, give guests everything they need without losing the emotion of the occasion.
            </Para>
            <div>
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
                className="group flex min-h-[190px] flex-col justify-between rounded-2xl border border-[var(--border-light)]/50 bg-[var(--accent-primary)]/5 p-5 transition-colors duration-300 hover:bg-[var(--accent-primary)]"
              >
                <div className="flex items-start">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-[#edf2eb] text-[#527965] [&>svg]:h-[18px] [&>svg]:w-[18px]">
                    {feature.icon}
                  </span>
                </div>

                <div>
                  <H2 variant="medium" className="transition-colors duration-300 group-hover:text-white">
                    {feature.title}
                  </H2>
                  <Para className="transition-colors duration-300 group-hover:text-white">{feature.description}</Para>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative overflow-hidden px-5 pb-24 text-center text-white sm:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={reveal}
          className="relative mx-auto flex max-w-4xl flex-col items-center gap-5 rounded-3xl bg-[var(--accent-primary)] px-10 py-15"
        >
          <H2 align="center" className="text-white/90">
            Make the{" "}
            <Span className="text-white/90" variant="accent">
              first
            </Span>
            <br />
            impression unforgettable.
          </H2>
          <Para align="center" className="max-w-xl text-white/60">
            Choose a design, make it yours, and give your guests one beautiful place to experience the celebration.
          </Para>
          <div className="flex flex-wrap justify-center gap-3">
            <ActionLink variant="white" onClick={() => router.push("/invites")}>
              Explore invitations
            </ActionLink>
            <ActionLink variant="white-outline" className="pr-5" icon={false} onClick={() => router.push("/contact-us")}>
              Talk to us <Send size={14} />
            </ActionLink>
          </div>
        </motion.div>
      </section>

      <Footer />
    </main>
  );
}
