import Link from "next/link";

import { Image } from "@/components/primitives";
import type { Site } from "@/lib/schema";
import { cn } from "@/lib/utils";

type SiteLogoProps = {
  site: Site;
  homeLabel: string;
  className?: string;
  /** Preload the logo image. Only the header logo (above the fold) should set this. */
  preload?: boolean;
};

/** First letters of the first two words that start with a letter: "Desai Kapadia & Associates" -> "DK". */
function monogram(name: string): string {
  return name
    .split(/\s+/)
    .filter((word) => /^\p{L}/u.test(word))
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join("");
}

/** Logo image if site.json has one, otherwise a monogram square + the business name as text. */
export function SiteLogo({ site, homeLabel, className, preload = false }: SiteLogoProps) {
  const { logo, name } = site.business;
  return (
    <Link
      href="/"
      className={cn("inline-flex items-center gap-2 rounded-md font-heading text-lg font-bold tracking-tight", className)}
      aria-label={`${name} – ${homeLabel}`}
    >
      {logo ? (
        <Image image={logo} noPlaceholder preload={preload} className="h-9 w-auto" sizes="160px" />
      ) : (
        <>
          <span
            aria-hidden="true"
            className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground"
          >
            {monogram(name)}
          </span>
          <span className="leading-tight">{name}</span>
        </>
      )}
    </Link>
  );
}
