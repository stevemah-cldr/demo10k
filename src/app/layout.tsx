import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import SessionProvider from "@/components/SessionProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Demo10K — MTB Route Builder · Demo Forest, Santa Cruz",
  description:
    "Build your perfect mountain bike route at Demo Forest (Soquel Demonstration State Forest). Target 5K, 10K, or 15K feet of elevation gain and download a GPX file.",
  keywords: ["mountain bike", "Demo Forest", "Soquel", "Santa Cruz", "GPX", "route builder", "Strava"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
          crossOrigin=""
        />
      </head>
      <body className={`${inter.className} antialiased`}>
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
