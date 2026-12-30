// The home screen shows the rule: six roles, five held, one unclaimed. A tap
// moves the face-down card to another role.
function flipHome(button) {
  const before = button.dataset.down;
  let down;
  do down = "ABCDEF"[Math.floor(Math.random() * 6)];
  while (down === before);
  button.dataset.down = down;
  button.innerHTML = [..."ABCDEF"]
    .map((x) =>
      x === down
        ? '<i class="down">' + brandMark(64) + "</i>"
        : "<i>" + animal(x, true) + "</i>",
    )
    .join("");
}
function personalRole() {
  const code = T[v],
    history = P[v].log.filter((x) => /　(已盲换 |保留 )/.test(x));
  popup(
    en ? "My role" : "我的身份",
    '<div class="roleFile" data-role="' +
      code +
      '">' +
      animal(code, true) +
      "<h2>" +
      code +
      " · " +
      roleCode(code) +
      "</h2>" +
      (history.length
        ? history.map((x) => intel(x)).join("<br>")
        : pairText("本局未换身份", "No role change")) +
      "</div>",
    "personalRole",
  );
}
const publicURL = "https://hudsonrivercrossing.github.io/anma/";
let portrait,
  tall = false;
function openDossier(sample = false, story = false) {
  const me = sample
    ? { title: "独行侠", rank: 2, progress: 71, left: 4 }
    : finalState.rows.find((a) => a.j === (live ? v : 0));
  portrait = {
    ...me,
    role: sample ? "F" : T[me.j],
    round: sample ? 7 : r,
    sample,
    story,
    scene: 0,
    choices: sample ? scenesByEvent : storyOptions(P[me.j].log),
  };
  // Outside the sample, the sheet shares the one stamp this game showed.
  if (!sample && typeof stampPick !== "undefined")
    portrait.scene = Math.max(
      0,
      portrait.choices.findIndex((s) => s[1][0] === stampPick.title),
    );
  popup(
    en ? "Share" : "分享",
    '<div id="printroom" translate=no></div>',
    "dossier",
  );
  paintDossier();
}
function paintDossier() {
  const d = portrait;
  const t = (a, b) => (en ? b : a);
  const root = $("printroom"),
    y = $("pop").scrollTop,
    expanded = root.querySelector("details")?.open;
  const key = root.contains(document.activeElement)
    ? document.activeElement.getAttribute("onclick")
    : null;
  const ratio = B(tall ? "9:16 ⇄" : "4:5 ⇄", "tall=!tall;paintDossier()");
  root.innerHTML =
    '<canvas id="print" width=1080 height=' +
    (tall ? 1920 : 1350) +
    "></canvas>" +
    row(
      (d.story && d.sample && d.choices.length > 1
        ? B(
            t("换个片段", "Next scene"),
            "portrait.scene=(portrait.scene+1)%portrait.choices.length;paintDossier()",
          )
        : "") + B(t("保存图片", "Save PNG"), "savePrint()"),
    ) +
    B(t("分享", "Share"), "sharePrint()", "gold nativeShare", true) +
    "<div id=printStatus role=status></div><details " +
    (expanded ? "open" : "") +
    "><summary>" +
    t("自定义卡片", "Customize card") +
    "</summary>" +
    row(
      B(
        t("本局故事", "Story"),
        "portrait.story=true;paintDossier()",
        d.story ? "gold" : "",
      ) +
        B(
          t("身份卡", "Role card"),
          "portrait.story=false;paintDossier()",
          d.story ? "" : "gold",
        ),
    ) +
    row(
      ratio +
        (!d.story && d.sample
          ? B(t("换身份", "Role"), "cycleCard()") +
            B(t("换头衔", "Title"), "cycleTitle()")
          : ""),
    ) +
    '<button onclick="copyGame(this)">' +
    t("复制游戏链接", "Copy game link") +
    "</button></details>";
  root
    .querySelectorAll("details .row:nth-of-type(-n+2) button")
    .forEach((b) =>
      b.setAttribute("aria-pressed", String(b.classList.contains("gold"))),
    );
  const restore = Array.from(root.querySelectorAll("button")).find(
    (b) => b.getAttribute("onclick") === key,
  );
  if (key)
    (restore || root.querySelector("summary")).focus({ preventScroll: true });
  $("pop").scrollTop = y;
  const c = $("print");
  drawTicket(c, d, tall);
  prepareShare(c);
}
// The game's mark: one card, face down. One shape and one cut.
const markPath =
  "M21 7H43Q48 7 48 12V52Q48 57 43 57H21Q16 57 16 52V12Q16 7 21 7ZM32 20 41 32 32 44 23 32Z";
