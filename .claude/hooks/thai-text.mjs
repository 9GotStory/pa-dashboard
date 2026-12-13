// What the two Thai hooks share: thai-reply.mjs (Stop) and thai-notes.mjs
// (PostToolUse). CLAUDE.md says to write to the user in Thai, the notes between
// tool calls as well as the last reply. Code, URLs, paths and the names a Thai
// sentence keeps in English (CODING_STANDARDS, dcReadTable, #400) are left out
// of the count; short texts are let through.
// The transcript's format is Claude Code's own and undocumented, so one that
// cannot be read gives no notes.
import { readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

// True when text is long enough to judge and under 30% Thai. Measured on the
// 423 notes of Track P's sessions (retro, 6 Dec 2569): 25 letters catch a
// one-line English note, and no note with Thai in it is caught for it.
export function mostlyEnglish(text) {
  const prose = text
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`[^`\n]*`/g, "")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/\S*\/\S*/g, "")
    .replace(/\b[A-Z][A-Z0-9_]+\b|\b[a-z]+[A-Z]\w*\b|#\d+/g, "");
  const letters = prose.match(/[A-Za-z฀-๿]/g) ?? [];
  const thai = letters.filter((c) => c >= "฀").length;
  return letters.length >= 25 && thai / letters.length < 0.3;
}

// The texts Claude wrote in this turn, as { id, text }: those after the last
// message the user typed. A tool result is not one, nor is a user entry
// Claude Code writes itself: a skill's text loaded mid-turn (isMeta), a
// subagent's report or a task notification (origin other than "human"), the
// summary a compaction leaves mid-turn (isCompactSummary).
// Notes before the Stop hook's own last feedback were quoted already: a
// subagent's report that wakes Claude later in the turn must not quote them
// again. The id is the entry's uuid, or its place in the transcript.
export function turnNotes(transcriptPath) {
  let entries;
  try {
    entries = readFileSync(transcriptPath, "utf8")
      .split("\n")
      .filter(Boolean)
      .map((line) => JSON.parse(line))
      .filter((e) => !e.isSidechain && (e.type === "user" || e.type === "assistant"));
  } catch {
    return [];
  }
  const typed = (e) => {
    const content = e.message?.content;
    if (e.isMeta || e.isCompactSummary || (e.origin?.kind ?? "human") !== "human") return false;
    return typeof content === "string" || (Array.isArray(content) && !content.some((c) => c.type === "tool_result"));
  };
  const feedback = (e) =>
    e.isMeta && typeof e.message?.content === "string" && e.message.content.startsWith("Stop hook feedback:");
  const start = entries.findLastIndex((e) => e.type === "user" && (typed(e) || feedback(e)));
  return entries.flatMap((e, i) =>
    i > start && e.type === "assistant" && Array.isArray(e.message?.content)
      ? e.message.content
          .filter((c) => c.type === "text" && c.text.trim())
          .map((c, k) => ({ id: `${e.uuid ?? i}:${k}`, text: c.text.trim() }))
      : [],
  );
}

// The notes a hook quoted already, per session, so that each note is quoted
// once: thai-notes.mjs mid-turn, or thai-reply.mjs at its end. No session id,
// no memory.
const quotedFile = (sessionId) => path.join(os.tmpdir(), `claude-thai-notes-${sessionId}.json`);

export function quotedIds(sessionId) {
  if (!sessionId) return new Set();
  try {
    return new Set(JSON.parse(readFileSync(quotedFile(sessionId), "utf8")));
  } catch {
    return new Set();
  }
}

export function markQuoted(sessionId, ids) {
  if (!sessionId) return;
  try {
    writeFileSync(quotedFile(sessionId), JSON.stringify([...quotedIds(sessionId), ...ids].slice(-500)));
  } catch {
    // A temp dir that cannot be written: the Stop hook quotes the notes again.
  }
}

// The first three notes, cut to 60 characters each, for a message to Claude.
export function quote(notes) {
  return notes
    .slice(0, 3)
    .map(({ text }) => `"${text.slice(0, 60).replace(/\s+/g, " ")}…"`)
    .join(", ");
}
