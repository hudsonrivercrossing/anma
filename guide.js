function fieldGuide(t) {
  const extras = [
    [
      t("怎样获胜", "How to win"),
      t(
        "末班夜车上有五名特工、六个身份。一个身份无人认领。按座位轮流行动，每回合选一项。首轮查验，第 2 轮可密谈，第 3 轮可破案。最先猜对五人身份就赢。",
        "Five agents board the last night train. One of six roles goes unclaimed. Take one action in seat order. Check from round one, whisper from round two and solve from round three. Match all five first to win.",
      ),
    ],
    [
      t("密谈结果", "Whisper outcomes"),
      t(
        "双方合作，发起者最多收两条，受邀者最多收一条。只有一方背叛，背叛者最多收两条，合作者收不到。双方背叛，各自的身份分别随机泄露给其余三人中的一人，可能是同一人。",
        "Both cooperate: the initiator gets up to two clues, the guest up to one. Only one betrays: the betrayer gets up to two, the other gets none. Both betray: each role leaks independently to one of the other three. One person may receive both.",
      ),
    ],
    [
      t("破案与猜错", "Solving and mistakes"),
      t(
        "已确定的身份自动填好，无人认领的身份不用填。猜错只公开谁猜错了。下轮不能破案，可查验、发起或接受密谈。",
        "Confirmed roles fill in automatically. Skip the unclaimed role. Only the name of the player who guessed wrong is public. Next round they can check, invite or accept a whisper, but cannot solve.",
      ),
    ],
    [
      t("进度槽与旧线索", "Progress and old clues"),
      t(
        "剩余排列越少，进度越高。分段条显示推理进度，不代表胜率。面具可能让进度回退。只有抽牌者知道是否盲换。",
        "Fewer possibilities fill the segments. They measure deduction, not win probability. A Mask may reduce progress. Only its holder knows whether they swapped.",
      ),
    ],

    [
      t("查验与推理手册", "Checks and the notebook"),
      t(
        "从未锁定的身份中随机抽一张。无人认领的那个也可能被抽到。✓ 确认，× 排除。点格子看证据。关闭自动推理只隐藏推导结果。无可查身份时可以等待。",
        "Draw a random unresolved role. It could be the unclaimed one. ✓ confirms, × rules out. Tap a cell for evidence. Manual mode hides deductions. Wait if no checks remain.",
      ),
    ],
    [
      t("密谈次数与线索", "Whisper limits"),
      t(
        "每轮最多参与一次。受邀必须回应，不占主动行动。合作会送出已有证据，不送自己的身份。线索不足不补，重复会标记。",
        "One whisper per round. You must answer invitations, but keep your turn. Cooperating sends recorded clues, never your own role. No filler. Repeats are marked.",
      ),
    ],
    [
      t("抽到面具后", "After the Mask"),
      t(
        "从第 2 轮起，在前六次符合条件的查验中随机出现，全局最多一张。不换或盲换都结束行动。◷ 标记面具前的旧证据。此前猜错的排列可能重新成立。",
        "From round two, one Mask can appear in the first six eligible checks. Either choice ends the turn. ◷ marks pre-Mask clues. Previously rejected answers can become possible again.",
      ),
    ],
    [
      t("托管与房间", "Rooms and auto-play"),
      t(
        "开启托管后，每个行动阶段限时 60 秒，密谈 30 秒。超时电脑代选。掉线 30 秒后由电脑代打。关闭后等人重连。主动退出始终由电脑接手。房主离线 60 秒可移交。无人加入或操作满 24 小时，房间和排行清除。",
        "Auto-play gives each action stage 60s and whispers 30s. A bot acts on timeout or after 30s offline. With it off, the table waits. Leaving always hands control to a bot. Hosting transfers after 60s offline. Rooms and scores expire after 24h without joins or human moves.",
      ),
    ],
    [
      t("排名与积分", "Standings"),
      t(
        "破案者第一。其余按剩余可能性从少到多排名。头衔可能透露面具选择。两名以上真人才计分。真人第一得真人数对应的分数，第二从人数减二逐名减到零。并列平分。破案另加两分和一胜。主动回合托管超过一半不计分和胜场。",
        "Solver first, then fewest possibilities. Titles may reveal Mask choices. With at least two humans, human places score N, N−2, N−3 down to zero. Ties split points. A human solver adds two points and one win. Over half your turns automated means no points or wins.",
      ),
    ],
  ];
  const entries = [
    [0, "① ② ③ ④ ⑤", "A B C D E · ?"],
    [3, "·　·　·", "×　✓　×"],
    [4, "B ?", "B　×"],
    [1, "① ⇄ ②", "① → ③　② → ④"],
    [6, "✓ C", "◷ C"],
    [2, "C ? E ? B", "C D E A B"],
    [7, "60 s　/　30 s", t("电脑代选", "Auto-play")],
    [8, "24 → 1", t("锁定答案", "Solved order")],
  ];
  return (
    "<aside>" +
    entries
      .map(([n, from, to]) => {
        const [title, body] = extras[n];
        const extra =
          n === 1
            ? extras[5][1]
            : n === 3
              ? t(
                  "· 未知，✓ 确认，× 排除，◷ 旧线索。",
                  " · unknown, ✓ confirmed, × excluded, ◷ historical.",
                )
              : "";
        return (
          '<details class="reference"><summary>' +
          title +
          '</summary><button class="referenceDemo" onclick="replayExample(this)" aria-label="' +
          t("重播", "Replay") +
          '"><span>' +
          from +
          "</span> → <b>" +
          to +
          "</b> ↻</button><p>" +
          body +
          " " +
          extra +
          "</p></details>"
        );
      })
      .join("") +
    "</aside>"
  );
}
function replayExample(button) {
  if (matchMediaSafe()) return;
  for (const [j, part] of Array.from(button.children).entries())
    part.animate(
      [
        { opacity: 0.2, transform: "translateY(4px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 350, delay: j * 320, fill: "backwards" },
    );
}
$("briefing").addEventListener(
  "toggle",
  (event) => {
    if (event.target.open && event.target.matches(".reference"))
      replayExample(event.target.querySelector("button"));
  },
  true,
);
// A separate scripted hand. Never use the room RNG, session or current notebook.
let lesson;
function briefing(resume = false) {
  if (resume && lesson && lesson.step < 5) {
    drawLesson();
    return;
  }
  lesson = {
    step: 0,
    revealed: false,
    ref: false,
    checked: 0,
    share: null,
    partner: false,
    seen: [],
    swap: null,
    pick: "",
    result: "",
  };
  if (resume) {
    try {
      const state = JSON.parse(read("lesson"));
      if (
        state &&
        [0, 1, 2, 3, 4].includes(state.step) &&
        [0, 1, 2, 3, 4].includes(state.checked) &&
        ["", "A", "D"].includes(state.pick) &&
        ["", "miss", "win"].includes(state.result)
      ) {
        for (const key of Object.keys(lesson))
          if (
            typeof state[key] === "boolean" ||
            state[key] === null ||
            ["step", "checked", "pick", "result"].includes(key)
          )
            lesson[key] = state[key];
      }
    } catch {}
  }
  drawLesson();
}
function tutorialStep(step) {
  lesson.step = step;
  if (step === 0) lesson.revealed = false;
  if (step <= 1) lesson.checked = 0;
  if (step <= 2) {
    lesson.share = null;
    lesson.partner = false;
    lesson.seen = [];
  }
  if (step <= 3) lesson.swap = null;
  lesson.pick = lesson.result = "";
  drawLesson();
}
// One button drives the whole lesson. A press either makes the next thing
// happen, showing the tap that causes it, or moves on to the next screen.
// Returns [which option is tapped, what it changes], or null when the screen
// has nothing left to show.
function lessonBeat() {
  const s = lesson;
  if (s.step === 0) return s.revealed ? null : ["", () => (s.revealed = true)];
  if (s.step === 1) return s.checked ? null : ["check4", () => (s.checked = 4)];
  if (s.step === 2) {
    // He betrays you, you both betray, you betray him, you both cooperate.
    const o = ["CB", "BB", "BC", "CC"][s.seen.length];
    return o
      ? [
          o[0] === "C" ? "share" : "betray",
          () => {
            s.share = o[0] === "C";
            s.partner = o[1] === "C";
          },
        ]
      : null;
  }
  if (s.step === 3)
    return s.swap === null ? ["swap", () => (s.swap = true)] : null;
  if (s.step === 4) {
    if (s.result === "win") return null;
    // A wrong guess first, so its cost is seen, then the right one.
    const x = s.result === "miss" ? "D" : "A";
    return [
      "pick" + x,
      () => {
        s.pick = x;
        s.result = x === "D" ? "win" : "miss";
      },
    ];
  }
  return null;
}
function lessonNext() {
  const beat = lessonBeat();
  if (!beat) return tutorialStep(lesson.step + 1);
  const root = $("briefing");
  if (root.inert) return;
  const target = beat[0] && root.querySelector('[data-demo="' + beat[0] + '"]');
  const go = () => {
    root.inert = false;
    beat[1]();
    drawLesson();
  };
  // Nothing to tap, or no animation support: just show the result.
  if (!target || !target.animate) return go();
  root.inert = true;
  target.classList.add("demoTap");
  target.scrollIntoView?.({ block: "nearest" });
  setTimeout(go, matchMediaSafe() ? 260 : 620);
}
function drawLesson() {
  if (!new URLSearchParams(location.search).has("guide"))
    if (lesson.step === 5) {
      write("trained", "1");
      if ($("learnNow")) $("learnNow").hidden = true;
    }
  write("lesson", lesson.step === 5 ? "" : JSON.stringify(lesson));
  const root = $("briefing"),
    key = document.activeElement?.getAttribute("onclick");
  const y = $("pop").scrollTop;
  const section = lesson.step + ":" + lesson.ref;
  const same = root.dataset.section === section;
  root.dataset.section = section;
  function restoreLesson() {
    if (!$("pop").open || $("pop").dataset.panel !== "guide") return;
    const target =
      Array.from(root.querySelectorAll("button:not(:disabled)")).find(
        (b) => b.getAttribute("onclick") === key,
      ) || root.querySelector(".guideHint, h3, .guideTop button");
    if (target) {
      target.tabIndex = target.matches("button") ? 0 : -1;
      target.focus({ preventScroll: true });
    }
    $("pop").scrollTop = same ? y : 0;
    if (same && target?.matches(".guideHint"))
      target.scrollIntoView?.({ block: "nearest" });
  }
  const s = lesson,
    k = s.step;
  const t = (z, e) => (en ? e : z);
  const persons = en
    ? ["You", "Max", "Iris", "Leo", "Cole"]
    : ["你", "麦克斯", "艾瑞丝", "里奥", "科尔"];
  const titles = [
    t("00:05 · 末班夜车", "00:05 · The Last Night Train"),
    t("查验", "Check"),
    t("密谈", "Whisper"),
    t("面具", "The Mask"),
    t("破案", "Solve"),
    t("准备出发", "Ready to board"),
  ];
  const header =
    '<div class="guideTop">' +
    [t("试玩教学", "Walkthrough"), t("玩法速查", "Quick guide")]
      .map(
        (x, j) =>
          '<button aria-pressed="' +
          (s.ref === !!j) +
          '" onclick="lesson.ref=' +
          !!j +
          ';drawLesson()">' +
          x +
          "</button>",
      )
      .join("") +
    "</div>";
  if (s.ref) {
    $("briefing").innerHTML = header + fieldGuide(t);
    restoreLesson();
    return;
  }
  const face = (x) =>
    x === "?"
      ? "?"
      : '<span class="role" data-role="' + x + '">' + animal(x) + "</span>";
  const deck = (codes, focus) =>
    "<div class=cards>" +
    persons
      .map(
        (p, j) =>
          '<div class="card ' +
          (j === focus ? "mine" : "") +
          '">' +
          p +
          "<strong>" +
          face(codes[j]) +
          "</strong>" +
          (alias(codes[j]) || "·") +
          "</div>",
      )
      .join("") +
    "</div>";
  // The options are shown as the game shows them, but only Next presses them.
  const option = (label, mark) =>
    '<button type="button" tabindex="-1" data-demo="' +
    mark +
    '">' +
    label +
    "</button>";
  const answer = (key, title) =>
    '<div class="lessonNote"><b>' + key + "</b><div>" + title + "</div></div>";
  const matrix = () =>
    "<table><tr><th></th>" +
    [..."ABCDEF"]
      .map(
        (x) => '<th class="role" data-role="' + x + '">' + animal(x) + "</th>",
      )
      .join("") +
    "</tr>" +
    persons
      .map(
        (p, j) =>
          "<tr><th>" +
          p +
          "</th>" +
          [..."ABCDEF"]
            .map((x) => {
              const known =
                j === 0 ? "C" : s.checked === 4 && j === 4 ? "B" : null;
              const mark = known
                ? x === known
                  ? "✓"
                  : "×"
                : x === "C" ||
                    (x === "B" && (s.checked === j || s.checked === 4))
                  ? "×"
                  : "·";
              return (
                '<td class="' +
                (mark === "✓" ? "y" : mark === "×" ? "n" : "") +
                (s.checked === j && j && x === "B" ? " newMark newest" : "") +
                '">' +
                mark +
                "</td>"
              );
            })
            .join("") +
          "</tr>",
      )
      .join("") +
    "</table>";
  // Every screen is one short lead, one picture and one thing to tap.
  let lead = "",
    visual = "",
    note = "";
  if (k === 0) {
    if (!s.revealed) {
      visual =
        '<div class="storyLines">' +
        [
          t(
            "零点零五分，末班夜车。六个位子，五个人。没人问第六个。",
            "00:05, the last night train. Six seats, five people. Nobody asks about the sixth.",
          ),
          t(
            "信封里六个代号：信天翁、黑熊、乌鸦、白鹿、苍鹰、赤狐。一人一张，不许说。多的那张，留在空位上。",
            "Six codenames in the envelope: Albatross, Bear, Crow, Deer, Eagle, Fox. One each. Say nothing. The spare stays on the empty seat.",
          ),
          t(
            "背面写着任务：到站前，把每个人和代号对上。",
            "The job is on the back: before the last stop, match everyone to a codename.",
          ),
          t(
            "先对全的人，拿走回程票。票只有一张。不像是数错了。本该停的那一站亮着灯，过去了。没人抬头。",
            "First to do it takes the return ticket. There is only one. It does not look like a miscount. The station where the train should have stopped goes by, lights on. Nobody looks up.",
          ),
        ]
          .map((x, j) => '<p style="--n:' + j + '">' + x + "</p>")
          .join("") +
        '</div><div class="sixRow" aria-hidden="true">' +
        [..."ABCDEF"].map((x) => animal(x)).join("") +
        "</div>";
    } else {
      lead = t(
        "你摸出自己那一张，只翻给自己看。这个代号，就是你这一局的身份。",
        "You find your own card and turn it over where only you can see. That codename is your role for this game.",
      );
      visual =
        '<div class="roleReveal role demoFlip" data-role="C">' +
        animal("C") +
        "<b>" +
        t("你是乌鸦", "You are the Crow") +
        "</b></div>";
      note = t(
        "你可以查人，也可以找人私下交换情报。对方给你的，不一定是真的。",
        "You can check people, or trade intel in private. What they hand you is not always true.",
      );
    }
  }
  // The lessons are built from the board's own parts, so what a new player
  // learns here is what they meet in a game: the notebook, one sentence under
  // it, and the tray with a title, a line of guidance and its buttons.
  const said = (head, why, chips = "", loud = false) =>
    '<div class="lessonSaid' +
    (loud ? " loud" : "") +
    '">' +
    (chips ? '<div class="revealLine">' + chips + "</div>" : "") +
    "<strong>" +
    head +
    "</strong>" +
    (why ? '<small class="cause">' + why + "</small>" : "") +
    "</div>";
  const tray = (title, sub, buttons, wait = false) =>
    '<div class="lessonTray"><div class="trayNow"><div class="trayTitle">' +
    title +
    "</div>" +
    (wait ? waitDots() : "") +
    '</div><div class="traySub">' +
    sub +
    "</div>" +
    buttons +
    "</div>";
  const idle =
    '<div class="row idle">' +
    [t("查验", "Check"), t("密谈", "Whisper"), t("破案", "Solve")]
      .map((x) => '<button type="button" disabled>' + x + "</button>")
      .join("") +
    "</div>";
  const waitTray = () =>
    tray(t("等待其他人行动", "Waiting for the others"), "", idle, true);
  if (k === 1) {
    if (!s.checked) {
      lead = t(
        "轮到你了。查验：抽一张身份牌，再指一个人。",
        "Your turn. To check, draw a role card, then point at someone.",
      );
      visual =
        matrix() +
        tray(
          '<span class="role" data-role="B">' +
            animal("B") +
            "</span>" +
            t("查验谁？", "Check whom?"),
          t(
            "你抽到了黑熊。结果只有你看得见。",
            "You drew the Bear. Only you see the result.",
          ),
          '<div class="row guideTargets">' +
            persons
              .slice(1)
              .map((p, j) => option(p, "check" + (j + 1)))
              .join("") +
            "</div>",
        );
    } else {
      const hit = s.checked === 4,
        left = hit ? 24 : 96;
      lead = t(
        "结果盖在记事本的格子里，下面一句话说明。",
        "The result is stamped in the notebook, with one sentence under it.",
      );
      visual =
        matrix() +
        said(
          hit
            ? t(persons[4] + "就是黑熊。", persons[4] + " is the Bear.")
            : t(
                persons[s.checked] + "不是黑熊。",
                persons[s.checked] + " is not the Bear.",
              ),
          t(
            "记事本替你把能排除的都排除了。还剩 " + left + " 种可能。",
            "Your notebook rules out everything it can. " +
              left +
              " possibilities left.",
          ),
        ) +
        waitTray();
    }
  }
  if (k === 2) {
    const share = t("合作", "Cooperate"),
      betray = t("背叛", "Betray");
    lead = t(
      "麦克斯靠过来：“交换线索吗？”你们各自秘密选择，同时亮出。",
      "Max leans in. “Trade clues?” You each choose in secret and show together.",
    );
    if (s.share !== null) {
      const outcome = (s.share ? "C" : "B") + (s.partner ? "C" : "B");
      s.seen = [...new Set([...(s.seen || []), outcome])];
      visual =
        said(
          {
            CB: t(persons[1] + "背叛了你。", persons[1] + " betrayed you."),
            BB: t("你们互相背叛。", "You betrayed each other."),
            BC: t(
              "你背叛了" + persons[1] + "。",
              "You betrayed " + persons[1] + ".",
            ),
            CC: t("你们都选了合作。", "You both cooperated."),
          }[outcome],
          {
            CB: t(
              "他收下了你的线索。你收到一个空信封。",
              "He took your clue. You got an empty envelope.",
            ),
            BB: t(
              "两个空信封，郑重地交换了。你们的身份各自泄露给了一位旁人。",
              "Two empty envelopes, solemnly exchanged. Each of your roles leaked to a bystander.",
            ),
            BC: t(
              "他递来一条真线索。你递回去的信封是空的。",
              "He handed over a real clue. Your envelope was empty.",
            ),
            CC: t(
              "你们各得一条真线索。这种事偶尔也会发生。",
              "You each got a real clue. It does happen.",
            ),
          }[outcome],
          '<span class="choices demoFlip"><b class="' +
            (s.share ? "shared" : "betrayed") +
            '">' +
            persons[0] +
            " · " +
            (s.share ? share : betray) +
            '</b><b class="' +
            (s.partner ? "cooperated" : "betrayed") +
            '">' +
            persons[1] +
            " · " +
            (s.partner ? share : betray) +
            "</b></span>",
          outcome === "CB",
        ) +
        '<div class="whisperSeen" role="status">' +
        ["CB", "BB", "BC", "CC"]
          .map(
            (x) => '<i class="' + (s.seen.includes(x) ? "on" : "") + '"></i>',
          )
          .join("") +
        t(
          "已见 " + s.seen.length + " / 4 种结局",
          s.seen.length + " of 4 outcomes seen",
        ) +
        "</div>";
    }
    visual += tray(
      t("密谈 · " + persons[1], "Whisper · " + persons[1]),
      s.share === null
        ? t(
            "合作：交出线索。背叛：只拿不给。都背叛：谁也拿不到，身份还会泄露。",
            "Cooperate: hand over clues. Betray: take without giving. Both betray: nobody gets anything, and roles leak.",
          )
        : s.seen.length < 4
          ? t("下一步，看另一种结局。", "Next shows another ending.")
          : t("四种结局都在这了。", "Those are all four endings."),
      row(option(share, "share") + option(betray, "betray")),
    );
  }
  // After a blind swap the player holds the Fox and the Crow goes unclaimed.
  const mine = s.swap ? "F" : "C",
    spare = s.swap ? "C" : "F";
  if (k === 3) {
    const card = (x) =>
      '<b class="drawn' +
      (x === "?" ? "" : " role") +
      '" data-role="' +
      x +
      '">' +
      (x === "?" ? "?" : animal(x)) +
      "</b>";
    visual =
      '<div class="maskPair">' +
      card(mine) +
      maskCard() +
      card(s.swap ? "C" : "?") +
      "</div><small>" +
      t("你的身份　 /　 没人认领的", "Your role　 /　 The unclaimed one") +
      "</small>";
    if (s.swap === null) {
      lead = t(
        "你又查验了一次。这回抽到的不是身份牌，是面具。",
        "You check again. This time you draw the Mask, not a role card.",
      );
      visual += tray(
        t("面具 · 现在换身份吗？", "The Mask · Swap roles now?"),
        t(
          "可以和没人认领的那个身份对调，换之前看不到它是谁。只能现在决定。",
          "You may trade roles with the unclaimed one, unseen. Decide now or never.",
        ),
        row(
          option(t("不换身份", "Keep my role"), "keep") +
            option(t("盲换身份", "Blind swap"), "swap"),
        ),
      );
    } else {
      visual +=
        said(
          s.swap
            ? t(
                "你现在是赤狐。乌鸦成了没人认领的身份。",
                "You are now the Fox. The Crow is the unclaimed role.",
              )
            : t("你还是乌鸦。", "You are still the Crow."),
          t(
            "别人只知道你抽到了面具，不知道你换没换。他们之前关于你的线索，可能已经作废。",
            "Others know only that you drew the Mask, not whether you swapped. What they knew about you may no longer hold.",
          ),
        ) + waitTray();
    }
  }
  if (k === 4) {
    const solved = s.result === "win",
      miss = s.result === "miss";
    lead = solved
      ? t(
          "列车到站了。五个身份全部对上。",
          "The train pulls in. All five roles match.",
        )
      : t(
          "几轮之后，名单只剩两个空位。麦克斯是谁？另一个归里奥。",
          "A few rounds later, two blanks remain. Who is Max? Leo gets the other.",
        );
    visual = deck(
      mine +
        (s.pick || "?") +
        "E" +
        (s.pick ? (s.pick === "D" ? "A" : "D") : "?") +
        "B",
      1,
    );
    if (solved || miss)
      visual =
        '<div class="tutorialVerdict ' +
        (solved ? "correct" : "incorrect") +
        '">' +
        visual +
        "</div>";
    if (solved)
      note = answer(
        t("破案成功", "Case solved"),
        t(
          "多出来的那个身份是" + alias(spare) + "，没人认领。破案不用管它。",
          "The spare role, the " +
            alias(spare) +
            ", went unclaimed. You never need to name it.",
        ),
      );
    else
      visual +=
        (miss
          ? said(
              t(
                "猜错了。麦克斯不是信天翁。",
                "Wrong. Max is not the Albatross.",
              ),
              t(
                "真实对局里，猜错要停一轮才能再破案。别人只知道你猜错了，不知道你猜的是什么。",
                "In a real game a wrong guess costs you one round before you can solve again. Others learn only that you missed, not what you guessed.",
              ),
              "",
              true,
            )
          : "") +
        tray(
          t("破案", "Solve"),
          t(
            "第 3 轮起可以破案。先对全五个人的赢。",
            "You can solve from round three. First to match all five wins.",
          ),
          row(["A", "D"].map((x) => option(alias(x), "pick" + x)).join("")),
        );
  }
  if (k === 5) {
    lead = t(
      "知道真相的人，未必愿意告诉你。",
      "The people who know the truth may not care to tell you.",
    );
    visual =
      '<ul class="recap">' +
      [
        [t("查验", "Check"), t("找线索", "find clues")],
        [t("密谈", "Whisper"), t("赌信任", "gamble on trust")],
        [
          t("破案", "Solve"),
          t("先认全五人的赢", "first to name all five wins"),
        ],
      ]
        .map((x) => "<li><b>" + x[0] + "</b>" + x[1] + "</li>")
        .join("") +
      "</ul>";
    note = t(
      "面具这类少见的情况，遇到时会当场说明。",
      "Rare events such as the Mask are explained when they happen.",
    );
  }
  const home = !$("home").hidden;
  const last = titles.length - 1;
  const controls =
    k === last
      ? home
        ? row(
            B(t("创建房间", "Create room"), "netForm(true)") +
              B(t("单人练习", "Practice"), "closePop();launch()", "gold"),
          )
        : B(
            live && !live.game
              ? t("返回房间", "Back to room")
              : t("返回牌桌", "Return to game"),
            "closePop()",
            "gold",
          )
      : row(
          (k ? B(t("上一步", "Back"), "tutorialStep(" + (k - 1) + ")") : "") +
            B(
              k === 0 && !s.revealed
                ? t("翻开我的身份牌", "Turn over my card")
                : k === 4 && s.result === "win"
                  ? t("完成教学", "Finish walkthrough")
                  : t("下一步", "Next"),
              "lessonNext()",
              "gold",
            ),
        );
  $("briefing").innerHTML =
    header +
    '<div class="steps" role="img" aria-label="' +
    t(
      "第 " + (k + 1) + " 步，共 " + titles.length + " 步",
      "Step " + (k + 1) + " of " + titles.length,
    ) +
    '">' +
    titles
      .map((_, j) => '<i class="' + (j <= k ? "done" : "") + '"></i>')
      .join("") +
    "</div><section aria-live=polite><h3>" +
    titles[k] +
    "</h3>" +
    (lead ? "<p>" + lead + "</p>" : "") +
    '<div class="lesson lesson' +
    k +
    '" inert>' +
    visual +
    "</div>" +
    (note ? '<div class="guideHint">' + note + "</div>" : "") +
    "</section><div class=guideActions>" +
    controls +
    "</div>";
  restoreLesson();
}
if (
  new URLSearchParams(location.search).get("guide") === "1" &&
  !roomId &&
  !studio &&
  !demoChoice
)
  rules();
