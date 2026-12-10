// The local LCP comparison with main that SPEC §9.6 asks of a ticket changing
// a page's top or JavaScript (#277). Builds the local main, then this branch
// (npx next build, both from the same public/data/), serves the two out/ on
// free ports, runs Lighthouse 3 rounds per page with one run of each side per
// round, swapping which side goes first, and prints each page's medians.
// main's build is kept in .dc-lcp/main/ (#294) and reused while main's SHA,
// the snapshot and node_modules/.package-lock.json are those it was built
// from. After both builds it runs this branch's dc-budget.mjs on each side
// and prints both outputs in the summary; they do not change the exit code,
// as CI checks dc:budget. The Lighthouse JSON of the last run is in
// .dc-lcp/local/. Exits 1 when a branch median is over 10% slower than
// main's, or 3, INCONCLUSIVE, when it is and the 1-minute load average before
// or after was over the core count; the LCP block comes last in the output. Ends on the branch it started from, with out/ and .next/ from the
// branch's build, so dc:check and dc:budget can follow. Not for CI, whose
// runners are too noisy. Lighthouse and serve run through npx; neither is a
// dependency.
// A page main lacks (#418): <branch page>=<main page>, such as
// /reports/pm25=/reports/population, measures the branch's page against
// another page of main, the same 3 rounds, and prints both pages, both
// medians, the difference and the elements, recorded only: SPEC §9.6 has it
// recorded, so a pair never exits 1. main's dc-budget.mjs run skips, with a
// line, a budgeted page main lacks. --live takes no pair.
// With --live (#295) it builds nothing and needs neither git nor public/data/:
// it runs Lighthouse 3 rounds on the live site, each round every page, their
// order swapped round by round, and prints each page's runs, median and LCP
// elements, with built_at of the live meta.json before and after. The JSON is
// in .dc-lcp/live/. Exits 1 when a median is not under 2.5 s (3,
// INCONCLUSIVE, on a machine busier than its cores, as above), or when
// built_at changed, as a deploy landed mid-measurement. Without a page it
// measures / and /pa (F84).
// Usage: npm run dc:lcp [-- [--live] <page> ...]   (default /, --live / /pa)
//        npm run dc:lcp [-- <page>|<branch page>=<main page> ...]
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { MAIN_BUILD, buildMain, git, hasMainBuild, mainBuildKey, run } from "./dc-main-build.mjs";

const ROUNDS = 3;
// In the repo and gitignored, so a reboot keeps them, unlike a temp dir: the
// Lighthouse JSON of the last run against the local builds and of the last
// --live run, each emptied when its mode runs. main's build is in MAIN_BUILD
// (dc-main-build.mjs).
const LIGHTHOUSE_JSON = ".dc-lcp/local";
const LIVE_JSON = ".dc-lcp/live";
// Fixed: --live measures production only (#295).
const LIVE_SITE = "https://songhealth-dc.pages.dev";
// SPEC §9.6's command. Blocking the map tiles changes nothing on a page
// without the map.
const LIGHTHOUSE = [
  "lighthouse@13.5.0",
  "--only-categories=performance",
  "--throttling-method=devtools",
  "--blocked-url-patterns=*tile.openstreetmap.org*",
  "--chrome-flags=--headless=new",
  "--output=json",
  "--quiet",
];

// Lighthouse 13 has no largest-contentful-paint-element audit; the element is
// the node item inside lcp-breakdown-insight.
export function readLcp(report) {
  const node = report.audits["lcp-breakdown-insight"].details.items.find((item) => item.type === "node");
  return { ms: report.audits["largest-contentful-paint"].numericValue, element: `${node.snippet} ${node.nodeLabel}` };
}

// The median of an odd number of runs, so the element shown is the one of a
// real run.
export function medianRun(runs) {
  return runs.toSorted((a, b) => a.ms - b.ms)[(runs.length - 1) / 2];
}

// SPEC §9.6: the branch's median may be at most 10% slower than main's.
// Multiplying instead of dividing keeps exactly 10% exact.
export function tooSlow(branchMs, mainMs) {
  return branchMs * 10 > mainMs * 11;
}

// A pair (#418) is recorded only, as SPEC §9.6 asks; a page is judged by
// tooSlow.
export function verdict(target, branchMs, mainMs) {
  if (target.pair) return "recorded";
  return tooSlow(branchMs, mainMs) ? "FAIL" : "pass";
}

