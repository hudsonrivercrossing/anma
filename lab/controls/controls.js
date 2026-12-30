// Lab page: three control directions beside what ships today.
// Every label is written in both languages; CSS shows the one in use.
const T = (zh, en) =>
  '<span lang="zh" data-l="zh">' + zh + '</span><span lang="en" data-l="en">' + en + "</span>";

const DIRS = [
  {
    id: "cur",
    tag: "0",
    name: T("今天（已修）", "Today, fixed"),
    idea: T(
      "第 57 版的样子，照量出来的数值重建，只把“自动推理”那一行摆正。",
      "Version 57 as measured, rebuilt value for value, with only the Auto-deduce row put straight.",
    ),
    cost: T(
      "不花任何代价，也没有新增任何辨识度。下面列出的不一致都还在。",
      "Costs nothing and adds no identity. The inconsistencies listed below all remain.",
    ),
  },
  {
    id: "a",
    tag: "A",
    name: T("收紧", "Tightened"),
    idea: T(
      "形状一个不换。一个圆角（内层同心）、一档字重、一种停用色；金色只留给主操作。",
      "No shape changes. One radius with a concentric inner one, one weight step, one muted tone; gold only on the main action.",
    ),
    cost: T(
      "几乎看不出来。它带来的是秩序，不是性格。",
      "Almost invisible. It adds order, not character.",
    ),
  },
  {
    id: "b",
    tag: "B",
    name: T("表格", "Paperwork"),
    idea: T(
      "控件是总部那张表上的格子：4 px 的角、一道墨线加一道底线、主操作是一枚双线章、身份是一张纸条、没开放的格子写着第几轮开。",
      "Controls are boxes on head office's form: 4 px corners, one ink rule with a heavier foot, a double-ruled stamp for the main action, the role on a paper slip, and a locked box that says which round opens it.",
    ),
    cost: T(
      "方角和推理表的圆角格子、首页、卡片都不一致，要改就得全站一起改；语气也更冷。",
      "Square corners disagree with the rounded grid cells, the home screen and the cards, so it is all screens or none; it also reads colder.",
    ),
  },
  {
    id: "c",
    tag: "C",
    name: T("车票（较大胆）", "Ticket (the bolder one)"),
    idea: T(
      "只有主操作是一张打过孔的票；身份是一截票根；设置面板在标题下有一道撕线。其余沿用 A。",
      "Only the main action is a punched ticket; the role is a stub; the settings sheet has a tear line under its title. Everything else is A.",
    ),
    cost: T(
      "BRAND 第 3 节写明品牌不依赖车票形状，结算页已经是一张票；主操作一局要按几十次，缺口很快变成壁纸。",
      "BRAND §3 says the brand does not rely on the ticket shape, and the results card already is one; a notch pressed dozens of times a game turns into wallpaper.",
    ),
  },
];

