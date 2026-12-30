// Shared stage for comparing ways to show in-game information.
// Every variant gets the same phone, the same events, in the same order.
//
// A variant is registered with:
//   registerVariant({
//     key, name: [zh, en], by, why: [zh, en],
//     mount(ctx),            // once per reset; draw the empty state
//     onEvent(evt, ctx),     // an event arrives
//   })
// ctx = { info, overlay, phone, t(zh, en), reduced(), animal(letter), past }
//   info    — the region between the notebook and the action dock; yours.
//   overlay — covers the whole phone, for anything that floats; yours.
//   past    — events delivered before this one, oldest first.
// evt = { n, round, kind, tone, own, head:[zh,en], body:[zh,en]|null, why:[zh,en]|null }
//   kind: check | whisper | leak | mask | milestone | miss
//   tone: good | bad | alert | plain        own: did it happen to this player
const variants = [];
function registerVariant(v) {
  variants.push(v);
}
const A = (x) => (typeof animal === "function" ? animal(x) : "");
const EVENTS = [
  {
    round: 1,
    kind: "check",
    tone: "plain",
    own: true,
    head: [
      "里奥不是" + A("B") + "黑熊。",
      "Leo is not the " + A("B") + "Bear.",
    ],
    body: null,
    why: null,
  },
  {
    round: 2,
    kind: "whisper",
    tone: "bad",
    own: true,
    head: ["麦克斯背叛了你。", "Max betrayed you."],
    body: [
      "没有收到线索。送出：里奥 ≠ 黑熊",
      "No clue received. Sent: Leo ≠ Bear",
    ],
    why: ["你合作，他背叛。", "You cooperated. He betrayed."],
  },
  {
    round: 2,
    kind: "mask",
    tone: "alert",
    own: false,
    head: ["艾瑞丝抽到了面具。", "Iris drew the Mask."],
    body: ["2 条旧线索需要重新确认。", "2 earlier clues need rechecking."],
    why: null,
  },
  {
    round: 3,
    kind: "check",
    tone: "good",
    own: true,
    head: ["科尔就是" + A("F") + "赤狐。", "Cole is the " + A("F") + "Fox."],
    body: ["120 → 还剩 24 种可能", "120 → 24 possibilities left"],
    why: null,
  },
  {
    round: 3,
    kind: "leak",
    tone: "good",
    own: true,
    head: [
      "截获：麦克斯是" + A("D") + "白鹿。",
      "Intercepted: Max is the " + A("D") + "Deer.",
    ],
    body: null,
    why: [
      "艾瑞丝和麦克斯密谈破裂，互相背叛，身份泄露给了你。",
      "Iris and Max both betrayed. A role leaked to you.",
    ],
  },
  {
    round: 4,
    kind: "whisper",
    tone: "good",
    own: true,
    head: [
      "里奥不是" + A("C") + "乌鸦。",
      "Leo is not the " + A("C") + "Crow.",
    ],
    body: [
      "已知 0 · 新 1 · 送出：科尔 = 赤狐",
      "0 known · 1 new · Sent: Cole = Fox",
    ],
    why: ["你合作，他也合作。", "You both cooperated."],
  },
  {
    round: 4,
    kind: "milestone",
    tone: "alert",
    own: true,
    head: ["只剩 2 种可能。", "Two possibilities left."],
    body: null,
    why: null,
  },
  {
    round: 5,
    kind: "miss",
    tone: "plain",
    own: false,
    head: ["麦克斯破案失败。", "Max guessed wrong."],
    body: ["他下一轮不能破案。", "He cannot solve next round."],
    why: null,
  },
];
let lang = "zh",
  less = false,
  step = 0,
  stages = [];
const t = (zh, en) => (lang === "zh" ? zh : en);
function build() {
  const row = document.getElementById("phones");
  row.innerHTML = "";
  stages = variants.map((v) => {
    const unit = document.createElement("section");
    unit.className = "unit";
    unit.innerHTML =
      "<h2>" +
      t(v.name[0], v.name[1]) +
      '</h2><div class="by">' +
      v.by +
      '</div><p class="why">' +
      t(v.why[0], v.why[1]) +
      "</p>" +
      '<div class="phone"><div class="status"><span>' +
      t("第 <b class=r>1</b> 轮", "Round <b class=r>1</b>") +
      "</span><span>" +
      t("剩 <b class=k>120</b> 种", "<b class=k>120</b> left") +
      "</span></div>" +
      '<div class="grid">' +
      ["", "A", "B", "C", "D", "E", "F"]
        .map((x) => '<span class="h">' + (x ? A(x) : "") + "</span>")
        .join("") +
      [
        t("你", "You"),
        t("麦克斯", "Max"),
        t("艾瑞丝", "Iris"),
        t("里奥", "Leo"),
        t("科尔", "Cole"),
      ]
        .map(
          (p, j) =>
            '<span class="h">' +
            p +
            "</span>" +
            [0, 1, 2, 3, 4, 5]
              .map((c) =>
                j === 0
                  ? c === 4
                    ? '<span class="y">✓</span>'
                    : '<span class="n">×</span>'
                  : "<span>·</span>",
              )
              .join(""),
        )
        .join("") +
      '</div><div class="info"></div><div class="dockbar"><i>' +
      t("查验", "Check") +
      "</i><i>" +
      t("密谈", "Whisper") +
      "</i><i>" +
      t("破案", "Solve") +
      '</i></div><div class="overlay"></div></div>';
    row.append(unit);
    const phone = unit.querySelector(".phone");
    const ctx = {
      info: phone.querySelector(".info"),
      overlay: phone.querySelector(".overlay"),
      phone,
      t,
      reduced: () =>
        less || matchMedia("(prefers-reduced-motion: reduce)").matches,
      animal: A,
      past: [],
    };
    try {
      v.mount?.(ctx);
    } catch (e) {
      ctx.info.textContent = "mount failed: " + e.message;
    }
    return { v, ctx, phone };
  });
  document.getElementById("count").textContent = step + " / " + EVENTS.length;
}
function next() {
  if (step >= EVENTS.length) return;
  const evt = { ...EVENTS[step], n: step + 1 };
  step++;
  const left = [120, 96, 96, 24, 12, 6, 2, 2][step - 1];
  for (const s of stages) {
    s.phone.querySelector(".r").textContent = evt.round;
    s.phone.querySelector(".k").textContent = left;
    try {
      s.v.onEvent(evt, s.ctx);
    } catch (e) {
      console.error(s.v.key, e);
    }
    s.ctx.past.push(evt);
  }
  document.getElementById("count").textContent = step + " / " + EVENTS.length;
}
function reset() {
  step = 0;
  build();
}
addEventListener("DOMContentLoaded", () => {
  document.getElementById("next").onclick = next;
  document.getElementById("reset").onclick = reset;
  document.getElementById("lang").onclick = (e) => {
    lang = lang === "zh" ? "en" : "zh";
    e.currentTarget.textContent = lang === "zh" ? "English" : "中文";
    reset();
  };
  document.getElementById("motion").onclick = (e) => {
    less = !less;
    e.currentTarget.setAttribute("aria-pressed", less);
  };
  document.getElementById("theme").onclick = () => {
    const r = document.documentElement;
    r.dataset.theme = r.dataset.theme === "light" ? "dark" : "light";
  };
  build();
});
