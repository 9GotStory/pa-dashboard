import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import path from "node:path";
import test from "node:test";

// The PreToolUse hook .claude/hooks/no-pkill-f.mjs run as Claude Code runs it:
// the Bash call's input on stdin, a deny on stdout or nothing. In Track R it
// also denied a heredoc that wrote a script holding pgrep -f (F118) and log
// searches for the words (the Track R retro's readers), neither of which runs
// the command.
const HOOK = path.resolve(import.meta.dirname, "../../../.claude/hooks/no-pkill-f.mjs");

const denies = (command) => {
  const out = execFileSync("node", [HOOK], { input: JSON.stringify({ tool_input: { command } }), encoding: "utf8" });
  return out.includes('"permissionDecision":"deny"');
};

test("denies pkill -f and pgrep -f wherever they run", () => {
  assert.equal(denies('pkill -f "next dev"'), true);
  assert.equal(denies("kill $(pgrep -f serve)"), true);
  assert.equal(denies("pgrep --full node"), true);
  // A heredoc fed to a shell runs its lines, and the outer shell's command line holds them
  assert.equal(denies("bash <<'EOF'\npkill -f x\nEOF"), true);
  assert.equal(denies("cat <<'EOF' | bash\npkill -f x\nEOF"), true);
});

test("allows a heredoc that cat or tee writes into a file, and the quoted pattern of a search", () => {
  assert.equal(denies("cat > w.sh <<'EOF'\nrunning() { pgrep -f 'x watch' >/dev/null; }\nEOF\nbash -n w.sh"), false);
  assert.equal(denies("cat <<EOF > w.sh\npkill -f x\nEOF"), false);
  assert.equal(denies("tee w.sh >/dev/null <<'EOF'\npgrep -f x\nEOF"), false);
  assert.equal(denies("grep -n 'pgrep -f' log.txt"), false);
  assert.equal(denies('rtk rg "pkill -f" .claude'), false);
  // The command after a heredoc's end still counts
  assert.equal(denies("cat > w.sh <<'EOF'\necho\nEOF\npkill -f x"), true);
});

test("allows stopping a server by its saved PID", () => {
  assert.equal(denies("kill $(cat x.pid)"), false);
});
