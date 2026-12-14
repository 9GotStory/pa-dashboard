import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Data Center code imports no PA file, and only snapshot.ts reads files
// (CODING_STANDARDS §4). A later object replaces the rule's options, so
// snapshot.ts restates the PA pattern alone.
const paFiles = {
  regex: "^@/(lib|components)/(?!dc(/|$))",
  message: "Data Center code does not import PA files (CODING_STANDARDS §4): copy what it needs into src/lib/dc/.",
};
const fileReads = {
  regex: "^(node:)?fs(/|$)",
  message: "Data Center code reads files through src/lib/dc/snapshot.ts only (CODING_STANDARDS §4).",
};
// population.ts holds the /sync file reader too, which stays out of the
// pages' JavaScript (SPEC §9.6): page.tsx computes on the server and the
// components take the result as props, and the modules รายงานประชากร runs in
// the browser add up through population-totals.ts (SPEC §9.5).
const populationReader = {
  regex: "^(@/lib/dc|\\.)/population$",
  message:
    "Data Center code that runs in the browser does not import population.ts, which holds the /sync file reader (SPEC §9.5, §9.6): take the computed values as props, or add up with population-totals.ts.",
};
// values.ts loads population-report.ts on every page for POPULATION_REPORT
// (CODING_STANDARDS §4, F68).
const csvModule = {
  regex: "^(@/lib/dc|\\.)/csv$",
  message:
    "population-report.ts does not import csv.ts: values.ts loads it on every page (CODING_STANDARDS §4). The population CSV lives in population-csv.ts.",
};
// Of population-report.ts, values.ts takes POPULATION_REPORT alone: with a
// function of it, /reports and every report page carry รายงานประชากร's data
// layer, 1.8 KB more on /reports in F74 (SPEC §9.6). What both need is in a
// module of its own, as changeOf in change.ts.
const populationData = {
  regex: "^(@/lib/dc|\\.)/population-report$",
  allowImportNames: ["POPULATION_REPORT"],
  message:
    "values.ts takes POPULATION_REPORT alone from population-report.ts, or every page carries รายงานประชากร's data layer (CODING_STANDARDS §4): put what both need in a module of its own, as change.ts.",
};
// The same two rules for รายงาน PM2.5 (Track P): values.ts loads pm25.ts on
// every page for PM25_REPORT, so pm25.ts does not import csv.ts, and
// values.ts takes PM25_REPORT alone from it.
const pm25CsvModule = {
  regex: "^(@/lib/dc|\\.)/csv$",
  message:
    "pm25.ts does not import csv.ts: values.ts loads it on every page (CODING_STANDARDS §4). The PM2.5 CSV lives in pm25-csv.ts.",
};
const pm25Data = {
  regex: "^(@/lib/dc|\\.)/pm25$",
  allowImportNames: ["PM25_REPORT"],
  message:
    "values.ts takes PM25_REPORT alone from pm25.ts, or every page carries รายงาน PM2.5's data layer (CODING_STANDARDS §4): put what both need in a module of its own, as change.ts.",
};

// PA does not use Motion (ADR-0019), nor do the Masthead and Footer that /pa
// (F97) and /sync (#470) share.
const noMotion = {
  "@typescript-eslint/no-restricted-imports": [
    "error",
    {
      patterns: [
        {
          group: ["motion", "motion/*", "framer-motion", "framer-motion/*"],
          message:
            "PA and /sync, and the Masthead and Footer they share, do not use Motion (ADR-0019, CODING_STANDARDS §1).",
        },
      ],
    },
  ],
};

// The home page's ค่าล่าสุด and 30-day trend load with its HTML, 0.3 KB under
// SPEC §9.6's budget since F106, which split pm25-level.ts out of pm25.ts for
// them: an import of pm25.ts brings รายงาน PM2.5's data layer back.
const pm25Report = {
  regex: "^(@/lib/dc|\\.)/pm25$",
  message:
    "What the home page loads of PM2.5 does not import pm25.ts, รายงาน PM2.5's data layer (SPEC §9.6, F106): take it from pm25-level.ts, or put what both need there.",
};

// no-restricted-syntax of Data Center code (CODING_STANDARDS §4). A later
// object replaces the rule's options, so each object below lists every
// selector its files take. ownColours, plainBar and exportedType outside
// src/lib/dc/ are what Track P's reviewers found by eye, after the slow checks
// had run (retro).
const inStrings = (pattern, message) =>
  ["Literal[value", "TemplateElement[value.raw"].map((node) => ({ selector: `${node}=${pattern}]`, message }));
