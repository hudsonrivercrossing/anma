// Table lab: three takes on "a table you can touch", one mock state.
// A design exploration only. It shares nothing with the game engine.

const ROLES = ["A", "B", "C", "D", "E", "F"];
const ROLE = {
  A: { zh: "信天翁", token: "albatross" },
  B: { zh: "黑熊", token: "bear" },
  C: { zh: "乌鸦", token: "crow" },
  D: { zh: "白鹿", token: "deer" },
  E: { zh: "苍鹰", token: "eagle" },
  F: { zh: "赤狐", token: "fox" },
};
// Seats are fractions of the stage: you at the bottom, the rest around the edge.
const PLAYERS = [
  { name: "你", x: 0.5, y: 0.92, me: true },
  { name: "阿杰", x: 0.15, y: 0.7, whisper: "betray" },
  { name: "Mia", x: 0.2, y: 0.09, whisper: "coop" },
  { name: "老陈", x: 0.8, y: 0.09, whisper: "coop" },
  { name: "Zoe", x: 0.85, y: 0.7, whisper: "betray" },
];
const TRUTH = ["E", "F", "B", "A", "D"]; // the crow is unclaimed
const SCENES = {
  mid: { "1-F": "yes", "2-C": "no", "3-D": "no", "4-B": "no" },
  early: {},
};
const HINTS = {
  web: "每条还可能的线都画出来。点线查验，点牌只看它的线，点人密谈。<br><small>Every open link is drawn. Tap a line to check, a card to isolate it, a player to whisper.</small>",
  focus:
    "平时只画已知的线。点牌，它的线才出现，点线上的 ? 查验。按住人看他的线，拖到牌上也能查验。点人密谈。<br><small>Only known links stay. Tap a card to fan out its links; hold or drag from a player.</small>",
  deal: "没有线。把牌拖到人身上查验，或先点牌再点人。每个人名下是他还可能的身份。点人密谈。<br><small>No lines. Drag a card onto a player to check. Tap a player to whisper.</small>",
};

const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (id) => document.getElementById(id);
const stage = $("stage");
const linesEl = $("lines");
const nodesEl = $("nodes");

const state = {
  take: "web",
  scene: "mid",
  facts: {},
  focusCard: null,
  peek: null,
  lift: null,
  flash: null,
  count: 0,
};
let know = []; // know[p][r] is "yes", "no" or "open"
let drawn = []; // tappable lines from the last draw
let size = { w: 0, h: 0 };

// ---------- deduction ----------

function assignments() {
  const out = [];
  const walk = (p, used, cur) => {
    if (p === PLAYERS.length) return out.push(cur.slice());
    for (const r of ROLES) {
      if (used.has(r)) continue;
      const fact = state.facts[p + "-" + r];
      if (fact === "no") continue;
      if (ROLES.some((o) => o !== r && state.facts[p + "-" + o] === "yes")) continue;
      used.add(r);
      cur.push(r);
      walk(p + 1, used, cur);
      cur.pop();
      used.delete(r);
    }
  };
  walk(0, new Set(), []);
  return out;
}

function deduce() {
  const all = assignments();
  state.count = all.length;
  know = PLAYERS.map((_, p) => {
    const row = {};
    for (const r of ROLES) {
      const n = all.filter((a) => a[p] === r).length;
      row[r] = n === all.length ? "yes" : n === 0 ? "no" : "open";
    }
    return row;
  });
}

const holder = (r) => PLAYERS.findIndex((_, p) => know[p][r] === "yes");
const nobody = (r) => PLAYERS.every((_, p) => know[p][r] === "no");
const roleOf = (p) => ROLES.find((r) => know[p][r] === "yes");
const openRoles = (p) => ROLES.filter((r) => know[p][r] === "open");
const colour = (r) => "--c:var(--role-" + ROLE[r].token + ")";

// ---------- geometry ----------

function measure() {
  const w = stage.clientWidth;
  const top = stage.getBoundingClientRect().top + scrollY;
  const h = Math.round(Math.max(330, Math.min(innerHeight - top - 84, w * 1.3)));
  stage.style.height = h + "px";
  stage.classList.toggle("narrow", w < 350);
  size = { w, h };
  linesEl.setAttribute("viewBox", "0 0 " + w + " " + h);
}

function seatAt(p) {
  const half = state.take === "deal" ? 48 : 40;
  const x = Math.max(half + 3, Math.min(size.w - half - 3, PLAYERS[p].x * size.w));
  return { x, y: PLAYERS[p].y * size.h };
}

