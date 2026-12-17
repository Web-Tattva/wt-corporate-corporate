import { Icon, Image, Section, SectionHeading } from "@/components/primitives";
import type { Client, SectionCopy } from "@/lib/schema";

import type { SectionBaseProps } from "./types";

type ClientWallProps = SectionBaseProps & {
  copy: SectionCopy;
  clients: Client[];
  sampleLabel: string;
};

/**
 * Clients page logo wall, grouped by sector (in the order sectors first appear in
 * data/clients.json). Each client is a neutral wordmark unless it has a real `logo`.
 */
export function ClientWall({ copy, clients, sampleLabel, tone, id }: ClientWallProps) {
  if (clients.length === 0) return null;
  const sectors = [...new Set(clients.map((c) => c.sector))];
  const anySample = clients.some((c) => c.sample);
  return (
    <Section tone={tone} aria-labelledby={id}>
      <SectionHeading id={id} {...copy} />
      {anySample ? (
        <p className="-mt-6 mb-8 text-center">
          <span className="rounded-sm border px-1.5 text-xs text-muted-foreground">{sampleLabel}</span>
        </p>
      ) : null}
      <div className="flex flex-col gap-10">
        {sectors.map((sector) => {
          const items = clients.filter((c) => c.sector === sector);
          return (
            <div key={sector} className="grid gap-4 lg:grid-cols-[12rem_1fr] lg:gap-8">
              <h3 className="flex items-center gap-2 border-b pb-2 font-heading font-semibold lg:flex-col lg:items-start lg:border-r lg:border-b-0 lg:pr-6 lg:pb-0">
                {sector}
                <span className="text-sm font-normal text-muted-foreground">({items.length})</span>
              </h3>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                {items.map((client) => (
                  <li
                    key={client.name}
                    className="flex min-h-24 flex-col items-center justify-center gap-1 rounded-lg border bg-card px-3 py-4 text-center text-muted-foreground grayscale transition-colors hover:text-foreground hover:grayscale-0"
                  >
                    {client.logo ? (
                      <Image image={client.logo} sizes="160px" noPlaceholder className="h-10 w-auto object-contain" />
                    ) : (
                      <span className="flex items-center gap-1.5 font-heading text-base leading-tight font-bold tracking-tight">
                        <Icon name={client.icon} className="size-5 shrink-0" />
                        {client.name}
                      </span>
                    )}
                    {client.country ? <span className="text-[0.7rem] tracking-wider uppercase">{client.country}</span> : null}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