// The old R6 colour names were removed from globals.css in F63, the contract
// step of SPEC §9.1; a class on one of them would have no colour.
// dc-canvas is a name of both, and dc-border-subtle a new one. dc-gold has
// its own value, no V7.6 name for the เกณฑ์ line, and stays (FEATURES F63).
const r6Colours = inStrings(
  "/\\bdc-(blue|ink|muted|navy|teal)\\b|\\bdc-border(?!-)/",
  "Use the V7.6 colour names; the R6 names were removed in F63 (SPEC §9.1).",
);
// A colour is a dc-* token or white: no colour function, arbitrary colour or
// image, hex value or Tailwind palette name (F103's hatch mixed its own).
const ownColours = inStrings(
  "/color-mix\\(|-\\[(#|rgb|hsl|oklch|oklab|image:)|#[0-9a-fA-F]{6}\\b|\\b(bg|text|border|ring|outline|fill|stroke|from|via|to|divide|decoration|accent|caret|shadow)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\\d{2,3}\\b/",
  "Colours are the dc-* tokens of globals.css and white (CODING_STANDARDS §4); the one arbitrary colour is HATCH of pm25/Pm25Calendar.tsx.",
);
const exportedType = {
  selector: "ExportNamedDeclaration > :matches(TSTypeAliasDeclaration, TSInterfaceDeclaration)",
  message: "Data Center types live in src/lib/dc/types.ts, which mirrors SCHEMA §9 (CODING_STANDARDS §4).",
};
// F105's trend and F106's forecast were first written as spans with a height.
const plainBar = {
  selector: "JSXOpeningElement[name.name='span'] JSXAttribute[name.name='style'] Property[key.name=/^(width|height)$/]",
  message:
    'A bar is Bar or BarRect of src/components/dc/charts/Bar.tsx, one fixed at build too (CODING_STANDARDS §4 "motion").',
};
// A link that stands as a control is PressA or PressLink of Press.tsx, which
// shrinks while pressed (SPEC §9.1 "สถานะของ control", F90): F113's review
// found a bare one (Track R retro). A link within
// a sentence is underlined, its class has underline or is a page's link
// constant, and stays a plain <a>.
const bareLink = {
  selector:
    "JSXOpeningElement[name.name=/^(a|Link)$/]:not(:has(JSXAttribute[name.name='className'] :matches(Literal, TemplateElement)[value.raw=/\\bunderline\\b/], JSXAttribute[name.name='className'] Literal[value=/\\bunderline\\b/], JSXAttribute[name.name='className'] Identifier[name='link']))",
  message:
    'A link that stands as a control is PressA or PressLink of src/components/dc/Press.tsx (SPEC §9.1 "สถานะของ control"); a link within a sentence has the class underline.',
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/app/(dc)/**", "src/components/dc/**", "src/lib/dc/**"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [paFiles, fileReads] }],
      // Strings too: a BOM typed into one is invisible, so the repo writes it as an escape.
      "no-irregular-whitespace": ["error", { skipStrings: false }],
    },
  },
  {
    files: ["src/app/(dc)/**", "src/components/dc/**"],
    rules: { "no-restricted-syntax": ["error", ...r6Colours, ...ownColours, exportedType, plainBar, bareLink] },
  },
  // The frame PA and /sync render too, which run no Motion (noMotion below)
  {
    files: ["src/components/dc/{Masthead,MainNav,Footer,SkipLink}.tsx"],
    rules: { "no-restricted-syntax": ["error", ...r6Colours, ...ownColours, exportedType, plainBar] },
  },
  {
    files: ["src/components/dc/charts/Bar.tsx"],
    rules: { "no-restricted-syntax": ["error", ...r6Colours, ...ownColours, exportedType, bareLink] },
  },
  {
    files: ["src/components/dc/pm25/Pm25Calendar.tsx"],
    rules: { "no-restricted-syntax": ["error", ...r6Colours, exportedType, plainBar, bareLink] },
  },
  {
    files: ["src/lib/dc/snapshot.ts"],
    rules: { "no-restricted-imports": ["error", { patterns: [paFiles] }] },
  },
  {
    files: ["src/components/dc/**"],
    ignores: ["src/components/dc/RegistryPopulationUpload.tsx"],
    rules: { "no-restricted-imports": ["error", { patterns: [paFiles, fileReads, populationReader] }] },
  },
  {
    files: ["src/lib/dc/population-csv.ts", "src/lib/dc/population-totals.ts", "src/lib/dc/pm25-csv.ts"],
    rules: { "no-restricted-imports": ["error", { patterns: [paFiles, fileReads, populationReader] }] },
  },
  {
    files: ["src/lib/dc/population-report.ts"],
    rules: { "no-restricted-imports": ["error", { patterns: [paFiles, fileReads, populationReader, csvModule] }] },
  },
  {
    files: ["src/lib/dc/pm25.ts"],
    rules: { "no-restricted-imports": ["error", { patterns: [paFiles, fileReads, populationReader, pm25CsvModule] }] },
  },
  {
    files: ["src/lib/dc/values.ts"],
    rules: { "no-restricted-imports": ["error", { patterns: [paFiles, fileReads, populationData, pm25Data] }] },
  },
  {
    files: ["src/components/dc/pm25/{Pm25Latest,Pm25HourChart,Pm25Bars,Pm25LevelKey,Pm25Tip}.tsx"],
    rules: { "no-restricted-imports": ["error", { patterns: [paFiles, fileReads, populationReader, pm25Report] }] },
  },
  {
    files: ["src/lib/dc/pm25-live.ts"],
    rules: { "no-restricted-imports": ["error", { patterns: [paFiles, fileReads, pm25Report] }] },
  },
  // Motion (ADR-0018, CODING_STANDARDS §4): the Data Center renders m under
  // MotionRoot's strict LazyMotion, never the full motion component, which
  // carries every feature into the JavaScript the HTML loads. These use
  // typescript-eslint's rule, so the per-file options of the core
  // no-restricted-imports above stay as they are.
  {
    files: ["src/app/(dc)/**/*.{ts,tsx}", "src/components/dc/**/*.{ts,tsx}", "src/lib/dc/**/*.{ts,tsx}"],
    rules: {
      "@typescript-eslint/no-restricted-imports": [
        "error",
        {
          paths: [
            ...["motion/react", "framer-motion"].map((name) => ({
              name,
              importNames: ["motion"],
              message: "Data Center code renders m from motion/react-m, under MotionRoot's LazyMotion (ADR-0018).",
            })),
            {
              name: "motion/react-client",
              message: "Data Center code renders m from motion/react-m, under MotionRoot's LazyMotion (ADR-0018).",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/app/(dc)/**", "src/components/dc/**", "src/lib/dc/**"],
    rules: noMotion,
  },
  {
    files: ["src/components/dc/{Masthead,MainNav,Footer,SkipLink}.tsx"],
    rules: noMotion,
  },
  {
    files: ["src/lib/dc/**"],
    ignores: ["src/lib/dc/types.ts"],
    rules: {
      "no-restricted-syntax": ["error", exportedType],
    },
  },
  // Apps Script runs src/scripts/dc-*.js as scripts in one global scope and
  // calls their top-level functions by name (menu items, triggers,
  // google.script.run), so only a local left unused is one.
  {
    files: ["src/scripts/dc-*.js"],
    // eslint-config-next sets parserOptions.sourceType too, which wins.
    languageOptions: { sourceType: "script", parserOptions: { sourceType: "script" } },
    rules: { "@typescript-eslint/no-unused-vars": ["warn", { vars: "local" }] },
  },
  // Frozen PA files (CODING_STANDARDS §1): รหัส.js changes only at SPEC §12.4's
  // points and keeps its unused catch bindings and MASTER_COLS; KPITable.tsx
  // keeps TanStack Table's useReactTable. lint runs with --max-warnings 0.
  {
    files: ["src/scripts/รหัส.js"],
    rules: { "@typescript-eslint/no-unused-vars": "off" },
  },
  {
    files: ["src/components/KPITable.tsx"],
    rules: { "react-hooks/incompatible-library": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Gitignored wizards and page-check scripts (docs/agents/page-checks.md)
    ".wizard/**",
    // main's build from dc-lcp.mjs (docs/agents/page-checks.md)
    ".dc-lcp/**",
  ]),
]);

export default eslintConfig;
