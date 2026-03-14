import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col">
      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 text-center">
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-400 text-xs font-medium mb-6">
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
              <path d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.599h4.172L10.463 0l-7 13.828h4.169" />
            </svg>
            Powered by Strava
          </div>

          <h1 className="text-6xl sm:text-7xl font-black tracking-tighter mb-4">
            Demo
            <span className="text-amber-400">10K</span>
          </h1>

          <p className="text-xl text-zinc-400 max-w-lg mx-auto mb-2">
            Build your perfect mountain bike route at
          </p>
          <p className="text-lg font-semibold text-zinc-200 mb-8">
            Demo Forest · Soquel Demonstration State Forest · Santa Cruz, CA
          </p>

          <p className="text-zinc-500 max-w-md mx-auto mb-10 text-sm leading-relaxed">
            Pick from curated trails and segments, target your elevation goal —
            5K, 10K, or 15K feet — and download a GPX file ready to load on
            your Garmin, Wahoo, or phone.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/builder"
              className="px-8 py-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-zinc-900 font-bold text-lg transition-all shadow-xl shadow-amber-400/20 hover:shadow-amber-400/30 hover:-translate-y-0.5"
            >
              Build My Route
            </Link>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-6 mt-16 max-w-md w-full">
          {[
            { label: "Elevation Tiers", value: "5K · 10K · 15K" },
            { label: "Location", value: "Demo Forest" },
            { label: "Output", value: "GPX File" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-base font-bold text-white">{stat.value}</div>
              <div className="text-xs text-zinc-500 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-800 py-6 px-4 text-center text-xs text-zinc-600">
        <p>
          Demo10K uses Strava&apos;s API for segment data.
          Route generation is for personal use only and follows{" "}
          <a
            href="https://www.strava.com/legal/api"
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-500 hover:text-zinc-300 underline"
          >
            Strava&apos;s API terms
          </a>
          .
        </p>
      </footer>
    </div>
  );
}
