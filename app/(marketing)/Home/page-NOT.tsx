"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
  Heart,
  LockKeyhole,
  MapPin,
  Music2,
  Palette,
  Play,
  Sparkles,
  Users,
} from "lucide-react";

const images = {
  hero: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2200&q=90",
  wedding: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=85",
  birthday: "https://images.unsplash.com/photo-1530103862676-de8c9de058eb?auto=format&fit=crop&w=900&q=85",
  celebration: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=900&q=85",
  couple: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=85",
  stationery: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1000&q=85",
  dinner: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1200&q=85",
  flowers: "https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=1000&q=85",
};

function Photo({ src, alt, className = "", priority = false }: { src: string; alt: string; className?: string; priority?: boolean }) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        sizes="(max-width: 768px) 100vw, 50vw"
        className="object-cover transition-transform duration-700 hover:scale-[1.035]"
      />
    </div>
  );
}

function CTA({ children, href = "#invitations", inverse = false }: { children: React.ReactNode; href?: string; inverse?: boolean }) {
  return (
    <a
      href={href}
      className={`group inline-flex min-h-11 items-center gap-4 rounded-full border px-5 py-2 text-[10px] font-medium tracking-[0.12em] transition ${
        inverse
          ? "border-white/30 bg-white text-[#2b1830] hover:bg-[#f0e7e8]"
          : "border-[#39243b]/20 bg-[#39243b] text-white hover:bg-[#573b56]"
      }`}
    >
      {children}
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#d7a18f] text-[#2b1830] transition-transform group-hover:rotate-45">
        <ArrowUpRight size={14} />
      </span>
    </a>
  );
}

const invitationTypes = [
  {
    number: "01",
    title: "Weddings",
    description: "A beautiful beginning deserves an invitation that feels like you.",
    image: images.wedding,
    tag: "The wedding edit",
  },
  {
    number: "02",
    title: "Birthdays",
    description: "Make another trip around the sun feel extra special.",
    image: images.birthday,
    tag: "A reason to celebrate",
  },
  {
    number: "03",
    title: "Every milestone",
    description: "Engagements, anniversaries, baby showers and everything between.",
    image: images.celebration,
    tag: "Your kind of occasion",
  },
];

const features = [
  {
    number: "01",
    icon: Palette,
    title: "Made personal",
    text: "Colours, words, imagery and details that tell your story.",
  },
  {
    number: "02",
    icon: CalendarDays,
    title: "Every detail together",
    text: "Dates, venue, schedule, gallery and RSVP in one easy place.",
  },
  {
    number: "03",
    icon: Music2,
    title: "A feeling, not just a link",
    text: "Bring your invitation to life with music and thoughtful motion.",
  },
  {
    number: "04",
    icon: LockKeyhole,
    title: "Shared with care",
    text: "Keep important event information accessible to the right guests.",
  },
];

const faqs = [
  {
    q: "What is an online invitation?",
    a: "It is a shareable, mobile-friendly invitation page where guests can explore your event details, view photos, find the venue and respond to your invitation.",
  },
  {
    q: "What occasions can I create an invitation for?",
    a: "Create invitations for weddings, engagements, birthdays, anniversaries, baby showers, family gatherings and other meaningful events.",
  },
  {
    q: "Can I personalise my invitation?",
    a: "Yes. Choose a design direction and personalise the content, images, colours, music and event details to suit your celebration.",
  },
  {
    q: "Can guests RSVP online?",
    a: "Invitation experiences can include an RSVP section, helping you gather responses in one place instead of managing replies across multiple chats.",
  },
];

