import Link from "next/link";

import { Badge, Icon, Section, SectionHeading } from "@/components/primitives";
import { applyPath } from "@/lib/routes";
import type { Job, SectionCopy, UiStrings } from "@/lib/schema";

import type { SectionBaseProps } from "./types";

type JobListProps = SectionBaseProps & {
  copy: SectionCopy;
  jobs: Job[];
  labels: UiStrings["careers"];
  sampleLabel: string;
};

/**
 * Current openings: one card per job with its key facts, a native <details> for the full
 * description (no JS), and an "Apply" link that preselects the role in the form below.
 */
export function JobList({ copy, jobs, labels, sampleLabel, tone, id }: JobListProps) {
  return (
    <Section tone={tone} aria-labelledby={id}>
      <SectionHeading id={id} {...copy} />
      {jobs.length === 0 ? (
        <p className="mx-auto max-w-xl rounded-lg border bg-card p-6 text-center text-muted-foreground">{labels.noOpenings}</p>
      ) : (
        <ul className="mx-auto grid max-w-4xl gap-4">
          {jobs.map((job) => (
            <li key={job.slug} className="rounded-lg border bg-card p-5 shadow-sm sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex flex-col gap-2">
                  <p className="text-xs font-semibold tracking-wider text-highlight uppercase">{job.department}</p>
                  <h3 className="font-heading text-xl font-bold">{job.title}</h3>
                  <p className="text-muted-foreground">{job.summary}</p>
                </div>
                <Link
                  href={applyPath(job.slug)}
                  prefetch={false}
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  {labels.apply}
                  <span className="sr-only">: {job.title}</span>
                  <Icon name="arrow-right" className="size-4" />
                </Link>
              </div>
              <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t pt-4 text-sm">
                {(
                  [
                    ["map-pin", labels.location, job.location],
                    ["briefcase", labels.type, job.type],
                    ["graduation-cap", labels.experience, job.experience],
                    ["calendar", labels.posted, job.posted],
                  ] as const
                ).map(([icon, label, value]) => (
                  <div key={label} className="flex items-center gap-1.5">
                    <dt className="flex items-center gap-1.5 text-muted-foreground">
                      <Icon name={icon} className="size-4 text-primary" />
                      <span className="sr-only sm:not-sr-only">{label}:</span>
                    </dt>
                    <dd className="font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
              <details className="group mt-4">
                <summary className="flex min-h-10 cursor-pointer list-none items-center gap-1.5 text-sm font-semibold text-primary [&::-webkit-details-marker]:hidden">
                  <Icon name="chevron-down" className="size-4 transition-transform group-open:rotate-180" />
                  {labels.details}
                </summary>
                <div className="grid gap-6 pt-3 sm:grid-cols-2">
                  {(
                    [
                      [labels.responsibilities, job.responsibilities],
                      [labels.requirements, job.requirements],
                    ] as const
                  ).map(([title, items]) => (
                    <div key={title}>
                      <h4 className="mb-2 font-semibold">{title}</h4>
                      <ul className="grid gap-1.5 text-sm text-muted-foreground">
                        {items.map((item) => (
                          <li key={item} className="flex gap-2">
                            <Icon name="check" className="mt-0.5 size-4 shrink-0 text-primary" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </details>
              {job.sample ? <Badge variant="secondary" className="mt-3">{sampleLabel}</Badge> : null}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
