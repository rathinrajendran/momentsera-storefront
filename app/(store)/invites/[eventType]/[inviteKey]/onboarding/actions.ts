import { upsertOnboarding, type UpsertOnboardingResponse } from "../../../../../../lib/api";

/* ============================================================
   SUBMIT ONBOARDING
============================================================ */

export async function submitOnboarding(
  payload: {
    invite_key: string;
    event_type: string;
  },
  data: {
    stage: string;
    data?: Record<string, any>;
    announcement?: Record<string, any>;
    translation?: Record<string, any>;
  },
): Promise<UpsertOnboardingResponse> {
  const result = await upsertOnboarding({
    invite_key: payload.invite_key,
    event_type: payload.event_type,
    ...data,
  });

  if (typeof window !== "undefined" && result.event_key) {
    sessionStorage.setItem("active_event_key", result.event_key);
  }

  return result;
}

/* ============================================================
   CREATE BUY NOW EVENT
============================================================ */

/**
 * Creates a draft event for the Buy Now flow.
 *
 * This is intentionally separate from normal onboarding.
 */

export async function createBuyNowEvent(payload: {
  invite_key: string;
  event_type: string;
  shortname?: string;
  price?: number;
  web_image?: string | null;
  bride?: string;
  groom?: string;
  event_date?: string;
}): Promise<UpsertOnboardingResponse> {
  const result = await upsertOnboarding({
    invite_key: payload.invite_key,
    event_type: payload.event_type,

    stage: "checkout",

    data: {
      source: "buy_now",

      announcement: {
        bride: {
          name: payload.bride || "Bride",
        },

        groom: {
          name: payload.groom || "Groom",
        },
      },

      event_date: payload.event_date || "2026-12-31",

      invite: {
        invite_key: payload.invite_key,
        event_type: payload.event_type,
        shortname: payload.shortname,
        price: payload.price,
        web_image: payload.web_image,
      },
    },
  });

  if (typeof window !== "undefined" && result.event_key) {
    sessionStorage.setItem("active_event_key", result.event_key);
  }

  return result;
}
