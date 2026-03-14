import { ElevationTier } from "@/types/strava";

export const ELEVATION_TIERS: ElevationTier[] = [
  { label: "5K", targetFt: 5000, color: "#22c55e" },
  { label: "10K", targetFt: 10000, color: "#f59e0b" },
  { label: "13K", targetFt: 13000, color: "#f97316" },
  { label: "15K", targetFt: 15000, color: "#ef4444" },
];

// Demo Forest, Soquel - center coordinates
export const DEMO_FOREST_CENTER: [number, number] = [37.0524, -122.0463];
export const DEMO_FOREST_ZOOM = 13;

// Your baseline activity IDs (fetched at build/runtime to seed segments)
export const BASELINE_ACTIVITY_IDS = [
  process.env.BASELINE_ACTIVITY_1 ?? "10361447127",
  process.env.BASELINE_ACTIVITY_2 ?? "11452003742",
];

// Required segments — every route must include all three regardless of tier.
// Replace the placeholder 0s with the real Strava segment IDs when available.
export const REQUIRED_SEGMENTS: { id: number; name: string }[] = [
  { id: 0, name: "Sawpit" },    // TODO: replace 0 with real Strava segment ID
  { id: 0, name: "Braille" },   // TODO: replace 0 with real Strava segment ID
  { id: 0, name: "Flow 1-6" },  // TODO: replace 0 with real Strava segment ID
];

// Set of required segment IDs for fast lookup (filters out placeholder 0s until IDs are set)
export const REQUIRED_SEGMENT_IDS = new Set(
  REQUIRED_SEGMENTS.filter((s) => s.id !== 0).map((s) => s.id)
);

export const STRAVA_API_BASE = "https://www.strava.com/api/v3";
export const STRAVA_AUTH_URL = "https://www.strava.com/oauth/authorize";
export const STRAVA_TOKEN_URL = "https://www.strava.com/oauth/token";

// Meters per foot
export const M_PER_FOOT = 0.3048;

export function metersToFeet(m: number): number {
  return Math.round(m / M_PER_FOOT);
}

export function feetToMeters(ft: number): number {
  return ft * M_PER_FOOT;
}

export function metersToMiles(m: number): number {
  return parseFloat((m / 1609.344).toFixed(1));
}

export function climbCategory(cat: number): string {
  const labels: Record<number, string> = {
    0: "Uncategorized",
    1: "Cat 4",
    2: "Cat 3",
    3: "Cat 2",
    4: "Cat 1",
    5: "HC",
  };
  return labels[cat] ?? "Unknown";
}
