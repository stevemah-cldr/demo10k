"use client";

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import { useSession } from "next-auth/react";
import SegmentCard from "@/components/SegmentCard";
import ElevationTierSelector from "@/components/ElevationTierSelector";
import StravaAuthButton from "@/components/StravaAuthButton";
import { ELEVATION_TIERS, REQUIRED_SEGMENTS, REQUIRED_SEGMENT_IDS, metersToFeet, metersToMiles } from "@/lib/constants";
import type { SegmentWithCoords, ElevationTier } from "@/types/strava";

// Leaflet must be client-only
const RouteMap = dynamic(() => import("@/components/RouteMap"), { ssr: false });

export default function BuilderPage() {
  const { data: session, status } = useSession();
  const [allSegments, setAllSegments] = useState<SegmentWithCoords[]>([]);
  const [selectedSegments, setSelectedSegments] = useState<SegmentWithCoords[]>([]);
  const [activeTier, setActiveTier] = useState<ElevationTier>(ELEVATION_TIERS[1]); // 10K default
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"elevation" | "distance" | "grade">("elevation");

  useEffect(() => {
    async function loadSegments() {
      try {
        const res = await fetch("/api/segments?bust=1");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? res.statusText);
        const segs: SegmentWithCoords[] = data.segments ?? [];
        setAllSegments(segs);

        // Auto-select required segments if they are present in the loaded data
        const required = segs.filter((s) => REQUIRED_SEGMENT_IDS.has(s.id));
        if (required.length > 0) {
          setSelectedSegments(required);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load segments."
        );
      } finally {
        setLoading(false);
      }
    }
    loadSegments();
  }, []);

  const toggleSegment = useCallback((segment: SegmentWithCoords) => {
    // Required segments cannot be deselected
    if (REQUIRED_SEGMENT_IDS.has(segment.id)) return;
    setSelectedSegments((prev) => {
      const exists = prev.find((s) => s.id === segment.id);
      if (exists) return prev.filter((s) => s.id !== segment.id);
      return [...prev, segment];
    });
  }, []);

  const totalElevFt = metersToFeet(
    selectedSegments.reduce((sum, s) => sum + (s.total_elevation_gain ?? 0), 0)
  );
  const totalDistMi = metersToMiles(
    selectedSegments.reduce((sum, s) => sum + (s.distance ?? 0), 0)
  );

  const progress = Math.min((totalElevFt / activeTier.targetFt) * 100, 100);
  const remaining = Math.max(activeTier.targetFt - totalElevFt, 0);

  async function downloadGPX() {
    if (selectedSegments.length === 0) return;
    setGenerating(true);
    try {
      const res = await fetch("/api/gpx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          segments: selectedSegments,
          tierLabel: activeTier.label,
        }),
      });

      if (!res.ok) throw new Error("Failed to generate GPX");

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `demo10k-${activeTier.label.toLowerCase()}-route.gpx`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "GPX generation failed");
    } finally {
      setGenerating(false);
    }
  }

  const filteredSegments = allSegments
    .filter((s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === "elevation") return b.total_elevation_gain - a.total_elevation_gain;
      if (sortBy === "distance") return b.distance - a.distance;
      if (sortBy === "grade") return b.average_grade - a.average_grade;
      return 0;
    });

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Header */}
      <header className="border-b border-zinc-800 bg-zinc-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-screen-xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-400 flex items-center justify-center">
              <svg className="w-5 h-5 text-zinc-900" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 7l9-4 9 4-9 4-9-4zm0 6l9 4 9-4M3 13l9 4 9-4" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">Demo10K</h1>
              <p className="text-xs text-zinc-500 hidden sm:block">
                Demo Forest Route Builder · Soquel, CA
              </p>
            </div>
          </div>
          <StravaAuthButton
            athlete={session?.athlete as any}
            loading={status === "loading"}
          />
        </div>
      </header>

      <main className="max-w-screen-xl mx-auto px-4 py-6">
        {/* Elevation Tier Selector */}
        <section className="mb-6">
          <h2 className="text-sm font-medium text-zinc-400 uppercase tracking-wider mb-3">
            Target Elevation
          </h2>
          <ElevationTierSelector
            selected={activeTier}
            onChange={setActiveTier}
            currentElevationFt={totalElevFt}
          />
        </section>

        {/* Progress Banner */}
        <div
          className="rounded-xl p-4 mb-6 border"
          style={{
            borderColor: `${activeTier.color}40`,
            backgroundColor: `${activeTier.color}10`,
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">
              {selectedSegments.length} segment{selectedSegments.length !== 1 ? "s" : ""} selected
            </span>
            <span className="text-sm font-mono" style={{ color: activeTier.color }}>
              {totalElevFt.toLocaleString()} / {activeTier.targetFt.toLocaleString()} ft
            </span>
          </div>
          <div className="h-2 bg-zinc-800 rounded-full overflow-hidden mb-2">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${progress}%`, backgroundColor: activeTier.color }}
            />
          </div>
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>{totalDistMi} mi total</span>
            <span>
              {remaining > 0
                ? `${remaining.toLocaleString()} ft to go`
                : "🎉 Target reached!"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Segment Picker */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-medium text-zinc-400 uppercase tracking-wider">
                Segments · Demo Forest
              </h2>
              <span className="text-xs text-zinc-600">
                {filteredSegments.length} available
              </span>
            </div>

            {/* Required segments notice */}
            {REQUIRED_SEGMENTS.length > 0 && (
              <div className="rounded-lg border border-amber-400/30 bg-amber-400/5 px-3 py-2 mb-3 text-xs text-amber-300">
                <span className="font-semibold">Required on every route:</span>{" "}
                {REQUIRED_SEGMENTS.map((s) => s.name).join(", ")}
                {REQUIRED_SEGMENT_IDS.size === 0 && (
                  <span className="text-zinc-500 ml-1">(IDs pending)</span>
                )}
              </div>
            )}

            {/* Search + Sort */}
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                placeholder="Search segments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
              />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-2 text-sm text-zinc-300 focus:outline-none"
              >
                <option value="elevation">By Elevation</option>
                <option value="distance">By Distance</option>
                <option value="grade">By Grade</option>
              </select>
            </div>

            {loading && (
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="h-20 rounded-xl bg-zinc-800 animate-pulse"
                  />
                ))}
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-red-800 bg-red-950/40 p-4 text-sm text-red-400">
                <strong className="block mb-1">Configuration needed</strong>
                {error}
              </div>
            )}

            {!loading && !error && (
              <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1 scrollbar-thin">
                {filteredSegments.length === 0 ? (
                  <p className="text-zinc-500 text-sm text-center py-8">
                    No segments found
                  </p>
                ) : (
                  filteredSegments.map((seg, i) => (
                    <SegmentCard
                      key={seg.id}
                      segment={seg}
                      isSelected={!!selectedSegments.find((s) => s.id === seg.id)}
                      isRequired={REQUIRED_SEGMENT_IDS.has(seg.id)}
                      onToggle={toggleSegment}
                      rank={i + 1}
                    />
                  ))
                )}
              </div>
            )}
          </section>

          {/* Map + Download */}
          <section className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium text-zinc-400 uppercase tracking-wider">
                Route Preview
              </h2>
              {selectedSegments.length > 0 && (
                <button
                  onClick={() =>
                    setSelectedSegments((prev) =>
                      prev.filter((s) => REQUIRED_SEGMENT_IDS.has(s.id))
                    )
                  }
                  className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  Clear all
                </button>
              )}
            </div>

            <div className="flex-1" style={{ minHeight: "400px" }}>
              <RouteMap
                selectedSegments={selectedSegments}
                allSegments={allSegments}
                onSegmentClick={toggleSegment}
              />
            </div>

            {/* Download Button */}
            <button
              onClick={downloadGPX}
              disabled={selectedSegments.length === 0 || generating}
              className={`
                w-full py-4 rounded-xl font-semibold text-sm transition-all
                flex items-center justify-center gap-2
                ${selectedSegments.length === 0
                  ? "bg-zinc-800 text-zinc-600 cursor-not-allowed"
                  : generating
                  ? "bg-amber-500/70 text-white cursor-wait"
                  : "bg-amber-400 hover:bg-amber-300 text-zinc-900 shadow-lg shadow-amber-400/20"
                }
              `}
            >
              {generating ? (
                <>
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 11-8 8z" />
                  </svg>
                  Generating GPX...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Download GPX Route
                  {selectedSegments.length > 0 && (
                    <span className="text-xs opacity-70">
                      ({totalElevFt.toLocaleString()} ft · {totalDistMi} mi)
                    </span>
                  )}
                </>
              )}
            </button>

            {session?.athlete && (
              <p className="text-xs text-center text-zinc-600">
                Personalized suggestions based on your Strava ride history
              </p>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
