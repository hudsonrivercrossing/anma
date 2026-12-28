"use strict";
const el = (id) => document.getElementById(id),
  modes = Array.from(document.querySelectorAll("nav button"));
let mode = { a: 0, b: 1, c: 2 }[location.hash.slice(1)] ?? 1,
  pos = 0,
  back = false;
const selected = new Set([0, 1]);
const labels = ["身份", "故事", "转折", "战绩"];
const details = [
  [
    "身份揭晓",
    "你以赤狐的身份抵达终点。别人的密谈，让你截获了两条身份线索。",
    "你　F 赤狐",
    "麦克斯　D 白鹿",
    "艾瑞丝　E 苍鹰",
    "里奥　A 信天翁",
    "科尔　B 黑熊",
    "暗牌　C 乌鸦",
  ],
  [
    "隔墙有耳",
    "第 4 轮，麦克斯和艾瑞丝都选择了背叛。两条线索恰好都落到了你手里。",
    "截获　麦克斯 = D",
    "截获　艾瑞丝 = E",
    "候选排列　72 → 6",
    "分享时不显示参与者和线索。",
  ],
  [
    "我的复盘",
    "最大的突破来自第 4 轮的两条情报。你排除了 66 种可能。",
    "第 1 轮　查验　120 → 96",
    "第 2 轮　密谈　96 → 72",
    "第 4 轮　截获　72 → 6",
    "第 5 轮　查验　6 → 4",
    "第 6 轮　查验　4 → 2",
    "第 7 轮　里奥先破案",
  ],
  [
    "本局排名",
    "里奥锁定唯一答案。你还剩两种可能。",
    "1　里奥　100%",
    "2　你　85.5%",
    "3　艾瑞丝　71%",
    "4　科尔　48.1%",
    "5　麦克斯　33.6%",
    "房间累计 · 你 9 分，排名第 2",
  ],
];
const colors = [
  ["#f1e3c2", "#182e29", "#b13d20"],
  ["#f1e3c2", "#182e29", "#ad4024"],
  ["#17293a", "#f5e6c7", "#efae70"],
  ["#842e24", "#ffebc5", "#efba77"],
];
function canvas(h = 1350) {
  const c = document.createElement("canvas");
  c.width = 1080;
  c.height = h;
  return c;
}
function draw(n) {
  const c = canvas(),
    g = c.getContext("2d"),
    [paper, ink, red] = colors[n];
  function rect(x, y, w, h, col = ink) {
    g.fillStyle = col;
    g.fillRect(x, y, w, h);
  }
  function txt(str, y, size, x = 540, col = ink, align = "center") {
    g.font = "bold " + size + "px Georgia, serif";
    g.fillStyle = col;
    g.textAlign = align;
    g.fillText(str, x, y, 918);
  }
  rect(0, 0, 1080, 1350, paper);
  g.strokeStyle = ink;
  g.lineWidth = 3;
  g.strokeRect(32, 32, 1016, 1286);
  txt("ANMA", 125, 62, 76, ink, "left");
  txt(
    "午夜列车   /   " + ["身份档案", "车厢逸闻", "关键时刻", "终点车票"][n],
    119,
    34,
    1004,
    ink,
    "right",
  );
  rect(76, 158, 928, 3);
  if (n === 0) {
    const poly = (p, col) => {
      g.fillStyle = col;
      g.fill(new Path2D(p));
    };
    g.save();
    g.translate(540, 468);
    poly(
      "M-230 -232 L-55 -140 50 -140 230 -232 163 -20 250 40 0 234 -250 40 -163 -20Z",
      red,
    );
    poly("M0 234 L-250 40 -91 67 0 189 91 67 250 40Z", ink);
    for (const s of [1, -1]) {
      g.save();
      g.scale(s, 1);
      poly("M84 -123 L191 -189 151 -69Z", ink);
      poly("M33 75 L53 19 140 6 78 40Z", paper);
      g.restore();
    }
    poly("M-32 146 H32 L0 183Z", ink);
    g.restore();
    txt("F   /   赤 狐", 781, 42, 540, red);
    txt("天选之人", 921, 108);
    txt("我没参加那场密谈，却知道了双方的身份。", 1042, 40);
  } else if (n === 1) {
    ticketArt(g, 1350, colors[n], 0);
    txt("隔墙有耳", 775, 94);
    [
      "隔壁包厢都在等对方先开口。",
      "谁也没说真话。",
      "倒是我，听见了秘密。",
    ].forEach((l, i) => txt(l, 878 + 79 * i, 45));
  } else if (n === 2) {
    txt("第 4 轮  ·  截获", 307, 42, 540, red);
    txt("72 → 6", 487, 141);
    const points = [120, 96, 72, 72, 6, 4, 2].map((v, i) => [
      103 + 145 * i,
      865 - 305 * (1 - Math.log(v) / Math.log(120)),
    ]);
    g.strokeStyle = red;
    g.lineWidth = 9;
    g.beginPath();
    points.forEach(([x, y]) => g.lineTo(x, y));
    g.stroke();
    points.forEach(([x, y], i) => {
      g.fillStyle = i === 4 ? red : ink;
      g.beginPath();
      g.arc(x, y, i === 4 ? 24 : 12, 0, 7);
      g.fill();
    });
    txt("一场没参加的密谈，", 984, 46);
    txt("让我排除了 66 种可能。", 1050, 46);
  } else {
    txt("本局第", 331, 54);
    txt("2", 741, 487);
    txt("只差一步", 887, 89);
    txt("7 轮   ·   11 分 42 秒   ·   推理进度 85.5%", 1029, 39);
  }
  for (let x = 76; x < 1000; x += 24) rect(x, 1123, 14, 3);
  txt("暗码   /   扫码开局", 1210, 36, 76, ink, "left");
  txt("hudsonrivercrossing.github.io/anma", 1262, 30, 76, ink, "left");
  const q = document.createElement("canvas");
  drawQR(q, "https://hudsonrivercrossing.github.io/anma/", {
    width: 157,
    margin: 4,
  });
  g.drawImage(q, 847, 1145);
  g.globalAlpha = 0.09;
  for (let i = 0; i < 35000; i++)
    rect((i * 527.313) % 1080, (i * i * 0.712) % 1350, 2, 2);
  return c;
}
const cards = labels.map((_, n) => draw(n));
function copy(n) {
  const c = canvas();
  c.getContext("2d").drawImage(cards[n], 0, 0);
  return c;
}
function button(label, click, pressed) {
  const b = document.createElement("button");
  b.textContent = label;
  b.onclick = click;
  b.setAttribute("aria-pressed", pressed);
  return b;
}
function setBack(value) {
  back = value;
  el("flip").classList.toggle("flipped", back);
  el("front").setAttribute("aria-hidden", back);
  el("private").setAttribute("aria-hidden", !back);
  el("more").textContent =
    mode === 2 ? "看详情" : back ? "翻回正面" : "翻到背面";
  el("tip").textContent =
    mode === 2
      ? "点选 1–4 张 · 只拼接正面"
      : back
        ? "仅自己可见 · 分享只发送正面"
        : mode === 1
          ? "左右滑动换卡 · 轻点翻面"
          : "轻点翻面 · 下方切换内容";
  el("flip").setAttribute(
    "aria-label",
    back ? details[pos].join("，") : labels[pos] + "卡，轻点查看背面",
  );
}
function show(i) {
  pos = (i + 4) % 4;
  el("rotor").style.transition = "none";
  setBack(false);
  void el("rotor").offsetWidth;
  el("rotor").style.transition = "";
  el("front").replaceChildren(copy(pos));
  el("peek").replaceChildren(copy((pos + 1) % 4));
  const [title, body, ...lines] = details[pos];
  el("private").innerHTML =
    "<em>暗码　/　仅自己可见</em><h2>" +
    title +
    "</h2><p>" +
    body +
    "</p>" +
    lines.map((l) => "<b>" + l + "</b>").join("");
  el("flip").hidden = mode === 2;
  el("grid").hidden = mode !== 2;
  el("peek").hidden = mode !== 1;
  modes.forEach((b, j) => b.setAttribute("aria-pressed", mode === j));
  el("tabs").replaceChildren(
    ...labels.map((l, j) => button(l, () => show(j), j === pos)),
  );
  el("tabs").hidden = mode === 2;
  el("grid").replaceChildren(
    ...labels.map((l, j) => {
      const b = button(
        "",
        () => {
          if (selected.has(j)) selected.delete(j);
          else selected.add(j);
          pos = j;
          b.setAttribute("aria-pressed", selected.has(j));
          count();
        },
        selected.has(j),
      );
      const cap = document.createElement("span");
      cap.textContent = l;
      b.append(copy(j), cap);
      return b;
    }),
  );
  count();
}
function count() {
  el("export").textContent =
    mode === 2 ? "预览拼图 · " + selected.size : "分享正面 ↗";
  el("export").disabled = mode === 2 && !selected.size;
}
modes.forEach(
  (b, j) =>
    (b.onclick = () => {
      mode = j;
      location.hash = "abc"[j];
      show(pos);
    }),
);
el("more").onclick = () => {
  if (mode === 2) {
    modes[1].click();
    setBack(true);
  } else setBack(!back);
};
let start,
  swiped = false;
