"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Copy,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";

type PaymentSnapshot = {
  orderId?: string;
  orderKey?: string;
  amount?: number;
  amountPaise?: number;
  currency?: string;
  eventKey?: string;
  invitationName?: string;
};

function formatMoney(amount?: number, currency = "INR") {
  if (amount == null || !Number.isFinite(amount)) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

function safeJson<T>(value: string | null): T | null {
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

function FailedContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderFromUrl = searchParams.get("order")?.trim() || "";

  const [snapshot, setSnapshot] = useState<PaymentSnapshot | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const stored =
      safeJson<PaymentSnapshot>(sessionStorage.getItem("payment_pending")) ??
      safeJson<PaymentSnapshot>(sessionStorage.getItem("payment_success")) ??
      safeJson<PaymentSnapshot>(localStorage.getItem("payment_pending"));

    setSnapshot({
      ...(stored ?? {}),
      orderId: stored?.orderId || orderFromUrl,
      eventKey:
        stored?.eventKey ||
        sessionStorage.getItem("active_event_key")?.trim() ||
        "",
    });
  }, [orderFromUrl]);

  const retry = () => {
    router.push("/account/checkout");
  };

  const copyOrder = async () => {
    const value = snapshot?.orderId || orderFromUrl;
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  const amount = snapshot?.amount ?? (
    snapshot?.amountPaise != null ? snapshot.amountPaise / 100 : undefined
  );

  return (
    <main className="min-h-screen bg-[#f7f6f2] px-4 py-6 text-[#111111] sm:px-6 sm:py-10">
      <div className="mx-auto max-w-2xl">
        <header>
          <button
            type="button"
            onClick={() => router.push("/account")}
            className="flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] uppercase text-[#6f6d68]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-white">
              M
            </span>
            Moments Era
          </button>
        </header>

        <section className="mt-14 overflow-hidden rounded-[28px] border border-black/[0.07] bg-white shadow-[0_25px_80px_rgba(20,20,20,0.07)]">
          <div className="px-6 pb-8 pt-10 text-center sm:px-12 sm:pt-12">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-50">
              <AlertCircle size={30} className="text-amber-600" />
            </div>

            <p className="mt-7 text-[10px] font-bold tracking-[0.28em] uppercase text-amber-600">
              Payment not completed
            </p>

            <h1 className="mt-3 text-3xl font-black tracking-[-0.04em] sm:text-4xl">
              We couldn't complete your payment.
            </h1>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-[#77746e]">
              No invitation access has been lost. You can return to checkout and try the payment
              again. If your bank shows a debit, do not pay again immediately—contact support so
              the transaction can be checked.
            </p>
          </div>

          <div className="border-t border-black/[0.07] bg-[#fafaf8] p-6 sm:p-9">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <p className="text-[9px] font-bold tracking-[0.15em] uppercase text-[#aaa69f]">
                  Order ID
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <p className="min-w-0 flex-1 truncate font-mono text-[11px] font-semibold text-[#3f3d38]">
                    {snapshot?.orderId || orderFromUrl || "Not available"}
                  </p>
                  {(snapshot?.orderId || orderFromUrl) && (
                    <button
                      type="button"
                      onClick={copyOrder}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-black/10 bg-white"
                      aria-label="Copy order ID"
                    >
                      {copied ? <span className="text-[9px] font-bold">OK</span> : <Copy size={13} />}
                    </button>
                  )}
                </div>
              </div>

              <div>
                <p className="text-[9px] font-bold tracking-[0.15em] uppercase text-[#aaa69f]">
                  Amount
                </p>
                <p className="mt-2 text-sm font-bold">
                  {formatMoney(amount, snapshot?.currency || "INR")}
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-amber-200/70 bg-amber-50/60 p-4">
              <div className="flex gap-3">
                <ShieldAlert size={17} className="mt-0.5 shrink-0 text-amber-700" />
                <div>
                  <p className="text-xs font-bold text-amber-900">Before trying again</p>
                  <p className="mt-1 text-[11px] leading-5 text-amber-800/80">
                    If you received a bank debit, save the order ID above and wait for the payment
                    status to settle before making another payment.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={retry}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#111111] px-6 py-3.5 text-[11px] font-black tracking-[0.14em] uppercase text-white transition hover:bg-black"
              >
                <RefreshCw size={14} />
                Try payment again
              </button>

              <button
                type="button"
                onClick={() => router.push("/account")}
                className="flex items-center justify-center gap-2 rounded-full border border-black/10 bg-white px-6 py-3.5 text-[11px] font-bold tracking-[0.14em] uppercase"
              >
                <ArrowLeft size={14} />
                Account
              </button>
            </div>
          </div>

          <div className="border-t border-black/[0.07] px-6 py-4 sm:px-9">
            <div className="flex items-center justify-between gap-3 text-[9px] font-semibold tracking-[0.12em] uppercase text-[#a19d95]">
              <span>Secure payment · Razorpay</span>
              <span>Order remains protected</span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function PageFallback() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f6f2]">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-black/10 border-t-black" />
    </main>
  );
}

export default function PaymentFailedPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <FailedContent />
    </Suspense>
  );
}
