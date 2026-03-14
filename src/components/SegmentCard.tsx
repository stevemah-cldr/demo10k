"use client";

import { metersToFeet, metersToMiles, climbCategory } from "@/lib/constants";
import type { SegmentWithCoords } from "@/types/strava";

interface SegmentCardProps {
  segment: SegmentWithCoords;
  isSelected: boolean;
  isRequired?: boolean;
  onToggle: (segment: SegmentWithCoords) => void;
  rank?: number;
}

export default function SegmentCard({
  segment,
  isSelected,
  isRequired = false,
  onToggle,
  rank,
}: SegmentCardProps) {
  const elevFt = metersToFeet(segment.total_elevation_gain);
  const distMi = metersToMiles(segment.distance);
  const catLabel = climbCategory(segment.climb_category);

  const gradeColor =
    segment.average_grade > 12
      ? "text-red-400"
      : segment.average_grade > 7
      ? "text-amber-400"
      : "text-green-400";

  return (
    <button
      onClick={() => onToggle(segment)}
      disabled={isRequired}
      className={`
        w-full text-left rounded-xl border-2 p-4 transition-all group
        ${isRequired
          ? "border-amber-400/60 bg-amber-400/5 cursor-default"
          : isSelected
          ? "border-amber-400 bg-amber-400/10"
          : "border-zinc-700 bg-zinc-800/40 hover:border-zinc-500"
        }
      `}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {rank && (
              <span className="text-xs font-mono text-zinc-500 w-5 shrink-0">
                #{rank}
              </span>
            )}
            <h3 className="font-semibold text-sm text-white truncate">
              {segment.name}
            </h3>
            {isRequired && (
              <span className="shrink-0 text-xs font-medium px-1.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                required
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-zinc-400">
            <span className="text-amber-300 font-medium">+{elevFt.toLocaleString()} ft</span>
            <span>{distMi} mi</span>
            <span className={gradeColor}>{segment.average_grade.toFixed(1)}% avg</span>
            {segment.climb_category > 0 && (
              <span className="text-purple-400">{catLabel}</span>
            )}
          </div>

          {segment.athlete_segment_stats?.effort_count != null && (
            <div className="mt-1 text-xs text-zinc-500">
              {segment.athlete_segment_stats.effort_count} efforts
              {segment.athlete_segment_stats.pr_elapsed_time && (
                <span className="ml-2 text-green-500">
                  PR: {formatTime(segment.athlete_segment_stats.pr_elapsed_time)}
                </span>
              )}
            </div>
          )}
        </div>

        <div
          className={`
            shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all
            ${isRequired
              ? "border-amber-400/60 bg-amber-400/20"
              : isSelected
              ? "border-amber-400 bg-amber-400"
              : "border-zinc-600 group-hover:border-zinc-400"
            }
          `}
        >
          {isRequired ? (
            <svg className="w-3 h-3 text-amber-300" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
            </svg>
          ) : isSelected ? (
            <svg className="w-3 h-3 text-zinc-900" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                clipRule="evenodd"
              />
            </svg>
          ) : null}
        </div>
      </div>
    </button>
  );
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}
