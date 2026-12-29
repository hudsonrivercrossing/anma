function flipHome(button) {
  const open = button.getAttribute("aria-pressed") !== "true";
  const code = "ABCDEF"[Math.floor(Math.random() * 6)];
  button.setAttribute("aria-pressed", String(open));
  button.innerHTML = open
    ? animal(code, true) + "<small>" + roleCode(code) + "</small>"
    : "?";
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
      (d.story && d.choices.length > 1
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
// The sixth card. Five outlined cards fan out behind one that stays face down.
function sixthMark(size = 32) {
  return (
    '<svg class="sixthMark" aria-hidden="true" viewBox="0 0 64 64" width="' +
    size +
    '" height="' +
    size +
    '"><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round">' +
    [-34, -17, 0, 17, 34]
      .map(
        (a) =>
          '<rect x="24" y="7" width="16" height="25" rx="3" transform="rotate(' +
          a +
          ' 32 54)"/>',
      )
      .join("") +
    '</g><rect x="22" y="24" width="20" height="31" rx="3.5" fill="currentColor"/><path d="m32 31 5.5 8.5-5.5 8.5-5.5-8.5Z" fill="var(--cut,var(--bg))"/></svg>'
  );
}
function drawMark(ctx, x, y, size, ink, paper) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 64, size / 64);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = "round";
  for (const a of [-34, -17, 0, 17, 34]) {
    ctx.save();
    ctx.translate(32, 54);
    ctx.rotate((a * Math.PI) / 180);
    ctx.beginPath();
    ctx.roundRect(-8, -47, 16, 25, 3);
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.roundRect(22, 24, 20, 31, 3.5);
  ctx.fill();
  ctx.fillStyle = paper;
  ctx.fill(new Path2D("m32 31 5.5 8.5-5.5 8.5-5.5-8.5Z"));
  ctx.restore();
}
// A motto answers to both the role and what the player did with it. Titles
// earned by an ordinary game fall back to the role's own line.
const roleMotto = {
  A: ["风向变了，我看得见。", "I saw the wind turn."],
  B: ["我等到最后一盏灯熄灭。", "I waited for the last light to fade."],
  C: ["沉默也会泄密。", "Silence gives things away."],
  D: ["我听见了脚步之间的停顿。", "I heard the pause between footsteps."],
  E: ["每个细节都有去处。", "No detail escapes me."],
  F: ["你猜，我说了几句真话？", "How often did I tell the truth?"],
};
const titleMotto = {
  赌神: ["我没看清，但我押对了。", "I wasn’t sure. I was right."],
  天选之人: ["秘密自己走到了我面前。", "The secrets came to me."],
  外交家: ["我带来的每句话都是真的。", "Every word I traded was true."],
  双面间谍: ["真话和假话，我都说得很真。", "I meant it both times."],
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
    F: [
      "我知道谎言的价值，所以选择诚实。",
      "I know what a lie is worth. I stayed honest.",
    ],
  },
  千面人: {
    A: ["换了一阵风，我还是我吗？", "New wind. Am I still me?"],
    B: ["我脱下一身毛，没人认出来。", "I took off the fur. Nobody knew me."],
    C: ["羽毛换了，嗓音没换。", "New feathers. Same voice."],
    D: ["我把角留在了上一站。", "I left my antlers at the last stop."],
    E: ["连我也没看清自己换成了谁。", "Even I didn’t see who I became."],
    F: ["他们记住的，是我上一张脸。", "They remember my last face."],
  },
  神探: {
    A: ["风向变了，我第一个知道。", "The wind turned. I knew first."],
    B: ["我等到了最后一盏灯熄灭。", "I waited out the last light."],
    C: ["不说话的人，我都听见了。", "I heard everyone who kept quiet."],
    D: ["我听见了脚步之间的停顿。", "I heard the pause between footsteps."],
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
    roleMotto[role] || ["午夜列车", "Night Express"]
  );
}
// One base palette and the accent of the role the card belongs to. Cards keep
// these colours in both app themes so a shared image always looks the same.
function drawTicket(c, d, tall) {
  const t = (a, b) => (en ? b : a);
  const ctx = c.getContext("2d"),
    h = c.height;
  c.setAttribute(
    "aria-label",
    alias(d.role) + " · " + (en ? english(d.title) : d.title),
  );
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
    // Name the CJK fallbacks so the title is a serif on every platform.
    ctx.font =
      "bold " +
      size +
      "px " +
      (font === "Georgia"
        ? 'Georgia, "Songti SC", "Noto Serif CJK SC", "Source Han Serif SC", STSong, SimSun, serif'
        : 'Arial, "PingFang SC", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif');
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
  if (d.score || d.story) drawEmblem(ctx, d.role, 108, 100, 68, accent);
  textAt(
    d.score
      ? t("本局战绩", "SCORE")
      : d.story
        ? t("车厢逸闻", "FIELD NOTES")
        : t("私人档案", "PRIVATE FILE"),
    d.score || d.story ? 160 : 76,
    112,
    32,
    "Arial",
    ink,
    "left",
  );
  rect(76, 151, 928, 3);
  if (d.score) {
    // The dial doubles as a progress scale. Keep the exported artwork static.
    ctx.save();
    ctx.translate(540, tall ? 755 : 550);
    ctx.strokeStyle = accent;
    for (let k = 0; k < 3; k++) {
      ctx.globalAlpha = [0.55, 0.22, 0.38][k];
      ctx.lineWidth = k === 1 ? 5 : 2;
      ctx.beginPath();
      ctx.arc(0, 0, 374 - k * 10, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let k = 0; k < 120; k++) {
      const major = k % 10 === 0;
      ctx.globalAlpha = k < Math.round(d.progress * 1.2) ? 1 : 0.19;
      rect(major ? -3 : -2, -341, major ? 6 : 4, major ? 39 : 20, accent);
      ctx.rotate(Math.PI / 60);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    textAt(
      d.win
        ? d.left === 1
          ? t("破案", "CASE SOLVED")
          : t("大胆猜中", "BOLD GUESS")
        : t("本局排名", "FINAL RANK"),
      540,
      tall ? 595 : 390,
      40,
      "Arial",
      accent,
    );
    textAt("#" + d.rank, 540, tall ? 865 : 660, 305);
    textAt(
      t("推理进度", "DEDUCTION") + "  " + d.progress + "%",
      540,
      tall ? 965 : 760,
      42,
      "Arial",
      accent,
    );
    textAt(
      t("第 " + d.round + " 轮", "Round " + d.round) +
        "     /     " +
        d.duration,
      540,
      tall ? 1310 : 999,
      46,
    );
    textAt(
      d.highlight
        ? t(...d.highlight)
        : d.left === 1
          ? t("锁定唯一答案", "One solution left")
          : t(
              "从 " + all.length / letters.length + " 种可能缩小到 " + d.left,
              "From " +
                all.length / letters.length +
                " possibilities to " +
                d.left,
            ),
      540,
      tall ? 1440 : 1074,
      39,
      "Arial",
      accent,
    );
    c.setAttribute(
      "aria-label",
      "#" + d.rank + " · " + d.progress + "% · " + d.duration,
    );
  } else if (d.story) {
    const scene = d.choices[d.scene];
    const [headline, ...body] = scene[en ? 2 : 1];
    // The tall format gets a larger emblem and type so the page stays full.
    drawEmblem(ctx, d.role, 540, tall ? 640 : 440, tall ? 740 : 430, accent);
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
  } else {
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
    textAt(en ? english(d.title) : d.title, 540, base + 128, 103);
    textAt(
      t(...motto(d.role, d.title)),
      540,
      base + (tall ? 285 : 240),
      44,
      "Georgia",
      ink,
    );
  }
  rect(76, h - 222, 928, 2);
  drawMark(ctx, 76, h - 190, 92, ink, paper);
  textAt(
    t("暗码   /   第六个名字", "ANMA   /   THE SIXTH NAME"),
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
      "五名特工，六个身份。扫码上车。",
      "Five agents. Six roles. Scan to board.",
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
