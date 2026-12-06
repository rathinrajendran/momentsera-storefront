"use client";

import { apiClient } from "./apiClient";

/* ============================================================
   TYPES
============================================================ */

export interface UpsertOnboardingPayload {
  invite_key: string;
  event_type: string;
  stage: string;
  data?: Record<string, any>;
  announcement?: Record<string, any>;
  translation?: Record<string, any>;
}

export interface UpsertOnboardingResponse {
  event_key: string;
  id: number;
  stage: string;
  message?: string;
}

/* ============================================================
   UPSERT ONBOARDING
============================================================ */

export function upsertOnboarding(payload: UpsertOnboardingPayload): Promise<UpsertOnboardingResponse> {
  return apiClient<UpsertOnboardingResponse>("/events/onboarding", {
    method: "POST",
    requireAuth: true,
    body: JSON.stringify(payload),
  });
}

/* ============================================================
   SAVE EVENT SECTION
============================================================ */

export function saveEventSection(eventId: number, path: string, data: Record<string, any>, stage?: string) {
  return apiClient(`/events/${eventId}/section`, {
    method: "PATCH",
    requireAuth: true,
    body: JSON.stringify({
      path,
      data,
      stage,
    }),
  });
}

/* ============================================================
   PUBLISH EVENT
============================================================ */

export function publishEvent(eventId: number) {
  return apiClient(`/events/${eventId}/publish`, {
    method: "POST",
    requireAuth: true,
  });
}