function cardAt(r) {
  const i = ROLES.indexOf(r);
  const cx = size.w / 2;
  const cy = size.h * 0.42;
  const narrow = size.w < 350;
  if (state.take === "deal") {
    const dx = (narrow ? 46 : 52) + 10;
    const dy = (narrow ? 60 : 66) + 10;
    return { x: cx + ((i % 3) - 1) * dx, y: cy + (i < 3 ? -0.5 : 0.5) * dy };
  }
  const rad = Math.min(size.w * 0.235, 96);
  const a = ((-90 + i * 60) * Math.PI) / 180;
  return { x: cx + Math.cos(a) * rad, y: cy + Math.sin(a) * rad * 1.08 };
}

// ---------- drawing ----------

function line(a, b, cls, style, unit) {
  return (
    '<line class="ln ' + cls + '" style="' + style + '"' + (unit ? ' pathLength="1"' : "") +
    ' x1="' + a.x.toFixed(1) + '" y1="' + a.y.toFixed(1) + '" x2="' + b.x.toFixed(1) + '" y2="' + b.y.toFixed(1) + '"/>'
  );
}

function drawLines() {
  const { take, focusCard, peek, flash } = state;
  let html = "";
  drawn = [];
  if (take === "deal") {
    linesEl.innerHTML = "";
    return;
  }
  PLAYERS.forEach((_, p) => {
    for (const r of ROLES) {
      const k = know[p][r];
      const fact = state.facts[p + "-" + r];
      const a = seatAt(p);
      const b = cardAt(r);
      const hit = flash && flash.p === p && flash.r === r ? " hit" : "";
      const dim = focusCard && focusCard !== r ? " dim" : "";
      if (k === "yes") {
        html += line(a, b, "yes" + hit + dim, colour(r), !!hit);
      } else if (fact === "no") {
        // Only a "no" you were told is drawn. Ones that merely follow are not.
        const mx = a.x + (b.x - a.x) * 0.36;
        const my = a.y + (b.y - a.y) * 0.36;
        html +=
          line(a, b, "no" + hit + dim, "") +
          '<g class="mark' + hit + dim + '" transform="translate(' + mx.toFixed(1) + " " + my.toFixed(1) + ')">' +
          '<circle r="7"/><path d="M-3-3 3 3M3-3-3 3"/></g>';
      } else if (k === "open") {
        const shown = take === "web" || focusCard === r || peek === p;
        if (!shown) continue;
        const loud = focusCard === r || peek === p;
        const grow = take === "focus" && !state.keepLines;
        html += line(a, b, "open" + (loud ? " loud" : "") + dim + (grow ? " grow" : ""), colour(r), grow);
        if (!focusCard || focusCard === r) drawn.push({ p, r, a, b });
      }
    }
  });
  html += '<line class="ln rubber" id="rubber" visibility="hidden"/>';
  linesEl.innerHTML = html;
}

function seatHtml(p) {
  const pl = PLAYERS[p];
  const at = seatAt(p);
  const role = roleOf(p);
  const flash = state.flash;
  let inner = '<span class="who">';
  if (role) {
    const pop = flash && flash.p === p && flash.res ? " pop" : "";
    inner += animal(role, false).replace('class="animal"', 'class="animal' + pop + '" style="' + colour(role) + '"');
  }
  inner += pl.name + "</span>";
  if (!role) {
    if (state.take === "deal") {
      inner += '<span class="strip">';
      for (const r of ROLES) {
        const out = know[p][r] === "no";
        const struck = out && flash && flash.p === p && flash.r === r ? " struck" : "";
        inner += animal(r, false).replace(
          'class="animal"',
          'class="animal' + (out ? " out" : "") + struck + '" style="' + colour(r) + '"',
        );
      }
      inner += "</span>";
    } else {
      inner += '<span class="left">' + openRoles(p).length + " 种可能</span>";
    }
  } else if (!pl.me) {
    inner += '<span class="left">' + ROLE[role].zh + "</span>";
  }
  const label = pl.name + (role ? "，" + ROLE[role].zh : "，还有 " + openRoles(p).length + " 种可能");
  return (
    '<button type="button" class="seat' + (pl.me ? " me" : "") + '" data-p="' + p + '" aria-label="' + label +
    '" style="left:' + at.x + "px;top:" + at.y + 'px">' + inner + "</button>"
  );
}

