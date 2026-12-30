// Lab page. Two ideas on mock results: the table's titles read out one at a
// time on the results page, and one card with the whole table on it.
let en = false,
  tall = false,
  game = 0,
  shown = 0,
  timer = 0,
  auto = false;
const $ = (id) => document.getElementById(id);
const t = (zh, eng) => (en ? eng : zh);
const roleWords = {
  A: ["信天翁", "Albatross"],
  B: ["黑熊", "Bear"],
  C: ["乌鸦", "Raven"],
  D: ["白鹿", "Deer"],
  E: ["苍鹰", "Eagle"],
  F: ["赤狐", "Fox"],
};
// Two mock games. Titles and reasons use the game's own wording.
const games = [
  {
    round: 7,
    unclaimed: "D",
    seats: [
      {
        name: ["你", "You"],
        role: "F",
        rank: 1,
        win: true,
        title: ["明白人", "Only One Awake"],
        why: [
          "第 7 轮锁定唯一答案，抢先破案。",
          "Locked the only answer in round 7 and solved it first.",
        ],
      },
      {
        name: ["麦克斯", "Max"],
        role: "B",
        rank: 2,
        title: ["话到嘴边", "Knew It, Said Nothing"],
        why: [
          "已经知道答案，只差轮到他。",
          "Had the answer. Never got the turn.",
        ],
      },
      {
        name: ["艾瑞丝", "Iris"],
        role: "A",
        rank: 3,
        title: ["体面人", "Lies for Sport"],
        why: [
          "背叛了 3 次，3 次都得手。",
          "Betrayed three times. It worked three times.",
        ],
      },
      {
        name: ["里奥", "Leo"],
        role: "C",
        rank: 4,
        title: ["厚道人", "Fooled Again"],
        why: [
          "伸出橄榄枝，被背叛了 3 次。",
          "Offered to cooperate. Betrayed three times.",
        ],
      },
      {
        name: ["科尔", "Cole"],
        role: "E",
        rank: 5,
        title: ["错得理直气壮", "Confidently Wrong"],
        why: ["破案两次，两次都错。", "Solved it twice. Wrong both times."],
      },
    ],
  },
  {
    round: 5,
    unclaimed: "A",
    seats: [
      {
        name: ["里奥", "Leo"],
        role: "E",
        rank: 1,
        win: true,
        title: ["歪打正着", "Winged It"],
        why: [
          "还剩 4 种可能时猜中了。",
          "Guessed with four possibilities left. Right.",
        ],
      },
      {
        name: ["你", "You"],
        role: "D",
        rank: 2,
        title: ["一查一个准", "Never Misses"],
        why: ["查验 4 次，命中 3 次。", "Four checks, three hits."],
      },
      {
        name: ["科尔", "Cole"],
        role: "B",
        rank: 3,
        title: ["谁也信不过", "Trusts Nobody"],
        why: ["拒绝了每一次密谈。", "Turned down every whisper."],
      },
      {
        name: ["麦克斯", "Max"],
        role: "F",
        rank: 4,
        title: ["改头换面", "New Me"],
        why: ["抽到面具，盲换了身份。", "Drew the Mask and swapped blind."],
      },
      {
        name: ["艾瑞丝", "Iris"],
        role: "C",
        rank: 5,
        title: ["看热闹的", "Participation Award"],
        why: ["全程在场。", "Was present throughout."],
      },
    ],
  },
];
// Read out from last place up; the winner comes last.
const order = () => [...games[game].seats].sort((a, b) => b.rank - a.rank);
function emblemCanvas(role, size, color) {
  const c = document.createElement("canvas");
  c.width = c.height = size * 2;
  drawEmblem(c.getContext("2d"), role, size, size, size * 2, color);
  return c;
}
function seg(id, options, current, pick) {
  $(id).innerHTML = "";
  options.forEach(([label, value]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.setAttribute("aria-pressed", String(value === current));
    b.onclick = () => pick(value);
    $(id).append(b);
  });
}
function drawStage() {
  const list = order(),
    done = shown >= list.length,
    stage = $("stage");
  stage.innerHTML =
    "<h3>" +
    (done
      ? t("就这些。", "That is everyone.")
      : shown
        ? t("还有 ", "") + (list.length - shown) + t(" 位", " to go")
        : t("到站了。", "End of the line.")) +
    '</h3><p class="sub">' +
    (done
      ? t("没人认领的是", "Nobody claimed the ") +
        roleWords[games[game].unclaimed][+en] +
        t("。", ".")
      : shown
        ? ""
        : t("从最后一名念起。", "Read from the bottom up.")) +
    '</p><ol class="seats"></ol><div class="foot"></div>';
  const ol = stage.querySelector("ol");
  // Seats sit in finishing order, so the list fills from the bottom.
  [...games[game].seats]
    .sort((a, b) => a.rank - b.rank)
    .forEach((s) => {
      const n = list.indexOf(s),
        li = document.createElement("li");
      li.className =
        "seat" +
        (n >= shown ? " sealed" : "") +
        (n === shown - 1 ? " now" : "") +
        (s.win && n < shown ? " winner" : "");
      li.append(
        emblemCanvas(
          s.role,
          44,
          n < shown ? palette.dark.roles[s.role] : "#4d877d",
        ),
      );
      const mid = document.createElement("div");
      mid.innerHTML =
        '<span class="who"><b>' +
        s.name[+en] +
        "</b>" +
        (n < shown ? " · " + roleWords[s.role][+en] : "") +
        '</span><span class="title">' +
        s.title[+en] +
        '</span><span class="why">' +
        s.why[+en] +
        "</span>";
      const rank = document.createElement("span");
      rank.className = "rank";
      rank.textContent = "#" + s.rank;
      li.append(mid, rank);
      ol.append(li);
    });
  const next = document.createElement("button");
  next.type = "button";
  next.className = "btn gold";
  next.style.width = "100%";
  next.textContent = done
    ? t("看全桌合影", "See the table card")
    : shown
      ? t("下一位", "Next")
      : t("念头衔", "Read the titles");
  next.onclick = () => {
    if (done)
      return $("card").scrollIntoView({ behavior: "smooth", block: "center" });
    step();
  };
  stage.querySelector(".foot").append(next);
}
function step() {
  clearTimeout(timer);
  if (shown < order().length) shown++;
  drawStage();
  if (auto && shown < order().length) timer = setTimeout(step, 1900);
}
// The card: paper, five rows, one line of footer. Same ink as the other cards.
function drawCard() {
  const c = $("card"),
    h = tall ? 1920 : 1350,
    g = games[game];
  c.height = h;
  const x = c.getContext("2d");
  const ink = "#112623",
    soft = "#294d47",
    line = "#c3b795";
  const sans =
      '"PingFang SC","Noto Sans SC","Microsoft YaHei",system-ui,sans-serif',
    display = en
      ? '"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif'
      : sans;
  x.fillStyle = "#efe8d4";
  x.fillRect(0, 0, 1080, h);
  x.strokeStyle = line;
  x.lineWidth = 2;
  x.strokeRect(32, 32, 1016, h - 64);
  x.fillStyle = soft;
  x.font = "500 30px " + sans;
  x.textBaseline = "alphabetic";
  x.fillText(t("全桌", "THE TABLE"), 76, 112);
  x.textAlign = "right";
  x.fillText(
    t("第 " + g.round + " 轮到站", "Arrived in round " + g.round),
    1004,
    112,
  );
  x.textAlign = "left";
  x.fillStyle = ink;
  x.fillRect(76, 140, 928, 3);
  const top = tall ? 330 : 200,
    rowH = tall ? 250 : 178;
  [...g.seats]
    .sort((a, b) => a.rank - b.rank)
    .forEach((s, n) => {
      const y = top + n * rowH,
        mid = y + rowH / 2;
      if (n) {
        x.fillStyle = line;
        x.fillRect(76, y, 928, 2);
      }
      // The stamp: the role's own ink on a round of paper.
      x.fillStyle = "#e1d3af";
      x.beginPath();
      x.arc(146, mid, 62, 0, 7);
      x.fill();
      drawEmblem(x, s.role, 146, mid, 92, palette.light.roles[s.role]);
      x.fillStyle = soft;
      x.font = "500 30px " + sans;
      x.fillText(s.name[+en] + " · " + roleWords[s.role][+en], 240, mid - 26);
      x.fillStyle = ink;
      x.font = "600 " + (en ? 54 : 56) + "px " + display;
      let title = s.title[+en];
      while (x.measureText(title).width > 640 && title.length > 4)
        title = title.slice(0, -2) + "…";
      x.fillText(title, 240, mid + 38);
      x.textAlign = "right";
      x.fillStyle = s.win ? ink : soft;
      x.font = (s.win ? "600" : "500") + " 34px " + sans;
      x.fillText(s.win ? t("破案", "Solved") : "#" + s.rank, 1004, mid + 12);
      x.textAlign = "left";
    });
  const foot = h - 150;
  x.fillStyle = ink;
  x.fillRect(76, foot - 40, 928, 3);
  // The mark: one face-down card.
  x.save();
  x.translate(76, foot - 6);
  x.scale(1.1, 1.1);
  x.fill(
    new Path2D(
      "M21 7H43Q48 7 48 12V52Q48 57 43 57H21Q16 57 16 52V12Q16 7 21 7ZM32 20 41 32 32 44 23 32Z",
    ),
    "evenodd",
  );
  x.restore();
  x.font = "600 30px " + sans;
  x.fillText(
    t("暗码", "ANMA") +
      "  /  " +
      t("没人认领的是", "Unclaimed: ") +
      roleWords[g.unclaimed][+en],
    150,
    foot + 22,
  );
  x.fillStyle = soft;
  x.font = "400 26px " + sans;
  x.fillText(
    t(
      "五名特工，六个代号。别信任何人。",
      "Five agents. Six codenames. Trust no one.",
    ),
    150,
    foot + 62,
  );
  // Where the QR code goes on the real card.
  x.strokeStyle = line;
  x.setLineDash([8, 8]);
  x.strokeRect(894, foot - 14, 110, 110);
  x.setLineDash([]);
  x.fillStyle = soft;
  x.font = "400 20px " + sans;
  x.textAlign = "center";
  x.fillText("QR", 949, foot + 48);
  x.textAlign = "left";
  $("save").href = c.toDataURL("image/png");
}
function draw() {
  document.documentElement.lang = en ? "en" : "zh-Hans";
  $("pageTitle").textContent = t(
    "全桌合影与当众揭晓",
    "Table card and titles read out",
  );
  $("lede").textContent = t(
    "样稿，不是游戏代码。数据是写死的两局；头衔和理由用的是游戏里现成的说法。",
    "A mock, not game code. Two fixed games; titles and reasons use the game's own wording.",
  );
  $("h1").textContent = t(
    "一、当众揭晓头衔",
    "1 · Titles read out at the table",
  );
  $("ask1").textContent = t(
    "结果页先不出个人卡。从最后一名念到第一名，一次一位，每人一个头衔和一句理由。这块屏幕是给全桌看的。",
    "Before the personal cards. From last place to first, one seat at a time, a title and a reason each. This screen is for the whole table.",
  );
  $("h2").textContent = t("二、全桌合影卡", "2 · One card for the table");
  $("ask2").textContent = t(
    "五个人的徽记和头衔在一张图上，适合发群里。和个人卡同一种纸、同一种墨。",
    "Five emblems and five titles on one picture, for the group chat. Same paper and ink as the personal cards.",
  );
  $("h3").textContent = t("要你判断的", "For you to judge");
  $("notes").innerHTML = [
    t(
      "揭晓放在“到站”之后、个人卡之前，会让进入个人卡多 5 次点击。也可以做成可跳过，或只在联机时出现。",
      "The reveal sits after the final reveal and before the personal cards: five more taps. It could be skippable, or online only.",
    ),
    t(
      "联机时每个人手机上同时走到同一位，需要服务器带一个“念到第几位”的状态；样稿里没有这部分。",
      "Online, every phone would need to step together, which means the server carrying a counter. Not in this mock.",
    ),
    t(
      "头衔里有不好听的（“错得理直气壮”）。当众念出来是乐趣，也可能让人不舒服，要靠试玩看。",
      "Some titles sting. Read aloud that is the fun, or it is not. Playtests will tell.",
    ),
    t(
      "合影卡上显示了每个人的真实身份和名次；个人卡现在是不显示别人的。",
      "The table card shows everyone's role and rank. The personal cards do not show other players today.",
    ),
    t("二维码的位置是占位框。", "The QR code is a placeholder box."),
  ]
    .map((s) => "<li>" + s + "</li>")
    .join("");
  $("replay").textContent = t("重新揭晓", "Start over");
  $("auto").textContent = t("自动念", "Auto");
  $("save").textContent = t("保存这张图", "Save this picture");
  seg(
    "langSeg",
    [
      ["中文", false],
      ["English", true],
    ],
    en,
    (v) => ((en = v), draw()),
  );
  seg(
    "gameSeg",
    [
      [t("第一局", "Game 1"), 0],
      [t("第二局", "Game 2"), 1],
    ],
    game,
    (v) => ((game = v), (shown = 0), clearTimeout(timer), draw()),
  );
  seg(
    "ratioSeg",
    [
      ["4:5", false],
      ["9:16", true],
    ],
    tall,
    (v) => ((tall = v), draw()),
  );
  drawStage();
  drawCard();
}
$("replay").onclick = () => {
  clearTimeout(timer);
  shown = 0;
  drawStage();
};
$("auto").onclick = () => {
  auto = !auto;
  $("auto").setAttribute("aria-pressed", String(auto));
  clearTimeout(timer);
  if (auto) step();
};
draw();
