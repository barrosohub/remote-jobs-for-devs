import { DECLARATIONS, FIELD, FREE } from "./issue-rules.ts";

const answers: Record<string, string> = {
  [FIELD.name]: "Example Jobs",
  [FIELD.url]: "https://www.example.com/remote",
  [FIELD.openings]:
    "https://example.com/jobs/1\nhttps://example.com/jobs/2\nhttps://example.com/jobs/3",
  [FIELD.scope]: "It depends on each job",
  [FIELD.source]: "https://example.com/faq",
  [FIELD.cost]: FREE,
  [FIELD.prices]: "_No response_",
  [FIELD.privacy]: "https://example.com/privacy",
  [FIELD.terms]: "_No response_",
  [FIELD.contact]: "hello@example.com",
  [FIELD.reason]: "A colleague found a job there, and the filters are good.",
  [FIELD.declaration]: DECLARATIONS.map((line) => `- [x] ${line}`).join("\n"),
};

/** The text of a complete suggestion, as GitHub writes it from the form. */
export function form(changes: Record<string, string> = {}): string {
  return Object.entries({ ...answers, ...changes })
    .map(([label, value]) => `### ${label}\n\n${value}`)
    .join("\n\n");
}
