import { Reveal } from "@/components/motion/reveal";
import { Badge, Card, Grid, Icon } from "@/components/primitives";
import type { Testimonial } from "@/lib/schema";

type TestimonialsProps = {
  testimonials: Testimonial[];
  sampleLabel: string;
  /** product slug -> name, to show which product a testimonial is about. */
  productNames?: Record<string, string>;
};

/** Testimonial cards. Items with sample: true show a visible "Sample" badge. */
export function Testimonials({ testimonials, sampleLabel, productNames }: TestimonialsProps) {
  return (
    <Grid cols={3}>
      {testimonials.map((t, i) => (
        <Reveal key={`${t.name}-${i}`} className="h-full">
          <Card className="h-full gap-4 p-6">
            <figure className="flex h-full flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                {t.rating ? (
                  <div className="flex gap-0.5 text-highlight" role="img" aria-label={`${t.rating}/5`}>
                    {Array.from({ length: 5 }, (_, s) => (
                      <Icon key={s} name="star" className={s < (t.rating ?? 0) ? "size-4 fill-current" : "size-4 opacity-30"} />
                    ))}
                  </div>
                ) : (
                  <Icon name="quote" className="size-6 text-highlight" />
                )}
                {t.sample ? <Badge variant="secondary">{sampleLabel}</Badge> : null}
              </div>
              <blockquote className="flex-1 text-pretty">“{t.quote}”</blockquote>
              <figcaption className="text-sm">
                <span className="block font-semibold">{t.name}</span>
                {t.role || t.company ? (
                  <span className="block text-muted-foreground">{[t.role, t.company].filter(Boolean).join(", ")}</span>
                ) : null}
                {t.date ? <span className="text-muted-foreground">{t.date}</span> : null}
                {t.product && productNames?.[t.product] ? (
                  <span className="mt-1 block text-xs font-medium text-highlight">{productNames[t.product]}</span>
                ) : null}
              </figcaption>
            </figure>
          </Card>
        </Reveal>
      ))}
    </Grid>
  );
}
