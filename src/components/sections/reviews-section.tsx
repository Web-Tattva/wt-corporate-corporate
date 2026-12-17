import { Section, SectionHeading } from "@/components/primitives";
import type { SectionCopy, Testimonial } from "@/lib/schema";

import { Testimonials } from "./testimonials";
import type { SectionBaseProps, ViewAllLink } from "./types";
import { ViewAll } from "./view-all";

type ReviewsSectionProps = SectionBaseProps & {
  /** Omit copy to render the list without a heading (reviews page). */
  copy?: SectionCopy;
  reviews: Testimonial[];
  sampleLabel: string;
  limit?: number;
  viewAll?: ViewAllLink;
  /** product slug -> name, shown under a testimonial tagged with a product. */
  productNames?: Record<string, string>;
};

export function ReviewsSection({ copy, reviews, sampleLabel, limit, viewAll, productNames, tone, id }: ReviewsSectionProps) {
  if (reviews.length === 0) return null;
  const shown = limit ? reviews.slice(0, limit) : reviews;
  return (
    <Section tone={tone} aria-labelledby={copy ? id : undefined}>
      {copy ? <SectionHeading id={id} {...copy} /> : null}
      <Testimonials testimonials={shown} sampleLabel={sampleLabel} productNames={productNames} />
      {limit && reviews.length > limit ? <ViewAll link={viewAll} /> : null}
    </Section>
  );
}