function brandMark(size = 32) {
  return (
    '<svg class="brandMark" aria-hidden="true" viewBox="0 0 64 64" width="' +
    size +
    '" height="' +
    size +
    '"><path fill="currentColor" fill-rule="evenodd" d="' +
    markPath +
    '"/></svg>'
  );
}
function drawMark(ctx, x, y, size, ink) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 64, size / 64);
  ctx.fillStyle = ink;
  ctx.fill(new Path2D(markPath), "evenodd");
  ctx.restore();
}
// A motto answers to both the role and what the player did with it. Titles
// earned by an ordinary game fall back to the role's own line.
const roleMotto = {
  A: ["风向变了，我看得见。", "I saw the wind turn."],
  B: ["我等到最后一盏灯熄灭。", "I waited for the last light to fade."],
  C: ["沉默也会泄密。", "Silence gives things away."],
  D: ["我听见了脚步之间的停顿。", "I heard the pause between footsteps."],
  E: ["我在高处，每张桌子都看得见。", "From up here I can see every table."],
  F: ["你猜，我说了几句真话？", "Guess how many true things I said."],
};
// What a title is called on screen. The rules and the room server keep their
// own names for them; these are what a friend would call you afterwards.
const titleLabels = {
  赌神: "歪打正着",
  神探: "明白人",
  一步之遥: "话到嘴边",
  老狐狸: "体面人",
  信任派: "厚道人",
  天选之人: "捡现成的",
  外交家: "有商有量",
  双面间谍: "两面光",
  神枪手: "一查一个准",
  屡败屡战: "错得理直气壮",
  绝不信任: "谁也信不过",
  老好人: "老实人",
  千面人: "改头换面",
  虚晃一枪: "虚张声势",
  独行侠: "特立独行",
  迷雾之中: "一头雾水",
  情报员: "消息灵通",
  调查员: "事必躬亲",
  观察者: "看热闹的",
};
function titleLabel(title) {
  return en ? english(title) : titleLabels[title] || title;
}
const titleMotto = {
  赌神: ["我没看清，但我押对了。", "I wasn’t sure. I was right."],
  天选之人: ["秘密自己走到了我面前。", "The secrets came to me."],
  外交家: ["谈成的每一笔，我都没掺假。", "Every deal I closed was clean."],
  双面间谍: ["真话和假话，我都说得很真。", "I meant it every time."],
  神枪手: ["我很少问错人。", "I rarely ask the wrong person."],
  屡败屡战: ["再给我一站，我就猜对了。", "One more stop and I’d have it."],
  绝不信任: ["这节车厢里，我谁也没信。", "I trusted no one in this carriage."],
  老好人: ["我每次都说了真话。没人道谢。", "Always honest. Nobody thanked me."],
  虚晃一枪: ["面具我看过了，不合适。", "I tried the Mask. Not my size."],
};
const pairedMotto = {
  老狐狸: {
    A: ["我只是顺着风说了几句。", "I only said what the wind wanted."],
    B: ["我看起来不像会骗人，对吧？", "I don’t look like a liar, do I?"],
    C: ["我没说谎，只是没说完。", "I never lied. I just stopped early."],
    D: ["谁会怀疑一头鹿呢？", "Who would suspect a deer?"],
    E: ["我早看清了他们想听什么。", "I saw what they wanted to hear."],
    F: ["我说的每一句，都有人相信。", "Every word I said, someone believed."],
  },
  独行侠: {
    A: ["海上没有可以问路的人。", "There’s no one to ask at sea."],
    B: ["我习惯一个人过冬。", "I winter alone."],
    C: ["我只相信自己看见的。", "I trust what I see for myself."],
    D: ["林子里的路，我自己认得。", "I know my own way through the woods."],
    E: ["高处只站得下一个人。", "There’s room for one up here."],
    F: ["我从来不向别人问路。", "I never ask for directions."],
  },
  信任派: {
    A: ["风骗过我，我还是会起飞。", "The wind lied. I flew anyway."],
    B: [
      "我分出了蜂蜜，换回一只空罐。",
      "I shared my honey. I got the jar back.",
    ],
    C: ["骗过我的人，我都记得。", "I remember everyone who lied to me."],
    D: ["我还是愿意相信下一位。", "I’d still trust the next stranger."],
    E: ["我看见了陷阱，还是走了过去。", "I saw the trap and walked in."],
    F: ["我一说真话，就被骗。", "Whenever I tell the truth, I get robbed."],
  },
  千面人: {
    A: ["我换了航线，没通知任何人。", "I changed course and told no one."],
    B: ["我脱下一身毛，没人认出来。", "I took off the fur. Nobody knew me."],
    C: ["羽毛换了，嗓音没换。", "New feathers. Same voice."],
    D: ["我把角留在了上一站。", "I left my antlers at the last stop."],
    E: ["连我也没看清自己换成了谁。", "Even I didn’t see who I became."],
    F: ["他们记住的，是我上一张脸。", "They remember my last face."],
  },
  神探: {
    A: ["风向变了，我第一个知道。", "The wind turned. I knew first."],
    B: ["我一直醒着，只是没动。", "Awake the whole time. I just didn’t move."],
    C: ["不说话的人，我都听见了。", "I heard everyone who kept quiet."],
    D: [
      "没人防着我，所以我都听见了。",
      "Nobody guarded against me. I heard it all.",
    ],
    E: ["没有一个细节逃得掉。", "Not one detail got away."],
    F: ["骗子最懂骗子。", "It takes one to know one."],
  },
  一步之遥: {
    A: ["我看见了岸，风却停了。", "I saw the shore. The wind dropped."],
    B: ["我醒得晚了一步。", "I woke one move too late."],
    C: ["答案到了嘴边，没来得及叫。", "I had the answer. I never got to caw."],
    D: ["我听见了答案，也听见了到站铃。", "I heard the answer, then the bell."],
    E: ["我看清了一切，除了时间。", "I saw everything but the clock."],
    F: ["答案在手，列车已到站。", "Answer in hand. The train pulled in."],
  },
};
function motto(role, title) {
  return (
    pairedMotto[title]?.[role] ||
    titleMotto[title] ||
    roleMotto[role] || ["末班夜车", "Last Night Train"]
  );
}
// One base palette and the accent of the role the card belongs to. Cards keep
// these colours in both app themes so a shared image always looks the same.
function drawTicket(c, d, tall) {
  const t = (a, b) => (en ? b : a);
  const ctx = c.getContext("2d"),
    h = c.height;
  c.setAttribute("aria-label", alias(d.role) + " · " + titleLabel(d.title));
  const dark = palette.dark,
    light = palette.light;
  const own = dark.roles[d.role] || dark.accent;
  // Score: green table. Story: cream page. Role: the accent itself.
  const [paper, ink, accent] = d.score
    ? [dark.bg, dark.ink, own]
    : d.story
      ? [light.bg, light.ink, light.roles[d.role] || light.accent]
      : [own, palette.deep, palette.deep];
  function rect(x, y, w, h, color = ink) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function textAt(
    str,
    x,
    y,
    size,
    font = "Georgia",
    color = ink,
    align = "center",
    width = 916,
  ) {
    ctx.textAlign = align;
    ctx.fillStyle = color;
    // The same two faces as the screens: a serif for English display type,
    // the device's own sans for Chinese display type and for all labels.
    const reading =
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, system-ui, "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif';
    ctx.font =
      "600 " +
      size +
      "px " +
      (font === "Georgia" && en
        ? '"Iowan Old Style", "Palatino Linotype", Palatino, serif'
        : reading);
    ctx.fillText(str, x, y, width);
  }
  ctx.globalAlpha = 1;
  rect(0, 0, 1080, h, paper);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.7;
  ctx.strokeRect(32, 32, 1016, h - 64);
  ctx.globalAlpha = 1;
  // The role's emblem opens every card. The share button sits top right.
  textAt(
    d.score
      ? t("本局战绩", "SCORE")
      : d.story
        ? t("印章", "STAMP")
        : t("私人档案", "PRIVATE FILE"),
    76,
    112,
    32,
    "Arial",
    ink,
    "left",
  );
  rect(76, 151, 928, 3);
  const k = { ctx, c, h, tall, t, paper, ink, accent, rect, textAt };
  if (d.score) scoreFace(k, d);
  else if (d.story) storyFace(k, d);
  else roleFace(k, d);
  ticketFooter(k, d);
}
// Each face draws the middle of one card. They share the frame, the header and
// the footer, so the three read as one set.
function scoreFace(k, d) {
  const { ctx, c, tall, t, accent, rect, textAt } = k;
  // Same skeleton as the other two cards: the emblem leads, the result is
  // the caption under it.
  drawEmblem(ctx, d.role, 540, tall ? 560 : 388, tall ? 540 : 360, accent);
  textAt(
    d.win
      ? d.left === 1
        ? t("破案", "CASE SOLVED")
        : t("大胆猜中", "BOLD GUESS")
      : t("本局排名", "FINAL RANK"),
    540,
    tall ? 930 : 640,
    40,
    "Arial",
    accent,
  );
  textAt("#" + d.rank, 540, tall ? 1150 : 820, tall ? 230 : 190);
  // Deduction progress as one plain bar.
  const barY = tall ? 1230 : 872;
  ctx.globalAlpha = 0.25;
  rect(290, barY, 500, 8, accent);
  ctx.globalAlpha = 1;
  rect(290, barY, 5 * d.progress, 8, accent);
  textAt(
    t("推理进度", "DEDUCTION") + "  " + d.progress + "%",
    540,
    barY + 62,
    34,
    "Arial",
    accent,
  );
  textAt(
    t("第 " + d.round + " 轮", "Round " + d.round) + "     /     " + d.duration,
    540,
    tall ? 1440 : 1014,
    44,
  );
  textAt(
    d.highlight
      ? t(...d.highlight)
      : d.left === 1
        ? t("锁定唯一答案", "Solved with one answer left")
        : t(
            "从 " + all.length / letters.length + " 种可能缩小到 " + d.left,
            "From " +
              all.length / letters.length +
              " possibilities to " +
              d.left,
          ),
    540,
    tall ? 1540 : 1084,
    37,
    "Arial",
    accent,
  );
  c.setAttribute(
    "aria-label",
    "#" + d.rank + " · " + d.progress + "% · " + d.duration,
  );
}
function storyFace(k, d) {
  const { ctx, c, tall, ink, accent, textAt } = k;
  const scene = d.choices[d.scene];
  const [headline, ...body] = scene[en ? 2 : 1];
  // The tall format gets a larger emblem and type so the page stays full.
  // The scene's own stamp leads the story card. The role only gives the ink.
  drawEmblem(
    ctx,
    storyStamps[scenesByEvent.indexOf(scene)] || d.role,
    540,
    tall ? 640 : 440,
    tall ? 740 : 430,
    accent,
  );
  const top = tall ? 1200 : 783;
  textAt(headline, 540, top, tall ? 104 : 83, "Georgia", ink);
  body.forEach((line, j) =>
    textAt(
      line,
      540,
      top + (tall ? 160 : 97) + j * (tall ? 104 : 74),
      tall ? (en ? 50 : 56) : en ? 42 : 46,
      "Georgia",
      ink,
    ),
  );
  c.setAttribute("aria-label", [headline, ...body].join(" "));
}
function roleFace(k, d) {
  const { ctx, h, tall, t, ink, textAt } = k;
  if (emblems[d.role])
    drawEmblem(ctx, d.role, 540, tall ? 610 : 420, tall ? 680 : 470, ink);
  else textAt(d.role, 540, tall ? 690 : 500, 240);
  const base = h - (tall ? 855 : 597);
  textAt(
    d.role + "   /   " + (en ? alias(d.role).toUpperCase() : alias(d.role)),
    540,
    base,
    41,
    "Arial",
    ink,
  );
  textAt(titleLabel(d.title), 540, base + 128, 103);
  textAt(
    t(...motto(d.role, d.title)),
    540,
    base + (tall ? 285 : 240),
    44,
    "Georgia",
    ink,
  );
}
function ticketFooter(k, d) {
  const { ctx, h, t, paper, ink, accent, rect, textAt } = k;
  rect(76, h - 222, 928, 2);
  drawMark(ctx, 76, h - 190, 92, ink, paper);
  textAt(
    t("暗码   /   扫码入局", "ANMA   /   SCAN TO PLAY"),
    190,
    h - 134,
    34,
    "Arial",
    ink,
    "left",
    640,
  );
  textAt(
    t(
      "五名特工，六个代号。别信任何人。",
      "Five agents. Six codenames. Trust no one.",
    ),
    190,
    h - 82,
    29,
    "Arial",
    ink,
    "left",
    640,
  );
  if (window.drawQR) {
    const qr = document.createElement("canvas");
    // Palette colours keep the code part of the card and still scan at 15:1.
    drawQR(qr, publicURL, {
      width: 154,
      margin: 4,
      color: { dark: palette.deep, light: palette.cream },
    });
    ctx.drawImage(qr, 850, h - 202);
  }
  if (d.sample)
    textAt(t("示例", "SAMPLE"), 980, 222, 30, "Arial", accent, "right");
}
function prepareShare(c) {
  // Prepare the file before the tap to keep native share inside user activation.
  c.toBlob((blob) => {
    if (c !== $("print")) return;
    const button = $("printroom").querySelector(".nativeShare");
    if (blob && typeof File === "function")
      c.shareFile = new File([blob], "ANMA.png", { type: "image/png" });
    button.disabled = false;
  }, "image/png");
}
function cycleCard() {
  portrait.role = "ABCDEF"[("ABCDEF".indexOf(portrait.role) + 1) % 6];
  paintDossier();
}
function cycleTitle() {
  const list = ["独行侠", "老狐狸", "千面人", "外交家", "信任派", "天选之人"];
  portrait.title = list[(list.indexOf(portrait.title) + 1) % list.length];
  paintDossier();
}
function savePrint() {
  const a = document.createElement("a");
  a.href = $("print").toDataURL();
  a.download = portrait.story
    ? "ANMA-story.png"
    : "ANMA-" + portrait.role + ".png";
  a.click();
}
async function sharePrint() {
  const canvas = $("print");
  const files = [canvas.shareFile];
  try {
    if (files[0] && navigator.share && navigator.canShare?.({ files })) {
      await navigator.share({ files });
      return;
    }
  } catch (e) {
    if (e.name === "AbortError") return;
  }
  if (canvas !== $("print")) return;
  $("printStatus").textContent = en
    ? "Save the image to share it in your app."
    : "请保存图片后在应用内分享。";
}
async function copyGame(btn) {
  try {
    await navigator.clipboard.writeText(publicURL);
    btn.textContent = en ? "✓ Copied" : "✓ 已复制";
  } catch {
    $("printStatus").textContent = publicURL;
  }
}

