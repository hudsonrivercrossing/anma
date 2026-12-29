// Candidate emblems and marks, for choosing. Nothing here ships until a
// direction is picked and copied into ../emblems.js.
// Each emblem sits on a 64 grid:
//   solid  filled shape            cut   transparent cut-outs
//   gap    one stroked gap         limbs filled strokes (antlers)
//   line   monoline strokes only (direction C)
const names = {
  A: ["信天翁", "Albatross"],
  B: ["黑熊", "Bear"],
  C: ["乌鸦", "Crow"],
  D: ["白鹿", "Deer"],
  E: ["苍鹰", "Eagle"],
  F: ["赤狐", "Fox"],
};
const sets = [
  {
    key: "A",
    title: "A · Seal",
    note: "The current family, corrected. Curved solids with small cut-outs. The eagle is in profile so its hooked beak is in the outline, the crow has a heavy bill, the albatross banks on long straight wings, and the bear has no eyes so it cannot look cute or cross.",
    cap: "round",
    emblems: {
      A: {
        solid:
          "M22.9 20.3 27.6 22.1 32.2 26.3 42.8 14.6 64.8 8.6 48.6 20.7 38.0 32.9 40.6 38.6 42.8 43.5 40.5 45.3 36.3 42.0 31.4 38.0 17.0 45.4 1.4 58.1 12.5 38.4 26.4 30.9 23.5 25.4Z",
        gap: "M38.5 17.6 44.8 26.4M16.4 34.8 23.5 43.1",
        gw: 2.2,
      },
      B: {
        solid:
          "M32 14C46 14 57 22 57 35C57 49 46 59 32 59C18 59 7 49 7 35C7 22 18 14 32 14ZM13 9a6.5 6.5 0 1 1 -.01 0ZM51 9a6.5 6.5 0 1 1 -.01 0Z",
        cut: "M24 43Q32 37.5 40 43Q40.5 52 32 53.5Q23.5 52 24 43ZM28 43.5 32 49 36 43.5Z",
        gap: "",
      },
      C: {
        solid:
          "M58 24 46 15.5C43 9.5 36 7.5 30 10 24 12.5 22 19 21 25 12 32 6 43 3 57L22 51 24 60H33L32 50C42 45 47 38 47 31 52 29.5 56 27 58 24Z",
        cut: "M33.5 15 41 17.5Q38 21 34.5 19.5Z",
        gap: "M48 33C37 32 24 41 9 55",
        gw: 2.6,
      },
      D: {
        solid:
          "M32 61Q25.5 57 24 48C22.5 42 20 38 20 33L7 24Q15 21 22 26Q32 22.5 42 26Q49 21 57 24L44 33C44 38 41.5 42 40 48Q38.5 57 32 61Z",
        cut: "M23 32 30 34.5Q28 38 24.5 36.5ZM41 32 34 34.5Q36 38 39.5 36.5ZM29 54H35L32 58Z",
        gap: "",
        limbs:
          "M26 24C24 16 18 12 13 3M22 14 11 12M24.5 19 16 20M38 24C40 16 46 12 51 3M42 14 53 12M39.5 19 48 20",
        lw: 4.3,
      },
      E: {
        solid:
          "M9 60C7.5 51 8 44 10 38L14.5 39.5 11.5 32C13 26 15.5 21 19 17C25 11 33 9 41 10L50 12 53 17C57 17.5 60 20 61.5 24C62.5 29 61 33 58.5 37C58 33 56.5 30.5 53 29.5L47 30C46 34 45 37 43 40L46 49 39 46.5 41 60Z",
        cut: "M37 16.5 49 17.5Q46 22.5 40 21Z",
        gap: "M52.5 14Q50 22 52.5 30",
        gw: 2.2,
      },
      F: {
        solid:
          "M11 4C17 9 22 14 26 19Q32 17 38 19C42 14 47 9 53 4 56 13 56 21 54 28L58 36C50 42 42 48 37 56Q32 63 27 56C22 48 14 42 6 36L10 28C8 21 8 13 11 4Z",
        cut: "M16 29.5 28 32.5Q24 38 18 34.5ZM48 29.5 36 32.5Q40 38 46 34.5ZM29 54H35L32 58Z",
        gap: "M5 38Q23 38 32 51Q41 38 59 38",
        gw: 2.6,
      },
    },
  },
  {
    key: "B",
    title: "B · Facet",
    note: "Straight edges only, like cut paper. No eyes and no expression. The silhouette does all the work, and one cut or gap marks the feature that names the animal.",
    cap: "butt",
    emblems: {
      A: {
        solid:
          "M0 31 18 21 30 25 32 19 34 25 46 21 64 31 46 27 36 30 32 44 28 30 18 27Z",
        gap: "M52 19 51 31M12 19 13 31",
        gw: 2.4,
      },
      B: {
        solid:
          "M9 5H23L27 13H37L41 5H55L60 17 55 25 59 39 47 59H17L5 39 9 25 4 17Z",
        cut: "M24 39H40L44 47 32 55 20 47Z",
        gap: "",
      },
      C: {
        solid:
          "M63 22 44 15 37 7 27 10 22 25 2 58 24 51 26 61H34L33 50 45 43 48 30 46 25Z",
        gap: "M47 31 8 55",
        gw: 3,
      },
      D: {
        solid: "M32 62 22 41 23 32 6 29 24 25H40L58 29 41 32 42 41Z",
        cut: "M32 57 28 50H36Z",
        gap: "",
        limbs: "M26 25 19 5M22 14 10 9M38 25 45 5M42 14 54 9",
        lw: 4.4,
      },
      E: {
        solid: "M3 14 32 7 61 14 52 28 42 35 32 61 22 35 12 28Z",
        gap: "M10 21 32 31 54 21",
        gw: 3.2,
      },
      F: {
        solid: "M9 4 25 20H39L55 4 57 30 32 61 7 30Z",
        cut: "M32 57 23 43H41Z",
        gap: "",
      },
    },
  },
  {
    key: "C",
    title: "C · Line",
    note: "One even line weight and nothing filled. Each animal is reduced to the single feature that names it. The lightest of the three and the furthest from a cartoon.",
    cap: "round",
    emblems: {
      A: { line: "M3 31Q18 19 32 29Q46 19 61 31M32 20V46", sw: 5 },
      B: {
        line: "M32 17a21 21 0 1 1 -.01 0ZM17 23A8 8 0 1 1 26 14M47 23A8 8 0 1 0 38 14M27 40H37L32 46Z",
        sw: 5,
      },
      C: {
        line: "M60 22 44 17C40 8 28 8 25 19L22 27Q10 38 5 56L25 50Q42 46 46 29L44 24ZM28 50V59",
        sw: 5,
      },
      D: {
        line: "M32 59 23 34H41ZM26 27C25 18 19 13 15 5M21 14 10 10M38 27C39 18 45 13 49 5M43 14 54 10",
        sw: 5,
      },
      E: {
        line: "M6 21Q32 8 58 21M21 29Q32 36 43 29L32 57Z",
        sw: 5,
      },
      F: {
        line: "M24 27 11 7 9 33 32 58 55 33 53 7 40 27Z",
        sw: 5,
      },
    },
  },
];
// Eagle studies for the Seal family. One will replace the eagle in set A.
const eagles = [
  {
    title: "E1 · Brow and beak",
    note: "Front view. A heavy head with the beak drawn as its own shape down the centre.",
    e: {
      solid:
        "M32 6C47 6 58 12 58 24C58 33 52 40 44 44L40 46 32 62 24 46 20 44C12 40 6 33 6 24C6 12 17 6 32 6Z",
      cut: "M11 23 27 28Q24 34 17 32Q12 30 11 23ZM53 23 37 28Q40 34 47 32Q52 30 53 23Z",
      gap: "M25 33Q30 44 32 57Q34 44 39 33",
      gw: 2.6,
    },
  },
  {
    title: "E2 · Profile (now in set A)",
    note: "Side view. The hooked beak is in the outline, so it reads at any size. Departs from the front view in BRAND.md.",
    e: {
      solid:
        "M8 60C6 42 9 24 20 13C28 6 40 5 47 11L51 16C56 16 61 19 63 25C64 31 62 36 59 41C58 36 56 33 52 32L46 33C45 37 44 40 42 43L45 51 38 49 40 60Z",
      cut: "M35 17 47 19.5Q44 25 38 23.5Z",
      gap: "M50.5 15Q47.5 24 50.5 32.5",
      gw: 2.4,
    },
  },
  {
    title: "E3 · Head and shoulders",
    note: "Front view with the shoulders in. A smaller head on a body reads as a bird, and the beak is cut out of the face.",
    e: {
      solid:
        "M32 5C41 5 47 11 47 20C47 25 45 29 43 32C52 36 58 44 60 58H4C6 44 12 36 21 32C19 29 17 25 17 20C17 11 23 5 32 5Z",
      cut: "M20.5 16 29.5 19.5Q27.5 24 23 22.5ZM43.5 16 34.5 19.5Q36.5 24 41 22.5ZM32 19C35 21 36.3 24 35.6 28L32 36 28.4 28C27.7 24 29 21 32 19Z",
      gap: "",
    },
  },
];
const marks = [
  {
    title: "1 · One face down",
    note: "Six cards as flat blocks. Five face up, one turned over.",
    svg: [0, 1, 2, 3, 4, 5]
      .map((n) => {
        const x = 9 + (n % 3) * 16.5,
          y = 11 + Math.floor(n / 3) * 22;
        return n === 4
          ? `<rect x="${x + 1.4}" y="${y + 1.4}" width="10.2" height="17.2" rx="2" fill="none" stroke="currentColor" stroke-width="2.8"/>`
          : `<rect x="${x}" y="${y}" width="13" height="20" rx="2.6" fill="currentColor"/>`;
      })
      .join(""),
  },
  {
    title: "2 · The sixth card",
    note: "One card, face down. The fan is gone and only the card that matters stays.",
    svg: `<path fill="currentColor" fill-rule="evenodd" d="M21 7H43Q48 7 48 12V52Q48 57 43 57H21Q16 57 16 52V12Q16 7 21 7ZM32 20 41 32 32 44 23 32Z"/>`,
  },
  {
    title: "3 · Five and one",
    note: "Six dots. Five filled, one empty. The rule of the game and nothing else.",
    svg: [0, 1, 2, 3, 4, 5]
      .map((n) => {
        const a = (n * Math.PI) / 3 - Math.PI / 2,
          x = 32 + 19 * Math.cos(a),
          y = 32 + 19 * Math.sin(a);
        return n === 0
          ? `<circle cx="${x}" cy="${y}" r="5.6" fill="none" stroke="currentColor" stroke-width="2.8"/>`
          : `<circle cx="${x}" cy="${y}" r="7" fill="currentColor"/>`;
      })
      .join(""),
  },
  {
    title: "4 · The diamond",
    note: "The card back's diamond on its own, with one facet missing.",
    svg: `<path fill="currentColor" d="M32 6 50 32 32 58 14 32Z"/><path fill="var(--tile,#112623)" d="M32 32 50 32 32 58Z" opacity=".001"/><path fill="var(--tile,#112623)" d="M33.4 33.4H46.6L33.4 52.4Z"/>`,
  },
];

