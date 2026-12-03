"use client";

import React, { useState, useEffect } from "react";
import { 
  Heart, Calendar, MapPin, Clock, Music, Volume2, VolumeX, 
  Send, Gift, ChevronDown, Sparkles, CheckCircle2, Camera
} from "lucide-react";

export default function Nuvo() {
  // --- States ---
  const [isPlaying, setIsPlaying] = useState(false);
  const [audio] = useState<HTMLAudioElement | null>(
    typeof window !== "undefined" ? new Audio("https://assets.mixkit.co/music/preview/mixkit-serene-view-443.mp3") : null
  );
  
  // Countdown Timer State
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  // RSVP Form State
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpGuests, setRsvpGuests] = useState("1");
  const [rsvpAttending, setRsvpAttending] = useState("yes");
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  // Gift Registry Modal State
  const [showGiftModal, setShowGiftModal] = useState(false);
  const [copiedBank, setCopiedBank] = useState(false);

  // --- Audio Control ---
  useEffect(() => {
    if (audio) {
      audio.loop = true;
      audio.volume = 0.4;
    }
    return () => {
      if (audio) audio.pause();
    };
  }, [audio]);

  const toggleMusic = () => {
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
    } else {
      audio.play().catch(() => console.log("Audio autoplay restricted"));
    }
    setIsPlaying(!isPlaying);
  };

  // --- Countdown Logic ---
  useEffect(() => {
    // Set target wedding date (e.g., 6 months from now)
    const weddingDate = new Date("2026-10-25T16:00:00").getTime();

    const timer = setInterval(() => {
      const now = new Date().getTime();
      const difference = weddingDate - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // --- Handlers ---
  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim()) return;
    setRsvpSubmitted(true);
  };

  const copyBankDetails = () => {
    navigator.clipboard.writeText("US1234567890AXISWEDDING2026");
    setCopiedBank(true);
    setTimeout(() => setCopiedBank(false), 2500);
  };

  return (
    <div className="bg-[#FAF9F5] text-[#2C2A29] font-sans selection:bg-[#D4AF37]/30 overflow-x-hidden relative">
      
      {/* Floating Ambient Music & Sound Toggle */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={toggleMusic}
          className="flex items-center gap-2 bg-white/80 backdrop-blur-md border border-[#D4AF37]/40 text-[#2C2A29] px-4 py-3 rounded-full shadow-lg hover:bg-[#D4AF37] hover:text-white transition-all duration-300 group"
        >
          {isPlaying ? <Volume2 className="w-5 h-5 animate-pulse text-[#D4AF37] group-hover:text-white" /> : <VolumeX className="w-5 h-5" />}
          <span className="text-xs uppercase tracking-widest font-medium">
            {isPlaying ? "Music Playing" : "Play Melody"}
          </span>
        </button>
      </div>

      {/* ================= HERO PARALLAX SECTION ================= */}
      <section className="relative h-screen flex flex-col items-center justify-center text-center px-4 overflow-hidden">
        {/* Background Parallax Image Overlay */}
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center bg-fixed scale-105 transition-transform duration-1000 opacity-25"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=2000')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#FAF9F5]/60 via-transparent to-[#FAF9F5] z-0" />

        {/* Hero Content */}
        <div className="z-10 max-w-3xl mx-auto space-y-6 animate-fade-in-down">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#D4AF37]/50 bg-white/50 backdrop-blur-sm text-xs uppercase tracking-[0.25em] text-[#8C7A4B]">
            <Sparkles className="w-3.5 h-3.5" /> The Wedding Celebration
          </div>

          <h1 className="font-serif text-6xl md:text-8xl tracking-tight text-[#1A1817]">
            Sophia <span className="text-[#D4AF37] font-light italic">&</span> Alexander
          </h1>

          <p className="text-sm md:text-base uppercase tracking-[0.3em] text-[#6B6563]">
            October 25, 2026 • The Glasshouse, Napa Valley
          </p>

          <div className="pt-8">
            <a href="#story" className="inline-flex flex-col items-center text-[#8C7A4B] hover:text-[#1A1817] transition-colors">
              <span className="text-xs uppercase tracking-widest mb-2">Scroll to Discover</span>
              <ChevronDown className="w-5 h-5 animate-bounce" />
            </a>
          </div>
        </div>
      </section>

      {/* ================= INVITATION QUOTE ================= */}
      <section className="py-24 px-6 max-w-2xl mx-auto text-center space-y-6">
        <Heart className="w-8 h-8 mx-auto text-[#D4AF37] fill-[#D4AF37]/20" />
        <blockquote className="font-serif text-2xl md:text-3xl leading-relaxed text-[#4A4543]">
          &ldquo;Two lives, two hearts, joined together in friendship, united forever in love.&rdquo;
        </blockquote>
        <p className="text-xs uppercase tracking-widest text-[#8C7A4B]">— Together with our families</p>
      </section>

      {/* ================= COUPLE PROFILE SECTION ================= */}
      <section className="py-16 px-6 max-w-5xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          
          {/* Bride */}
          <div className="text-center space-y-4 group">
            <div className="relative overflow-hidden rounded-2xl aspect-[3/4] shadow-xl max-w-sm mx-auto">
              <img 
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=800" 
                alt="Sophia" 
                className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-700"
              />
            </div>
            <h3 className="font-serif text-3xl">Sophia Laurent</h3>
            <p className="text-xs uppercase tracking-widest text-[#8C7A4B]">The Bride</p>
            <p className="text-sm text-[#6B6563] max-w-xs mx-auto">
              Daughter of Mr. & Mrs. Laurent. Lover of modern art, architecture, and quiet morning coffees.
            </p>
          </div>

          {/* Groom */}
          <div className="text-center space-y-4 group">
            <div className="relative overflow-hidden rounded-2xl aspect-[3/4] shadow-xl max-w-sm mx-auto">
              <img 
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=800" 
                alt="Alexander" 
                className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-700"
              />
            </div>
            <h3 className="font-serif text-3xl">Alexander Vance</h3>
            <p className="text-xs uppercase tracking-widest text-[#8C7A4B]">The Groom</p>
            <p className="text-sm text-[#6B6563] max-w-xs mx-auto">
              Son of Mr. & Mrs. Vance. Passionate traveler, classical guitarist, and eternal optimist.
            </p>
          </div>

        </div>
      </section>

      {/* ================= COUNTDOWN TIMER ================= */}
      <section className="py-20 bg-[#F4F1EA] px-6 my-16">
        <div className="max-w-4xl mx-auto text-center space-y-10">
          <h2 className="font-serif text-4xl">Counting Down to Forever</h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
            {[
              { label: "Days", value: timeLeft.days },
              { label: "Hours", value: timeLeft.hours },
              { label: "Minutes", value: timeLeft.minutes },
              { label: "Seconds", value: timeLeft.seconds },
            ].map((item, index) => (
              <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-[#E5E0D8]">
                <div className="font-serif text-4xl md:text-5xl text-[#1A1817] mb-1">{item.value}</div>
                <div className="text-xs uppercase tracking-widest text-[#8C7A4B]">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= OUR STORY TIMELINE ================= */}
      <section id="story" className="py-20 px-6 max-w-4xl mx-auto">
        <div className="text-center space-y-4 mb-16">
          <h2 className="font-serif text-4xl">Our Love Story</h2>
          <p className="text-xs uppercase tracking-widest text-[#8C7A4B]">Milestones of our journey</p>
        </div>

        <div className="relative border-l border-[#D4AF37]/40 ml-4 md:ml-auto space-y-12">
          {[
            { date: "June 2021", title: "First Encounter", desc: "Met under rainy skies at a bookstore cafe in downtown Seattle." },
            { date: "December 2023", title: "The Journey Begins", desc: "Traveled across Europe together, realizing we were meant for each other." },
            { date: "August 2025", title: "She Said Yes!", desc: "Under a blanket of stars in Napa Valley, Alexander popped the question." },
          ].map((step, idx) => (
            <div key={idx} className="relative pl-8 group">
              <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-[#FAF9F5] border-2 border-[#D4AF37] group-hover:bg-[#D4AF37] transition-colors" />
              <span className="text-xs font-semibold tracking-wider text-[#8C7A4B] uppercase">{step.date}</span>
              <h3 className="font-serif text-2xl mt-1 mb-2 text-[#1A1817]">{step.title}</h3>
              <p className="text-sm text-[#6B6563] leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ================= EVENT DETAILS / VENUE ================= */}
      <section className="py-20 bg-[#1A1817] text-[#FAF9F5] px-6 my-16">
        <div className="max-w-5xl mx-auto text-center space-y-12">
          <div className="space-y-4">
            <span className="text-xs uppercase tracking-[0.3em] text-[#D4AF37]">When & Where</span>
            <h2 className="font-serif text-4xl md:text-5xl">The Wedding Events</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8 text-left">
            
            {/* Ceremony */}
            <div className="bg-white/5 border border-white/10 p-8 rounded-2xl backdrop-blur-sm space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-2xl text-[#D4AF37]">Main Ceremony</h3>
                <Calendar className="w-6 h-6 text-[#D4AF37]" />
              </div>
              <div className="space-y-3 text-sm text-[#D1CEC7]">
                <p className="flex items-center gap-3"><Clock className="w-4 h-4 text-[#D4AF37]" /> 4:00 PM – 5:30 PM</p>
                <p className="flex items-center gap-3"><MapPin className="w-4 h-4 text-[#D4AF37]" /> The Glasshouse Conservatory, Napa, CA</p>
              </div>
              <p className="text-xs text-[#9A9590] pt-2 border-t border-white/10">
                Dress code: Formal / Black-Tie Optional. Garden-friendly footwear suggested.
              </p>
            </div>

            {/* Reception */}
            <div className="bg-white/5 border border-white/10 p-8 rounded-2xl backdrop-blur-sm space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-2xl text-[#D4AF37]">Evening Reception</h3>
                <Calendar className="w-6 h-6 text-[#D4AF37]" />
              </div>
              <div className="space-y-3 text-sm text-[#D1CEC7]">
                <p className="flex items-center gap-3"><Clock className="w-4 h-4 text-[#D4AF37]" /> 6:30 PM – Late</p>
                <p className="flex items-center gap-3"><MapPin className="w-4 h-4 text-[#D4AF37]" /> Vintners Grand Ballroom, Napa, CA</p>
              </div>
              <p className="text-xs text-[#9A9590] pt-2 border-t border-white/10">
                Dinner, live music, open bar, and dancing under the stars.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* ================= GALLERY PREVIEW ================= */}
      <section className="py-20 px-6 max-w-6xl mx-auto">
        <div className="text-center space-y-4 mb-16">
          <h2 className="font-serif text-4xl">Captured Moments</h2>
          <p className="text-xs uppercase tracking-widest text-[#8C7A4B]">A glimpse into our lives</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[
            "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&q=80&w=800",
            "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&q=80&w=800",
            "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&q=80&w=800"
          ].map((src, i) => (
            <div key={i} className="overflow-hidden rounded-xl aspect-square group relative">
              <img src={src} alt="Gallery item" className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                <Camera className="w-6 h-6" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= DIGITAL REGISTRY & RSVP SECTION ================= */}
      <section className="py-20 bg-[#F4F1EA] px-6 my-16">
        <div className="max-w-xl mx-auto text-center space-y-8">
          <div className="space-y-3">
            <h2 className="font-serif text-4xl">Be Our Guest</h2>
            <p className="text-sm text-[#6B6563]">Please confirm your availability by September 15, 2026.</p>
          </div>

          {/* RSVP Form Card */}
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-[#E5E0D8] text-left">
            {!rsvpSubmitted ? (
              <form onSubmit={handleRsvpSubmit} className="space-y-6">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#8C7A4B] mb-2">Full Name</label>
                  <input 
                    type="text" 
                    required
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder="Enter your full name" 
                    className="w-full px-4 py-3 rounded-lg border border-[#E5E0D8] focus:outline-none focus:border-[#D4AF37] text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#8C7A4B] mb-2">Attendance</label>
                    <select 
                      value={rsvpAttending}
                      onChange={(e) => setRsvpAttending(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg border border-[#E5E0D8] focus:outline-none focus:border-[#D4AF37] text-sm bg-white"
                    >
                      <option value="yes">Accepts with Pleasure</option>
                      <option value="no">Declines with Regret</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#8C7A4B] mb-2">Number of Guests</label>
                    <select 
                      value={rsvpGuests}
                      onChange={(e) => setRsvpGuests(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg border border-[#E5E0D8] focus:outline-none focus:border-[#D4AF37] text-sm bg-white"
                    >
                      <option value="1">1 Guest</option>
                      <option value="2">2 Guests</option>
                      <option value="3">3 Guests</option>
                    </select>
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full py-4 bg-[#1A1817] text-white rounded-lg font-medium tracking-wide hover:bg-[#D4AF37] transition-colors flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" /> Send RSVP Response
                </button>
              </form>
            ) : (
              <div className="text-center py-12 space-y-4">
                <CheckCircle2 className="w-12 h-12 text-[#D4AF37] mx-auto animate-bounce" />
                <h3 className="font-serif text-2xl">Thank You, {rsvpName}!</h3>
                <p className="text-sm text-[#6B6563]">Your response has been successfully saved. We can&apos;t wait to celebrate with you!</p>
              </div>
            )}
          </div>

          {/* Registry Button */}
          <div className="pt-4">
            <button
              onClick={() => setShowGiftModal(true)}
              className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#8C7A4B] hover:text-[#1A1817] font-semibold transition-colors"
            >
              <Gift className="w-4 h-4" /> View Wedding Registry & Wishes
            </button>
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="py-12 text-center text-xs uppercase tracking-[0.2em] text-[#8C7A4B] space-y-2 border-t border-[#E5E0D8]">
        <p>Sophia & Alexander • 2026</p>
        <p className="text-[10px] opacity-60">Crafted with love for family and friends</p>
      </footer>

      {/* ================= GIFT REGISTRY MODAL ================= */}
      {showGiftModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-8 space-y-6 relative animate-fade-in">
            <div className="text-center space-y-2">
              <Gift className="w-8 h-8 text-[#D4AF37] mx-auto" />
              <h3 className="font-serif text-2xl">Wedding Registry</h3>
              <p className="text-xs text-[#6B6563]">Your presence is our greatest gift. Should you wish to contribute to our honeymoon or future home, you can do so below.</p>
            </div>

            <div className="bg-[#FAF9F5] p-4 rounded-xl border border-[#E5E0D8] space-y-2">
              <p className="text-xs uppercase tracking-wider text-[#8C7A4B]">Bank Transfer (Axis Secure)</p>
              <p className="font-mono text-sm font-semibold select-all">US1234567890AXISWEDDING2026</p>
              <button 
                onClick={copyBankDetails}
                className="text-xs text-[#D4AF37] font-medium hover:underline block pt-1"
              >
                {copiedBank ? "✓ Copied to Clipboard!" : "Copy Bank Details"}
              </button>
            </div>

            <button 
              onClick={() => setShowGiftModal(false)}
              className="w-full py-3 bg-[#1A1817] text-white rounded-lg text-sm tracking-wider uppercase hover:bg-[#D4AF37] transition-colors"
            >
              Close Window
            </button>
          </div>
        </div>
      )}

    </div>
  );
}