const RESEARCH = [
  [
    T("卡牌、桌游类应用的普遍做法", "What card and board game apps tend to do"),
    T(
      "一个最响的主操作放在拇指区；按钮自己说明状态（花费、冷却、第几回合解锁）；主题放在牌和桌面上，设置页基本保持系统样式。",
      "One loud main action in the thumb zone; the button states its own condition (cost, cooldown, the turn it unlocks); the theme lives on cards and table, and settings stay close to system controls.",
    ),
    ["yes", T("合适", "Fits")],
    T(
      "暗码已经这样做。值得借的只有一条：没开放的按钮写明第几轮开。",
      "ANMA already does this. One thing worth borrowing: a locked button says which round opens it.",
    ),
  ],
  [
    T("账本线、编号格", "Ledger rules, numbered boxes"),
    T(
      "细线分行，小号等宽数字做格号，空格子等着被填。",
      "Hairlines between rows, small tabular box numbers, empty boxes waiting to be filled.",
    ),
    ["yes", T("合适", "Fits")],
    T(
      "印章册已经是这个语言，深浅两套都成立。风险是冷，像报表。",
      "The stamp register already speaks it, and it holds in both themes. The risk is coldness, like a spreadsheet.",
    ),
  ],
  [
    T("墨印与压凸", "Inked versus embossed"),
    T(
      "墨印是平的、单色、有镂空；压凸靠高光和阴影做出厚度。",
      "Inked is flat, one colour, with cut-outs; embossed fakes thickness with highlight and shadow.",
    ),
    ["yes", T("墨印合适", "Inked fits")],
    T(
      "六个徽记就是墨印。现在金色按钮上 1–2 px 的高光是全场唯一的压凸，可以留，不要加重。",
      "The six emblems are inked. The 1–2 px highlight on today's gold button is the only embossing anywhere; keep it, never deepen it.",
    ),
  ],
  [
    T("橡皮章边框", "Rubber-stamp borders"),
    T(
      "双线框、歪一点、边缘发毛、墨色不匀。",
      "A double rule, a slight tilt, rough edges, uneven ink.",
    ),
    ["some", T("只取一点", "In part")],
    T(
      "干净的双线可以用在一个地方（主操作）。倾斜、毛边、做旧就是戏服，而且要靠图片。",
      "A clean double rule can go in one place (the main action). Tilt, roughness and distress are costume, and need images.",
    ),
  ],
  [
    T("齿孔、撕线", "Perforations, tear lines"),
    T(
      "虚线表示“从这里撕开”或“这一联还没用”。",
      "A dashed line means tear here, or this part is not used yet.",
    ),
    ["some", T("当状态用", "As a state")],
    T(
      "虚线现在已经表示“还没开放”，只让它表示这一件事。当装饰再用一次，含义就散了。",
      "Dashed already means not open yet; let it mean only that. Used again as decoration, the meaning thins.",
    ),
  ],
  [
    T("票根、打孔缺口", "Ticket stubs, punched notches"),
    T(
      "两侧半圆缺口，一道齿孔把票分成两截，角上打孔表示已检。",
      "Half-round notches at the sides, a perforation splitting the ticket, a punched corner for checked.",
    ),
    ["some", T("留给结算", "Keep for results")],
    T(
      "回程票只有一张，是结局。结算卡已经是票；每一回合的按钮也做成票，那张票就不稀罕了。",
      "There is one return ticket and it is the ending. The results card is already a ticket; make every turn's button one and that ticket stops being rare.",
    ),
  ],
  [
    T("打字机键帽", "Typewriter key caps"),
    T(
      "圆或方的厚键，明显的侧壁和按下行程。",
      "Thick round or square keys with a visible side wall and travel.",
    ),
    ["no", T("戏服", "Costume")],
    T(
      "故事里没人打字。厚度和平面徽记打架。B 只留下一道 2 px 的底线，再多就过了。",
      "Nobody types in the story. Depth fights the flat emblems. B keeps only a 2 px foot rule; more is too much.",
    ),
  ],
  [
    T("行李牌", "Luggage tags"),
    T("切角、一个穿绳孔、手写栏。", "Clipped corners, an eyelet for string, a handwriting line."),
    ["no", T("戏服", "Costume")],
    T(
      "这些人下班顺路出差，没有行李。22 px 高的地方放不下一个孔。",
      "These people are on an errand after work; they carry no luggage. And an eyelet does not survive at 22 px.",
    ),
  ],
  [
    T("信号楼拉杆、机械开关", "Signal-box levers, mechanical switches"),
    T("大拉杆、指示灯、铭牌。", "Big levers, indicator lamps, engraved plates."),
    ["no", T("戏服", "Costume")],
    T(
      "开关要一眼看出开还是关。这里用标准形状，只换颜色。",
      "A switch must read on or off at a glance. Standard shape here, brand colour only.",
    ),
  ],
];

const ROLES = { A: ["信天翁", "Albatross"], D: ["白鹿", "Deer"], F: ["赤狐", "Fox"] };

function btn(label, cls = "", attrs = "", when = "") {
  return (
    '<button type="button" class="btn ' +
    cls +
    '" ' +
    attrs +
    ">" +
    label +
    (when ? '<i class="when">' + when + "</i>" : "") +
    "</button>"
  );
}
const L = {
  check: T("查验", "Check"),
  whisper: T("密谈", "Whisper"),
  solve: T("破案", "Solve"),
  coop: T("合作", "Cooperate"),
  betray: T("背叛", "Betray"),
  r2: T("第 2 轮", "Round 2"),
  r3: T("第 3 轮", "Round 3"),
};