// A FAIL on a machine busier than its cores says more about the machine than
// the page (F114 at load 11, F118 at load 7–9 on 8 cores, each passing when
// run again): with busy it reads INCONCLUSIVE and exits 3, to run again when
// the machine is quieter. A pass stands, as load only slows a run.
export function exitCode(verdicts, busy = false) {
  if (!verdicts.includes("FAIL")) return 0;
  return busy ? 3 : 1;
}

/** The 1-minute load average before or after a measurement is over the core count */
export function overloaded(loads, cores) {
  return loads.some((load) => load > cores);
}
const CORES = os.cpus().length;
const busyText = (loads) => `load average ${loads.map((load) => load.toFixed(2)).join(" then ")} on ${CORES} cores`;

// SPEC §9.6: a page's median on the live site must be under 2.5 s (#295).
const LIVE_BUDGET_MS = 2500;
export function overLiveBudget(ms) {
  return ms >= LIVE_BUDGET_MS;
}

// --live's pages when none is given: the Data Center's home and PA (F84).
export const LIVE_PAGES = ["/", "/pa"];

// The pages in round's order: as given in odd rounds, reversed in even ones.
export function roundOrder(pages, round) {
  return round % 2 ? pages : pages.toReversed();
}

// Each argument as the page to measure on each side: /a on both, or /a=/b for
// /a on the branch against /b on main (#418), for a page main lacks, which
// SPEC §9.6 has a ticket record against another page of main. The pair splits
// at an = before a /, so a query's =, as in /reports/population?area=1, stays
// in its page; an = outside a query is refused.
export function targetsFrom(args) {
  return args.map((arg) => {
    const sides = arg.split(/=(?=\/)/);
    if (sides.length > 2 || sides.some((side) => !side.startsWith("/") || side.split("?")[0].includes("="))) {
      throw new Error(
        `${arg}: a page is a path from the site's root, such as / or /reports, or a page of the branch=a page of main, such as /reports/pm25=/reports/population`,
      );
    }
    return { branch: sides[0], main: sides.at(-1), pair: sides.length === 2 };
  });
}

function die(message) {
  console.error(`dc-lcp: ${message}`);
  process.exit(1);
}

async function freePort() {
  const server = net.createServer();
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  await new Promise((resolve) => server.close(resolve));
  return port;
}

const servers = [];

