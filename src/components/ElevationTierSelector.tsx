"use client";

import { ELEVATION_TIERS, metersToFeet, metersToMiles } from "@/lib/constants";
import type { ElevationTier } from "@/types/strava";

interface ElevationTierSelectorProps {
  selected: ElevationTier;
  onChange: (tier: ElevationTier) => void;
  currentElevationFt: number;
}

export default function ElevationTierSelector({
  selected,
  onChange,
  currentElevationFt,
}: ElevationTierSelectorProps) {
  return (
    <div className="flex gap-3">
      {ELEVATION_TIERS.map((tier) => {
        const isActive = tier.label === selected.label;
        const pct = Math.min((currentElevationFt / tier.targetFt) * 100, 100);

        return (
          <button
            key={tier.label}
            onClick={() => onChange(tier)}
            className={`
              flex-1 rounded-xl p-4 border-2 text-left transition-all
              ${isActive
                ? "border-amber-400 bg-amber-400/10"
                : "border-zinc-700 bg-zinc-800/50 hover:border-zinc-500"
              }
            `}
          >
            <div className="flex items-center justify-between mb-2">
              <span
                className="text-xl font-bold"
                style={{ color: tier.color }}
              >
                {tier.label}
              </span>
              {isActive && (
                <span className="text-xs text-zinc-400">
                  {Math.round(pct)}%
                </span>
              )}
            </div>
            <div className="text-xs text-zinc-400 mb-2">
              {tier.targetFt.toLocaleString()} ft gain
            </div>

            {/* Progress bar */}
            <div className="h-1.5 bg-zinc-700 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${pct}%`,
                  backgroundColor: tier.color,
                }}
              />
            </div>
          </button>
        );
      })}
    </div>
  );
}