function cardHtml(r) {
  const at = cardAt(r);
  const pos = "left:" + at.x + "px;top:" + at.y + "px;";
  const held = holder(r);
  if (state.take === "deal" && held >= 0) return '<div class="slot" style="' + pos + '"></div>';
  const none = nobody(r);
  const cls =
    "card" +
    (state.focusCard === r ? " focus" : "") +
    (state.lift === r ? " lift" : "") +
    (held >= 0 ? " settled" : "") +
    (none ? " nobody" : "");
  return (
    '<button type="button" class="' + cls + '" data-r="' + r + '" style="' + pos + colour(r) + '" aria-label="' +
    ROLE[r].zh + (none ? "，无人持有" : "") + '">' + animal(r, true) + "<span>" + (none ? "无人" : ROLE[r].zh) + "</span></button>"
  );
}

function knobsHtml() {
  if (state.take !== "focus" || !state.focusCard) return "";
  const r = state.focusCard;
  const b = cardAt(r);
  return PLAYERS.map((pl, p) => {
    if (know[p][r] !== "open") return "";
    const a = seatAt(p);
    const x = b.x + (a.x - b.x) * 0.58;
    const y = b.y + (a.y - b.y) * 0.58;
    return (
      '<button type="button" class="knob" data-p="' + p + '" data-r="' + r + '" style="left:' + x + "px;top:" + y + "px;" +
      colour(r) + '" aria-label="查验 ' + pl.name + " 是不是" + ROLE[r].zh + '"><i>?</i></button>'
    );
  }).join("");
}

function drawGrid() {
  const flash = state.flash;
  let html = "<table><thead><tr><th></th>";
  for (const r of ROLES) html += '<th style="' + colour(r) + '" aria-label="' + ROLE[r].zh + '">' + animal(r, false) + "</th>";
  html += "</tr></thead><tbody>";
  PLAYERS.forEach((pl, p) => {
    html += "<tr><th>" + pl.name + "</th>";
    for (const r of ROLES) {
      const k = know[p][r];
      const hit = flash && flash.p === p && flash.r === r ? " hit" : "";
      const glyph = k === "yes" ? "✓" : k === "no" ? "✕" : "·";
      const say = k === "yes" ? "是" : k === "no" ? "不是" : "未知";
      html +=
        '<td><button type="button" class="' + k + hit + '" data-p="' + p + '" data-r="' + r + '" aria-label="' +
        pl.name + " " + ROLE[r].zh + " " + say + '">' + glyph + "</button></td>";
    }
    html += "</tr>";
  });
  $("grid").innerHTML = html + "</tbody></table>";
}

let lastCount = null;
function drawCount() {
  const n = state.count;
  const bump = lastCount !== null && lastCount !== n ? ' class="bump"' : "";
  lastCount = n;
  $("count").innerHTML =
    n === 1
      ? "只剩<b" + bump + ">1</b>种，可以破案 <small>Ready to solve</small>"
      : "剩余可能<b" + bump + ">" + n + "</b>种 <small>left</small>";
}

function render() {
  deduce();
  if (state.focusCard && !PLAYERS.some((_, p) => know[p][state.focusCard] === "open") && state.take === "focus")
    state.focusCard = null;
  if (state.lift && holder(state.lift) >= 0) state.lift = null;
  stage.className = "stage " + state.take + (size.w < 350 ? " narrow" : "");
  drawLines();
  nodesEl.innerHTML = ROLES.map(cardHtml).join("") + PLAYERS.map((_, p) => seatHtml(p)).join("") + knobsHtml();
  drawGrid();
  drawCount();
  $("hint").innerHTML = HINTS[state.take];
  state.flash = null;
  state.keepLines = false;
}

function say(text, tone) {
  const el = $("status");
  el.textContent = text;
  el.className = "status" + (tone ? " " + tone : "");
}

// ---------- actions ----------

function check(p, r) {
  if (know[p][r] !== "open") {
    say(PLAYERS[p].name + (know[p][r] === "yes" ? " 是 " : " 不是 ") + ROLE[r].zh + "。这个已经知道了。");
    return null;
  }
  const res = TRUTH[p] === r;
  state.facts[p + "-" + r] = res ? "yes" : "no";
  state.flash = { p, r, res };
  state.keepLines = true;
  say(PLAYERS[p].name + (res ? " 是 " : " 不是 ") + ROLE[r].zh + "。", res ? "yes" : "no");
  return res;
}

function reset() {
  state.facts = Object.assign({ "0-E": "yes" }, SCENES[state.scene]);
  state.focusCard = state.peek = state.lift = state.flash = null;
  lastCount = null;
  say("");
  render();
}

let whisperWith = null;
let returnFocus = null;
function openWhisper(p) {
  if (PLAYERS[p].me) return say("这是你自己。");
  whisperWith = p;
  returnFocus = document.activeElement;
  $("sheetTitle").innerHTML = "与 " + PLAYERS[p].name + " 密谈 <small>Whisper</small>";
  $("sheetBody").textContent = "你们各自暗中选一次。合作交换真线索，背叛给出假线索。";
  $("choices").hidden = false;
  $("sheetClose").innerHTML = "取消 <small>Cancel</small>";
  $("scrim").hidden = false;
  $("choices").querySelector("button").focus();
}