function tray(kind) {
  const title = {
    r1: T("轮到你了", "Your turn"),
    r3: T("轮到你了", "Your turn"),
    wait: T("其他人行动中", "Others are acting"),
    duel: T("和麦克斯密谈", "Whisper with Max"),
    pick: T("找谁密谈？", "Whisper with whom?"),
  }[kind];
  const sub = {
    r1: T(
      "先认出五人的身份就赢。无人认领的身份不用猜。",
      "Identify all five first. Leave out the unclaimed role.",
    ),
    r3: T("主动密谈最多能收到两条线索。", "Start a whisper and get up to two clues."),
    wait: T("没命中也有用。× 排除了一种身份。", "A miss still helps. × rules one role out."),
    duel: T(
      "都合作，你最多收 2 条。单方背叛，背叛者最多收 2 条。都背叛，双方各自泄密。",
      "Both cooperate? Get up to two clues. A lone betrayer gets up to two. Both betray? Both roles leak.",
    ),
    pick: T("主动密谈最多能收到两条线索。", "Start a whisper and get up to two clues."),
  }[kind];
  const row = {
    r1:
      '<div class="row">' +
      btn(L.check, "gold") +
      btn(L.whisper, "locked", "disabled", L.r2) +
      btn(L.solve, "locked", "disabled", L.r3) +
      "</div>",
    r3:
      '<div class="row">' +
      btn(L.check) +
      btn(L.whisper) +
      btn(L.solve, "gold") +
      "</div>",
    wait:
      '<div class="row">' +
      btn(L.check, "idle", "disabled") +
      btn(L.whisper, "idle", "disabled") +
      btn(L.solve, "idle", "disabled") +
      "</div>",
    duel: '<div class="row two">' + btn(L.coop) + btn(L.betray) + "</div>",
    pick:
      '<div class="row">' +
      btn(T("麦克斯", "Max")) +
      btn(T("艾瑞丝", "Iris")) +
      btn(T("里奥", "Leo")) +
      btn(T("科尔", "Cole")) +
      '</div><button type="button" class="textbtn">' +
      T("返回推理表", "Back to the grid") +
      "</button>",
  }[kind];
  return (
    '<div class="tray"><div class="trayNow"><div class="trayTitle">' +
    title +
    "</div>" +
    (kind === "wait" ? '<span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>' : "") +
    '</div><div class="traySub"><div class="coach">' +
    sub +
    "</div></div>" +
    row +
    "</div>"
  );
}

function chip(d, role = "D", cls = "") {
  const paper = d === "b" || d === "c";
  return (
    '<button type="button" class="chip ' +
    cls +
    '" aria-label="' +
    ROLES[role][0] +
    " / " +
    ROLES[role][1] +
    '"><span class="out" data-role="' +
    role +
    '">' +
    animal(role) +
    '</span><em class="card"' +
    (paper ? ' data-theme="light"' : "") +
    '><span class="in" data-role="' +
    role +
    '">' +
    animal(role) +
    '</span><span class="txt"><b>' +
    role +
    '</b><span class="nm">' +
    T(ROLES[role][0], ROLES[role][1]) +
    "</span></span></em></button>"
  );
}
function strip(d) {
  return (
    '<div class="strip">' +
    chip(d) +
    '<div class="remain">' +
    T("剩 78 种可能", "78 possibilities left") +
    '<div class="gauge" aria-hidden="true">' +
    "<i class=f></i><i class=f></i><i class=f></i><i class=f></i><i></i><i></i><i></i><i></i><i></i><i></i>" +
    "</div></div></div>"
  );
}

const seg = (key, a, b, cls = "") =>
  '<div class="seg ' +
  cls +
  '" role="group"><button type="button" data-set="' +
  key +
  ":" +
  a[0] +
  '">' +
  a[1] +
  '</button><button type="button" data-set="' +
  key +
  ":" +
  b[0] +
  '">' +
  b[1] +
  "</button></div>";

