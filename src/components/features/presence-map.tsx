import { Fragment } from "react";

import type { PresenceKind, PresenceLocation } from "@/lib/schema";
import { cn } from "@/lib/utils";

/** Bounds of public/images/world-dots.svg (equirectangular, Antarctica and the far north cropped). */
const MAP = { width: 360, top: 84, bottom: -58 } as const;
const MAP_HEIGHT = MAP.top - MAP.bottom;

function project(lat: number, lng: number) {
  return { x: lng + 180, y: MAP.top - lat };
}

const MARKER: Record<PresenceKind, string> = {
  hq: "size-2.5 bg-primary ring-2 ring-primary/25 sm:size-3.5 sm:ring-4",
  plant: "size-2 rounded-[2px] bg-primary ring-1 ring-background sm:size-3 sm:ring-2",
  office: "size-2 border-2 border-primary bg-background sm:size-3 sm:border-[3px]",
  market: "size-1.5 bg-highlight ring-1 ring-background sm:size-2 sm:ring-2",
};

const LABEL_SIDE = {
  right: "left-full top-1/2 ml-2 -translate-y-1/2",
  left: "right-full top-1/2 mr-2 -translate-y-1/2",
  top: "bottom-full left-1/2 mb-1.5 -translate-x-1/2",
  bottom: "top-full left-1/2 mt-1.5 -translate-x-1/2",
} as const;

export function MarkerSwatch({ kind }: { kind: PresenceKind }) {
  return <span aria-hidden="true" className={cn("inline-block shrink-0 rounded-full", MARKER[kind])} />;
}

type PresenceMapProps = {
  locations: PresenceLocation[];
  /** Accessible name of the map figure (the list next to it carries the details). */
  label: string;
};

/**
 * Global presence map, no third-party tiles and no JavaScript:
 * - a dotted world (public/images/world-dots.svg, generated from Natural Earth land data)
 *   used as a CSS mask, so the dots take the theme's muted colour in light and dark mode;
 * - arcs from the head office to every other point (inline SVG, drawn once on scroll via a
 *   CSS scroll-driven animation; static under lite / reduced motion);
 * - HTML markers positioned in % of the map, with labels from md up for `showLabel` points.
 * The map is decorative for assistive tech; render the location list beside it.
 */
export function PresenceMap({ locations, label }: PresenceMapProps) {
  const hq = locations.find((l) => l.kind === "hq");
  const origin = hq ? project(hq.geo.lat, hq.geo.lng) : null;
  return (
    <figure className="relative w-full" aria-label={label} style={{ aspectRatio: `${MAP.width} / ${MAP_HEIGHT}` }}>
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-muted-foreground/35 [mask-image:url(/images/world-dots.svg)] [mask-repeat:no-repeat] [mask-size:100%_100%]"
      />
      {origin ? (
        <svg aria-hidden="true" viewBox={`0 0 ${MAP.width} ${MAP_HEIGHT}`} className="absolute inset-0 size-full overflow-visible text-primary">
          {locations
            .filter((l) => l !== hq)
            .map((l) => {
              const p = project(l.geo.lat, l.geo.lng);
              const dx = p.x - origin.x;
              const dy = p.y - origin.y;
              const dist = Math.hypot(dx, dy);
              if (dist < 3) return null;
              const cx = (origin.x + p.x) / 2;
              const cy = (origin.y + p.y) / 2 - dist * 0.28;
              return (
                <path
                  key={l.name}
                  d={`M${origin.x.toFixed(1)} ${origin.y.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`}
                  pathLength={1}
                  data-arc={l.kind === "market" ? "dashed" : "solid"}
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity={l.kind === "market" ? 0.35 : 0.6}
                  strokeWidth={l.kind === "market" ? 0.45 : 0.6}
                  strokeDasharray={l.kind === "market" ? "0.012 0.008" : undefined}
                />
              );
            })}
        </svg>
      ) : null}
      {locations.map((l) => {
        const p = project(l.geo.lat, l.geo.lng);
        return (
          <Fragment key={l.name}>
            <span
              aria-hidden="true"
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${(p.x / MAP.width) * 100}%`, top: `${(p.y / MAP_HEIGHT) * 100}%` }}
            >
              <span className={cn("relative block rounded-full", MARKER[l.kind])} data-pulse={l.kind === "hq" ? "" : undefined} />
              {l.showLabel ? (
                <span
                  className={cn(
                    "absolute hidden rounded-sm bg-background/90 px-1.5 py-0.5 text-[0.7rem] leading-none font-semibold whitespace-nowrap shadow-sm md:block",
                    LABEL_SIDE[l.labelSide ?? "right"],
                  )}
                >
                  {l.name}
                </span>
              ) : null}
            </span>
          </Fragment>
        );
      })}
    </figure>
  );
}