async function serve(dir) {
  const port = await freePort();
  // Its own process group, so killing -pid stops npx and the serve it starts.
  // Unref'd: the exit handler stops it.
  const server = spawn("npx", ["serve@latest", dir, "-l", String(port), "-n", "-L", "--no-port-switching"], {
    detached: true,
    stdio: ["ignore", "ignore", "inherit"],
  });
  server.unref();
  servers.push(server);
  const url = `http://localhost:${port}`;
  for (const deadline = Date.now() + 120_000; Date.now() < deadline;) {
    if (server.exitCode !== null) throw new Error(`serve ${dir} exited with code ${server.exitCode}`);
    try {
      await fetch(url, { signal: AbortSignal.timeout(5000) });
      return url;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
  throw new Error(`serve ${dir} did not answer on ${url} within 2 minutes`);
}

// The output of this branch's dc-budget.mjs run in dir, so both sides are
// counted the same way, with its error when it fails.
// main's side skips a budgeted page that main lacks (#418).
function budget(dir, ...args) {
  const { stdout, stderr } = spawnSync(process.execPath, [path.join(import.meta.dirname, "dc-budget.mjs"), ...args], {
    cwd: dir,
    encoding: "utf8",
  });
  return (stdout + stderr).trim();
}

function lighthouse(url, file) {
  run("npx", [...LIGHTHOUSE, `--output-path=${file}`, url], { stdio: ["ignore", "ignore", "inherit"] });
  return readLcp(JSON.parse(fs.readFileSync(file, "utf8")));
}

const jsonFile = (dir, page, ...parts) => path.join(dir, `${[page.replace(/[^\w-]+/g, "_"), ...parts].join("-")}.json`);
const loadAverage = (values) => values.map((value) => value.toFixed(2)).join(" ");

function targetsOrDie(args, defaults) {
  try {
    return targetsFrom(args.length ? args : defaults);
  } catch (error) {
    die(error.message);
  }
}

// A meta.json that does not answer, or has no built_at, stops the run, so a
// deploy mid-measurement cannot pass as two missing values.
async function liveBuiltAt() {
  const url = `${LIVE_SITE}/data/meta.json`;
  let builtAt;
  try {
    const response = await fetch(url);
    if (response.ok) builtAt = (await response.json()).built_at;
  } catch {
    // Reported below with the rest.
  }
  if (!builtAt) throw new Error(`could not read built_at in ${url}: check that the site answers, then run again`);
  return builtAt;
}

async function measureLive(pages) {
  fs.rmSync(LIVE_JSON, { recursive: true, force: true });
  fs.mkdirSync(LIVE_JSON, { recursive: true });
  try {
    const builtBefore = await liveBuiltAt();
    const loadBefore = os.loadavg();
    const runs = Object.fromEntries(pages.map((page) => [page, []]));
    for (let round = 1; round <= ROUNDS; round++) {
      for (const page of roundOrder(pages, round)) {
        const lcp = lighthouse(LIVE_SITE + page, jsonFile(LIVE_JSON, page, round));
        console.log(`dc-lcp: ${page} round ${round} ${Math.round(lcp.ms)} ms`);
        runs[page].push(lcp);
      }
    }
    const loadAfter = os.loadavg();
    const builtAfter = await liveBuiltAt();

    console.log(
      `\nLCP on ${LIVE_SITE}, ${ROUNDS} rounds · built_at ${builtBefore} before, ${builtAfter} after · load average ${loadAverage(loadBefore)} before, ${loadAverage(loadAfter)} after`,
    );
    const loads = [loadBefore[0], loadAfter[0]];
    const busy = overloaded(loads, CORES);
    const verdicts = [];
    for (const page of pages) {
      const median = medianRun(runs[page]).ms;
      const over = overLiveBudget(median);
      verdicts.push(over ? "FAIL" : "pass");
      const rounds = runs[page].map(({ ms }) => Math.round(ms)).join(" · ");
      const said = !over ? "pass: under" : busy ? `INCONCLUSIVE (${busyText(loads)}): not under` : "FAIL: not under";
      console.log(`${page}: ${rounds} ms · median ${Math.round(median)} ms · ${said} ${LIVE_BUDGET_MS} ms`);
      runs[page].forEach(({ element }, i) => console.log(`  round ${i + 1} LCP element: ${element}`));
    }
    process.exitCode = exitCode(verdicts, busy);
    if (process.exitCode === 3)
      console.error("dc-lcp: INCONCLUSIVE: the machine was busier than its cores: run again when it is quieter");
    if (builtAfter !== builtBefore) {
      console.error("dc-lcp: built_at changed while measuring, as a deploy landed: run again");
      process.exitCode = 1;
    }
  } catch (error) {
    console.error(`dc-lcp: ${error.message}`);
    process.exitCode = 1;
  } finally {
    console.log(`Lighthouse JSON: ${LIVE_JSON}/`);
  }
}

if (import.meta.main && process.argv[2] === "--live") {
  const targets = targetsOrDie(process.argv.slice(3), LIVE_PAGES);
  const pair = targets.find((target) => target.pair);
  if (pair) die(`${pair.branch}=${pair.main}: --live measures each page on the live site alone, so it takes no pair`);
  await measureLive(targets.map((target) => target.branch));
} else if (import.meta.main) {
  const targets = targetsOrDie(process.argv.slice(2), ["/"]);

  if (git("status", "--porcelain")) die("the working tree is not clean: commit or stash first, as main is built in it");
  const headSha = git("rev-parse", "--short", "HEAD");
  const mainSha = git("rev-parse", "--short", "main");
  if (headSha === mainSha) die("HEAD is main's commit: run this on a branch to compare it with main");
  if (!fs.existsSync("public/data")) die("public/data/ is missing: run npm run snapshot first");
  if (!fs.existsSync("node_modules/.package-lock.json"))
    die("node_modules/.package-lock.json is missing: run npm ci first");
  const behind = spawnSync("git", ["rev-list", "--count", "main..origin/main"], { encoding: "utf8" }).stdout?.trim();
  if (behind && behind !== "0") {
    console.warn(`dc-lcp: warning: main is ${behind} commits behind origin/main; pull main to compare with the latest`);
  }
  const branch = git("rev-parse", "--abbrev-ref", "HEAD");
  // A detached HEAD goes back to its commit.
  const start = branch === "HEAD" ? headSha : branch;

  process.on("exit", () => {
    for (const server of servers) {
      try {
        process.kill(-server.pid);
      } catch {
        // Its group has ended already.
      }
    }
  });
  // Ctrl-C reaches the build or Lighthouse running too. A signal sent to this
  // process alone is handled once that child has finished.
  for (const signal of ["SIGINT", "SIGTERM"])
    process.on(signal, () => process.exit(128 + os.constants.signals[signal]));

  const key = mainBuildKey();
  fs.rmSync(LIGHTHOUSE_JSON, { recursive: true, force: true });
  fs.mkdirSync(LIGHTHOUSE_JSON, { recursive: true });
  try {
    if (hasMainBuild(key)) {
      console.log(`dc-lcp: reusing main's build of ${mainSha} in ${MAIN_BUILD}/`);
    } else {
      buildMain({ name: "dc-lcp", key, mainSha, start });
    }
    console.log(`dc-lcp: building ${start} (${headSha})`);
    run("npx", ["next", "build"], { stdio: "inherit" });
    const budgets = [
      [`main ${mainSha}`, budget(MAIN_BUILD, "--skip-missing")],
      [`${start} ${headSha}`, budget(".")],
    ];

    const urls = { main: await serve(path.join(MAIN_BUILD, "out")), branch: await serve("out") };
    const loadBefore = os.loadavg();
    const results = [];
    for (const target of targets) {
      const runs = { main: [], branch: [] };
      for (let round = 1; round <= ROUNDS; round++) {
        for (const side of roundOrder(["main", "branch"], round)) {
          const page = target[side];
          // A pair's files are named by both pages, so a page given alone too keeps its own.
          const name = target.pair ? `${target.branch}=${target.main}` : page;
          const lcp = lighthouse(urls[side] + page, jsonFile(LIGHTHOUSE_JSON, name, side, round));
          console.log(`dc-lcp: ${page} round ${round} ${side} ${Math.round(lcp.ms)} ms`);
          runs[side].push(lcp);
        }
      }
      const main = medianRun(runs.main);
      const branch = medianRun(runs.branch);
      results.push({ target, main, branch, verdict: verdict(target, branch.ms, main.ms) });
    }

    const loadAfter = os.loadavg();
    const loads = [loadBefore[0], loadAfter[0]];
    const busy = overloaded(loads, CORES);
    // The budgets first, so the LCP block is the output's tail (Track R retro)
    for (const [label, output] of budgets) console.log(`dc:budget ${label}\n${output.replace(/^/gm, "  ")}`);
    console.log(
      `\nLCP, median of ${ROUNDS}: main ${mainSha} vs ${start} ${headSha} · load average ${loadAverage(loadBefore)} before, ${loadAverage(loadAfter)} after`,
    );
    const verdictText = {
      pass: "pass",
      FAIL: busy ? `INCONCLUSIVE (${busyText(loads)}): over 10% slower than main` : "FAIL: over 10% slower than main",
      recorded: "recorded only, not judged: SPEC §9.6 has a page main lacks recorded against another page of main",
    };
    for (const { target, main, branch, verdict: said } of results) {
      const diff = ((branch.ms - main.ms) / main.ms) * 100;
      const label = target.pair ? `branch ${target.branch} vs main ${target.main}` : target.branch;
      console.log(
        `${label}: main ${Math.round(main.ms)} ms · branch ${Math.round(branch.ms)} ms (${diff >= 0 ? "+" : ""}${diff.toFixed(1)}%) · ${verdictText[said]}`,
      );
      console.log(`  main LCP element: ${main.element}`);
      console.log(`  branch LCP element: ${branch.element}`);
    }
    process.exitCode = exitCode(
      results.map(({ verdict }) => verdict),
      busy,
    );
    if (process.exitCode === 3)
      console.error("dc-lcp: INCONCLUSIVE: the machine was busier than its cores: run again when it is quieter");
  } catch (error) {
    console.error(`dc-lcp: ${error.message}`);
    process.exitCode = 1;
  } finally {
    console.log(`Lighthouse JSON: ${LIGHTHOUSE_JSON}/`);
  }
}
