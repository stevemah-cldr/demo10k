import { NextResponse } from "next/server";
import { fetchStravaActivity } from "@/lib/strava";
import { BASELINE_ACTIVITY_IDS } from "@/lib/constants";
import { decodePolyline } from "@/lib/gpx";
import type { SegmentWithCoords } from "@/types/strava";

// In-memory cache for segments (re-populated on cold start)
let cachedSegments: SegmentWithCoords[] | null = null;
let cacheTime = 0;
const CACHE_TTL = 1000 * 60 * 60 * 6; // 6 hours

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const bust = searchParams.get("bust") === "1";
  const now = Date.now();

  if (cachedSegments && now - cacheTime < CACHE_TTL && !bust) {
    return NextResponse.json({ segments: cachedSegments });
  }

  const seedToken = process.env.STRAVA_SEED_ACCESS_TOKEN;
  if (!seedToken) {
    return NextResponse.json(
      { error: "No seed access token configured. Set STRAVA_SEED_ACCESS_TOKEN in .env.local" },
      { status: 500 }
    );
  }

  try {
    const segmentMap = new Map<number, SegmentWithCoords>();

    for (const activityId of BASELINE_ACTIVITY_IDS) {
      // Each activity fetch counts as only 1 API call.
      // The segment_efforts embedded in the activity response already contain
      // start_latlng / end_latlng and all stats we need — no per-segment calls.
      const activity = await fetchStravaActivity(activityId, seedToken);

      if (!activity.segment_efforts) continue;

      for (const effort of activity.segment_efforts) {
        const seg = effort.segment;
        if (!seg || segmentMap.has(seg.id)) continue;

        // Use the polyline from the effort's segment if present,
        // otherwise fall back to the two endpoint coords.
        const polyline: string | undefined = seg.map?.polyline ?? seg.points;
        const coords: [number, number][] = polyline
          ? decodePolyline(polyline)
          : seg.start_latlng && seg.end_latlng
          ? [seg.start_latlng as [number, number], seg.end_latlng as [number, number]]
          : [];

        // Derive elevation gain from high/low since total_elevation_gain
        // is always 0 in embedded segment efforts (requires a full segment fetch).
        // elevation_high and elevation_low are in meters.
        const elevGain = (seg.elevation_high != null && seg.elevation_low != null)
          ? Math.max(seg.elevation_high - seg.elevation_low, 0)
          : (seg.total_elevation_gain ?? 0);

        segmentMap.set(seg.id, {
          ...seg,
          coords,
          total_elevation_gain: elevGain,
          athlete_segment_stats: effort.athlete_segment_stats ?? null,
        });
      }
    }

    if (segmentMap.size === 0) {
      return NextResponse.json(
        { error: "No segments found in baseline activities. The activities may have no segment efforts recorded." },
        { status: 404 }
      );
    }

    cachedSegments = Array.from(segmentMap.values()).sort(
      (a, b) => b.total_elevation_gain - a.total_elevation_gain
    );
    cacheTime = now;

    return NextResponse.json({ segments: cachedSegments, count: cachedSegments.length });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("Error fetching baseline segments:", msg);

    if (msg.includes("Rate Limit")) {
      return NextResponse.json(
        { error: "Strava rate limit hit. Please wait 15 minutes and try again." },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { error: `Failed to fetch segments from Strava: ${msg}` },
      { status: 500 }
    );
  }
}
