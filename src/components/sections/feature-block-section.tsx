import { Reveal } from "@/components/motion/reveal";
import { Icon, Image, Section } from "@/components/primitives";
import type { FeatureBlock } from "@/lib/schema";

import type { SectionBaseProps } from "./types";

/** Text + photo block with ticked points (about story, quality policy). */
export function FeatureBlockSection({ block, reverse = false, tone, id }: SectionBaseProps & { block: FeatureBlock; reverse?: boolean }) {
  return (
    <Section tone={tone} aria-labelledby={id}>
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className={reverse ? "flex flex-col gap-4 lg:order-2" : "flex flex-col gap-4"}>
          {block.eyebrow ? (
            <p className="flex items-center gap-2.5 text-sm font-semibold tracking-wider text-highlight uppercase">
              <span aria-hidden="true" className="h-0.5 w-6 rounded-full bg-current" />
              {block.eyebrow}
            </p>
          ) : null}
          <h2 id={id} className="font-heading text-3xl leading-tight font-bold sm:text-4xl">
            {block.title}
          </h2>
          {block.paragraphs.map((p) => (
            <p key={p} className="text-lg text-muted-foreground">
              {p}
            </p>
          ))}
          {block.points && block.points.length > 0 ? (
            <ul className="mt-2 grid gap-2 border-t pt-5">
              {block.points.map((point) => (
                <li key={point} className="flex gap-2 font-medium">
                  <Icon name="circle-check" className="mt-0.5 size-5 shrink-0 text-primary" />
                  {point}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        {block.image ? (
          <Reveal className="relative pr-4 pb-4 sm:pr-6 sm:pb-6">
            <span aria-hidden="true" className="absolute top-6 right-0 bottom-0 left-6 rounded-lg bg-band" />
            <Image image={block.image} sizes="(min-width: 1024px) 560px, 92vw" className="relative aspect-[3/2] w-full rounded-lg object-cover shadow-lg" />
          </Reveal>
        ) : null}
      </div>
    </Section>
  );
}
