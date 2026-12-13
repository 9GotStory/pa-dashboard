// PostToolUse hook: CLAUDE.md says the notes between tool calls are Thai, and
// thai-reply.mjs said so only when a turn ended, while an /implement turn runs
// 20 minutes and more: Track S's sessions wrote about 47 English notes, most
// right after an English skill loaded (retro of Track S). This hook quotes an
// English note after a later tool call of the same turn, once per note, and
// the Stop hook skips the notes it quoted.
// Hooks fire for a subagent's tool calls too, whose notes the user does not
// read, and the input does not say which agent ran the tool (hooks docs,
// "PostToolUse input"). So the hook speaks only when the tool call is in the
// main conversation's transcript: a subagent's entries are in a file of their
// own, each with isSidechain. The transcript may lag the conversation (same
// docs), so a note not written yet is quoted after a later call, or at Stop.
import { readFileSync } from "node:fs";
import { markQuoted, mostlyEnglish, quote, quotedIds, turnNotes } from "./thai-text.mjs";

const input = JSON.parse(readFileSync(0, "utf8"));

function inMainConversation(transcriptPath, toolUseId) {
  if (!toolUseId) return false;
  try {
    return readFileSync(transcriptPath, "utf8")
      .split("\n")
      .some((line) => {
        if (!line.includes(toolUseId)) return false;
        const e = JSON.parse(line);
        return (
          e.type === "assistant" &&
          !e.isSidechain &&
          Array.isArray(e.message?.content) &&
          e.message.content.some((c) => c.type === "tool_use" && c.id === toolUseId)
        );
      });
  } catch {
    return false;
  }
}

if (inMainConversation(input.transcript_path, input.tool_use_id)) {
  const done = quotedIds(input.session_id);
  const english = turnNotes(input.transcript_path).filter(({ id, text }) => !done.has(id) && mostlyEnglish(text));
  if (english.length > 0) {
    markQuoted(
      input.session_id,
      english.map(({ id }) => id),
    );
    console.log(
      JSON.stringify({
        hookSpecificOutput: {
          hookEventName: "PostToolUse",
          additionalContext: `CLAUDE.md: the notes to the user are Thai. ${english.length} note(s) of this turn were mostly English: ${quote(english)}. Write the next ones in Thai, without resending these.`,
        },
      }),
    );
  }
}
