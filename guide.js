function fieldGuide(t) {
  const extras = [
    [
      t("怎样获胜", "How to win"),
      t(
        "午夜列车上有五名特工、六个身份。一个身份无人认领。按座位轮流行动，每回合选一项。首轮查验，第 2 轮可密谈，第 3 轮可破案。最先猜对五人身份就赢。",
        "Five agents board the Night Express. One of six roles goes unclaimed. Take one action in seat order. Check from round one, whisper from round two and solve from round three. Match all five first to win.",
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
    together: false,
    ref: false,
    checked: 0,
    share: null,
    // Max betrays first, so the first thing a new player learns is that
    // people here lie. They can replay every outcome afterwards.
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
        ["", "miss", "win", "waited", "checked"].includes(state.result)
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
  if (step <= 2) lesson.together = false;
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
    t("00:05 · 午夜列车", "00:05 · The Night Express"),
    t("第 1 轮 · 查验", "Round 1 · Check"),
    t("第 2 轮 · 密谈", "Round 2 · Whisper"),
    t("第 3 轮 · 面具", "Round 3 · Mask"),
    t("终点站 · 破案", "Last stop · Solve"),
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
          codes[j] +
          "</strong>" +
          (alias(codes[j]) || "·") +
          "</div>",
      )
      .join("") +
    "</div>";
  const action = (label, js, cls = "") =>
    B(label, "lesson." + escapeText(js) + ";drawLesson()", cls);
  const answer = (key, title) =>
    '<div class="lessonNote"><b>' + key + "</b><div>" + title + "</div></div>";
  const code = s.swap ? "F" : "C";
  const hiddenCode = s.swap ? "C" : "F";
  const matchRole = (x) => x + " · " + alias(x);
  const matrix = () =>
    "<table><tr><th></th>" +
    [..."ABCDEF"].map((x) => "<th>" + x + "</th>").join("") +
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
                (s.checked === j && j && x === "B" ? " newMark" : "") +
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
  let lead = "",
    visual = "",
    note = "",
    done = false;
  if (k === 0) {
    lead = t(
      "隧道里，灯灭了。再亮起来时，乘客名单上的身份全被擦掉了。",
      "The train enters a tunnel. When the lights return, every role on the passenger list is gone.",
    );
    visual = s.revealed
      ? matrix() + gauge(120, 120, 1)
      : '<div class="sixRow" aria-hidden="true">' +
        [..."ABCDEF"].map((x) => animal(x)).join("") +
        '</div><div class="manifest" aria-hidden="true">' +
        [..."12345?"]
          .map((x, j) => '<i style="--n:' + j + '">' + x + "</i>")
          .join("") +
        "</div>" +
        action(t("翻开我的身份", "Reveal my role"), "revealed=true");
    note = s.revealed
      ? t(
          "你是 C 乌鸦。每个身份只有一人，其余四人不可能是 C。",
          "You’re C, Crow. Each role has one holder. Nobody else can be C.",
        )
      : t(
          "五名特工，六个身份。一个无人认领。最先认出五人的特工获胜。",
          "Five agents. Six roles. One goes unclaimed. Identify all five first to win.",
        );
    done = true;
  }
  if (k === 1) {
    lead = t(
      "每回合选一个动作。首轮只能查验。你抽到黑熊，想查谁？",
      "Take one action per turn. Round one is checks only. You drew Bear. Who will you check?",
    );
    const left = s.checked === 4 ? 24 : s.checked ? 96 : 120;
    visual =
      '<div class="guideHand"><b>B · ' +
      alias("B") +
      "</b><div>" +
      t("剩 " + left + " 种", left + " left") +
      gauge(left, 120, 1) +
      "</div></div>";
    visual += matrix();
    if (!s.checked)
      visual +=
        '<div class="guideTargets">' +
        persons
          .slice(1)
          .map((p, j) => action(p, "checked=" + (j + 1)))
          .join("") +
        "</div>";
    else {
      done = true;
      visual += action(
        t("换个人试试", "Try someone else"),
        "checked=0",
        "repeat",
      );
      note = answer(
        persons[s.checked] + (s.checked === 4 ? " = " : " ≠ ") + matchRole("B"),
        t(
          (s.checked === 4
            ? "命中。排除 96 种可能。"
            : "未命中，也排除了 24 种可能。") + "只有你看得见。",
          (s.checked === 4
            ? "A hit eliminates 96 possibilities."
            : "Even a miss eliminates 24 possibilities.") +
            " Only you see this.",
        ),
      );
    }
  }
  if (k === 2) {
    lead = t(
      "麦克斯靠过来问：“交换线索吗？”从这轮起，你可以发起密谈。双方秘密选择，提交后锁定。",
      "Max leans in. “Trade clues?” Whispers are now open. Choose in secret. Both decisions lock before the reveal.",
    );
    const share = t("合作", "Cooperate"),
      betray = t("背叛", "Betray");
    if (s.share === null) {
      visual =
        "<small>" +
        t("你邀请了麦克斯", "You invited Max") +
        "</small>" +
        row(action(share, "share=true") + action(betray, "share=false"));
      note = t(
        "合作会交出已有线索。背叛会扣下线索。你猜麦克斯会怎么选？",
        "Cooperate to send recorded clues. Betray to hold them back. What will Max do?",
      );
    } else {
      done = true;
      const sent = persons[s.checked] + (s.checked === 4 ? " = " : " ≠ ") + "B";
      // One deadpan line per outcome, then the plain facts under it.
      const outcome = (s.share ? "C" : "B") + (s.partner ? "C" : "B");
      s.seen = [...new Set([...(s.seen || []), outcome])];
      const verdictLine = {
        CB: t(
          "他收下了你的线索。你收到一个空信封。",
          "He took your clue. You got an empty envelope.",
        ),
        BB: t(
          "两个空信封，郑重地交换了。",
          "Two empty envelopes, solemnly exchanged.",
        ),
        BC: t(
          "他递来一条真线索。你递回去的信封是空的。",
          "He handed over a real clue. Your envelope was empty.",
        ),
        CC: t(
          "你们各得一条真线索。这种事偶尔也会发生。",
          "You each got a real clue. It does happen.",
        ),
      }[outcome];
      visual =
        '<div class="choices demoFlip"><b class="' +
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
        "</b></div>";
      if (!s.share && !s.partner)
        note = answer(
          t("身份泄露", "Roles leaked"),
          t(
            "你和麦克斯的身份各自随机泄露给其余三人之一。可能是同一人。",
            "Each role leaks independently to one of the other three. Someone could learn both.",
          ),
        );
      else
        note = answer(
          (s.partner
            ? t("收到 · 艾瑞丝 = E 苍鹰", "Received · Iris = E Eagle")
            : t("没有收到线索", "No clues received")) +
            "<br>" +
            (s.share
              ? t("送出 · ", "Sent · ") + sent
              : t("没有送出线索", "No clues sent")),
          s.share && s.partner
            ? t(
                "发起者最多收两条，受邀者最多收一条。线索不足不补。",
                "Up to two clues for the initiator and one for the guest. No extra clues are invented.",
              )
            : t(
                "只有背叛者能收到线索，最多两条。",
                "Only the betrayer receives clues, up to two.",
              ),
        );
      if (!s.share && !s.partner) {
        visual +=
          '<div class="tradePaths"><span>' +
          persons[0] +
          " → " +
          persons[2] +
          "</span><span>" +
          persons[1] +
          " → " +
          persons[s.together ? 2 : 4] +
          "</span></div>" +
          action(
            s.together
              ? t("分给两人", "Two recipients")
              : t("同一人截获", "One recipient"),
            "together=!lesson.together",
            "repeat",
          );
      } else if (s.share && s.partner)
        visual +=
          '<div class="tradePaths exchange"><span>' +
          sent +
          " →</span><span>← " +
          persons[2] +
          " = E</span></div>";
      visual +=
        '<p class="whisperLine">' +
        verdictLine +
        '</p><div class="whisperSeen" role="status">' +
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
      visual += action(
        t("更改我的选择", "Try my other choice"),
        "share=!lesson.share",
        "repeat",
      );
      visual += action(
        t(
          "如果麦克斯" + (s.partner ? "背叛" : "合作") + "呢？",
          "What if Max " + (s.partner ? "betrayed" : "cooperated") + "?",
        ),
        "partner=!lesson.partner",
        "repeat",
      );
    }
  }
  if (k === 3) {
    lead = t(
      "你再次查验，抽到了面具。第 2 轮起可能出现，全局最多一张。现在就得决定。",
      "You check again and draw the Mask. It can appear once from round two on. Decide now.",
    );
    visual =
      '<div class="pastClue">' +
      t("其他人眼中", "What others see") +
      " · <s>✓ C</s> → <b>◷ C</b></div>" +
      '<div class="maskPair"><b class=drawn>' +
      (s.swap ? "F" : "C") +
      "</b>" +
      maskCard() +
      '<b class="drawn demoFlip">' +
      (s.swap ? "C" : "?") +
      "</b></div><small>" +
      t("你的身份　 /　 无人认领", "Your role　 /　 Unclaimed") +
      "</small>";
    if (s.swap === null) {
      visual += row(
        action(t("不换身份", "Keep my role"), "swap=false") +
          action(t("盲换身份", "Blind swap"), "swap=true"),
      );
      note = t(
        "盲换会换成无人认领的那个身份，换前看不到。面具只能现在用。",
        "A blind swap trades your role for the unclaimed one, unseen. The Mask can’t be saved for later.",
      );
    } else {
      done = true;
      visual += action(
        t("试试另一种选择", "Try the other choice"),
        "swap=!lesson.swap",
        "repeat",
      );
      note = answer(
        t("你现在是 ", "Your role is ") + matchRole(code),
        t(
          "别人只看到你抽到了面具。◷ 标记面具前的线索，可能已失效。",
          "Others see only that you drew the Mask. ◷ marks earlier clues that may be outdated.",
        ),
      );
    }
  }
  if (k === 4) {
    const solved = s.result === "win",
      miss = s.result === "miss",
      safe = s.result === "checked" || s.result === "waited";
    lead = t(
      "第 3 轮起就能破案。几轮后，无人认领的身份已确定，只差麦克斯和里奥。已知身份自动填好。",
      "Solve from round three. You’ve deduced the unclaimed role. Known roles fill in, leaving Max and Leo.",
    );
    visual =
      "<small>" +
      t("无人认领 · ", "Unclaimed · ") +
      matchRole(hiddenCode) +
      "</small>" +
      deck(
        code +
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
    if (solved) {
      lead = t(
        "列车到站了。名单上的身份全部对上了。",
        "The train pulls in. Every role on the list matches.",
      );
      note = answer(
        t("破案成功", "Case solved"),
        t("无人认领的是 ", "The unclaimed role was ") +
          matchRole(hiddenCode) +
          t("。破案不用提交它。", ". Leave it out of your answer."),
      );
    } else if (miss) {
      visual +=
        '<div class="demoCheck">' +
        t("1号猜错了。", "Seat 1 guessed wrong.") +
        "</div>";
      note = t(
        "大家只知道谁猜错了。你的身份和答案保密。下轮不能破案，仍能查验或密谈。这次只剩唯一解，可以等待。",
        "Only the failed attempt is public. Your role and guess stay private. No solving next round. Checks and whispers stay open. Only one answer remains here, so you can wait.",
      );
      visual += action(
        t("下一轮 · 等待", "Next turn · Wait"),
        'pick="D";lesson.result="waited"',
        "gold",
      );
    } else if (!s.pick) {
      visual +=
        "<small>" +
        t(
          "麦克斯是谁？选定后，另一张归里奥。",
          "Who is Max? Leo gets the other role.",
        ) +
        "</small>" +
        row(
          ["A", "D"]
            .map((x) => action(matchRole(x), 'pick="' + x + '"'))
            .join(""),
        );
      visual += action(
        t("先查验麦克斯", "Check Max first"),
        'pick="D";lesson.result="checked"',
        "repeat",
      );
      note = t(
        "可以冒险猜，也可以再查验。先猜对五人身份就赢。",
        "Risk a guess or spend a turn checking. First correct answer wins.",
      );
    } else {
      if (safe)
        note = answer(
          s.result === "waited"
            ? t("排除错误答案 · 麦克斯 = D", "By elimination · Max = D")
            : t("查验确认 · 麦克斯 = D", "Confirmed · Max = D"),
          t(
            "又轮到你了。现在可以破案。",
            "It’s your turn again. You can solve now.",
          ),
        );
      visual += row(
        (safe ? "" : action(t("重选", "Change"), 'pick=""')) +
          action(
            t("提交答案", "Submit answer"),
            'result=lesson.pick==="D"?"win":"miss"',
            "gold",
          ),
      );
    }
  }
  if (k === 5) {
    lead = t(
      "知道真相的人，未必愿意告诉你。",
      "The people who know the truth may not care to tell you.",
    );
    visual = deck(code + "DEAB", 0);
    note = t(
      "查验找线索，密谈赌信任。第 3 轮起可以破案。",
      "Check for clues. Whisper for trust. Solve from round three.",
    );
  }
  const home = !$("home").hidden;
  const controls =
    k === 5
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
      : k === 4 && s.result === "win"
        ? B(t("完成教学", "Finish walkthrough"), "tutorialStep(5)", "gold")
        : row(
            (k ? B(t("上一步", "Back"), "tutorialStep(" + (k - 1) + ")") : "") +
              (done
                ? B(
                    k
                      ? t("下一步", "Next")
                      : t("开始试玩", "Start walkthrough"),
                    "tutorialStep(" + (k + 1) + ")",
                    "gold",
                  )
                : ""),
          );
  $("briefing").innerHTML =
    header +
    "<div class=bar><small>" +
    t("教学局", "Practice case") +
    "　" +
    (k + 1) +
    " / 6</small>" +
    B(t("↻ 重来", "↻ Retry"), "tutorialStep(" + k + ")", "repeat") +
    "</div><div class=steps>" +
    titles
      .map((_, j) => '<i class="' + (j <= k ? "done" : "") + '"></i>')
      .join("") +
    "</div><section aria-live=polite><h3>" +
    titles[k] +
    "</h3><p>" +
    lead +
    '</p><div class="lesson lesson' +
    k +
    '">' +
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