function sheet() {
  return (
    '<div class="sheet"><div class="bar"><b>' +
    T("设置", "Settings") +
    '</b><button type="button">' +
    T("关闭", "Close") +
    '</button></div><p class="lbl">' +
    T("语言", "Language") +
    "</p>" +
    seg("lang", ["zh", "中文"], ["en", "English"]) +
    '<p class="lbl">' +
    T("外观", "Appearance") +
    "</p>" +
    seg("theme", ["dark", T("深色", "Dark")], ["light", T("浅色", "Light")], "skins") +
    '<div class="rows"><label class="rowl check"><span>' +
    T("自动推理", "Auto-deduce") +
    '</span><input type="checkbox" checked></label><label class="rowl"><span>' +
    T("提示音", "Sounds") +
    '</span><input type="checkbox" role="switch" checked></label><label class="rowl"><span>' +
    T("振动", "Vibration") +
    '</span><input type="checkbox" role="switch"></label></div><div class="sheetActions"><button type="button" class="sbtn">' +
    T("玩法", "How to play") +
    '</button><button type="button" class="sbtn">' +
    T("返回首页", "Home") +
    '</button></div><p class="build">' +
    T("暗码 · 第 57 版", "ANMA · version 57") +
    "</p></div>"
  );
}

const cap = (zh, en) => '<span class="cap">' + T(zh, en) + "</span>";
const sample = (zh, en, html, cr) =>
  "<div>" + cap(zh, en) + html + (cr ? '<span class="cr" data-cr></span>' : "") + "</div>";