let serial = 0;
function draw(set, k, size) {
  const e = set.emblems[k],
    cap = set.cap,
    join = cap === "butt" ? "miter" : "round";
  const open = `<svg data-k="${k}" viewBox="0 0 64 64" width="${size}" height="${size}" role="img" aria-label="${names[k][1]}">`;
  if (e.line)
    return (
      open +
      `<path d="${e.line}" fill="none" stroke="currentColor" stroke-width="${size < 28 ? e.sw + 1.5 : e.sw}" stroke-linecap="${cap}" stroke-linejoin="${join}"/></svg>`
    );
  const limbs = e.limbs
    ? `<path d="${e.limbs}" fill="none" stroke="currentColor" stroke-width="${size < 28 ? e.lw + 1 : e.lw}" stroke-linecap="${cap}" stroke-linejoin="${join}"/>`
    : "";
  // Below 28 pixels only the silhouette is drawn.
  if (size < 28)
    return (
      open + `<path fill="currentColor" d="${e.solid}"/>` + limbs + "</svg>"
    );
  const id = "o" + serial++;
  return (
    open +
    `<mask id="${id}"><rect width="64" height="64" fill="#fff"/>${e.cut ? `<path d="${e.cut}"/>` : ""}${e.gap ? `<path d="${e.gap}" fill="none" stroke="#000" stroke-width="${e.gw}" stroke-linecap="${cap}" stroke-linejoin="${join}"/>` : ""}</mask><g mask="url(#${id})"><path fill="currentColor" d="${e.solid}"/>${limbs}</g></svg>`
  );
}
const keys = Object.keys(names);
const accent = {
  A: "albatross",
  B: "bear",
  C: "crow",
  D: "deer",
  E: "eagle",
  F: "fox",
};
document.getElementById("emblemSets").innerHTML = sets
  .map(
    (set) => `<section>
  <div class="head"><h2>${set.title}</h2></div><p>${set.note}</p>
  <div class="six">${keys.map((k) => `<div>${draw(set, k, 104)}<small>${names[k][0]} ${names[k][1]}</small></div>`).join("")}</div>
  ${[20, 32, 44].map((n) => `<div class="row"><span>${n} px</span>${keys.map((k) => draw(set, k, n)).join("")}</div>`).join("")}
  <div class="cells">${keys.map((k) => `<div>${draw(set, k, 20)}${k}</div>`).join("")}</div>
  <div class="cards">${keys.map((k) => `<div class="card" style="background:var(--role-${accent[k]})">${draw(set, k, 120)}</div>`).join("")}</div>
</section>`,
  )
  .join("");
