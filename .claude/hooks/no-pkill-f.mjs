// PreToolUse hook (Bash): pkill -f and pgrep -f match the pattern against
// whole command lines, and the shell running this Bash call has the pattern in
// its own command line, so pkill -f kills that shell (exit 144) and pgrep -f
// lists it. Text that never runs is left out first: the body of a heredoc that
// cat or tee writes into a file, and the quoted pattern of grep, rg or ugrep
// (Track R retro: a wizard that pgreps its watch, and log searches for the
// words). A heredoc fed to a shell runs, so it counts.
import { readFileSync } from "node:fs";

/** command without the text that never runs */
function runnable(command) {
  const kept = [];
  let end = null;
  for (const line of command.split("\n")) {
    if (end !== null) {
      if (line.replace(/^\t+/, "") === end) {
        end = null;
        kept.push(line);
      }
      continue;
    }
    kept.push(line);
    const heredoc = /<<-?\s*(['"]?)([A-Za-z_]\w*)\1/.exec(line);
    const intoFile = /\bcat\b/.test(line) ? />/.test(line.replace(/<</g, "")) : /\btee\b/.test(line);
    if (heredoc && intoFile && !line.includes("|")) end = heredoc[2];
  }
  return kept.join("\n").replace(/\b(grep|rg|ugrep)\b[^\n;&|]*/g, (search) => search.replace(/'[^']*'|"[^"]*"/g, "''"));
}

const { tool_input } = JSON.parse(readFileSync(0, "utf8"));
const command = runnable(String(tool_input?.command ?? ""));

if (/\b(pkill|pgrep)\b[^\n;&|]*\s(-[A-Za-z]*f[A-Za-z]*|--full)\b/.test(command)) {
  console.log(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason:
          "pkill -f / pgrep -f also match this Bash call's own shell, so pkill -f kills it (exit 144). Stop a server by the PID saved when it started (`node x.mjs & echo $! > x.pid`, later `kill $(cat x.pid)`), or find the listener with `ss -ltnp`.",
      },
    }),
  );
}