const AREAS = [
  {
    id: "dirs",
    h: T("四个方向", "The four directions"),
    lede: T(
      "每个方向在三个区域里用同一套语言。上方“方向”可以只看一个。",
      "Each direction speaks one language across all three areas. Use the direction picker above to view one alone.",
    ),
    cls: "dirCard",
    cell: (d, D) =>
      "<p><b>" +
      T("想法", "Idea") +
      "</b>" +
      D.idea +
      "</p><p><b>" +
      T("代价", "Cost") +
      "</b>" +
      D.cost +
      "</p>",
  },
  {
    id: "tray",
    h: T("一、托盘的操作按钮", "1. The tray's action buttons"),
    lede: T(
      "今天：50 px 高、16 px / 600、圆角 14、1 px 边。主操作金底，带 1 px 高光和 2 px 底影。没开放是虚线，等待时是实线加暗字。每个样本都是真按钮，可以按、可以用 Tab 聚焦；停用样本下面的数字是当前主题下实测的文字对比度。",
      "Today: 50 px tall, 16 px / 600, radius 14, a 1 px edge. The main action is gold with a 1 px highlight and a 2 px foot. Not open yet is dashed; waiting is solid with dim text. Every sample is a real button you can press and tab to; the figure under a disabled sample is its text contrast, measured live in the current theme.",
    ),
    cell: (d) =>
      "<div>" +
      cap("状态", "States") +
      '<div class="states">' +
      sample("主操作", "Main", btn(L.check, "gold")) +
      sample("按下", "Pressed", btn(L.check, "gold is-pressed")) +
      sample("聚焦", "Focus", btn(L.check, "gold is-focus")) +
      sample("次操作", "Secondary", btn(L.whisper)) +
      sample("按下", "Pressed", btn(L.whisper, "is-pressed")) +
      sample("聚焦", "Focus", btn(L.whisper, "is-focus")) +
      sample("主操作停用", "Main, disabled", btn(L.check, "gold", "disabled"), 1) +
      sample("还没开放", "Not open yet", btn(L.solve, "locked", "disabled", L.r3), 1) +
      sample("等待中", "Waiting", btn(L.solve, "idle", "disabled"), 1) +
      "</div></div><div>" +
      cap("选人：一排四个", "Picking a player: a row of four") +
      tray("pick") +
      "</div><div>" +
      cap("不可撤回的二选一", "Two choices that cannot be undone") +
      tray("duel") +
      "</div>",
  },
  {
    id: "chip",
    h: T("二、身份牌", "2. The role chip"),
    lede: T(
      "今天：22 px 徽记在外，旁边一张奶油色小卡（圆角 6.3 px，41 px 高），字母 17 px、名字 12 px，都是 400。整块是一个 44 px 高的按钮。浅色主题下小卡变成全屏最重的深绿块。",
      "Today: a 22 px emblem outside, then a small cream card (radius 6.3 px, 41 px tall) with a 17 px letter and a 12 px name, both weight 400. The whole thing is one 44 px button. In the light theme the card becomes the heaviest dark block on screen.",
    ),
    cell: (d) =>
      "<div>" +
      cap("在表头里", "In the header strip") +
      strip(d) +
      "</div><div>" +
      cap("状态与另外两个身份", "States, and two other roles") +
      '<div class="chips">' +
      "<div>" + cap("静止", "Rest") + chip(d) + "</div>" +
      "<div>" + cap("按下", "Pressed") + chip(d, "D", "is-pressed") + "</div>" +
      "<div>" + cap("聚焦", "Focus") + chip(d, "D", "is-focus") + "</div>" +
      "<div>" + cap("赤狐", "Fox") + chip(d, "F") + "</div>" +
      "<div>" + cap("信天翁", "Albatross") + chip(d, "A") + "</div>" +
      "</div></div>",
  },
  {
    id: "settings",
    h: T("三、设置面板", "3. The settings panel"),
    lede: T(
      "今天：选中的分段是金底（两处），标题也是金色，面板里没有主操作却用了三四处金。选中圆角 14 套在圆角 14、内边距 4 的槽里，不同心；语言 14 px、外观 13 px；选中 650、未选 400。“自动推理”那行方框在最左、文字在最右，这里每一列都已摆正。分段和开关都是真的：语言和外观会切换整页。",
      "Today: the selected segment is gold (twice) and so is the title, three or four gold things in a panel with no main action. The selected radius is 14 inside a 14 trough with 4 px padding, so not concentric; Language is 14 px and Appearance 13 px; selected is weight 650, unselected 400. The Auto-deduce row had its box at the far left and its label at the far right; it is put straight in every column here. Segments and switches are real: Language and Appearance switch this whole page.",
    ),
    cell: (d) =>
      (d === "cur"
        ? "<div>" +
          cap("线上现状（缺陷）", "As shipped (the defect)") +
          '<div class="shipped"><label class="rowl check" style="margin:0"><input type="checkbox" checked><span>' +
          T("自动推理", "Auto-deduce") +
          "</span></label></div></div>"
        : "") +
      "<div>" +
      cap("面板", "Panel") +
      sheet() +
      "</div>",
  },
  {
    id: "context",
    h: T("放在一起看", "In context"),
    lede: T(
      "表头加四种托盘：第 1 轮（查验是主操作，另两个没开放）、第 3 轮起（破案是主操作）、等待别人、密谈二选一。数一数每一屏有几处金色。",
      "The header strip and four trays: round 1 (Check is the main action, the other two not open), round 3 on (Solve is the main action), waiting for others, and the whisper choice. Count the gold on each screen.",
    ),
    cell: (d) =>
      '<div class="phone">' +
      '<div class="ctx">' + cap("第 1 轮", "Round 1") + strip(d) + tray("r1") + "</div>" +
      '<div class="ctx">' + cap("第 3 轮起", "Round 3 on") + strip(d) + tray("r3") + "</div>" +
      '<div class="ctx">' + cap("等待", "Waiting") + tray("wait") + "</div>" +
      '<div class="ctx">' + cap("密谈", "Whisper") + tray("duel") + "</div>" +
      "</div>",
  },
];

