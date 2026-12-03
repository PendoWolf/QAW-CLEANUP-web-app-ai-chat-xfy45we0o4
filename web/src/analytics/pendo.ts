import { ApiError } from "../api/client";

// Pendo Track Events. The Pendo agent attaches the visitor, the account, the URL and a
// timestamp to every event, so the properties only carry the event's own context.

/** The Track Event names registered in Pendo. They must match Pendo exactly. */
export type TrackEventName =
  | "trip_created"
  | "trip_updated"
  | "trip_removed"
  | "assistant_reply_received"
  | "assistant_reply_failed"
  | "sign_in_completed"
  | "sign_in_failed"
  | "profile_updated";

export type TrackEventProperties = Record<string, string | number | boolean | string[]>;

interface PendoAgent {
  track: (eventName: string, properties?: TrackEventProperties) => void;
}

declare global {
  interface Window {
    pendo?: PendoAgent;
  }
}

/** Sends a Pendo Track Event. Does nothing when the Pendo agent isn't loaded, and never throws. */
export function trackEvent(eventName: TrackEventName, properties: TrackEventProperties = {}): void {
  try {
    window.pendo?.track(eventName, properties);
  } catch {
    // Tracking must never break the app.
  }
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Days from one ISO date (YYYY-MM-DD) to another. Negative when `to` is before `from`. */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);
}

/** A trip's length in days, counting both the start and the end day. */
export function tripLengthDays(trip: { startDate: string; endDate: string }): number {
  return daysBetween(trip.startDate, trip.endDate) + 1;
}

/** Today's date as YYYY-MM-DD in the visitor's time zone. */
export function todayIsoDate(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

/** The HTTP status of a failed API call, or 0 when the request got no HTTP response. */
export function errorStatusOf(error: unknown): number {
  return error instanceof ApiError ? error.status : 0;
}