const eagleSet = (v) => ({ cap: "round", emblems: { E: v.e } });
document
  .getElementById("emblemSets")
  .insertAdjacentHTML(
    "afterbegin",
    `<section><div class="head"><h2>Eagle studies for A · Seal</h2></div><p>Three ways to make the eagle read as an eagle. Each is shown at 104, 44, 32 and 20 pixels and on its card.</p><div class="marks" style="grid-template-columns:repeat(3,minmax(0,1fr))">${eagles
      .map(
        (v) =>
          `<div class="mark">${draw(eagleSet(v), "E", 104)}<div class="sizes">${[44, 32, 20].map((n) => draw(eagleSet(v), "E", n)).join("")}</div><div class="card" style="background:var(--role-eagle);max-width:150px;margin:10px auto 0">${draw(eagleSet(v), "E", 120)}</div><b>${v.title}</b><small>${v.note}</small></div>`,
      )
      .join("")}</div></section>`,
  );
const markSvg = (m, size) =>
  `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">${m.svg}</svg>`;
document.getElementById("marks").innerHTML = marks
  .map(
    (m) =>
      `<div class="mark"><div class="tile">${markSvg(m, 100)}</div><div class="sizes" style="--tile:var(--panel)">${[64, 32, 16].map((n) => markSvg(m, n)).join("")}</div><b>${m.title}</b><small>${m.note}</small></div>`,
  )
  .join("");
const toggle = (id, fn) => {
  const b = document.getElementById(id);
  b.onclick = () => {
    const on = b.getAttribute("aria-pressed") !== "true";
    b.setAttribute("aria-pressed", on);
    fn(on);
  };
};
toggle(
  "theme",
  (on) => (document.documentElement.dataset.theme = on ? "light" : ""),
);
toggle("tint", (on) => document.body.classList.toggle("tint", on));
