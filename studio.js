const studio = new URLSearchParams(location.search).get("studio");
function gauge(n, initial = all.length / letters.length, style = 0) {
  const pct = Math.max(
    0,
    Math.round(1000 * (1 - Math.log(n) / Math.log(initial))) / 10,
  );
  return (
    '<div class="gauge g' +
    style +
    '" style="--fill:' +
    pct +
    "%;--tone:" +
    (n === 1
      ? "var(--good)"
      : pct >= 75
        ? "var(--accent)"
        : pct >= 50
          ? "#42a798"
          : "var(--soft)") +
    '"><i></i></div>'
  );
}
function boardDemo() {
  $("home").hidden = true;
  $("board").hidden = false;
  $("historyBtn").onclick = () => location.assign(location.pathname);
  $("historyBtn").textContent = en ? "Home" : "首页";
  $("gear").onclick = () => {
    switchLang();
    boardDemo();
  };
  $("gear").textContent = en ? "中" : "EN";
  $("gear").setAttribute("aria-label", en ? "中文" : "English");
  $("badge").textContent = "ANMA";
  $("board").setAttribute("translate", "no");
  $("board").innerHTML =
    '<nav class="studioNav">' +
    [
      ["meter", "进度槽", "Progress"],
      ["motion", "情报", "Reveal"],
      ["card", "分享卡", "Cards"],
    ]
      .map(
        ([key, z, e]) =>
          '<a href="?studio=' +
          key +
          '" class="' +
          (studio === key ? "active" : "") +
          '">' +
          (en ? e : z) +
          "</a>",
      )
      .join("") +
    "</nav><section id=sandbox></section>";
  if (studio === "card") {
    $("sandbox").innerHTML =
      "<p>" +
      (en
        ? "Sample · Six roles, three editions"
        : "样张 · 六种身份，三种版本") +
      "</p>" +
      B(en ? "Open dossier" : "打开档案", "openDossier(true)", "gold");
    openDossier(true);
  } else if (studio === "meter") meterDemo();
  else motionDemo();
}
let meterStep = 2;
const counts = [120, 96, 24, 6, 12, 3, 2, 1];
function meterDemo() {
  $("sandbox").innerHTML =
    "<h2>" +
    (en ? "Deduction" : "推理进度") +
    "</h2>" +
    [
      ["连续", "Continuous"],
      ["分段", "Segmented"],
      ["极简", "Minimal"],
    ]
      .map(
        ([z, e], j) =>
          '<div class="meterRow"><b>' +
          (en ? e : z) +
          "</b><div><span></span>" +
          gauge(120, 120, j) +
          "</div></div>",
      )
      .join("") +
    '<input type=range min=0 max=7 value="' +
    meterStep +
    '" aria-label="' +
    (en ? "Scenario" : "局面") +
    '" oninput="setMeter(+this.value)"><p id=meterHint></p>' +
    row(
      B(en ? "Back" : "上一步", "setMeter((meterStep+7)%8)") +
        B(en ? "Next" : "下一步", "setMeter((meterStep+1)%8)", "gold"),
    );
  setMeter(meterStep);
}
function setMeter(step) {
  meterStep = step;
  const n = counts[step];
  $("sandbox").querySelector("input").value = step;
  document.querySelectorAll(".meterRow").forEach((el) => {
    const temp = document.createElement("div");
    temp.innerHTML = gauge(n, 120);
    const st = temp.firstChild.style;
    el.querySelector(".gauge").style.cssText = st.cssText;
    el.querySelector("span").textContent =
      (en ? n + " left" : "剩 " + n + " 种") +
      "  ·  " +
      st.getPropertyValue("--fill");
  });
  $("meterHint").textContent =
    step === 4
      ? en
        ? "Mask · Possibilities increased from 6 to 12."
        : "面具出现 · 候选从 6 种回到 12 种。"
      : n === 1
        ? en
          ? "Only one solution remains."
          : "已锁定唯一解。"
        : en
          ? "Move the slider to compare the same position."
          : "拖动滑块，对比同一局面的三种样式。";
}
let lastScene = 0;
function motionDemo() {
  const scenes = en
    ? [
        "Hit",
        "Excluded",
        "Shared",
        "Betrayed",
        "Intercept",
        "Two leaks",
        "Mask",
        "Solved",
        "Betray",
        "Both betray",
      ]
    : [
        "查验命中",
        "查验排除",
        "双方合作",
        "遭遇背叛",
        "截获情报",
        "双重截获",
        "面具",
        "唯一解",
        "主动背叛",
        "双方背叛",
      ];
  $("sandbox").innerHTML =
    '<div class=bar><select id=scenes onchange="runScene(this.selectedIndex)">' +
    scenes.map((x) => "<option>" + x + "</option>").join("") +
    "</select>" +
    B(en ? "Replay" : "重播", "runScene(lastScene)") +
    "</div><div id=stageDemo></div>";
  $("scenes").selectedIndex = lastScene;
  runScene(lastScene);
}
function runScene(j) {
  lastScene = j;
  mode(3);
  const names = en
    ? ["You", "Mai", "Luo", "Yu", "Andy"]
    : ["你", "小麦", "阿洛", "小雨", "安迪"];
  const facts = [
    [[1, "C", 1]],
    [[4, "E", 0]],
    [
      [4, "E", 0],
      [2, "F", 0],
    ],
    [],
    [[2, "D", 1]],
    [
      [2, "D", 1],
      [4, "F", 1],
    ],
    [],
    [[1, "C", 1]],
    [[4, "E", 0]],
    [],
  ][j];
  const before = all.filter(
    (s) =>
      s[0] === "B" &&
      (j !== 7 || ["BCDEF", "BDCEF"].includes(s)) &&
      (j !== 6 || s[3] === "E"),
  );
  const after =
    j === 6
      ? [...new Set(before.flatMap((s) => [s, flip(s, 3)]))]
      : before.filter((s) => facts.every((f) => match(s, f)));
  const cell = (set, a, x) =>
    set.every((s) => s[a] === x)
      ? "✓"
      : set.every((s) => s[a] !== x)
        ? "×"
        : "·";
  $("scenes").selectedIndex = j;
  const label = $("scenes").options[j].text;
  const intro = [
    ["", ""],
    ["", ""],
    ["合作 · 合作", "Share · Share"],
    ["合作 · 背叛", "Share · Betray"],
    ["", ""],
    ["", ""],
    ["小雨抽到了面具", "Yu drew the Mask"],
    ["真相已锁定", "Solution found"],
    ["背叛 · 合作", "Betray · Share"],
    ["身份已泄露", "Identity leaked"],
  ][j][+en];
  $("stageDemo").innerHTML =
    '<div class="bar"><small>' +
    (en ? "Round 4" : "第 4 轮") +
    "</small><div id=sampleMeter>" +
    before.length +
    " → " +
    after.length +
    gauge(before.length, 120) +
    "</div></div><table><tr><th></th>" +
    letters.map((x) => "<th>" + x + "</th>").join("") +
    "</tr>" +
    seats
      .map(
        (a) =>
          "<tr><th>" +
          names[a] +
          "</th>" +
          letters
            .map((x) => {
              const z = cell(after, a, x),
                direct = facts.some((f) => f[0] === a && f[1] === x);
              return (
                '<td class="' +
                (z === cell(before, a, x)
                  ? ""
                  : direct
                    ? "direct"
                    : "cascade") +
                (z === "✓" ? " y" : z === "×" ? " n" : "") +
                '">' +
                (j === 6 && a === 3 && x === "E" ? "◷" : z) +
                "</td>"
              );
            })
            .join("") +
          "</tr>",
      )
      .join("") +
    "</table><aside role=status><small>" +
    label +
    "</small><strong>" +
    [
      intro,
      ...facts.map(
        ([a, x, yes]) => names[a] + (yes ? " = " : " ≠ ") + alias(x) + " " + x,
      ),
    ]
      .filter(Boolean)
      .join("<br>") +
    "</strong></aside>";
  const notice = $("stageDemo").querySelector("aside").cloneNode(true);
  notice.removeAttribute("role");
  notice.setAttribute("aria-hidden", "true");
  notice.className = "fly";
  $("stageDemo").append(notice);
  setTimeout(() => notice.remove(), 1600);
  const el = $("sampleMeter").lastChild,
    tmp = document.createElement("div");
  tmp.innerHTML = gauge(after.length, 120);
  requestAnimationFrame(() =>
    requestAnimationFrame(
      () => (el.style.cssText = tmp.firstChild.style.cssText),
    ),
  );
}
if (!roomId && !demoChoice && ["meter", "motion", "card"].includes(studio))
  boardDemo();
