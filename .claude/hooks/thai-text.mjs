// What the two Thai hooks share: thai-reply.mjs (Stop) and thai-notes.mjs
// (PostToolUse). CLAUDE.md says to write to the user in Thai, the notes between
// tool calls as well as the last reply. Code, URLs, paths and the names a Thai
// sentence keeps in English (CODING_STANDARDS, dcReadTable, #400) are left out
// of the count; short texts are let through.
// The transcript's format is Claude Code's own and undocumented, so a line
// that cannot be read is passed over, and a file that cannot be read gives an
// empty turn.
import { readFileSync, renameSync, writeFileSync } from "node:fs";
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

// This turn of the main conversation: { notes, toolUseIds }. The notes are the
// texts Claude wrote, as { id, text }, after the last message the user typed.
// A tool result is not one, nor is a user entry Claude Code writes itself: a
// skill's text loaded mid-turn (isMeta), a subagent's report or a task
// notification (origin other than "human"), the summary a compaction leaves
// mid-turn (isCompactSummary). Notes before the Stop hook's own last feedback
// were quoted already: a subagent's report that wakes Claude later in the turn
// must not quote them again. The id is the entry's uuid, or its line.
// The transcript is read from its end back to the turn's start: thai-notes.mjs
// runs after every tool call, and a transcript of this repo reaches 22 MB.
export function readTurn(transcriptPath) {
  let lines;
  try {
    lines = readFileSync(transcriptPath, "utf8").split("\n");
  } catch {
    return { notes: [], toolUseIds: new Set() };
  }
  const typed = (e) => {
    const content = e.message?.content;
    if (e.isMeta || e.isCompactSummary || (e.origin?.kind ?? "human") !== "human") return false;
    return typeof content === "string" || (Array.isArray(content) && !content.some((c) => c.type === "tool_result"));
  };
  const feedback = (e) =>
    e.isMeta && typeof e.message?.content === "string" && e.message.content.startsWith("Stop hook feedback:");
  const notes = [];
  const toolUseIds = new Set();
  for (let i = lines.length - 1; i >= 0; i--) {
    let e;
    try {
      e = JSON.parse(lines[i]);
    } catch {
      continue;
    }
    if (e.isSidechain) continue;
    if (e.type === "user" && (typed(e) || feedback(e))) break;
    if (e.type !== "assistant" || !Array.isArray(e.message?.content)) continue;
    const blocks = e.message.content;
    for (let k = blocks.length - 1; k >= 0; k--) {
      const c = blocks[k];
      if (c.type === "tool_use") toolUseIds.add(c.id);
      if (c.type === "text" && typeof c.text === "string" && c.text.trim())
        notes.unshift({ id: `${e.uuid ?? i}:${k}`, text: c.text.trim() });
    }
  }
  return { notes, toolUseIds };
}

// The notes a hook quoted already, per session, so that each note is quoted
// once: by thai-notes.mjs mid-turn, or by thai-reply.mjs at its end. Written
// whole through a rename, as tool calls run side by side. No session id, no
// memory.
const quotedFile = (sessionId) => path.join(os.tmpdir(), `claude-thai-notes-${sessionId}.json`);

function quotedIds(sessionId) {
  try {
    return new Set(JSON.parse(readFileSync(quotedFile(sessionId), "utf8")));
  } catch {
    return new Set();
  }
}

// The notes that are mostly English and not quoted yet, now marked quoted.
export function takeEnglish(sessionId, notes) {
  const done = sessionId ? quotedIds(sessionId) : new Set();
  const english = notes.filter(({ id, text }) => !done.has(id) && mostlyEnglish(text));
  if (sessionId && english.length > 0) {
    const file = quotedFile(sessionId);
    try {
      writeFileSync(`${file}.${process.pid}`, JSON.stringify([...done, ...english.map(({ id }) => id)].slice(-500)));
      renameSync(`${file}.${process.pid}`, file);
    } catch {
      // A temp dir that cannot be written: the Stop hook quotes the notes again.
    }
  }
  return english;
}

// "N note(s) of this turn were mostly English: "…", "…"", the first three cut to 60 characters.
export function englishNotes(english) {
  const quoted = english.slice(0, 3).map(({ text }) => `"${text.slice(0, 60).replace(/\s+/g, " ")}…"`);
  return `${english.length} note(s) of this turn were mostly English: ${quoted.join(", ")}`;
}
