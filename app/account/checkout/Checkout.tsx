"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Loader2, ShieldCheck } from "lucide-react";

import { getAccessToken, refreshSession } from "../../../lib/api/apiClient";
import { Header } from "../../(marketing)/components/header/Header";

declare global {
  interface Window {
    Razorpay: any;
  }
}

type PendingEvent = {
  invite_key?: string;
  event_type?: string;
  action?: "buy_now" | "customize";
  shortname?: string;
  price?: number;
  web_image?: string | null;
  customer?: {
    name?: string;
    email?: string;
    phone?: string;
  };
};

type Invite = {
  id?: number;
  invite_key?: string;
  shortname?: string;
  main_category?: string;
  price?: number;
  web_image?: string | null;
};

export default function CheckoutPage({ invite }: { invite?: Invite }) {
  const router = useRouter();

  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [pending, setPending] = useState<PendingEvent | null>(null);

  useEffect(() => {
    setMounted(true);

    const stored = sessionStorage.getItem("pending_event");

    if (stored) {
      try {
        setPending(JSON.parse(stored));
      } catch {
        sessionStorage.removeItem("pending_event");
      }
    }

    const script = document.createElement("script");

    script.src = "https://checkout.razorpay.com/v1/checkout.js";

    script.async = true;

    document.body.appendChild(script);

    return () => {
      script.remove();
    };
  }, []);

  useEffect(() => {
    const customer = pending?.customer;

    if (!customer) return;

    setFormData({
      name: customer.name ?? "",
      email: customer.email ?? "",
      phone: customer.phone ?? "",
    });
  }, [pending]);

  if (!mounted) {
    return null;
  }

  const price = Number(invite?.price ?? pending?.price ?? 1699);

  const itemName = invite?.shortname ?? pending?.shortname ?? "Moments Era Invitation";

  const category = invite?.main_category ?? pending?.event_type ?? "Wedding";

  const webImage = invite?.web_image ?? pending?.web_image ?? "https://picsum.photos/400/300";

  function loadRazorpay(): Promise<void> {
    if (typeof window !== "undefined" && window.Razorpay) {
      return Promise.resolve();
    }

    return new Promise((resolve, reject) => {
      const existing = document.querySelector<HTMLScriptElement>('script[src="https://checkout.razorpay.com/v1/checkout.js"]');

      if (existing) {
        existing.addEventListener("load", () => resolve(), { once: true });
        existing.addEventListener("error", () => reject(new Error("Razorpay checkout failed to load.")), { once: true });
        return;
      }

      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Razorpay checkout failed to load."));
      document.body.appendChild(script);
    });
  }

  function getApiBase() {
    const raw = process.env.NEXT_PUBLIC_API_URL?.trim();

    if (!raw) {
      throw new Error("NEXT_PUBLIC_API_URL is not configured.");
    }

    return raw.replace(/\/+$/, "").replace(/\/api$/, "");
  }

  async function parseJsonResponse(response: Response) {
    const contentType = response.headers.get("content-type") || "";

    if (!contentType.includes("application/json")) {
      const text = await response.text();
      throw new Error(
        `Payment API returned ${response.status} ${response.statusText}. ` +
          `Expected JSON but received ${contentType || "non-JSON response"}. ` +
          text.slice(0, 200),
      );
    }

    return response.json();
  }

  async function ensureAccessToken() {
    let token = getAccessToken();

    if (token) {
      return token;
    }

    try {
      const result = await refreshSession();
      token = result?.accessToken ?? getAccessToken();

      if (token) {
        return token;
      }
    } catch (error) {
      console.error("Session refresh failed:", error);
    }

    return null;
  }

  function getActiveEventKey() {
    const eventKey = sessionStorage.getItem("active_event_key")?.trim();

    if (!eventKey) {
      throw new Error("Invitation event is missing. Please start again from the invitation page.");
    }

    return eventKey;
  }

  async function createOrder() {
    const url = `${getApiBase()}/api/orders`;
    const inviteKey = invite?.invite_key ?? pending?.invite_key;
    if (!inviteKey) {
      throw new Error("Invitation key is missing.");
    }

    const token = await ensureAccessToken();

    if (!token) {
      sessionStorage.setItem(
        "pending_event",
        JSON.stringify({
          ...pending,
          invite_key: inviteKey,
          event_type: invite?.main_category ?? pending?.event_type ?? "Wedding",
          action: "buy_now",
          shortname: itemName,
          price,
          web_image: webImage,
          customer: {
            name: formData.name.trim(),
            email: formData.email.trim(),
            phone: formData.phone.trim(),
          },
        }),
      );

      router.push("/account/login");
      throw new Error("Please sign in to continue.");
    }

    const eventKey = getActiveEventKey();

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      credentials: "include",
      body: JSON.stringify({
        event_key: eventKey,
        invite_key: inviteKey,
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
      }),
    });

    const result = await parseJsonResponse(response);

    if (!response.ok) {
      throw new Error(result?.error || result?.message || "Unable to create order.");
    }

    if (!result?.order_id) {
      throw new Error("Razorpay order ID was not returned by the server.");
    }

    return result;
  }

  async function verifyPayment(response: any) {
    const url = `${getApiBase()}/api/payments/razorpay/verify`;

    const token = await ensureAccessToken();

    if (!token) {
      throw new Error("Your session has expired. Please sign in again.");
    }

    const result = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      credentials: "include",
      body: JSON.stringify({
        razorpay_order_id: response.razorpay_order_id,
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_signature: response.razorpay_signature,
      }),
    });

    const data = await parseJsonResponse(result);

    if (!result.ok || !data?.verified) {
      throw new Error(data?.error || data?.message || "Payment verification failed.");
    }

    return data;
  }

  async function handlePayment(e: React.FormEvent) {
    e.preventDefault();

    if (!process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID) {
      alert("Razorpay key is not configured.");
      return;
    }

    if (!formData.name.trim()) {
      alert("Please enter your name.");
      return;
    }

    if (!formData.email.trim()) {
      alert("Please enter your email.");
      return;
    }

    if (!formData.phone.trim()) {
      alert("Please enter your phone number.");
      return;
    }

    setLoading(true);

    try {
      await loadRazorpay();

      const order = await createOrder();

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,

        amount: order.amount_paise,

        currency: order.currency || "INR",

        name: "Moments Era",

        description: `Invitation - ${itemName}`,

        order_id: order.order_id,

        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone,
        },

        theme: {
          color: "#111111",
        },

        modal: {
          ondismiss() {
            setLoading(false);
          },
        },

        handler: async (response: any) => {
          try {
            await verifyPayment(response);

            const paymentSnapshot = {
              orderId: response.razorpay_order_id || order.order_id,
              paymentId: response.razorpay_payment_id || "",
              orderKey: order.order_key || "",
              amount: Number(order.amount ?? order.amount_paise / 100),
              amountPaise: Number(order.amount_paise ?? 0),
              currency: order.currency || "INR",
              eventKey: sessionStorage.getItem("active_event_key") || "",
              inviteKey: invite?.invite_key ?? pending?.invite_key ?? "",
              invitationName: itemName,
              customerName: formData.name.trim(),
              customerEmail: formData.email.trim(),
              customerPhone: formData.phone.trim(),
              paidAt: new Date().toISOString(),
            };

            sessionStorage.setItem("payment_success", JSON.stringify(paymentSnapshot));

            sessionStorage.removeItem("payment_pending");
            sessionStorage.removeItem("pending_event");

            router.push(`/account/payment/success?order=${encodeURIComponent(response.razorpay_order_id || order.order_id)}`);
          } catch (error) {
            console.error("Payment verification failed:", error);

            sessionStorage.setItem(
              "payment_pending",
              JSON.stringify({
                orderId: order.order_id,
                orderKey: order.order_key || "",
                amount: Number(order.amount ?? order.amount_paise / 100),
                amountPaise: Number(order.amount_paise ?? 0),
                currency: order.currency || "INR",
                eventKey: sessionStorage.getItem("active_event_key") || "",
                invitationName: itemName,
              }),
            );

            router.push(`/account/payment/failed?order=${encodeURIComponent(order.order_id)}`);
          }
        },
      };

      const razorpay = new window.Razorpay(options);

     razorpay.on("payment.failed", (response: any) => {
       sessionStorage.setItem(
         "payment_pending",
         JSON.stringify({
           orderId: order.order_id,
           orderKey: order.order_key || "",
           amount: Number(order.amount ?? order.amount_paise / 100),
           amountPaise: Number(order.amount_paise ?? 0),
           currency: order.currency || "INR",
           eventKey: sessionStorage.getItem("active_event_key") || "",
           invitationName: itemName,
           failureReason: response?.error?.description || "",
         }),
       );

       router.push(`/account/payment/failed?order=${encodeURIComponent(order.order_id)}`);
     });

      razorpay.open();
    } catch (error) {
      console.error(error);

      alert(error instanceof Error ? error.message : "Unable to start payment.");

      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[var(--background)] text-[var(--text-primary)] selection:bg-[var(--accent-primary)] selection:text-white">
      <Header />
      <div className="mx-auto max-w-[1400px] px-6 py-12 md:px-12 lg:py-20">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex items-center gap-2 text-[10px] font-bold tracking-widest text-[var(--text-muted)] uppercase"
        >
          <ArrowLeft size={14} />
          Back
        </button>

        <div className="mt-16 grid gap-16 lg:grid-cols-12">
          {/* FORM */}

          <div className="lg:col-span-7">
            <p className="text-[10px] font-bold tracking-[0.3em] text-[var(--accent-primary)] uppercase">Secure checkout</p>

            <h1 className="mt-4 text-5xl font-black tracking-[-0.06em]">
              Finish your
              <br />
              invitation.
            </h1>

            <p className="mt-6 max-w-xl text-sm leading-7 text-[var(--text-secondary)]">
              Your invitation draft is ready. Complete payment to unlock the Moments Era Studio.
            </p>

            <form onSubmit={handlePayment} className="mt-12 space-y-8">
              <Field
                label="Full Name"
                value={formData.name}
                placeholder="Rahul Nair"
                onChange={(value) =>
                  setFormData({
                    ...formData,
                    name: value,
                  })
                }
              />

              <Field
                label="Email Address"
                type="email"
                value={formData.email}
                placeholder="name@example.com"
                onChange={(value) =>
                  setFormData({
                    ...formData,
                    email: value,
                  })
                }
              />

              <Field
                label="Phone / WhatsApp"
                type="tel"
                value={formData.phone}
                placeholder="+91 98765 43210"
                onChange={(value) =>
                  setFormData({
                    ...formData,
                    phone: value,
                  })
                }
              />

              <button
                type="submit"
                disabled={loading}
                className="premium-button flex w-full items-center justify-center gap-3 rounded-full px-10 py-5 text-[10px] font-black tracking-[0.2em] uppercase disabled:opacity-50 sm:w-auto"
              >
                {loading ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    Processing
                  </>
                ) : (
                  <>
                    Pay ₹{price}
                    <Check size={15} />
                  </>
                )}
              </button>

              <div className="flex items-center gap-2 text-[9px] tracking-widest text-[var(--text-muted)] uppercase">
                <ShieldCheck size={13} className="text-[var(--accent-primary)]" />
                Secure payment powered by Razorpay
              </div>
            </form>
          </div>

          {/* SUMMARY */}

          <div className="lg:col-span-5">
            <div className="sticky top-10 border border-[var(--border-color)] bg-white p-8">
              <p className="text-[10px] font-bold tracking-[0.25em] uppercase">Order Summary</p>

              <div className="mt-8 flex gap-5 border-b border-[var(--border-color)] pb-8">
                <div className="relative h-24 w-28 overflow-hidden bg-[var(--background)]">
                  <Image src={webImage} alt={itemName} fill className="object-cover" />
                </div>

                <div>
                  <span className="text-[9px] font-bold tracking-widest text-[var(--accent-primary)] uppercase">{category}</span>

                  <h2 className="mt-2 text-xl font-bold">{itemName}</h2>

                  <p className="mt-2 text-[9px] tracking-widest text-[var(--text-muted)] uppercase">Standard License</p>
                </div>
              </div>

              <div className="space-y-4 py-8">
                <Row label="Invitation" value={`₹${price}.00`} />

                <Row label="Platform setup" value="Included" />

                <div className="border-t border-[var(--border-color)] pt-5">
                  <Row label="Total" value={`₹${price}`} strong />
                </div>
              </div>

              <div className="border-t border-[var(--border-color)] pt-6">
                <p className="text-[10px] leading-5 text-[var(--text-muted)]">
                  After successful payment, your invitation will be unlocked in Moments Era Studio.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function Field({
  label,
  value,
  placeholder,
  type = "text",
  onChange,
}: {
  label: string;
  value: string;
  placeholder?: string;
  type?: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-[10px] font-bold tracking-widest text-[var(--text-muted)] uppercase">{label}</span>

      <input
        required
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-[var(--border-color)] bg-white px-5 py-4 text-sm outline-none focus:border-[var(--text-primary)]"
      />
    </label>
  );
}

function Row({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span
        className={`text-[10px] tracking-widest uppercase ${strong ? "font-black text-[var(--text-primary)]" : "text-[var(--text-muted)]"}`}
      >
        {label}
      </span>

      <span className={strong ? "text-3xl font-black tracking-tighter" : "text-sm font-bold"}>{value}</span>
    </div>
  );
}