// Deal the home screen once the emblems and the mark are defined.
if ($("homeSix")) flipHome($("homeSix"));

// The table card: the same paper and ink as the personal cards, one row a seat.
function drawTableCard(c, rows, tall) {
  const h = tall ? 1920 : 1350,
    answer = live?.game?.answer || T,
    x = c.getContext("2d"),
    t = (zh, eng) => (en ? eng : zh);
  c.width = 1080;
  c.height = h;
  const paper = palette.light.bg,
    ink = palette.light.ink,
    soft = palette.light.soft,
    line = palette.light.edge;
  const sans =
      '"PingFang SC","Noto Sans SC","Microsoft YaHei",system-ui,sans-serif',
    display = en
      ? '"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif'
      : sans;
  const fit = (text, max) => {
    while (x.measureText(text).width > max && text.length > 3)
      text = text.slice(0, -2) + "…";
    return text;
  };
  x.fillStyle = paper;
  x.fillRect(0, 0, 1080, h);
  x.strokeStyle = line;
  x.lineWidth = 2;
  x.strokeRect(32, 32, 1016, h - 64);
  x.textBaseline = "alphabetic";
  // A headline someone outside the game can read, then the round on the right.
  x.fillStyle = ink;
  x.font = "600 " + (en ? 50 : 52) + "px " + display;
  x.fillText(t("这一桌的真面目", "Who everyone really was"), 76, 124);
  x.textAlign = "right";
  x.fillStyle = soft;
  x.font = "500 28px " + sans;
  x.fillText(t("第 " + r + " 轮", "Round " + r), 1004, 120);
  x.textAlign = "left";
  x.fillStyle = ink;
  x.fillRect(76, 156, 928, 3);
  const list = [...rows].sort((a, b) => a.rank - b.rank || (a.win ? -1 : 1)),
    top = tall ? 340 : 212,
    rowH = Math.min(tall ? 250 : 178, ((tall ? 1250 : 890) / list.length) | 0);
  list.forEach((a, n) => {
    const y = top + n * rowH,
      mid = y + rowH / 2,
      role = answer[a.j];
    if (n) {
      x.fillStyle = line;
      x.fillRect(76, y, 928, 2);
    }
    x.fillStyle = palette.light.panel;
    x.beginPath();
    x.arc(146, mid, 62, 0, 7);
    x.fill();
    drawEmblem(x, role, 146, mid, 92, palette.light.roles[role]);
    x.fillStyle = soft;
    x.font = "500 30px " + sans;
    // On a picture sent to others "You" names nobody: use the saved name.
    const who =
      !live && H === 1 && a.j === 0
        ? read("nickname") || person(0)
        : person(a.j);
    x.fillText(fit(who + " · " + alias(role), 640), 240, mid - 26);
    x.fillStyle = ink;
    x.font = "600 " + (en ? 54 : 56) + "px " + display;
    x.fillText(fit(titleLabel(a.title), 640), 240, mid + 38);
    // Only the winner is marked; nobody else gets a number.
    if (a.win) {
      x.textAlign = "right";
      x.fillStyle = ink;
      x.font = "600 34px " + sans;
      x.fillText(t("破案", "Solved"), 1004, mid + 12);
    }
    x.textAlign = "left";
  });
  const foot = h - 150;
  x.fillStyle = ink;
  x.fillRect(76, foot - 40, 928, 3);
  x.save();
  x.translate(70, foot - 8);
  x.scale(1.1, 1.1);
  x.fill(new Path2D(markPath), "evenodd");
  x.restore();
  x.font = "600 30px " + sans;
  x.fillText(t("暗码  /  扫码入局", "ANMA  /  SCAN TO PLAY"), 150, foot + 22);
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
  if (window.drawQR) {
    const qr = document.createElement("canvas");
    drawQR(qr, publicURL, {
      width: 120,
      margin: 2,
      color: { dark: palette.deep, light: palette.cream },
    });
    x.drawImage(qr, 884, foot - 22);
  }
}
