// The app is plain browser scripts that share one global scope, loaded in the
// order index.html lists them. Collect every top-level name so that a typo is
// still reported as undefined while cross-file calls are not.
import js from "@eslint/js";
import globals from "globals";
import fs from "node:fs";

const app = [
  "emblems.js",
  "game.js",
  "locale.js",
  "board.js",
  "verdict.js",
  "onboarding.js",
  "dossier.js",
  "online.js",
  "preview.js",
  "stories.js",
  "studio.js",
  "guide.js",
  "replay.js",
  "results-ui.js",
  "engine/core.js",
  "engine/results.js",
  "brand/palette.js",
];
const shared = {};
for (const file of [...app, "server/actions.js"]) {
  const text = fs.readFileSync(file, "utf8");
  for (const m of text.matchAll(/^(?:async )?function (\w+)/gm))
    shared[m[1]] = "writable";
  for (const m of text.matchAll(/^(?:let|const) ([A-Za-z_$][\w$]*)/gm))
    shared[m[1]] = "writable";
  // Top-level let and const lists, including the names after each comma.
  // Top-level let and const lists. Splitting on every comma also picks up
  // words inside initialisers, which is harmless: it only widens the list.
  for (const m of text.matchAll(/^(?:let|const) ([^;]+?);$/gms))
    for (const part of m[1].split(","))
      for (const name of part.matchAll(/^\s*([A-Za-z_$][\w$]*)\s*(?:=|$)/gm))
        shared[name[1]] = "writable";
}
const rules = {
  ...js.configs.recommended.rules,
  // Handlers are called from HTML strings, so an unused top-level name is normal.
  "no-unused-vars": [
    "error",
    { vars: "local", args: "none", caughtErrors: "none" },
  ],
  "no-empty": ["error", { allowEmptyCatch: true }],
  "no-redeclare": ["error", { builtinGlobals: false }],
  "no-inner-declarations": "off",
  "no-cond-assign": ["error", "except-parens"],
  // The journal format uses the ideographic space as a field separator.
  "no-irregular-whitespace": [
    "error",
    {
      skipStrings: true,
      skipTemplates: true,
      skipRegExps: true,
      skipComments: true,
    },
  ],
};
export default [
  {
    ignores: [
      "qr.js",
      "server/generated.mjs",
      "node_modules/",
      "visual/",
      "lab/",
    ],
  },
  {
    files: app,
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: "script",
      globals: { ...globals.browser, ...shared, drawQR: "readonly" },
    },
    rules,
  },
  {
    // A function body that build.mjs wraps together with the engine.
    files: ["server/actions.js"],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: "script",
      parserOptions: { ecmaFeatures: { globalReturn: true } },
      globals: { ...globals.browser, ...shared },
    },
    rules: { ...rules, "no-unused-vars": "off" },
  },
  {
    files: [
      "server/worker.js",
      "build.mjs",
      "eslint.config.mjs",
      "brand/*.mjs",
      "tests/*.mjs",
    ],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: "module",
      globals: {
        ...globals.node,
        ...globals.browser,
        WebSocketPair: "readonly",
      },
    },
    rules: { ...rules, "no-undef": "off" },
  },
];
