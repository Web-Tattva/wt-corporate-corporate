/**
 * Form submission. Client-safe: never import data.ts or content JSON here, or the whole
 * content tree ends up in the browser bundle. The page reads `site.forms.endpoint` on the
 * server and passes it to the form component, which passes it in here.
 *
 * This is the client-side half of the data layer: contact, RFQ and job application forms are UI-only.
 * - if `endpoint` is set (site.json forms.endpoint), POSTs JSON to it;
 * - otherwise it returns a MOCK response (a fake reference number) after a short delay.
 * A backend can replace this body later; the form UI does not change.
 */
import {
  applicationFormSchema,
  contactFormSchema,
  rfqFormSchema,
  type ApplicationFormInput,
  type ContactFormInput,
  type FormKind,
  type RfqFormInput,
  type SubmitFormResult,
} from "./schema";

type Submission =
  | { kind: "contact"; input: ContactFormInput }
  | { kind: "rfq"; input: RfqFormInput }
  | { kind: "application"; input: ApplicationFormInput };

const PREFIX: Record<FormKind, string> = { contact: "C", rfq: "RFQ", application: "APP" };

/** Mock reference like "RFQ-7K3D9" (RFQ = request for quote, APP = job application, C = contact). */
function mockReference(kind: FormKind): string {
  const id = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `${PREFIX[kind]}-${id}`;
}

function parse(submission: Submission) {
  switch (submission.kind) {
    case "contact":
      return contactFormSchema.safeParse(submission.input);
    case "rfq":
      return rfqFormSchema.safeParse(submission.input);
    case "application":
      return applicationFormSchema.safeParse(submission.input);
  }
}

export async function submitForm(submission: Submission, endpoint: string): Promise<SubmitFormResult> {
  // Attachments / CV are { name, size } only: files are never uploaded (UI only).
  const parsed = parse(submission);
  if (!parsed.success) return { ok: false, error: "invalid" };

  const { company, ...values } = parsed.data;
  const reference = mockReference(submission.kind);
  if (company) return { ok: true, reference }; // honeypot filled: silently drop spam

  if (!endpoint) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[submitForm mock] ${submission.kind}`, values);
    }
    await new Promise((resolve) => setTimeout(resolve, 700));
    return { ok: true, reference };
  }

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ form: submission.kind, reference, ...values }),
    });
    return res.ok ? { ok: true, reference } : { ok: false, error: "network" };
  } catch {
    return { ok: false, error: "network" };
  }
}