function closeWhisper() {
  $("scrim").hidden = true;
  whisperWith = null;
  if (returnFocus && document.contains(returnFocus)) returnFocus.focus();
}

function whisper(mine) {
  const p = whisperWith;
  const name = PLAYERS[p].name;
  const theirs = PLAYERS[p].whisper;
  let clue = "";
  if (theirs === "coop") {
    // A cooperating partner gives one true "no" about someone else.
    for (let q = 1; q < PLAYERS.length && !clue; q++) {
      if (q === p) continue;
      const r = openRoles(q).find((x) => x !== TRUTH[q]);
      if (!r) continue;
      state.facts[q + "-" + r] = "no";
      state.flash = { p: q, r, res: false };
      clue = PLAYERS[q].name + "不是" + ROLE[r].zh;
    }
  }
  let text;
  if (theirs === "coop" && !clue) text = name + " 没有新线索可给。";
  else if (mine === "coop" && theirs === "coop") text = "你们交换了线索。" + name + " 说：" + clue + "。已记下。";
  else if (mine === "betray" && theirs === "coop") text = name + " 说了实话：" + clue + "。你没有。";
  else if (mine === "coop") text = "你说了实话。" + name + " 没有。那条线索不作数。";
  else text = "你们互相骗了对方。谁也没多知道什么。";
  $("sheetBody").textContent = text;
  $("choices").hidden = true;
  $("sheetClose").innerHTML = "知道了 <small>OK</small>";
  $("sheetClose").focus();
  say(clue ? clue + "。" : "", clue ? "no" : "");
  render();
}

// ---------- pointer ----------

function nearestLine(x, y) {
  let best = null;
  let bestD = 20;
  for (const l of drawn) {
    const vx = l.b.x - l.a.x;
    const vy = l.b.y - l.a.y;
    const t = Math.max(0, Math.min(1, ((x - l.a.x) * vx + (y - l.a.y) * vy) / (vx * vx + vy * vy)));
    const d = Math.hypot(x - l.a.x - t * vx, y - l.a.y - t * vy);
    if (d < bestD) {
      bestD = d;
      best = l;
    }
  }
  return best;
}

function nearest(points, x, y, reach) {
  let best = -1;
  let bestD = reach;
  points.forEach((pt, i) => {
    if (!pt) return;
    const d = Math.hypot(pt.x - x, pt.y - y);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  });
  return best;
}

const local = (e) => {
  const box = stage.getBoundingClientRect();
  return { x: e.clientX - box.left, y: e.clientY - box.top };
};

let drag = null;
let swallowClick = false;

stage.addEventListener("pointerdown", (e) => {
  if (e.button) return;
  swallowClick = false;
  const card = e.target.closest(".card");
  const seat = e.target.closest(".seat");
  const at = local(e);
  if (state.take === "deal" && card) {
    drag = { kind: "card", r: card.dataset.r, el: card, from: at, moved: false, id: e.pointerId };
  } else if (state.take === "focus" && seat && !PLAYERS[+seat.dataset.p].me) {
    const p = +seat.dataset.p;
    drag = { kind: "seat", p, el: seat, from: at, moved: false, id: e.pointerId };
    state.peek = p;
    state.focusCard = null;
    nodesEl.querySelectorAll(".knob").forEach((k) => k.remove());
    nodesEl.querySelectorAll(".card.focus").forEach((c) => c.classList.remove("focus"));
    drawLines();
  }
});

stage.addEventListener("pointermove", (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const at = local(e);
  const dx = at.x - drag.from.x;
  const dy = at.y - drag.from.y;
  if (!drag.moved) {
    if (Math.hypot(dx, dy) < 7) return;
    drag.moved = true;
    drag.el.setPointerCapture(drag.id);
    if (drag.kind === "card") {
      drag.el.classList.add("dragging");
      nodesEl.querySelectorAll(".seat").forEach((s) => {
        const p = +s.dataset.p;
        s.classList.add(know[p][drag.r] === "open" ? "can" : "cant");
      });
    }
  }
  if (drag.kind === "card") {
    drag.el.style.transform = "translate(calc(-50% + " + dx + "px), calc(-50% + " + dy + "px)) scale(1.08)";
    const p = nearest(PLAYERS.map((_, i) => seatAt(i)), at.x, at.y, 56);
    nodesEl.querySelectorAll(".seat").forEach((s) => s.classList.toggle("near", +s.dataset.p === p));
  } else {
    const a = seatAt(drag.p);
    const rubber = $("rubber");
    rubber.setAttribute("x1", a.x);
    rubber.setAttribute("y1", a.y);
    rubber.setAttribute("x2", at.x);
    rubber.setAttribute("y2", at.y);
    rubber.setAttribute("visibility", "visible");
    const i = nearest(ROLES.map(cardAt), at.x, at.y, 44);
    nodesEl.querySelectorAll(".card").forEach((c) => c.classList.toggle("target", c.dataset.r === ROLES[i]));
  }
});

