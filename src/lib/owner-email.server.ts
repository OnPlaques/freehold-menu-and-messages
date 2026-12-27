import { notifyOwner } from "@lovable.dev/email-js";

/** Emails the project's owner. The saved row is what counts, so a failed email never fails a booking. */
export async function tellOwner(key: string, subject: string, lines: string[]) {
  await notifyOwner(
    { subject, text: lines.join("\n") },
    { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: key },
  );
}