const CLOSING =
  "<section><h2>" +
  T("建议", "Recommendation") +
  '</h2><div class="prose"><p>' +
  T(
    "<b>做 A，再从 B 里拿两样。</b>A 不是风格选择，是把已经定下的规矩（一个尺度、金色只给主操作）补到还没补到的地方，可以整套上。B 里值得拿的是：没开放的按钮写上第几轮开，和把徽记印到身份牌那张纸上。B 的方角、C 的缺口都不建议上线。",
    "<b>Ship A, and take two things from B.</b> A is not a style choice; it carries rules already decided (one scale, gold only for the main action) to the places they have not reached, and can go in whole. From B, take the locked button that says which round opens it, and the emblem printed onto the role's slip of paper. B's square corners and C's notches should not ship.",
  ) +
  "</p><p>" +
  T(
    "理由：暗码的辨识度已经在徽记、印章册和文案里。控件的工作是不挡路。按钮文案是直白的（查验、密谈、破案），形状也应该直白；把它做成道具，等于让控件开口讲笑话。",
    "Why: ANMA's identity already lives in the emblems, the stamp register and the copy. A control's job is to stay out of the way. The labels are literal (Check, Whisper, Solve) and the shapes should be too; turning a button into a prop makes the control tell the joke.",
  ) +
  "</p><h3>" +
  T("不建议改的", "What I would not change") +
  "</h3><ul><li>" +
  T(
    "金色实底的主操作，以及它 50 px 的高度、16 px / 600 的字。一屏里一眼就能找到，这就是它的全部任务。",
    "The solid gold main action, its 50 px height and its 16 px / 600 label. It is found at a glance, which is its whole job.",
  ) +
  "</li><li>" +
  T(
    "合作 / 背叛两个按钮一样重、都不用金色、间距 12 px。游戏不该替玩家选。",
    "Cooperate and Betray at equal weight, neither gold, 12 px apart. The game should not choose for the player.",
  ) +
  "</li><li>" +
  T(
    "圆角 14。推理表的格子、卡片、首页都是圆的，按钮跟着圆。",
    "Radius 14. The grid cells, the cards and the home screen are all rounded, and the buttons go with them.",
  ) +
  "</li><li>" +
  T(
    "按下缩到 0.96、2 px 金色聚焦环、虚线表示“还没开放”。都对，而且已经全站一致。",
    "Press to 0.96, the 2 px gold focus ring, dashed for not open yet. All correct and already consistent across the app.",
  ) +
  "</li><li>" +
  T(
    "开关的形状和尺寸，直白的按钮文案，版本那一行。",
    "The switch's shape and size, the literal labels, the version line.",
  ) +
  "</li></ul><h3>" +
  T("三个最小、最划算的改动", "The three smallest changes for the most identity") +
  "</h3><ol><li>" +
  T(
    "<b>设置里把金色收回来。</b>选中的分段和标题改用墨色（见 A）；顺手把分段内圆角改成 10、两组都用 14 px、“自动推理”摆正。金色一旦只出现在主操作上，它才是品牌色。",
    "<b>Take the gold back out of settings.</b> Selected segments and the title go to ink (see A); while there, inner radius 10, both groups at 14 px, Auto-deduce put straight. Gold only becomes a brand colour once it appears on the main action alone.",
  ) +
  "</li><li>" +
  T(
    "<b>没开放的按钮写上“第 3 轮”。</b>印章册的格号用在按钮上（见 B）。多了信息，也是全场最像“总部表格”的一处，而且只在前两轮出现。",
    "<b>The locked button says “Round 3”.</b> The register's box number, on a button (see B). It adds information, it is the most head-office thing on the board, and it only shows in the first two rounds.",
  ) +
  "</li><li>" +
  T(
    "<b>把徽记印到身份牌上。</b>一张纸、一枚章、一个代号（见 B 的身份牌，圆角可以保留 6）。深浅两套都是奶油色的纸，浅色主题不再有那块深绿。",
    "<b>Print the emblem onto the role chip.</b> One slip, one seal, one codename (B's chip; the radius can stay 6). It is cream paper in both themes, so the light theme loses its dark block.",
  ) +
  "</li></ol><p>" +
  T(
    "另外一条可以考虑：“自动推理”改了立即生效，和提示音、振动是同一类，可以直接做成第三个开关。",
    "One more to consider: Auto-deduce takes effect at once, like Sounds and Vibration, so it could simply be a third switch.",
  ) +
  "</p></div></section>";

