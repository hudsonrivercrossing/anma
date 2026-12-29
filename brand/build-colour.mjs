import fs from "node:fs";
// ---- OKLCH <-> sRGB
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gam = (c) =>
  c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
function toRGB([L, C, H]) {
  const a = C * Math.cos((H * Math.PI) / 180),
    b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3,
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
function fromHex(hex) {
  const [r, g, b] = [1, 3, 5].map((i) =>
    lin(parseInt(hex.slice(i, i + 2), 16) / 255),
  );
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b),
    m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b),
    s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [
    L,
    Math.hypot(A, B),
    (Math.atan2(B, A) * 180) / Math.PI + (B < 0 ? 360 : 0),
  ];
}
const inGamut = (c) => toRGB(c).every((v) => v >= -0.0005 && v <= 1.0005);
function ceiling(L, H) {
  let lo = 0,
    hi = 0.4;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    inGamut([L, mid, H]) ? (lo = mid) : (hi = mid);
  }
  return lo;
}
const hex = (c) =>
  "#" +
  toRGB(c)
    .map((v) =>
      Math.round(255 * gam(Math.min(1, Math.max(0, v))))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");
const css = ([L, C, H]) =>
  `oklch(${+L.toFixed(3)} ${+C.toFixed(3)} ${+H.toFixed(1)})`;
// ---- contrast
const Yw = (c) => {
  const [r, g, b] = toRGB(c).map((v) => Math.min(1, Math.max(0, v)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const wcag = (a, b) => {
  const [x, y] = [Yw(a), Yw(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
function apca(txt, bg) {
  const Y = (c) => {
    const [r, g, b] = toRGB(c).map(
      (v) => gam(Math.min(1, Math.max(0, v))) ** 2.4,
    );
    let y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b;
    return y < 0.022 ? y + (0.022 - y) ** 1.414 : y;
  };
  const t = Y(txt),
    g = Y(bg);
  if (g > t) {
    const s = (g ** 0.56 - t ** 0.57) * 1.14;
    return s < 0.1 ? 0 : (s - 0.027) * 100;
  }
  const s = (g ** 0.65 - t ** 0.62) * 1.14;
  return s > -0.1 ? 0 : (s + 0.027) * 100;
}
// ---- existing brand values, measured
const old = { green: "#0f2925", cream: "#f3e6c4", gold: "#edc67e" };
const measured = Object.fromEntries(
  Object.entries(old).map(([k, v]) => [k, fromHex(v)]),
);
// ---- base ramps: one hue each, chroma as a fraction of the sRGB ceiling
const steps = {
  50: 0.97,
  100: 0.93,
  200: 0.87,
  300: 0.78,
  400: 0.68,
  500: 0.58,
  600: 0.48,
  700: 0.39,
  800: 0.31,
  900: 0.25,
  950: 0.2,
};
const ramp = (H, frac) =>
  Object.fromEntries(
    Object.entries(steps).map(([k, L]) => [k, [L, ceiling(L, H) * frac, H]]),
  );
const H = {
  green: +measured.green[2].toFixed(0),
  cream: +measured.cream[2].toFixed(0),
  gold: +measured.gold[2].toFixed(0),
};
// sage is the green hue at low chroma, for secondary text that should not glow.
H.sage = H.green;
const ramps = {
  green: ramp(H.green, 0.6),
  sage: ramp(H.green, 0.24),
  cream: ramp(H.cream, 0.3),
  gold: ramp(H.gold, 0.72),
};
// ---- six accents: one hue each, two tones (for dark and for light surfaces)
// [name, hue, chroma share on dark, lightness on light, chroma share on light].
// On light surfaces bear, deer and eagle get their own lightness and chroma so
// the three earth tones stay apart.
// [name, hue, lightness on dark, chroma share on dark, lightness on light,
// chroma share on light]. Lightness is staggered on dark so the accents are
// not told apart by hue alone, and no accent shares a hue with a status colour
// or with gold.
const animals = {
  A: ["albatross", 235, 0.79, 0.7, 0.47, 1],
  B: ["bear", 50, 0.79, 0.4, 0.34, 0.55],
  C: ["crow", 290, 0.74, 0.7, 0.44, 0.65],
  D: ["deer", 172, 0.81, 0.7, 0.46, 0.95],
  E: ["eagle", 104, 0.86, 0.75, 0.39, 1],
  F: ["fox", 48, 0.74, 0.9, 0.475, 0.95],
};
const accents = Object.fromEntries(
  Object.entries(animals).map(([k, [n, h, dL, df, lL, lf]]) => [
    k,
    {
      name: n,
      dark: [dL, ceiling(dL, h) * df, h],
      light: [lL, ceiling(lL, h) * lf, h],
    },
  ]),
);
// ---- roles
const g = ramps.green,
  c = ramps.cream,
  o = ramps.gold,
  sg = ramps.sage;
const at = (L, H, f) => [L, ceiling(L, H) * f, H];
const themes = {
  dark: {
    bg: g[900],
    panel: g[800],
    edge: g[700],
    ink: c[100],
    soft: sg[300],
    accent: o[200],
    "on-accent": g[900],
    line: g[500],
    primary: o[200],
    "on-primary": g[900],
    good: at(0.88, 138, 0.6),
    bad: at(0.7, 14, 0.8),
  },
  light: {
    bg: c[100],
    panel: c[200],
    edge: c[300],
    ink: g[900],
    soft: g[700],
    accent: o[600],
    "on-accent": c[50],
    line: c[600],
    primary: g[800],
    "on-primary": c[50],
    good: at(0.45, 140, 0.95),
    bad: at(0.42, 14, 0.9),
  },
};
// ---- checks
const rows = [];
const check = (theme, what, fg, bg, need, kind) => {
  const w = wcag(fg, bg),
    a = Math.abs(apca(fg, bg));
  rows.push({
    theme,
    what,
    wcag: +w.toFixed(2),
    apca: +a.toFixed(0),
    need,
    kind,
    ok: w >= need,
  });
};
for (const [name, t] of Object.entries(themes)) {
  check(name, "ink on bg", t.ink, t.bg, 7, "body text");
  check(name, "ink on panel", t.ink, t.panel, 7, "body text");
  check(name, "soft on bg", t.soft, t.bg, 4.5, "secondary text");
  check(name, "soft on panel", t.soft, t.panel, 4.5, "secondary text");
  check(name, "accent on bg", t.accent, t.bg, 4.5, "text and icons");
  check(
    name,
    "on-accent on accent",
    t["on-accent"],
    t.accent,
    4.5,
    "button label",
  );
  check(name, "edge on bg", t.edge, t.bg, 1.15, "hairline, decorative");
  check(name, "line on bg", t.line, t.bg, 3, "control border");
  check(name, "line on panel", t.line, t.panel, 3, "control border");
  check(
    name,
    "on-primary on primary",
    t["on-primary"],
    t.primary,
    7,
    "main button label",
  );
  check(name, "primary on bg", t.primary, t.bg, 3, "main button fill");
  check(name, "good on bg", t.good, t.bg, 4.5, "status text");
  check(name, "good on panel", t.good, t.panel, 4.5, "status text");
  check(name, "bad on bg", t.bad, t.bg, 4.5, "status text");
  check(name, "bad on panel", t.bad, t.panel, 4.5, "status text");
  for (const [k, a] of Object.entries(accents)) {
    check(
      name,
      k + " " + a.name + " on bg",
      a[name],
      t.bg,
      4.5,
      "emblem and text",
    );
    check(
      name,
      k + " " + a.name + " on panel",
      a[name],
      t.panel,
      4.5,
      "emblem and text",
    );
  }
}
// accents must also be told apart from each other: OKLab distance
const lab = ([L, C, h]) => [
  L,
  C * Math.cos((h * Math.PI) / 180),
  C * Math.sin((h * Math.PI) / 180),
];
const pairs = [];
for (const th of ["dark", "light"]) {
  const ks = Object.keys(accents);
  for (let i = 0; i < 6; i++)
    for (let j = i + 1; j < 6; j++) {
      const p = lab(accents[ks[i]][th]),
        q = lab(accents[ks[j]][th]);
      pairs.push({
        th,
        pair: ks[i] + ks[j],
        d: +Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]).toFixed(3),
      });
    }
}
// ---- separation: an accent must not be mistaken for a status colour, gold
// or secondary text, and the six must stay apart for red-green colour vision.
const dist = (p, q) => {
  const a = lab(p),
    b = lab(q);
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
};
const toLCH = (rgb) => {
  const [r, g2, b] = rgb.map((v) => Math.min(1, Math.max(0, v)));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g2 + 0.0514459929 * b),
    m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g2 + 0.1073969566 * b),
    s2 = Math.cbrt(0.0883024619 * r + 0.2817188376 * g2 + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s2,
    A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s2,
    B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s2;
  return [L, Math.hypot(A, B), (Math.atan2(B, A) * 180) / Math.PI];
};
// Machado et al. 2009, full severity, applied in linear RGB.
const cvd = {
  deutan: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  protan: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
};
const seenAs = (kind, c) => {
  const v = toRGB(c);
  return toLCH(
    cvd[kind].map((row) => row[0] * v[0] + row[1] * v[1] + row[2] * v[2]),
  );
};
const apart = [];
for (const [name, t] of Object.entries(themes)) {
  const roles = Object.entries(accents).map(([k, a]) => [k, a[name]]);
  for (const [k, c2] of roles)
    for (const other of ["good", "bad", "accent", "soft"]) {
      apart.push({
        theme: name,
        pair: k + " vs " + other,
        d: dist(c2, t[other]),
        need: 0.06,
      });
      // Status colours must also stay apart from every accent for red-green
      // colour vision. Gold and secondary text carry no state, so they are
      // reported in normal vision only.
      if (other === "good" || other === "bad")
        for (const kind of ["deutan", "protan"])
          apart.push({
            theme: name,
            pair: k + " vs " + other + " " + kind,
            d: dist(seenAs(kind, c2), seenAs(kind, t[other])),
            need: 0.03,
          });
    }
  for (let i2 = 0; i2 < 6; i2++)
    for (let j = i2 + 1; j < 6; j++) {
      apart.push({
        theme: name,
        pair: roles[i2][0] + roles[j][0],
        d: dist(roles[i2][1], roles[j][1]),
        need: 0.08,
      });
      for (const kind of ["deutan", "protan"])
        apart.push({
          theme: name,
          pair: roles[i2][0] + roles[j][0] + " " + kind,
          d: dist(seenAs(kind, roles[i2][1]), seenAs(kind, roles[j][1])),
          need: 0.03,
        });
    }
}
const tooClose = apart.filter((x) => x.d < x.need);
// ---- outputs
let out = `/* 暗码 brand colour tokens. Generated by the colour script; do not hand-edit values.\n   Every ramp keeps one hue. Chroma is a fixed share of the sRGB ceiling at each step. */\n:root {\n`;
for (const [n, r] of Object.entries(ramps)) {
  out += `  /* ${n}, hue ${H[n]} */\n`;
  for (const [k, v] of Object.entries(r)) out += `  --${n}-${k}: ${css(v)};\n`;
}
const role = (t) =>
  Object.entries(themes[t])
    .map(([k, v]) => {
      const hit = Object.entries(ramps).flatMap(([n, r]) =>
        Object.entries(r)
          .filter(([, x]) => x === v)
          .map(([s]) => `var(--${n}-${s})`),
      )[0];
      return `  --${k}: ${hit || css(v)};\n`;
    })
    .join("");
const acc = (t) =>
  Object.entries(accents)
    .map(([k, a]) => `  --role-${a.name}: ${css(a[t])};\n`)
    .join("");
out += `\n  /* Dark theme (default) */\n${role("dark")}${acc("dark")}}\n[data-theme="light"] {\n${role("light")}${acc("light")}}\n`;
const here = import.meta.dirname;
fs.writeFileSync(here + "/tokens.css", out);
// Canvas exports and meta tags need plain hex. Same values, same source.
const flat = (t) => ({
  ...Object.fromEntries(Object.entries(themes[t]).map(([k, v]) => [k, hex(v)])),
  roles: Object.fromEntries(
    Object.entries(accents).map(([k, a]) => [k, hex(a[t])]),
  ),
});
fs.writeFileSync(
  here + "/palette.js",
  "// Generated by build-colour.mjs. Do not hand-edit.\nconst palette = " +
    JSON.stringify(
      {
        dark: flat("dark"),
        light: flat("light"),
        deep: hex(g[950]),
        cream: hex(c[50]),
      },
      null,
      2,
    ) +
    ";\n",
);
fs.writeFileSync(
  "/dev/null",
  JSON.stringify(
    {
      measured,
      H,
      ramps: Object.fromEntries(
        Object.entries(ramps).map(([n, r]) => [
          n,
          Object.fromEntries(
            Object.entries(r).map(([k, v]) => [k, [css(v), hex(v)]]),
          ),
        ]),
      ),
      accents: Object.fromEntries(
        Object.entries(accents).map(([k, a]) => [
          k,
          {
            name: a.name,
            dark: [css(a.dark), hex(a.dark)],
            light: [css(a.light), hex(a.light)],
          },
        ]),
      ),
      rows,
      pairs,
    },
    null,
    1,
  ),
);
console.log(
  "measured",
  Object.entries(measured)
    .map(([k, v]) => k + " " + css(v))
    .join(" | "),
);
console.log(rows.filter((r) => !r.ok).length, "failing of", rows.length);
for (const r of rows)
  console.log(
    r.ok ? "ok  " : "FAIL",
    r.theme.padEnd(5),
    r.what.padEnd(26),
    String(r.wcag).padStart(5),
    "Lc",
    String(r.apca).padStart(3),
    "need",
    r.need,
    r.kind,
  );
console.log(
  tooClose.length,
  "separation failures of",
  apart.length,
  tooClose
    .map((x) => x.theme + " " + x.pair + " " + x.d.toFixed(3) + "<" + x.need)
    .join(", "),
);
console.log(
  "closest accent pairs",
  pairs
    .sort((a, b) => a.d - b.d)
    .slice(0, 4)
    .map((p) => p.th + " " + p.pair + " " + p.d)
    .join(", "),
);

// The preview page is generated too, so it can never show old numbers.
const swatch = (name) =>
  `<i style="background:var(--${name})" title="${name}"></i>`;
const themeBlock = (
  t,
) => `<section class="theme"${t === "light" ? ' data-theme="light"' : ""}>
<h2>${t === "dark" ? "Dark theme" : "Light theme"}</h2>
<div class="roles">${Object.keys(themes[t])
  .map((k) => `<div>${swatch(k)}${k}</div>`)
  .join("")}</div>
<p>Body text <span class="soft">· secondary text ·</span> <span class="acc">accent text</span> <button>Primary action</button></p>
<div class="chips">${Object.values(accents)
  .map(
    (a) =>
      `<div class="chip" style="color:var(--role-${a.name})"><i></i><b>${a.name}</b><small>${css(a[t])} ${hex(a[t])}</small></div>`,
  )
  .join("")}</div>
<table><tr><th>Pair</th><th>Use</th><th>WCAG</th><th>APCA</th><th>Need</th></tr>${rows
  .filter((r) => r.theme === t)
  .map(
    (r) =>
      `<tr><td>${r.what}</td><td>${r.kind}</td><td>${r.wcag}</td><td>${r.apca}</td><td>${r.need}${r.ok ? "" : " FAIL"}</td></tr>`,
  )
  .join("")}</table>
</section>`;
fs.writeFileSync(
  here + "/colour.html",
  `<!doctype html>
<html lang="en">
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>暗码 · Colour system</title>
<link rel="stylesheet" href="tokens.css" />
<style>
  * { box-sizing:border-box; }
  body { margin:0; background:var(--green-950); color:var(--cream-100); font:15px/1.5 system-ui,sans-serif; padding:20px 16px 48px; }
  main { max-width:900px; margin:auto; }
  h1 { font:600 22px Georgia,serif; margin:0 0 4px; }
  h2 { font:600 17px system-ui; margin:0 0 12px; }
  main > p { color:var(--sage-300); max-width:62ch; margin:0 0 18px; }
  .ramp { display:grid; grid-template-columns:64px repeat(11,1fr); align-items:center; margin-bottom:6px; font-size:13px; }
  .ramp i { height:44px; }
  .theme { background:var(--bg); color:var(--ink); border:1px solid var(--edge); border-radius:14px; padding:18px; margin-top:16px; }
  .roles { display:flex; flex-wrap:wrap; gap:10px 16px; font-size:13px; color:var(--soft); margin-bottom:14px; }
  .roles div { display:flex; align-items:center; gap:6px; }
  .roles i { width:22px; height:22px; border-radius:6px; border:1px solid var(--line); }
  .soft { color:var(--soft); } .acc { color:var(--accent); font-weight:600; }
  .theme button { font:600 14px system-ui; min-height:44px; padding:0 16px; margin-left:8px; border:0; border-radius:8px; background:var(--primary); color:var(--on-primary); }
  .chips { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:8px; margin:14px 0; }
  .chip { background:var(--panel); border-radius:10px; padding:10px 12px; display:grid; grid-template-columns:auto 1fr; column-gap:10px; align-items:center; }
  .chip i { grid-row:span 2; width:28px; height:28px; border-radius:50%; background:currentColor; }
  .chip b { color:var(--ink); } .chip small { color:var(--soft); font-size:11px; }
  table { width:100%; border-collapse:collapse; font-size:13px; font-variant-numeric:tabular-nums; }
  th, td { text-align:left; padding:6px 8px 6px 0; border-top:1px solid var(--edge); }
  th { color:var(--soft); font-weight:500; }
  @media (max-width:640px) { .chips { grid-template-columns:repeat(2,minmax(0,1fr)); } th:nth-child(2), td:nth-child(2) { display:none; } }
</style>
<main>
<h1>Colour system</h1>
<p>Generated by build-colour.mjs. ${rows.length} contrast pairs and ${apart.length} separation checks, including simulated red-green colour blindness. ${rows.filter((r) => !r.ok).length + tooClose.length} failing.</p>
${Object.entries(ramps)
  .map(
    ([n, r]) =>
      `<div class="ramp"><b>${n}</b>${Object.keys(r)
        .map(
          (k) =>
            `<i style="background:var(--${n}-${k})" title="${n}-${k}"></i>`,
        )
        .join("")}</div>`,
  )
  .join("\n")}
${themeBlock("dark")}
${themeBlock("light")}
</main>
</html>
`,
);

if (rows.some((r) => !r.ok) || tooClose.length) process.exitCode = 1;