function endDrag(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag;
  drag = null;
  const at = local(e);
  if (d.kind === "seat") {
    state.peek = null;
    if (d.moved) {
      swallowClick = true;
      const i = e.type === "pointerup" ? nearest(ROLES.map(cardAt), at.x, at.y, 44) : -1;
      if (i >= 0) check(d.p, ROLES[i]);
      render();
    } else {
      // A tap: keep the nodes so the click still lands on the seat.
      drawLines();
    }
    return;
  }
  if (!d.moved) return; // a tap: the click handler lifts the card
  swallowClick = true;
  const p = e.type === "pointerup" ? nearest(PLAYERS.map((_, i) => seatAt(i)), at.x, at.y, 56) : -1;
  const res = p >= 0 ? check(p, d.r) : null;
  const wait = reduced ? 0 : res === true ? 240 : 340;
  d.el.classList.remove("dragging");
  d.el.style.transition = "transform " + wait + "ms cubic-bezier(0.22, 1, 0.36, 1), opacity " + wait + "ms";
  if (res === true) {
    const s = seatAt(p);
    const c = cardAt(d.r);
    d.el.style.transform = "translate(calc(-50% + " + (s.x - c.x) + "px), calc(-50% + " + (s.y - c.y) + "px)) scale(0.3)";
    d.el.style.opacity = "0.2";
  } else {
    d.el.style.transform = "";
    if (res === false) d.el.classList.add("shake");
  }
  state.lift = null;
  setTimeout(render, wait);
}
stage.addEventListener("pointerup", endDrag);
stage.addEventListener("pointercancel", endDrag);

stage.addEventListener("click", (e) => {
  if (swallowClick) {
    swallowClick = false;
    return;
  }
  const knob = e.target.closest(".knob");
  const card = e.target.closest(".card");
  const seat = e.target.closest(".seat");
  if (knob) {
    check(+knob.dataset.p, knob.dataset.r);
    return render();
  }
  if (seat) {
    const p = +seat.dataset.p;
    if (state.take === "deal" && state.lift) {
      check(p, state.lift);
      state.lift = null;
      return render();
    }
    return openWhisper(p);
  }
  if (card) {
    const r = card.dataset.r;
    if (state.take === "deal") state.lift = state.lift === r ? null : r;
    else state.focusCard = state.focusCard === r ? null : r;
    return render();
  }
  const at = local(e);
  const l = nearestLine(at.x, at.y);
  if (l) check(l.p, l.r);
  else if (state.focusCard || state.lift) state.focusCard = state.lift = null;
  else return;
  render();
});

// ---------- chrome ----------

function pick(groupId, attr, key) {
  $(groupId).addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    state[key] = b.dataset[attr];
    $(groupId).querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    state.focusCard = state.peek = state.lift = null;
    if (key === "scene") reset();
    else render();
  });
}
pick("takes", "take", "take");
pick("scenes", "scene", "scene");

$("reset").addEventListener("click", reset);
$("theme").addEventListener("click", () => {
  const light = document.documentElement.dataset.theme !== "light";
  if (light) document.documentElement.dataset.theme = "light";
  else delete document.documentElement.dataset.theme;
  $("theme").innerHTML = light ? "深色 <small>Dark</small>" : "浅色 <small>Light</small>";
});
$("gridToggle").addEventListener("click", () => {
  const on = $("grid").hidden;
  $("grid").hidden = !on;
  $("gridToggle").setAttribute("aria-pressed", String(on));
  if (on && !reduced) $("grid").scrollIntoView({ behavior: "smooth", block: "nearest" });
});
$("grid").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  check(+b.dataset.p, b.dataset.r);
  render();
});
$("choices").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (b) whisper(b.dataset.choice);
});
$("sheetClose").addEventListener("click", closeWhisper);
$("scrim").addEventListener("click", (e) => {
  if (e.target === $("scrim")) closeWhisper();
});
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("scrim").hidden) closeWhisper();
});
addEventListener("resize", () => {
  measure();
  render();
});

measure();
reset();
