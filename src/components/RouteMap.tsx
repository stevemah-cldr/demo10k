"use client";

import { useEffect, useRef } from "react";
import type { SegmentWithCoords } from "@/types/strava";
import { DEMO_FOREST_CENTER, DEMO_FOREST_ZOOM } from "@/lib/constants";

interface RouteMapProps {
  selectedSegments: SegmentWithCoords[];
  allSegments: SegmentWithCoords[];
  onSegmentClick?: (segment: SegmentWithCoords) => void;
}

export default function RouteMap({
  selectedSegments,
  allSegments,
  onSegmentClick,
}: RouteMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const layersRef = useRef<any[]>([]);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    // Guard against React strict mode double-invoke: if Leaflet already
    // attached to this DOM node, remove it before reinitialising.
    const container = mapRef.current as HTMLElement & { _leaflet_id?: number };
    if (container._leaflet_id) {
      delete container._leaflet_id;
    }

    import("leaflet").then((L) => {
      // Bail if the effect was cleaned up while the import was in flight
      if (!mapRef.current || mapInstanceRef.current) return;

      // Fix default icon path issue with Next.js
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      const map = L.map(mapRef.current!, {
        center: DEMO_FOREST_CENTER,
        zoom: DEMO_FOREST_ZOOM,
        zoomControl: true,
      });

      L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
          attribution:
            '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 19,
        }
      ).addTo(map);

      mapInstanceRef.current = map;
    });

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Draw segments whenever they change
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    import("leaflet").then((L) => {
      // Clear previous layers
      layersRef.current.forEach((layer) => {
        mapInstanceRef.current?.removeLayer(layer);
      });
      layersRef.current = [];

      const selectedIds = new Set(selectedSegments.map((s) => s.id));

      // Draw all available segments in grey
      for (const seg of allSegments) {
        if (!seg.coords || seg.coords.length < 2) continue;
        const isSelected = selectedIds.has(seg.id);

        const line = L.polyline(seg.coords, {
          color: isSelected ? "#f59e0b" : "#6b7280",
          weight: isSelected ? 5 : 2,
          opacity: isSelected ? 1 : 0.5,
          dashArray: isSelected ? undefined : "4 4",
        });

        line.bindTooltip(
          `<strong>${seg.name}</strong><br/>` +
            `${Math.round(seg.distance / 1000 * 10) / 10} km | ` +
            `+${Math.round(seg.total_elevation_gain * 3.28084)} ft`,
          { sticky: true }
        );

        if (onSegmentClick) {
          line.on("click", () => onSegmentClick(seg));
        }

        line.addTo(mapInstanceRef.current);
        layersRef.current.push(line);
      }

      // Fit map to selected segments if any
      if (selectedSegments.length > 0) {
        const allCoords = selectedSegments.flatMap((s) => s.coords ?? []);
        if (allCoords.length > 0) {
          mapInstanceRef.current.fitBounds(L.latLngBounds(allCoords), {
            padding: [40, 40],
          });
        }
      }
    });
  }, [selectedSegments, allSegments, onSegmentClick]);

  return (
    <div
      ref={mapRef}
      className="w-full h-full rounded-xl overflow-hidden border border-zinc-700"
      style={{ minHeight: "400px" }}
    />
  );
}