const flip = el("flip");
flip.onpointerdown = (e) => {
  start = [e.clientX, e.clientY];
  swiped = false;
  flip.setPointerCapture(e.pointerId);
};
flip.onpointercancel = () => (start = null);
flip.onpointerup = (e) => {
  if (!start || mode !== 1) return;
  const x = e.clientX - start[0],
    y = e.clientY - start[1];
  start = null;
  if (Math.abs(x) > 35 && Math.abs(x) > Math.abs(y) * 1.25) {
    swiped = true;
    show(pos + (x < 0 ? 1 : -1));
    if (!matchMedia("(prefers-reduced-motion:reduce)").matches)
      flip.animate(
        [
          {
            transform: "translateX(" + -Math.sign(x) * 45 + "px)",
            opacity: 0.65,
          },
          { transform: "none", opacity: 1 },
        ],
        { duration: 220, easing: "ease-out" },
      );
  }
};
flip.onclick = (e) => {
  if (!swiped || !e.detail) setBack(!back);
  swiped = false;
};
document.onkeydown = (e) => {
  if (
    !el("sheet").open &&
    mode !== 2 &&
    ["ArrowRight", "ArrowLeft"].includes(e.key)
  )
    show(pos + (e.key === "ArrowRight" ? 1 : -1));
};
let file;
el("export").onclick = () => {
  const ids = mode === 2 ? [...selected] : [pos],
    cols = ids.length === 1 ? 1 : 2,
    rows = Math.ceil(ids.length / cols);
  const c = canvas(rows * 1350);
  c.width = cols * 1080;
  const g = c.getContext("2d");
  ids.forEach((n, j) =>
    g.drawImage(cards[n], 1080 * (j % cols), 1350 * Math.floor(j / cols)),
  );
  if (ids.length === 3) {
    g.fillStyle = "#102923";
    g.fillRect(1080, 1350, 1080, 1350);
    g.fillStyle = "#efc581";
    g.font = "bold 109px Georgia";
    g.fillText("ANMA", 1430, 2040);
    g.font = "47px serif";
    g.fillText("下一班车，等你入局。", 1380, 2160);
  }
  el("preview").replaceChildren(c);
  el("heading").textContent = ids.map((n) => labels[n]).join(" · ");
  el("note").textContent = "示例图片 · 不含他人昵称、房间号和私人记录";
  el("status").textContent = "";
  el("save").disabled = el("send").disabled = true;
  el("sheet").showModal();
  c.toBlob((blob) => {
    if (!c.isConnected) return;
    if (!blob) {
      el("status").textContent = "生成失败，请重试";
      return;
    }
    file = new File([blob], "ANMA-demo.png", { type: "image/png" });
    el("save").disabled = el("send").disabled = false;
  });
};
el("save").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
};
el("send").onclick = async () => {
  try {
    if (navigator.canShare?.({ files: [file] }))
      await navigator.share({ files: [file] });
    else el("status").textContent = "此浏览器不支持直接分享，请保存图片。";
  } catch (e) {
    if (e.name !== "AbortError") el("status").textContent = "请保存后分享。";
  }
};
show(0);