export default function Home() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <main className="overflow-hidden bg-[#fbf9f6] text-[#2b2430]">
      <div className="bg-[#39243b] px-4 py-2 text-center text-[9px] tracking-[0.2em] text-white/90">
        A LITTLE MORE PERSONAL. A LOT MORE MEMORABLE.
      </div>

      <header className="sticky top-0 z-40 border-b border-[#39243b]/10 bg-[#fbf9f6]/95 backdrop-blur">
        <div className="mx-auto flex h-[72px] max-w-[1380px] items-center justify-between px-5 md:px-10">
          <a href="#" aria-label="MomentsEra home" className="leading-none">
            <span className="block text-[25px] tracking-[-0.07em]">
              <span className="font-serif">moments</span>
              <span className="font-serif text-[#bb796c] italic">era</span>
              <span className="ml-1 align-top text-[#bb796c]">✦</span>
            </span>
            <span className="mt-1 block text-[7px] tracking-[0.28em] text-[#39243b]/60 uppercase">Online invitations</span>
          </a>
          <nav className="hidden items-center gap-8 text-xs md:flex">
            <a className="transition hover:text-[#bb796c]" href="#invitations">
              Invitations
            </a>
            <a className="transition hover:text-[#bb796c]" href="#experience">
              The experience
            </a>
            <a className="transition hover:text-[#bb796c]" href="#about">
              Our story
            </a>
            <a className="transition hover:text-[#bb796c]" href="#faq">
              FAQs
            </a>
          </nav>
          <CTA href="#invitations">Find your invitation</CTA>
        </div>
      </header>

      <section className="relative min-h-[650px] bg-[#352c32] md:min-h-[760px]">
        <Photo src={images.hero} alt="A couple celebrating their wedding in a romantic setting" className="absolute inset-0" priority />
        <div className="absolute inset-0 bg-gradient-to-r from-[#211922]/75 via-[#211922]/35 to-transparent" />
        <div className="relative mx-auto flex min-h-[650px] max-w-[1380px] items-center px-6 py-20 text-white md:min-h-[760px] md:px-16">
          <div className="max-w-[720px]">
            <p className="mb-6 flex items-center gap-3 text-[9px] tracking-[0.28em] text-white/80 uppercase">
              <span className="h-px w-8 bg-[#e4b4a2]" /> Your story, beautifully invited
            </p>
            <h1 className="font-serif text-6xl leading-[0.92] tracking-[-0.055em] sm:text-7xl md:text-[104px]">
              Some moments
              <br />
              <span className="text-[#f0c6b4] italic">deserve</span> more.
            </h1>
            <p className="mt-7 max-w-[420px] text-sm leading-6 text-white/80 md:text-base">
              Thoughtful online invitations for the days you will remember forever. Make every detail feel like you.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <CTA inverse>Explore invitations</CTA>
              <a href="#experience" className="inline-flex items-center gap-2 px-2 py-3 text-[10px] text-white/90">
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/50">
                  <Play size={12} fill="currentColor" />
                </span>
                Discover the experience
              </a>
            </div>
          </div>
          <div className="absolute right-8 bottom-8 hidden items-center gap-3 text-[9px] tracking-[0.15em] text-white/70 md:flex">
            <span>01</span>
            <span className="h-px w-12 bg-white/50" />
            <span>MADE FOR YOUR MOMENT</span>
          </div>
          <a
            href="#invitations"
            className="absolute bottom-8 left-6 flex items-center gap-2 text-[8px] tracking-[0.2em] text-white/75 uppercase md:left-16"
          >
            Scroll to discover <ArrowDown size={13} />
          </a>
        </div>
      </section>

      <section className="px-5 py-12 md:px-10 md:py-16">
        <div className="mx-auto grid max-w-[1240px] overflow-hidden rounded-2xl bg-[#efe5df] md:grid-cols-[1.1fr_.9fr]">
          <div className="flex flex-col justify-center px-7 py-10 md:px-14 md:py-14">
            <p className="text-[9px] tracking-[0.24em] text-[#8e5e58] uppercase">Not just an invitation</p>
            <h2 className="mt-5 max-w-xl font-serif text-4xl leading-[1.02] tracking-[-0.045em] md:text-6xl">
              The first little glimpse of your big day.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-6 text-[#5d5056]">
              Set the mood before the celebration begins. Bring your event details, favourite photos and the people you love into one
              thoughtful online experience.
            </p>
            <div className="mt-7">
              <CTA>See what is possible</CTA>
            </div>
          </div>
          <div className="relative min-h-[300px] md:min-h-[420px]">
            <Photo src={images.stationery} alt="Elegant stationery and invitation details" className="absolute inset-0" />
            <div className="absolute bottom-5 left-5 max-w-[210px] border border-white/70 bg-[#fbf9f6]/90 p-5 backdrop-blur">
              <Sparkles size={17} className="text-[#bb796c]" />
              <p className="mt-3 font-serif text-xl leading-tight">
                Your day.
                <br />
                <span className="italic">Your way.</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="invitations" className="mx-auto max-w-[1380px] px-5 py-14 md:px-10 md:py-24">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-[9px] tracking-[0.26em] text-[#9a6b64] uppercase">Find your kind of moment</p>
          <h2 className="mt-4 font-serif text-4xl leading-tight tracking-[-0.045em] md:text-6xl">
            An invitation for every <span className="text-[#bb796c] italic">occasion.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-[#766b70]">
            Different celebrations, different feelings. Find a design that feels right for yours.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {invitationTypes.map((item) => (
            <article key={item.number} className="group">
              <a href="/invites" className="relative block overflow-hidden bg-[#eee5df]">
                <Photo src={item.image} alt={item.title} className="h-[330px] md:h-[420px]" />
                <span className="absolute top-4 left-4 bg-[#fbf9f6]/90 px-3 py-2 text-[8px] tracking-[0.16em] uppercase">{item.tag}</span>
                <span className="absolute right-4 bottom-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#fbf9f6] text-[#39243b] transition group-hover:rotate-45">
                  <ArrowUpRight size={17} />
                </span>
              </a>
              <div className="flex items-start justify-between gap-4 pt-5">
                <div>
                  <p className="text-[8px] tracking-[0.2em] text-[#9a6b64]">{item.number} / MOMENT</p>
                  <h3 className="mt-2 font-serif text-2xl">{item.title}</h3>
                  <p className="mt-2 max-w-xs text-xs leading-5 text-[#766b70]">{item.description}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-10 text-center">
          <CTA>Browse all invitations</CTA>
        </div>
      </section>

      <section id="experience" className="bg-[#39243b] px-5 py-16 text-white md:px-10 md:py-24">
        <div className="mx-auto max-w-[1240px]">
          <div className="grid gap-10 md:grid-cols-[.85fr_1.15fr] md:items-end">
            <div>
              <p className="text-[9px] tracking-[0.25em] text-[#e4b4a2] uppercase">The MomentsEra experience</p>
              <h2 className="mt-5 max-w-lg font-serif text-5xl leading-[0.94] tracking-[-0.05em] md:text-7xl">
                A little detail.
                <br />
                <span className="text-[#e4b4a2] italic">A lasting feeling.</span>
              </h2>
            </div>
            <p className="max-w-lg text-sm leading-6 text-white/65">
              More than a date and a place. Give your guests a beautiful way to discover the celebration, get the details and feel part of
              your story from the very first click.
            </p>
          </div>
          <div className="mt-12 grid border-t border-white/20 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.number}
                  className="border-b border-white/20 py-7 sm:px-5 sm:odd:border-r lg:border-r lg:border-b-0 lg:first:pl-0 lg:last:border-r-0"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] tracking-[0.2em] text-white/45">{feature.number}</span>
                    <Icon size={19} strokeWidth={1.3} className="text-[#e4b4a2]" />
                  </div>
                  <h3 className="mt-7 font-serif text-xl">{feature.title}</h3>
                  <p className="mt-3 max-w-[220px] text-xs leading-5 text-white/55">{feature.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section
        id="about"
        className="mx-auto grid max-w-[1380px] gap-10 px-5 py-16 md:grid-cols-2 md:items-center md:gap-16 md:px-10 md:py-24"
      >
        <Photo src={images.dinner} alt="A beautifully styled celebration table" className="min-h-[350px] md:min-h-[540px]" />
        <div className="md:py-10">
          <p className="text-[9px] tracking-[0.25em] text-[#9a6b64] uppercase">The heart behind the page</p>
          <h2 className="mt-5 font-serif text-5xl leading-[0.92] tracking-[-0.055em] md:text-7xl">
            Because the little things <span className="text-[#bb796c] italic">matter.</span>
          </h2>
          <p className="mt-6 max-w-lg text-sm leading-6 text-[#766b70]">
            We created MomentsEra for people who care about how a moment feels. From the first announcement to the final RSVP, every part of
            your invitation should feel intentional, personal and easy to share.
          </p>
          <div className="mt-8 space-y-4">
            {["Designed around your celebration", "Simple for you, lovely for your guests", "Made to be shared wherever life happens"].map(
              (text) => (
                <p key={text} className="flex items-center gap-3 text-xs">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#efe5df] text-[#8e5e58]">
                    <Check size={13} />
                  </span>
                  {text}
                </p>
              ),
            )}
          </div>
          <div className="mt-8">
            <CTA>Get to know us</CTA>
          </div>
        </div>
      </section>

      <section className="bg-[#efe5df] px-5 py-14 md:px-10 md:py-20">
        <div className="mx-auto grid max-w-[1240px] gap-8 md:grid-cols-[.8fr_1.2fr] md:items-center">
          <div>
            <p className="text-[9px] tracking-[0.24em] text-[#9a6b64] uppercase">Made to be remembered</p>
            <h2 className="mt-4 font-serif text-4xl leading-tight tracking-[-0.04em] md:text-5xl">
              The celebration starts with the invitation.
            </h2>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-[#fbf9f6] p-4 md:p-6">
              <Heart size={18} className="text-[#bb796c]" />
              <p className="mt-8 font-serif text-lg md:text-xl">Personal</p>
              <p className="mt-2 text-[10px] leading-4 text-[#766b70]">Your story, your style.</p>
            </div>
            <div className="bg-[#fbf9f6] p-4 md:p-6">
              <Users size={18} className="text-[#bb796c]" />
              <p className="mt-8 font-serif text-lg md:text-xl">Connected</p>
              <p className="mt-2 text-[10px] leading-4 text-[#766b70]">Everyone in the loop.</p>
            </div>
            <div className="bg-[#fbf9f6] p-4 md:p-6">
              <MapPin size={18} className="text-[#bb796c]" />
              <p className="mt-8 font-serif text-lg md:text-xl">Clear</p>
              <p className="mt-2 text-[10px] leading-4 text-[#766b70]">The details, all together.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className="mx-auto grid max-w-[1240px] gap-10 px-5 py-16 md:grid-cols-[.7fr_1.3fr] md:px-10 md:py-24">
        <div>
          <p className="text-[9px] tracking-[0.25em] text-[#9a6b64] uppercase">A few helpful things</p>
          <h2 className="mt-5 font-serif text-5xl leading-[0.92] tracking-[-0.05em] md:text-6xl">
            Good to
            <br />
            <span className="text-[#bb796c] italic">know.</span>
          </h2>
          <p className="mt-5 max-w-xs text-sm leading-6 text-[#766b70]">
            Have a question before you begin? Here are a few answers to help you get started.
          </p>
        </div>
        <div className="border-t border-[#39243b]/15">
          {faqs.map((faq, index) => (
            <div key={faq.q} className="border-b border-[#39243b]/15">
              <button
                onClick={() => setOpenFaq(openFaq === index ? null : index)}
                className="flex w-full items-center justify-between gap-5 py-5 text-left"
                aria-expanded={openFaq === index}
              >
                <span className="font-serif text-lg">{faq.q}</span>
                <ChevronDown
                  size={17}
                  className={`shrink-0 text-[#9a6b64] transition-transform ${openFaq === index ? "rotate-180" : ""}`}
                />
              </button>
              {openFaq === index && <p className="max-w-[650px] pr-8 pb-5 text-xs leading-6 text-[#766b70]">{faq.a}</p>}
            </div>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#39243b] px-5 py-20 text-center text-white md:px-10 md:py-28">
        <div className="absolute -top-24 -right-20 h-80 w-80 rounded-full border border-white/10" />
        <div className="absolute -bottom-36 -left-24 h-96 w-96 rounded-full border border-white/10" />
        <div className="relative mx-auto max-w-[760px]">
          <Sparkles className="mx-auto text-[#e4b4a2]" size={25} strokeWidth={1.2} />
          <p className="mt-5 text-[9px] tracking-[0.25em] text-white/55 uppercase">Your moment is waiting</p>
          <h2 className="mt-5 font-serif text-5xl leading-[0.92] tracking-[-0.055em] md:text-7xl">
            Let&apos;s make it <span className="text-[#e4b4a2] italic">memorable.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-md text-sm leading-6 text-white/65">
            Find the invitation that feels like the beginning of something beautiful.
          </p>
          <div className="mt-8 flex justify-center">
            <CTA inverse>Start your invitation</CTA>
          </div>
        </div>
      </section>

      <footer className="bg-[#211922] px-5 py-10 text-white md:px-10 md:py-14">
        <div className="mx-auto max-w-[1380px]">
          <div className="flex flex-col justify-between gap-8 border-b border-white/15 pb-8 md:flex-row md:items-center">
            <a href="#" className="inline-block">
              <span className="block text-3xl tracking-[-0.07em]">
                <span className="font-serif">moments</span>
                <span className="font-serif text-[#d7a18f] italic">era</span>
                <span className="ml-1 text-[#d7a18f]">✦</span>
              </span>
              <span className="mt-1 block text-[7px] tracking-[0.28em] text-white/45 uppercase">Online invitations</span>
            </a>
            <p className="max-w-sm text-xs leading-5 text-white/55">
              Thoughtful digital invitations for weddings, birthdays and the moments that bring us together.
            </p>
            <a href="mailto:hello@momentsera.com" className="inline-flex items-center gap-2 text-xs hover:text-[#e4b4a2]">
              Say hello <ArrowUpRight size={14} />
            </a>
          </div>
          <div className="grid grid-cols-2 gap-8 py-8 text-xs sm:grid-cols-4">
            <div>
              <h3 className="mb-4 text-white/90">Explore</h3>
              <ul className="space-y-3 text-white/50">
                <li>
                  <a href="#invitations">Wedding invites</a>
                </li>
                <li>
                  <a href="#invitations">Birthday invites</a>
                </li>
                <li>
                  <a href="#invitations">All occasions</a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="mb-4 text-white/90">MomentsEra</h3>
              <ul className="space-y-3 text-white/50">
                <li>
                  <a href="#about">Our story</a>
                </li>
                <li>
                  <a href="#experience">The experience</a>
                </li>
                <li>
                  <a href="#faq">FAQs</a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="mb-4 text-white/90">Support</h3>
              <ul className="space-y-3 text-white/50">
                <li>
                  <a href="mailto:hello@momentsera.com">Contact us</a>
                </li>
                <li>
                  <a href="#faq">Help centre</a>
                </li>
                <li>
                  <a href="#faq">Privacy</a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="mb-4 text-white/90">Stay in the loop</h3>
              <p className="max-w-[220px] leading-5 text-white/50">New ideas and inspiration for your next celebration.</p>
              <a
                href="mailto:hello@momentsera.com"
                className="mt-3 inline-flex items-center gap-2 border-b border-white/30 pb-2 text-white"
              >
                Get in touch <ArrowRight size={13} />
              </a>
            </div>
          </div>
          <div className="flex flex-col gap-3 border-t border-white/15 pt-5 text-[9px] text-white/40 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} MomentsEra. Made for meaningful moments.</p>
            <p>Online invitations · Thoughtfully yours</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
