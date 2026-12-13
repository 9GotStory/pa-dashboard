import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

// The PostToolUse hook .claude/hooks/thai-notes.mjs and the Stop hook
// thai-reply.mjs run as Claude Code runs them: the hook input on stdin, the
// turn read from a transcript file, and the notes quoted kept per session in
// the temp dir. A note and its tool call are separate assistant entries, each
// with its uuid, as in a real transcript (13 Dec 2569); a subagent's entries
// carry isSidechain and live in a file of their own.

const HOOKS = path.resolve(import.meta.dirname, "../../../.claude/hooks");
const ENGLISH = "Now let me look at the map code and the roving manager it uses.";
const THAI = "อ่านโค้ดของแผนที่และตัวจัดการกลุ่มที่ Tab เข้าครั้งเดียวก่อน";

const typed = (text) => ({ type: "user", origin: { kind: "human" }, message: { role: "user", content: text } });
const note = (uuid, text) => ({
  type: "assistant",
  uuid,
  message: { role: "assistant", content: [{ type: "text", text }] },
});
const call = (uuid, id, sidechain = false) => ({
  type: "assistant",
  uuid,
  ...(sidechain ? { isSidechain: true } : {}),
  message: { role: "assistant", content: [{ type: "tool_use", id, name: "Bash", input: { command: "ls" } }] },
});
const result = (id) => ({
  type: "user",
  message: { role: "user", content: [{ type: "tool_result", tool_use_id: id, content: "ok" }] },
});

let sessions = 0;
function session() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "thai-notes-"));
  const id = `test-${process.pid}-${++sessions}`;
  const transcript = path.join(dir, "t.jsonl");
  return {
    write: (entries) => fs.writeFileSync(transcript, entries.map((e) => JSON.stringify(e)).join("\n") + "\n"),
    // The additionalContext after the tool call toolUseId, or null.
    afterTool(toolUseId) {
      const out = execFileSync("node", [path.join(HOOKS, "thai-notes.mjs")], {
        input: JSON.stringify({ session_id: id, transcript_path: transcript, tool_use_id: toolUseId }),
        encoding: "utf8",
      });
      return out ? JSON.parse(out).hookSpecificOutput.additionalContext : null;
    },
    // The Stop hook's reason, or null.
    stop(last = THAI) {
      const out = execFileSync("node", [path.join(HOOKS, "thai-reply.mjs")], {
        input: JSON.stringify({
          session_id: id,
          transcript_path: transcript,
          last_assistant_message: last,
          stop_hook_active: false,
        }),
        encoding: "utf8",
      });
      return out ? JSON.parse(out).reason : null;
    },
    done: () => {
      fs.rmSync(dir, { recursive: true });
      fs.rmSync(path.join(os.tmpdir(), `claude-thai-notes-${id}.json`), { force: true });
    },
  };
}

test("an English note is quoted after the next tool call of the main conversation, once", () => {
  const s = session();
  s.write([typed("/implement #453"), note("n1", ENGLISH), call("c1", "toolu_1"), result("toolu_1")]);
  assert.match(s.afterTool("toolu_1") ?? "", /1 note\(s\) of this turn were mostly English: "Now let me look/);
  s.write([
    typed("/implement #453"),
    note("n1", ENGLISH),
    call("c1", "toolu_1"),
    result("toolu_1"),
    note("n2", THAI),
    call("c2", "toolu_2"),
  ]);
  assert.equal(s.afterTool("toolu_2"), null);
  s.done();
});

test("the Stop hook does not quote again a note the PostToolUse hook quoted", () => {
  const s = session();
  const turn = [typed("/implement #453"), note("n1", ENGLISH), call("c1", "toolu_1"), result("toolu_1")];
  s.write(turn);
  assert.ok(s.afterTool("toolu_1"));
  s.write([...turn, note("n2", THAI)]);
  assert.equal(s.stop(), null);
  s.done();
});

test("a tool call a subagent made says nothing: not in the main transcript, or a sidechain entry", () => {
  const s = session();
  s.write([typed("/implement #453"), note("n1", ENGLISH), call("c1", "toolu_1")]);
  assert.equal(s.afterTool("toolu_sub"), null);
  s.write([typed("/implement #453"), note("n1", ENGLISH), call("c1", "toolu_sub", true)]);
  assert.equal(s.afterTool("toolu_sub"), null);
  s.done();
});

test("a Thai note says nothing", () => {
  const s = session();
  s.write([typed("/implement #453"), note("n1", THAI), call("c1", "toolu_1")]);
  assert.equal(s.afterTool("toolu_1"), null);
  s.done();
});

test("an English last reply and English notes come back in one message", () => {
  const s = session();
  s.write([typed("/implement #450"), note("n1", ENGLISH), call("c1", "toolu_1"), result("toolu_1")]);
  const reason = s.stop("Waiting for dc:compare to finish before starting the code review of this branch.") ?? "";
  assert.match(reason, /last reply was mostly English/);
  assert.match(reason, /1 note\(s\) of this turn were mostly English: "Now let me look/);
  s.done();
});
