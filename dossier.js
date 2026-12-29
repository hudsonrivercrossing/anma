const animalPaths = {
  A: "M-310 -120 L-170 -105 -45 -30 0 -68 55 -30 178 -115 310 -125 220 -65 247 -63 146 -10 166 -9 32 34 14 120 40 164 0 151 -40 164 -14 120 -32 34 -166 -9 -146 -10 -247 -63 -220 -65Z",
  B: "M-145 -80 C-252 -155 -117 -239 -78 -137 Q0 -164 78 -137 C117 -239 252 -155 145 -80 L175 41 108 130 0 174 -108 130 -175 41Z",
  C: "M-140 173 L-113 34 Q-162 -190 33 -153 L104 -96 234 -36 94 -15 43 42 104 177 8 146 -15 170 -63 138Z",
  D: "M-50 -44 L-163 -112 -185 -215 -155 -144 -106 -111 -111 -217 -70 -81 0 -68 70 -81 111 -217 106 -111 155 -144 185 -215 163 -112 50 -44 182 -60 125 2 87 10 44 143 0 185 -44 143 -87 10 -125 2 -182 -60Z",
  E: "M-202 -133 L-7 -91 Q118 -128 158 -42 Q245 -15 205 71 L158 32 78 63 -21 189 -49 122 -118 163 -98 90 -185 113 -131 25 -198 12 -116 -27Z",
  F: "M-193 -200 L-43 -103 43 -103 193 -200 147 -14 190 51 98 78 0 192 -98 78 -190 51 -147 -14Z",
};
function animal(x) {
  const path = animalPaths[x];
  if (!path) return "";
  const eye =
    x === "A"
      ? ""
      : x === "D"
        ? "M17 33 L58 12 47 38Z"
        : x === "C" || x === "E"
          ? "M-16 -76 L90 -58 45 -35Z"
          : "M30 10 L113 -18 73 23Z";
  return `<svg aria-hidden="true" class=animal viewBox="-320 -255 640 510"><path fill="currentColor" d="${path}"/><g fill="var(--cut,var(--bg))"><path d="${eye}"/>${"BDF".includes(x) ? '<path transform="scale(-1 1)" d="' + eye + '"/><path d="M-23 115 L23 115 0 141Z"/>' : ""}</g></svg>`;
}
function flipHome(button) {
  const open = button.getAttribute("aria-pressed") !== "true";
  const code = "ABCDEF"[Math.floor(Math.random() * 6)];
  button.setAttribute("aria-pressed", String(open));
  button.innerHTML = open
    ? animal(code) + "<small>" + roleCode(code) + "</small>"
    : "?";
}
function personalRole() {
  const code = T[v],
    history = P[v].log.filter((x) => /　(已盲换 |保留 )/.test(x));
  popup(
    en ? "Your role" : "我的身份",
    '<div class="roleFile">' +
      animal(code) +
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
  edition = 0,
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
          t("个人档案", "Dossier"),
          "portrait.story=false;paintDossier()",
          d.story ? "" : "gold",
        ),
    ) +
    row(
      [t("复古", "Classic"), t("极简", "Minimal"), t("版画", "Print")]
        .map((x, j) =>
          B(x, "edition=" + j + ";paintDossier()", edition === j ? "gold" : ""),
        )
        .join(""),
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
  drawTicket(c, d, tall, edition);
  prepareShare(c);
}
function drawTicket(c, d, tall, edition) {
  const t = (a, b) => (en ? b : a);
  const ctx = c.getContext("2d"),
    h = c.height;
  c.setAttribute(
    "aria-label",
    alias(d.role) + " · " + (en ? english(d.title) : d.title),
  );
  const [paper, ink, accent] = d.score
    ? ["#101d31", "#fff2d7", "#efc681"]
    : [
        ["#eee1bf", "#182e2d", "#a83c22"],
        ["#101724", "#faf4db", "#9ebbf8"],
        ["#922e22", "#fff0c7", "#ffbb76"],
      ][edition];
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
    ctx.font = "bold " + size + "px " + font;
    ctx.fillText(str, x, y, width);
  }
  rect(0, 0, 1080, h, paper);
  if (edition !== 1) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.strokeRect(32, 32, 1016, h - 64);
    ctx.globalAlpha = 0.09;
    for (let k = 0; k < 37000; k++)
      rect((k * 527.313) % 1080, (k * k * 0.712) % h, 2, 2);
    ctx.globalAlpha = 1;
  }
  textAt("ANMA", 76, 121, 58, "Georgia", ink, "left");
  textAt(
    d.score
      ? t("午夜列车   /   本局战绩", "NIGHT EXPRESS   /   SCORE")
      : d.story
        ? t("午夜列车   /   车厢逸闻", "NIGHT EXPRESS   /   FIELD NOTES")
        : t("午夜列车   /   私人档案", "NIGHT EXPRESS   /   PRIVATE FILE"),
    d.sample ? 1004 : 810,
    114,
    29,
    "Arial",
    ink,
    "right",
  );
  rect(76, 151, 928, 3);
  if (d.score) {
    // The dial doubles as a progress scale. Keep the exported artwork static.
    ctx.save();
    ctx.translate(540, tall ? 755 : 550);
    const glow = ctx.createRadialGradient(0, -55, 10, 0, 0, 470);
    glow.addColorStop(0, "#2b4463");
    glow.addColorStop(1, paper);
    rect(-460, -390, 920, 810, glow);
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
    for (const x of [-422, 422]) {
      ctx.save();
      ctx.translate(x, 0);
      ctx.rotate(Math.PI / 4);
      rect(-12, -12, 24, 24, accent);
      ctx.restore();
    }
    ctx.restore();
    textAt(
      d.win
        ? d.left === 1
          ? t("完美破案", "CASE SOLVED")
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
      d.left === 1
        ? d.win
          ? t("锁定唯一答案，率先破案", "First to solve the case")
          : t("锁定唯一答案，只差提交", "One solution left. Out of time.")
        : d.win
          ? t(
              "从 " + d.left + " 种可能中猜中",
              "Solved from " + d.left + " possibilities",
            )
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
    ticketArt(ctx, h, [paper, ink, accent], scenesByEvent.indexOf(scene));
    const top = tall ? 1114 : 783;
    textAt(headline, 540, top, 83, "Georgia", ink);
    body.forEach((line, j) =>
      textAt(
        line,
        540,
        top + (tall ? 145 : 97) + j * (tall ? 100 : 74),
        en ? 42 : 46,
        "Georgia",
        ink,
      ),
    );
    c.setAttribute("aria-label", [headline, ...body].join(" "));
  } else {
    const y = tall ? 603 : 449;
    ctx.save();
    ctx.translate(540, y);
    const scale = tall ? 1.37 : 1;
    ctx.scale(scale, scale);
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(0, 0, 223, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = paper;
    for (let j = -215; j < 220; j += edition === 2 ? 9 : 21) {
      let l = Math.sqrt(223 * 223 - j * j);
      rect(-l, j, l * 2, edition === 2 ? 3 : 2, paper);
    }
    const paths = animalPaths;
    const fill = (path, color) => {
      ctx.fillStyle = color;
      ctx.fill(new Path2D(path));
    };
    if (paths[d.role]) fill(paths[d.role], ink);
    else textAt(d.role, 0, 80, 200);
    if ("BDF".includes(d.role)) {
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        fill(
          d.role === "D" ? "M17 33 L58 12 47 38Z" : "M30 10 L113 -18 73 23Z",
          paper,
        );
        if (d.role === "F") fill("M24 135 L76 39 160 41 86 73Z", paper);
        ctx.restore();
      }
      fill("M-23 115 L23 115 0 141Z", paper);
    } else if (d.role !== "A") {
      fill("M-16 -76 L90 -58 45 -35Z", paper);
      fill("M92 -24 L191 -14 82 0Z", accent);
    }
    ctx.restore();
    const base = h - (tall ? 855 : 597);
    textAt(
      d.role + "   /   " + (en ? alias(d.role).toUpperCase() : alias(d.role)),
      540,
      base,
      41,
      "Arial",
      accent,
    );
    textAt(en ? english(d.title) : d.title, 540, base + 128, 103);
    const motto = {
      A: t("风向变了，我看得见。", "I saw the wind turn."),
      B: t("我等到最后一盏灯熄灭。", "I waited for the last light to fade."),
      C: t("沉默也会泄密。", "Silence gives things away."),
      D: t("我听见了脚步之间的停顿。", "I heard the pause between footsteps."),
      E: t("每个细节都有去处。", "No detail escapes me."),
      F: t("你猜，我说了几句真话？", "How often did I tell the truth?"),
    };
    textAt(
      {
        老狐狸: t("我说的话，总有人信。", "They took my word for it."),
        独行侠: t("我从不向别人问路。", "I found my own way."),
        信任派: t("我还是愿意相信下一位。", "I’d trust the next stranger."),
        千面人: t("他们记得的是我上一张脸。", "They remember my other face."),
        一步之遥: t(
          "答案在手，列车已到站。",
          "I knew it as the train pulled in.",
        ),
        神探: t("我认出了每一张脸。", "I knew every face on board."),
      }[d.title] ||
        motto[d.role] ||
        t("午夜列车", "Night Express"),
      540,
      base + (tall ? 285 : 240),
      44,
      "Georgia",
      ink,
    );
  }
  for (let x = 76; x < 1004; x += 24) rect(x, h - 221, 14, 3);
  for (const x of [76, 1004]) {
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(x, h - 221, 7, 0, 2 * Math.PI);
    ctx.fill();
  }
  textAt(
    t("暗码   /   扫码开局", "THE SIXTH NAME   /   SCAN TO PLAY"),
    76,
    h - 134,
    34,
    "Arial",
    ink,
    "left",
  );
  textAt(
    t("五名特工，六个代号。", "Five agents. Six aliases."),
    76,
    h - 82,
    29,
    "Arial",
    ink,
    "left",
  );
  if (window.drawQR) {
    const qr = document.createElement("canvas");
    drawQR(qr, publicURL, { width: 154, margin: 4 });
    ctx.drawImage(qr, 850, h - 202);
  }
  if (d.sample) textAt(t("示例", "SAMPLE"), 148, 222, 30, "Arial", accent);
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
    btn.textContent = en ? "Copied" : "已复制";
  } catch {
    $("printStatus").textContent = publicURL;
  }
}
