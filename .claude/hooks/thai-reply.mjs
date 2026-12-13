// Stop hook: CLAUDE.md says to write to the user in Thai, and the user sees
// every text Claude writes, the notes between tool calls as well as the last
// reply. When the last reply of a turn is mostly English, send Claude back to
// resend it in Thai. When notes earlier in the turn were, quote them so the
// rest of the session writes them in Thai: in the same message as the last
// reply's, since the next Stop has stop_hook_active and says nothing (Track S
// retro: 33 English notes in F120 and F121 went unquoted that way), or alone,
// once. Notes thai-notes.mjs quoted mid-turn are not quoted again.
// The last reply comes from last_assistant_message, since the transcript may
// not have it yet.
import { readFileSync } from "node:fs";
import { markQuoted, mostlyEnglish, quote, quotedIds, turnNotes } from "./thai-text.mjs";

const input = JSON.parse(readFileSync(0, "utf8"));
if (input.stop_hook_active) process.exit(0);

function block(reason) {
  console.log(JSON.stringify({ decision: "block", reason }));
  process.exit(0);
}

const last = String(input.last_assistant_message ?? "");
const done = quotedIds(input.session_id);
const english = turnNotes(input.transcript_path).filter(
  ({ id, text }) => text !== last.trim() && !done.has(id) && mostlyEnglish(text),
);
markQuoted(
  input.session_id,
  english.map(({ id }) => id),
);
const notes =
  english.length > 0
    ? `${english.length} note(s) of this turn were mostly English: ${quote(english)}. Write the next ones in Thai`
    : "";

if (mostlyEnglish(last)) {
  block(
    `CLAUDE.md: write to the user in Thai. Your last reply was mostly English: send the same reply again in Thai, with the same content.${notes ? ` Also, ${notes}, without resending them.` : ""}`,
  );
}
if (notes) {
  block(
    `CLAUDE.md: write to the user in Thai, the notes between tool calls included. ${notes}; answer this in one Thai line, without resending them.`,
  );
}