function render() {
  document.getElementById("pageTitle").innerHTML = T(
    "控件方向：托盘、身份牌、设置",
    "Control directions: tray, role chip, settings",
  );
  const pick = (key, opts) =>
    '<div class="pick" role="group">' +
    opts
      .map(
        ([v, label]) =>
          '<button type="button" data-set="' + key + ":" + v + '">' + label + "</button>",
      )
      .join("") +
    "</div>";
  document.getElementById("knobs").innerHTML =
    pick("lang", [
      ["zh", "中文"],
      ["en", "English"],
    ]) +
    pick("theme", [
      ["dark", T("深色", "Dark")],
      ["light", T("浅色", "Light")],
    ]) +
    pick("dir", [
      ["all", T("并排", "All")],
      ["cur", T("今天", "Today")],
      ["a", "A"],
      ["b", "B"],
      ["c", "C"],
    ]);

  let html =
    "<section><h2>" +
    T("调研", "Research") +
    '</h2><p class="honest">' +
    T(
      "以下来自一般经验，不是对具体产品的调查。没有打开、截图或模仿任何一款应用。",
      "This is from general knowledge, not a survey. No specific product was opened, captured or imitated.",
    ) +
    '</p><table class="research"><thead><tr><th>' +
    T("惯例", "Convention") +
    "</th><th>" +
    T("通常怎么做", "What it usually does") +
    "</th><th>" +
    T("放在暗码", "For ANMA") +
    "</th></tr></thead><tbody>" +
    RESEARCH.map(
      (r) =>
        "<tr><td>" +
        r[0] +
        "</td><td>" +
        r[1] +
        '</td><td><span class="verdict ' +
        r[2][0] +
        '">' +
        r[2][1] +
        "</span>" +
        r[3] +
        "</td></tr>",
    ).join("") +
    "</tbody></table></section>";

  for (const A of AREAS) {
    html +=
      '<section id="' +
      A.id +
      '"><h2>' +
      A.h +
      '</h2><p class="lede">' +
      A.lede +
      '</p><div class="grid">' +
      DIRS.map(
        (D) =>
          '<div class="cell d-' +
          D.id +
          " " +
          (A.cls || "") +
          '"><div class="cellHead"><i>' +
          D.tag +
          "</i><b>" +
          D.name +
          '</b></div><div class="blocks">' +
          A.cell(D.id, D) +
          "</div></div>",
      ).join("") +
      "</div></section>";
  }
  document.getElementById("page").innerHTML = html + CLOSING;
}

// Page state: language, theme, direction. Every control with data-set follows it.
const state = { lang: "zh", theme: "dark", dir: "all" };
function apply() {
  const root = document.documentElement;
  root.lang = state.lang;
  root.dataset.theme = state.theme;
  root.dataset.dir = state.dir;
  for (const b of document.querySelectorAll("[data-set]")) {
    const [k, v] = b.dataset.set.split(":");
    b.setAttribute("aria-pressed", String(state[k] === v));
  }
  // Colours ease for 140 ms, so read them once they have settled.
  setTimeout(measure, 260);
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-set]");
  if (!b) return;
  const [k, v] = b.dataset.set.split(":");
  state[k] = v;
  apply();
});

// Text contrast of the disabled samples, read from what the browser painted.
const cv = document.createElement("canvas");
cv.width = cv.height = 1;
const cx = cv.getContext("2d", { willReadFrequently: true });
function rgba(c) {
  cx.clearRect(0, 0, 1, 1);
  cx.fillStyle = "#000";
  cx.fillStyle = c;
  cx.fillRect(0, 0, 1, 1);
  const d = cx.getImageData(0, 0, 1, 1).data;
  return [d[0], d[1], d[2], d[3] / 255];
}
const over = (top, under, o = 1) => {
  const a = top[3] * o;
  return [0, 1, 2].map((i) => top[i] * a + under[i] * (1 - a)).concat(1);
};
function lum(c) {
  const f = (v) => {
    v /= 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
}
function contrastOf(el) {
  const chain = [];
  for (let n = el.parentElement; n; n = n.parentElement) chain.unshift(n);
  let under = [0, 0, 0, 1];
  for (const n of chain) under = over(rgba(getComputedStyle(n).backgroundColor), under);
  const cs = getComputedStyle(el);
  // A gold button painted on a pseudo-element (direction C) reports through it.
  const pseudo = getComputedStyle(el, "::before");
  const own =
    pseudo.content !== "none" && rgba(cs.backgroundColor)[3] === 0
      ? pseudo.backgroundColor
      : cs.backgroundColor;
  const o = parseFloat(cs.opacity);
  const bgFull = over(rgba(own), under);
  const fgFull = over(rgba(cs.color), bgFull);
  const bg = over(bgFull, under, o);
  const fg = over(fgFull, under, o);
  const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}
function measure() {
  for (const out of document.querySelectorAll("[data-cr]")) {
    const el = out.parentElement.querySelector(".btn");
    if (!el || !el.offsetParent) continue;
    out.textContent = contrastOf(el).toFixed(1) + " : 1";
  }
}

render();
apply();
