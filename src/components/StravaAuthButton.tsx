"use client";

import { signIn, signOut } from "next-auth/react";
import type { StravaAthlete } from "@/types/strava";
import Image from "next/image";

interface StravaAuthButtonProps {
  athlete?: StravaAthlete | null;
  loading?: boolean;
}

export default function StravaAuthButton({ athlete, loading }: StravaAuthButtonProps) {
  if (loading) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-800 border border-zinc-700 animate-pulse">
        <div className="w-4 h-4 rounded-full bg-zinc-700" />
        <span className="text-sm text-zinc-500">Loading...</span>
      </div>
    );
  }

  if (athlete) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-800 border border-zinc-700">
          {athlete.profile && (
            <Image
              src={athlete.profile}
              alt={athlete.firstname}
              width={24}
              height={24}
              className="rounded-full"
            />
          )}
          <span className="text-sm text-white">
            {athlete.firstname} {athlete.lastname}
          </span>
          <span className="text-xs text-zinc-500">• Strava</span>
        </div>
        <button
          onClick={() => signOut()}
          className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
        >
          Sign out
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={() => signIn("strava")}
        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium transition-colors"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.599h4.172L10.463 0l-7 13.828h4.169" />
        </svg>
        Connect Strava
      </button>
      <span className="text-xs text-zinc-500">or continue without</span>
    </div>
  );
}
