"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  MessageCircle,
  MessagesSquare,
  Send,
  Share2,
  Sparkles,
  WalletCards,
} from "lucide-react";

type PaymentSnapshot = {
  orderId?: string;
  paymentId?: string;
  orderKey?: string;
  amount?: number;
  amountPaise?: number;
  currency?: string;
  eventKey?: string;
  inviteKey?: string;
  invitationName?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  paidAt?: string;
};

type EventData = {
  invite?: {
    event_key?: string;
    invite_key?: string;
    status?: string;
    payment_status?: string;
    stage?: string;
  };
  announcement?: {
    bride?: { name?: string };
    groom?: { name?: string };
  };
};

function getApiBase() {
  const raw = process.env.NEXT_PUBLIC_API_URL?.trim();
  return raw ? raw.replace(/\/+$/, "").replace(/\/api$/, "") : "";
}

function safeJson<T>(value: string | null): T | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

function formatMoney(amount?: number, currency = "INR") {
  if (amount == null || !Number.isFinite(amount)) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(value?: string) {
  if (!value) return "Just now";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function SuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderFromUrl = searchParams.get("order")?.trim() || "";

  const [snapshot, setSnapshot] = useState<PaymentSnapshot | null>(null);
  const [event, setEvent] = useState<EventData | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [loadingEvent, setLoadingEvent] = useState(true);

  useEffect(() => {
    const stored =
      safeJson<PaymentSnapshot>(sessionStorage.getItem("payment_success")) ??
      safeJson<PaymentSnapshot>(localStorage.getItem("payment_success"));

    const activeEventKey =
      sessionStorage.getItem("active_event_key")?.trim() ||
      stored?.eventKey ||
      "";

    const merged = {
      ...(stored ?? {}),
      orderId: stored?.orderId || orderFromUrl,
      eventKey: activeEventKey,
    };

    setSnapshot(merged);

    if (!activeEventKey) {
      setLoadingEvent(false);
      return;
    }

    const api = getApiBase();
    if (!api) {
      setLoadingEvent(false);
      return;
    }

    fetch(`${api}/api/events/key/${encodeURIComponent(activeEventKey)}`, {
      headers: { Accept: "application/json" },
      credentials: "include",
    })
      .then(async (response) => {
        const contentType = response.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) return null;
        if (!response.ok) return null;
        return response.json();
      })
      .then((data) => setEvent(data))
      .catch((error) => {
        console.error("Unable to load invitation details:", error);
      })
      .finally(() => setLoadingEvent(false));
  }, [orderFromUrl]);

  const eventKey =
    snapshot?.eventKey ||
    event?.invite?.event_key ||
    sessionStorage.getItem("active_event_key") ||
    "";

  const bride = event?.announcement?.bride?.name?.trim();
  const groom = event?.announcement?.groom?.name?.trim();

  const invitationTitle =
    bride && groom
      ? `${bride} & ${groom}`
      : snapshot?.invitationName || "Your invitation";

  const previewUrl = useMemo(() => {
    if (typeof window === "undefined" || !eventKey) return "";
    return `${window.location.origin}/preview/${encodeURIComponent(eventKey)}`;
  }, [eventKey]);

  const shareMessage = useMemo(
    () =>
      `You're invited to ${invitationTitle}. We would love to celebrate this special moment with you.\n\n${previewUrl}`,
    [invitationTitle, previewUrl],
  );

  const copyText = async (text: string, type: "url" | "message") => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      if (type === "url") {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      } else {
        setCopiedMessage(true);
        window.setTimeout(() => setCopiedMessage(false), 1800);
      }
    } catch {
      // Clipboard may be unavailable in restricted browsers.
    }
  };

  const nativeShare = async () => {
    if (!navigator.share) return;
    try {
      await navigator.share({
        title: `${invitationTitle} — Moments Era`,
        text: shareMessage,
        url: previewUrl,
      });
    } catch {
      // User cancelled the native share sheet.
    }
  };

  const shareLinks = [
    {
      label: "WhatsApp",
      icon: MessageCircle,
      href: `https://api.whatsapp.com/send?text=${encodeURIComponent(shareMessage)}`,
    },
    {
      label: "Facebook",
      icon: MessageCircle,
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(previewUrl)}`,
    },
    {
      label: "Telegram",
      icon: Send,
      href: `https://t.me/share/url?url=${encodeURIComponent(previewUrl)}&text=${encodeURIComponent(shareMessage)}`,
    },
    {
      label: "Messages",
      icon: MessagesSquare,
      href: `sms:?body=${encodeURIComponent(shareMessage)}`,
    },
  ];

  const amount = snapshot?.amount ?? (
    snapshot?.amountPaise != null ? snapshot.amountPaise / 100 : undefined
  );

  return (
    <main className="min-h-screen bg-[#f7f6f2] text-[#111111]">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        <header className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => router.push("/account")}
            className="flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] uppercase text-[#6f6d68] transition hover:text-black"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-white">
              M
            </span>
            Moments Era
          </button>

          <div className="flex items-center gap-2 rounded-full border border-black/10 bg-white px-3 py-2 text-[10px] font-bold tracking-[0.14em] uppercase text-[#77746e]">
            <CheckCircle2 size={13} className="text-emerald-600" />
            Payment confirmed
          </div>
        </header>

        <section className="mx-auto mt-10 max-w-4xl">
          <div className="overflow-hidden rounded-[28px] border border-black/[0.07] bg-white shadow-[0_25px_80px_rgba(20,20,20,0.08)]">
            <div className="relative overflow-hidden px-6 pb-9 pt-10 text-center sm:px-12 sm:pt-12">
              <div className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full bg-emerald-100/60 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 -right-16 h-64 w-64 rounded-full bg-amber-100/60 blur-3xl" />

              <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 ring-8 ring-emerald-50/60">
                <Check size={30} strokeWidth={2.5} className="text-emerald-600" />
              </div>

              <p className="mt-7 text-[10px] font-bold tracking-[0.28em] uppercase text-emerald-600">
                Order confirmed
              </p>

              <h1 className="mt-3 text-3xl font-black tracking-[-0.045em] sm:text-5xl">
                Your invitation is ready.
              </h1>

              <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-[#77746e] sm:text-base">
                Thank you, {snapshot?.customerName || "you"}. Your payment has been verified.
                Your invitation is now unlocked in Moments Era Studio.
              </p>

              <div className="relative mx-auto mt-8 grid max-w-2xl gap-3 sm:grid-cols-3">
                <InfoTile label="Invitation" value={invitationTitle} />
                <InfoTile
                  label="Amount paid"
                  value={formatMoney(amount, snapshot?.currency || "INR")}
                />
                <InfoTile
                  label="Date"
                  value={formatDate(snapshot?.paidAt)}
                />
              </div>
            </div>

            <div className="grid border-t border-black/[0.07] lg:grid-cols-[1.15fr_0.85fr]">
              <div className="p-6 sm:p-9">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f4f3ef]">
                    <Sparkles size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Continue creating</p>
                    <p className="mt-0.5 text-[11px] text-[#8b8881]">
                      Customize every section before publishing.
                    </p>
                  </div>
                </div>

                <div className="mt-7 rounded-2xl border border-black/[0.07] bg-[#fafaf8] p-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <DataRow label="Order ID" value={snapshot?.orderId || orderFromUrl || "—"} mono />
                    <DataRow label="Payment ID" value={snapshot?.paymentId || "—"} mono />
                    <DataRow label="Event key" value={eventKey || "—"} mono />
                    <DataRow
                      label="Payment status"
                      value="Paid"
                      valueClassName="text-emerald-600"
                    />
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() =>
                      eventKey
                        ? router.push(`/editor/${encodeURIComponent(eventKey)}`)
                        : router.push("/account")
                    }
                    className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#111111] px-6 py-3.5 text-[11px] font-black tracking-[0.14em] uppercase text-white transition hover:bg-black"
                  >
                    Open Moments Era Studio
                    <ArrowRight size={15} />
                  </button>

                  {previewUrl && (
                    <a
                      href={previewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 rounded-full border border-black/10 bg-white px-6 py-3.5 text-[11px] font-bold tracking-[0.14em] uppercase transition hover:bg-[#f7f6f2]"
                    >
                      Preview
                      <ExternalLink size={14} />
                    </a>
                  )}
                </div>
              </div>

              <div className="border-t border-black/[0.07] bg-[#fafaf8] p-6 sm:p-9 lg:border-l lg:border-t-0">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold">Share your invitation</p>
                    <p className="mt-1 text-[11px] text-[#8b8881]">
                      A preview link is ready to send.
                    </p>
                  </div>
                  <WalletCards size={19} className="text-[#77746e]" />
                </div>

                <div className="mt-6 rounded-2xl border border-black/[0.07] bg-white p-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[9px] font-bold tracking-[0.18em] uppercase text-[#99958d]">
                      Invitation link
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText(previewUrl, "url")}
                      disabled={!previewUrl}
                      className="flex items-center gap-1.5 text-[10px] font-bold text-[#55524d] disabled:opacity-40"
                    >
                      {copied ? <Check size={13} /> : <Copy size={13} />}
                      {copied ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <div className="mt-3 truncate rounded-xl bg-[#f6f5f1] px-3 py-3 font-mono text-[10px] text-[#6f6c66]">
                    {previewUrl || "Preparing invitation link…"}
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-4 gap-2">
                  {shareLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <a
                        key={item.label}
                        href={previewUrl ? item.href : undefined}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex flex-col items-center gap-2 rounded-2xl border border-black/[0.06] bg-white px-2 py-3 transition hover:-translate-y-0.5 hover:border-black/15"
                      >
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f4f3ef]">
                          <Icon size={15} />
                        </span>
                        <span className="text-center text-[9px] font-semibold text-[#77746e]">
                          {item.label}
                        </span>
                      </a>
                    );
                  })}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  {typeof navigator !== "undefined" && "share" in navigator && (
                    <button
                      type="button"
                      onClick={nativeShare}
                      className="flex items-center justify-center gap-2 rounded-xl border border-black/10 bg-white px-3 py-3 text-[10px] font-bold"
                    >
                      <Share2 size={14} />
                      More options
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => copyText(shareMessage, "message")}
                    className="flex items-center justify-center gap-2 rounded-xl border border-black/10 bg-white px-3 py-3 text-[10px] font-bold"
                  >
                    {copiedMessage ? <Check size={14} /> : <Copy size={14} />}
                    {copiedMessage ? "Message copied" : "Copy message"}
                  </button>
                </div>

                <p className="mt-5 text-[10px] leading-5 text-[#9a968f]">
                  This is a preview link while your invitation is being customized.
                  Publish it from Studio when you are ready to make the invitation live.
                </p>
              </div>
            </div>

            <div className="border-t border-black/[0.07] px-6 py-4 sm:px-9">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[9px] font-semibold tracking-[0.12em] uppercase text-[#a19d95]">
                <span>Secure payment · Razorpay</span>
                <span>
                  {loadingEvent ? "Loading invitation details…" : "Invitation details synced"}
                </span>
              </div>
            </div>
          </div>

          <p className="mx-auto mt-5 max-w-2xl text-center text-[10px] leading-5 text-[#98948c]">
            Keep this page for your order reference. You can return to your account at any time
            to continue editing your invitation.
          </p>
        </section>
      </div>
    </main>
  );
}

function InfoTile({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-black/[0.07] bg-white/80 px-4 py-4 text-left">
      <p className="text-[9px] font-bold tracking-[0.16em] uppercase text-[#aaa69f]">
        {label}
      </p>
      <p className="mt-2 truncate text-xs font-bold text-[#24231f]">{value}</p>
    </div>
  );
}

function DataRow({
  label,
  value,
  mono,
  valueClassName = "",
}: {
  label: string;
  value: string;
  mono?: boolean;
  valueClassName?: string;
}) {
  return (
    <div>
      <p className="text-[9px] font-bold tracking-[0.15em] uppercase text-[#aaa69f]">{label}</p>
      <p
        className={`mt-1 truncate text-[11px] font-semibold ${mono ? "font-mono" : ""} ${valueClassName || "text-[#3f3d38]"}`}
        title={value}
      >
        {value}
      </p>
    </div>
  );
}

function PageFallback() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f6f2]">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-black/10 border-t-black" />
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <SuccessContent />
    </Suspense>
  );
}
