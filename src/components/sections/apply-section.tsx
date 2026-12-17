import type { ComponentProps } from "react";

import { ApplicationForm } from "@/components/features/application-form";
import { Section, SectionHeading } from "@/components/primitives";
import type { SectionCopy } from "@/lib/schema";

import type { SectionBaseProps } from "./types";

/** Careers page application form. The section has id="apply" so opening links (#apply) land here. */
export function ApplySection({ copy, form, tone, id }: SectionBaseProps & { copy: SectionCopy; form: ComponentProps<typeof ApplicationForm> }) {
  return (
    <Section tone={tone} id="apply" aria-labelledby={id} className="scroll-mt-16">
      <SectionHeading id={id} {...copy} />
      <div className="mx-auto max-w-3xl">
        <ApplicationForm {...form} />
      </div>
    </Section>
  );
}
