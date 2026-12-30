let finalState,
  localRoom = { match: 0 },
  startedAt = Date.now();
function formatPoints(x) {
  return Number(x.toFixed(2));
}
function titleName(a) {
  return tag(a) + (a >= H ? " · Bot" : live ? " · " + name(a) : " · 真人");
}
// Count the seat's own actions from its private journal. Rooms send the
// journal to its owner only, so this works the same online and in practice.
function deeds(log, seat) {
  const n = (re) => log.filter((entry) => re.test(entry)).length;
  return {
    talks: n(/　你(合作|背叛)，对方/),
    fox: n(/你背叛，对方合作/),
    victim: n(/你合作，对方背叛/),
    mutual: n(/你合作，对方合作/),
    leaks: n(/截获　/),
    checks: n(/查验　/),
    hits: n(/查验　P\d 是/),
    misses: n(new RegExp("　P" + (seat + 1) + " 破案失败")),
  };
}
// Everyone gets an ending of their own. The winner's name moves below it.
function ending(me, d) {
  return me.win
    ? ["你破解了暗码", "You cracked the code"]
    : me.left === 1
      ? ["只差一步", "One move away"]
      : d.leaks >= 2
        ? ["秘密找上了你", "Secrets found you"]
        : d.fox >= 2
          ? ["你的谎言很有市场", "Your lies found buyers"]
          : // "Nearly" has to be true: second place with almost nothing left.
            me.rank === 2 && me.left <= 3
            ? ["险些破案", "Nearly there"]
            : ["真相揭晓", "The truth is out"];
}
// One line for the score ticket, taken from what the player actually did.
function highlight(me, d) {
  const times = (n, one, many) => (n === 1 ? one : n + many);
  if (me.win && me.left > 1)
    return [
      "还剩 " + me.left + " 种可能，押中了答案。",
      "Called it with " + me.left + " possibilities left.",
    ];
  if (me.win)
    return [
      "查验 " + d.checks + " 次，密谈 " + d.talks + " 次，率先破案。",
      times(d.checks, "1 check", " checks") +
        ", " +
        times(d.talks, "1 whisper", " whispers") +
        ". First to solve.",
    ];
  if (me.left === 1)
    return [
      "只剩一种可能。列车先到站了。",
      "One possibility left. The train pulled in first.",
    ];
  if (d.fox >= 2)
    return [
      "背叛得手 " + d.fox + " 次。对方都选了合作。",
      d.fox + " betrayals landed. They had all cooperated.",
    ];
  if (d.leaks)
    return [
      "别人互相背叛，我截获了 " + d.leaks + " 个身份。",
      "They double-crossed each other. I caught " +
        times(d.leaks, "a role", " roles") +
        ".",
    ];
  if (d.victim >= 2 && d.victim === d.talks)
    return [
      "我相信了 " + d.victim + " 次，" + d.victim + " 次都被骗了。",
      "I trusted " + d.victim + " times. All " + d.victim + " lied.",
    ];
  if (d.victim >= 2)
    return [
      d.talks + " 次密谈，被背叛 " + d.victim + " 次。",
      d.talks + " whispers. Betrayed in " + d.victim + ".",
    ];
  if (d.mutual >= 2)
    return [
      "谈成 " + d.mutual + " 次合作，双方都守了约。",
      d.mutual + " honest trades. Both sides kept their word.",
    ];
  if (d.misses)
    return [
      "抢答 " + d.misses + " 次，离答案还剩 " + me.left + " 种可能。",
      times(d.misses, "One early guess", " early guesses") +
        ". " +
        me.left +
        " possibilities from the answer.",
    ];
  if (d.checks >= 2 && d.hits * 2 >= d.checks)
    return [
      "查验 " + d.checks + " 次，命中 " + d.hits + " 次。",
      d.hits + " hits in " + d.checks + " checks.",
    ];
  return null;
}
function finishLocal() {
  localRoom.match++;
  const rows = rankMatch(P, w, H, all.length / letters.length);
  credit(localRoom, rows);
  endVerdict(w, H === 1 ? 0 : -1);
  showResults(rows, localRoom.leaders, Date.now() - startedAt);
}
// The dock under the result tickets, always built from the room's real state.
function dockHTML() {
  return !live
    ? row(B("返回首页", "goHome()") + B("再来一局", "start()", "gold"))
    : live.players[v]?.ready
      ? "<div class=readyButtons></div>"
      : row(
          B(pairText("退出房间", "Leave room"), "exitRoom()", "leave") +
            B(
              pairText("再来一局", "Play again") +
                '<small class="readyAction">' +
                pairText("准备并进入等待室", "Ready up and wait") +
                "</small>",
              "readyUp(this)",
              "gold",
            ),
        );
}
function resultsDock() {
  const dock = document.querySelector(".finish + .dock");
  if (!dock || !live) return;
  const entry = dock.querySelector(".detailEntry");
  dock.innerHTML = dockHTML();
  if (entry) dock.prepend(entry);
  readyDock();
}
function showResults(rows, leaders = [], elapsed) {
  freeTurn = false;
  dockSize?.disconnect();
  finalState = { rows, leaders, elapsed };
  const me =
    live || H === 1 ? rows.find((x) => x.j === (live ? v : 0)) : rows[0];
  const personal = live ? P[v]?.trace : H === 1 ? P[0]?.metrics?.trace : [];
  const miss = me.j !== w && personal?.findLast((e) => e[1] === "破案失败");
  const seconds = Math.floor((elapsed || 0) / 1000);
  const acts = deeds(P[me.j].log || [], me.j);
  // The log lives under "Game details" here, so the header button steps aside.
  $("board").classList.add("ended");
  $("board").style.paddingBottom = "155px";
  $("board").innerHTML = `<section class="finish">
 <div class="ticketStage">
 <div class="recapTitle"><strong>${pairText(...ending(me, acts))}</strong>${me.win ? "" : "<small>" + tag(w) + pairText(" 先猜中了。", " guessed it first.") + (miss ? ' <span class="verdictNote">' + pairText("你在第 " + miss[0] + " 轮破案失败过。", "You missed in round " + miss[0] + ".") + "</span>" : "") + "</small>"}</div>
 <div class="ticketRail"></div><div class="deckNav"><div class="ticketIndex"></div></div>
 <small class="turnHint"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="6" y="3" width="12" height="18" rx="2"/><path d="M4 9C-3 15 10 17 16 15M20 9Q25 12 20 14M13 12l3 3-3 3"/></svg>${pairText("轻点翻面", "Tap to flip")}</small>
 <button class="ratioPref" translate=no onclick="ratioPref(this)">${ratioPrefLabel()}</button>
 ${rows.length > 1 ? `<button class="tableEntry" onclick="tableCard()">${pairText("全桌合影", "Table card")}</button>` : ""}
 </div><button class=detailEntry onclick="openDetails()">${pairText("查看本局详情", "Game details")} ︿</button>
 <dialog id=detailPanel aria-labelledby=detailTitle><div class="bar detailTitle"><strong id=detailTitle>${pairText("本局详情", "Game details")}</strong>${B(pairText("关闭", "Close"), "$('detailPanel').close()", "dismissDetails")}</div>
 <div class="row tabs">${["本局排名", "房间排行", live || H === 1 ? "我的复盘" : "本局复盘"].map((x, j) => B(x, "resultTab(" + j + ",true)")).join("")}</div>
 <div id=standings></div></dialog></section>
 <div class=dock>${dockHTML()}</div>`;
  document
    .querySelector(".finish + .dock")
    .prepend(document.querySelector(".detailEntry"));
  finalState.me = me;
  finalState.acts = acts;
  if (live) readyDock();
  finalState.duration =
    Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
  mountTickets();
  if (!live && H === 1)
    document.querySelectorAll(".tabs button")[1].hidden = true;
  resultTab(0);
  scrollTo(0, 0);
}
function ladder(leaders, rows = []) {
  if (!leaders?.filter(Boolean).length)
    return (
      "<p>" +
      pairText("完成一局后开始计分。", "Scoring starts after the first game.") +
      "</p>"
    );
  const order = (a, b) => b.points - a.points || b.wins - a.wins || a.j - b.j;
  const list = leaders.filter(Boolean).sort(order);
  const rankOf = (arr, a) =>
    1 + arr.findIndex((x) => x.points === a.points && x.wins === a.wins);
  const delta = (a) => rows.find((x) => x.j === a.j);
  const previous = list
    .filter((a) => a.games > 1)
    .map((a) => {
      const d = delta(a);
      return {
        ...a,
        points: a.points - (d?.points || 0),
        wins: a.wins - Number(!!d?.win && !d.assisted),
      };
    })
    .sort(order);
  return (
    "<p class=sub>" +
    pairText(
      "真人和电脑都计分 · 托管超过半局不计分",
      "Humans and bots both score · no points if auto-played for over half a game",
    ) +
    "</p>" +
    list
      .map((a, j) => {
        const before = previous.find((x) => x.j === a.j);
        const rank = rankOf(list, a);
        const diff =
          before && rows.length ? rankOf(previous, before) - rank : 0;
        const move = diff ? (diff > 0 ? "↑" : "↓") + Math.abs(diff) : "";
        const gain = delta(a)?.points;
        return `<div class=placing data-from="${before ? previous.indexOf(before) : j}"><div class=bar><b>#${rank}　${titleName(a.j)} <span class=movement>${move}</span></b><strong>${formatPoints(a.points)} 分</strong></div><div class=bar><small>${a.games} 局 · ${a.wins} 胜 · 平均进度 ${(a.total / a.games).toFixed(1)}%</small>${gain ? "<span class=gain>+" + formatPoints(gain) + " 分</span>" : ""}</div></div>`;
      })
      .join("")
  );
}
function revealScores() {
  if (
    finalState.revealed ||
    !window.matchMedia?.("(prefers-reduced-motion: no-preference)").matches
  )
    return;
  finalState.revealed = true;
  const items = [...document.querySelectorAll("#standings [data-from]")];
  const tops = items.map((el) => el.offsetTop);
  items.forEach((el, j) => {
    const dy = tops[Number(el.dataset.from)] - tops[j];
    if (dy)
      el.animate(
        [
          { transform: "translateY(" + dy + "px)", opacity: 0.35 },
          { transform: "none", opacity: 1 },
        ],
        { duration: 340, easing: "cubic-bezier(.2,.8,.25,1)" },
      );
    el.querySelector(".gain")?.animate(
      [
        { opacity: 0, transform: "translateY(6px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 210, delay: 180 + j * 30, fill: "backwards" },
    );
  });
}
function openDetails(tab) {
  const panel = $("detailPanel");
  panel.showModal();
  if (tab != null) resultTab(tab);
  panel.scrollTop = 0;
}
function resultTab(n) {
  if ($("detailPanel")) $("detailPanel").scrollTop = 0;
  const { rows, leaders } = finalState;
  document
    .querySelectorAll(".tabs button")
    .forEach((b, j) => b.setAttribute("aria-pressed", String(n === j)));
  $("standings").innerHTML =
    n === 1
      ? ladder(leaders, rows)
      : n === 2
        ? replay()
        : `<p class=sub>进度按揭晓前的候选数计算 · 点开查看头衔</p>` +
          rows
            .map(
              (
                a,
              ) => `<details class=placing data-me="${live ? v === a.j : H === 1 && a.j === 0}"><summary><span class=bar><strong>#${a.rank}　${titleName(a.j)}</strong><b>${pairText(titleLabels[a.title] || a.title, english(a.title))}<span class=expand aria-hidden=true>＋</span></b></span>
 <span class=track><i style="width:${a.progress}%"></i></span>
 <span class=bar><small>${a.progress}% · 剩 ${a.left} 种</small><small>${!live && H < 2 ? "练习局" : a.assisted ? "托管超半局 · 不计分" : "+" + formatPoints(a.points) + " 分"}</small></span></summary><p>${(live ? v === a.j : H === 1 && a.j === 0) ? pairText(...ownLine(a)) : publicLine(a)}</p>${scoreParts(a, rows)}</details>`,
            )
            .join("");
  if (n === 1) revealScores();
  if (n === 2) {
    activateReplay();
  }
}
// The player's own title, told to them in the brand voice. Numbers come from
// the rules' sentence, so this works with any server wording.
function ownLine(a) {
  const [x, y] = a.line.match(/\d+/g) || [];
  const s = (n, one, many = one + "s") => n + " " + (n == 1 ? one : many);
  const copy = {
    赌神: [
      `还剩 ${x} 种可能，你没有等。你猜对了。`,
      `${s(x, "possibility", "possibilities")} left. You didn’t wait. You were right.`,
    ],
    神探: [
      "只剩一个答案。你把它说了出来，比别人早。",
      "One answer was left. You said it first.",
    ],
    一步之遥: [
      "你知道答案。列车没等你说完。",
      "You knew the answer. The train didn’t wait.",
    ],
    老狐狸: [
      `你背叛了 ${x} 次，对方都选了合作。自己被背叛 ${y} 次。`,
      `You betrayed ${s(x, "partner")} who cooperated. You were betrayed ${s(y, "time")}.`,
    ],
    信任派: [
      `你选了合作，被背叛 ${x} 次。下一次你大概还会合作。`,
      `You cooperated and were betrayed ${s(x, "time")}. You would probably do it again.`,
    ],
    天选之人: [
      `别人互相背叛，${x} 个身份自己送上门。`,
      `They betrayed each other. ${x} roles walked up to you.`,
    ],
    外交家: [
      `你谈成 ${x} 次双向合作，全场最多。居然都是真话。`,
      `${x} honest trades, the most at the table. All of it true, somehow.`,
    ],
    双面间谍: [
      `合作 ${x} 次，背叛 ${y} 次。两种你都很认真。`,
      `Cooperated ${s(x, "time")}, betrayed ${y}. You meant it both ways.`,
    ],
    神枪手: [
      `查验 ${x} 次，命中 ${y} 次。运气这个词你不爱听。`,
      `${s(y, "hit")} in ${s(x, "check")}. You would rather not call it luck.`,
    ],
    屡败屡战: [
      `你猜错了 ${x} 次。每一次都很有把握。`,
      `You guessed wrong ${s(x, "time")}. Confidently, each time.`,
    ],
    绝不信任: [
      `${x} 次密谈，${x} 次背叛。至少很稳定。`,
      `${s(x, "whisper")}, ${s(x, "betrayal")}. Consistent, at least.`,
    ],
    老好人: [
      `${x} 次密谈，你每次都合作。有人注意到了。`,
      `${s(x, "whisper")}. You cooperated every time. Someone noticed.`,
    ],
    千面人: [
      "你换了身份，没看换成了谁。",
      "You swapped roles. You didn’t look first.",
    ],
    虚晃一枪: [
      "你拿起面具，想了想，放下了。",
      "You picked up the Mask, thought about it, and put it down.",
    ],
    独行侠: [
      `查验 ${x} 次，一次密谈都没发起。`,
      `${s(x, "check")}. You never started a whisper.`,
    ],
    迷雾之中: [
      `揭晓时还剩 ${x} 种可能。雾一直没散。`,
      `${s(x, "possibility", "possibilities")} left at the reveal. The fog never lifted.`,
    ],
    情报员: [
      `${x} 条新线索，都是听来的。`,
      `${s(x, "new clue")}. All hearsay.`,
    ],
    调查员: [
      `你亲自查验了 ${x} 次。别人说的，你听听而已。`,
      `You ran ${s(x, "check")} yourself. What others said was just talk.`,
    ],
    观察者: [
      `你把范围缩到 ${x} 种，然后列车到站了。`,
      `You narrowed it to ${x}. Then the train arrived.`,
    ],
  };
  return copy[a.title] || [a.line, english(a.line)];
}
// How a human's points for this game add up, shown inside the opened row.
function scoreParts(a, rows) {
  if (!live && H < 2) return "";
  const t = pairText;
  if (a.assisted)
    return (
      "<small class=scoreParts>" +
      t(
        "托管超过半局，本局不计分。",
        "Auto-played for over half the game. No points.",
      ) +
      "</small>"
    );
  const bonus = a.win ? 2 : 0;
  return (
    "<small class=scoreParts>" +
    t(
      "本局 +" + formatPoints(a.points) + " 分：",
      "This game +" + formatPoints(a.points) + ": ",
    ) +
    t(
      "第 " + a.rank + " 名 +" + formatPoints(a.points - bonus),
      "place " + a.rank + " +" + formatPoints(a.points - bonus),
    ) +
    (bonus ? t("，破案 +2", ", solved +2") : "") +
    (rows[0].bot
      ? t("。本局由电脑破案。", ". A bot solved this game.")
      : t("。", ".")) +
    "</small>"
  );
}
// Keep the personal award in second person and the table in neutral voice.
function publicLine(a) {
  const [x, y] = a.line.match(/\d+/g) || [];
  const s = (n, one, many = one + "s") => n + " " + (n == 1 ? one : many);
  const copy = {
    赌神: [
      `从 ${x} 种可能中猜中答案。`,
      `Guessed correctly with ${s(x, "possibility", "possibilities")} left.`,
    ],
    神探: [
      "锁定唯一解，率先破案。",
      "Found the only solution and solved first.",
    ],
    一步之遥: [
      "已锁定答案，只差提交。",
      "Found the solution before the game ended.",
    ],
    老狐狸: [
      `成功背叛 ${x} 次，被背叛 ${y} 次。`,
      `Successful betrayals: ${x}. Betrayed: ${y}.`,
    ],
    信任派: [
      `选择合作，却被背叛 ${x} 次。`,
      `Trusted a partner and was betrayed ${s(x, "time")}.`,
    ],
    天选之人: [`截获 ${x} 条身份情报。`, `Intercepted ${s(x, "role clue")}.`],
    外交家: [
      `双方合作 ${x} 次，全场最多。`,
      `Both cooperated ${s(x, "time")}, the most at the table.`,
    ],
    双面间谍: [
      `合作 ${x} 次，背叛 ${y} 次。`,
      `Cooperated ${s(x, "time")} and betrayed ${s(y, "time")}.`,
    ],
    神枪手: [
      `查验 ${x} 次，命中 ${y} 次。`,
      `${s(y, "hit")} in ${s(x, "check")}.`,
    ],
    屡败屡战: [
      `尝试破案，猜错 ${x} 次。`,
      `${s(x, "wrong guess", "wrong guesses")}.`,
    ],
    绝不信任: [`${x} 次密谈，次次背叛。`, `Betrayed in every whisper (${x}).`],
    老好人: [`${x} 次密谈，始终合作。`, `Cooperated in every whisper (${x}).`],
    千面人: [
      "选择盲换，旧身份从此无人认领。",
      "Swapped blindly. The old role went unclaimed.",
    ],
    虚晃一枪: [
      "抽到面具，选择不换身份。",
      "Drew the Mask and kept the same role.",
    ],
    独行侠: [
      `查验 ${x} 次，从未主动密谈。`,
      `Made ${s(x, "check")} without starting a whisper.`,
    ],
    迷雾之中: [
      `揭晓前还剩 ${x} 种可能。`,
      `${s(x, "possibility", "possibilities")} remained at the reveal.`,
    ],
    情报员: [`密谈获得 ${x} 条新证据。`, `New clues from whispers: ${x}.`],
    调查员: [`完成 ${x} 次查验。`, `Checks made: ${x}.`],
    观察者: [
      `锁定在 ${x} 种可能内。`,
      `${s(x, "possibility", "possibilities")} remained.`,
    ],
  };
  return pairText(...(copy[a.title] || [a.title, english(a.title)]));
}

// Story stamps a player has earned are kept in this browser only. There is no
// account, so another device or cleared site data starts an empty album.
function ownedStamps() {
  try {
    return new Set(JSON.parse(read("stamps") || "[]"));
  } catch {
    return new Set();
  }
}
// One stamp a game: one of the stories this game told, chosen at random, and
// one the album does not have yet whenever there is one. The choice is kept
// for the game, so the card does not change when the results are redrawn.
let stampPick = { game: "", title: "", fresh: false };
function pickStamp(scenes) {
  const game = live ? live.code + "/" + live.match : "practice/" + startedAt,
    held = scenes.find((s) => s[1][0] === stampPick.title);
  if (stampPick.game === game && held) return held;
  const owned = ownedStamps(),
    unseen = scenes.filter((s) => !owned.has(s[1][0])),
    pool = unseen.length ? unseen : scenes,
    scene = pool[Math.floor(Math.random() * pool.length)];
  stampPick = { game, title: scene[1][0], fresh: false };
  return scene;
}
// Returns the titles of the scenes that are new to the album.
function collectStamps(scenes) {
  const owned = ownedStamps();
  const fresh = [];
  for (const scene of scenes) {
    const key = scene[1][0];
    if (!owned.has(key)) {
      owned.add(key);
      fresh.push(key);
    }
  }
  if (fresh.length) write("stamps", JSON.stringify([...owned]));
  return fresh;
}
function albumLabel(fresh = 0) {
  const total = scenesByEvent.length;
  // Two scenes share one title, so count titles.
  const titles = new Set(scenesByEvent.map((s) => s[1][0])).size;
  const have = ownedStamps().size;
  return (
    pairText("印章册 ", "Stamps ") +
    have +
    " / " +
    Math.min(total, titles) +
    (fresh ? pairText(" · 新 ", " · new ") + fresh : "")
  );
}
// The album is head office's stamp register: sixteen numbered boxes, stamped
// by hand. The box number is the stamp's place among the distinct titles.
function stampNumber(n) {
  const titles = [...new Set(scenesByEvent.map((s) => s[1][0]))];
  return String(titles.indexOf(scenesByEvent[n][1][0]) + 1).padStart(2, "0");
}
// No two neighbours land at the same angle. Fixed per stamp, so it does not
// move between visits.
function inkedStamp(n) {
  const tilt = [-3, 2, -1.5, 3.5, -2.5, 1, 4, -4, 2.5, -1, 3, -3.5, 1.5, -2][
    n % 14
  ];
  return (
    '<span class="ink" style="--tilt:' +
    tilt +
    'deg">' +
    stampSVG(storyStamps[n]) +
    "</span>"
  );
}
// Swaps the album for one stamp's file, or back. Where the browser can, the
// stamp itself travels between its box and the file.
function albumTurn(render) {
  const pop = $("pop");
  if (
    !pop.open ||
    pop.dataset.panel !== "album" ||
    !document.startViewTransition ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return render();
  document.startViewTransition(render);
}
function stampStory(n) {
  const scene = scenesByEvent[n],
    sheet = $("pop").open && document.querySelector("#content .stampSheet");
  // The sheet keeps the album's height, so only its contents turn over.
  const height = sheet ? sheet.offsetHeight : 0;
  for (const cell of document.querySelectorAll(".stampCell.turning"))
    cell.classList.remove("turning");
  document
    .querySelector('.stampCell[data-stamp="' + n + '"]')
    ?.classList.add("turning");
  albumTurn(() =>
    popup(
      (en ? "Stamp No. " : "印章 No. ") + stampNumber(n),
      '<div class="stampFile"' +
        (height ? ' style="min-height:' + height + 'px"' : "") +
        '><div class="stampStory">' +
        inkedStamp(n) +
        "<h3>" +
        pairText(scene[1][0], scene[2][0]) +
        "</h3>" +
        [1, 2, 3]
          .map((j) => "<p>" + pairText(scene[1][j], scene[2][j]) + "</p>")
          .join("") +
        "<small>" +
        pairText("已盖章。没有人核对。", "Stamped. Nobody checked.") +
        "</small></div>" +
        B(pairText("返回印章册", "Back to stamps"), "stampAlbum(" + n + ")") +
        "</div>",
      "album",
    ),
  );
}
// `from` is the stamp whose file is being closed, if any.
function stampAlbum(from) {
  const owned = ownedStamps();
  // Stamps earned in the game just finished, while its results are on screen.
  const justEarned =
    (document.querySelector("#board.ended .finish") &&
      finalState?.freshStamps) ||
    [];
  const back = Number.isInteger(from);
  const seen = new Set();
  let have = 0;
  const cells = scenesByEvent
    .map((scene, n) => {
      const key = scene[1][0];
      if (seen.has(key)) return "";
      seen.add(key);
      const number = "<i>" + stampNumber(n) + "</i>",
        fresh = justEarned.includes(key);
      // A missing stamp is the same picture, faint and grey: printed on the
      // form, not yet stamped.
      if (!owned.has(key))
        return (
          '<div class="stampCell missing">' +
          number +
          '<span class="slot">' +
          stampSVG(storyStamps[n]) +
          "</span><small>" +
          pairText("未盖", "Blank") +
          "</small></div>"
        );
      have++;
      // An earned stamp opens its story.
      return (
        '<button class="stampCell' +
        (fresh ? " fresh" : "") +
        (back && from === n ? " turning" : "") +
        '" data-stamp="' +
        n +
        '" onclick="stampStory(' +
        n +
        ')">' +
        number +
        (fresh ? "<em>" + pairText("新", "New") + "</em>" : "") +
        inkedStamp(n) +
        "<small>" +
        pairText(scene[1][0], scene[2][0]) +
        "</small></button>"
      );
    })
    .join("");
  const left = seen.size - have;
  const render = () => {
    popup(
      en ? "Stamps" : "印章册",
      '<div class="stampSheet' +
        (back ? "" : " arriving") +
        '"><p class="stampCount"><b>' +
        have +
        " / " +
        seen.size +
        "</b><span>" +
        (left
          ? pairText(
              "还空着 " + left + " 格。没有人来催。",
              left +
                (left === 1 ? " box" : " boxes") +
                " still empty. Nobody has asked.",
            )
          : pairText(
              "都盖满了。也没有人来查。",
              "All stamped. Nobody has checked.",
            )) +
        '</span></p><div class="stampGrid">' +
        cells +
        '</div><p class="stampNote">' +
        pairText(
          "每个故事一枚印章，打出那段故事就能拿到。",
          "One stamp per story. Play the story to earn it.",
        ) +
        "</p></div>",
      "album",
    );
    if (back)
      document
        .querySelector('.stampCell[data-stamp="' + from + '"]')
        ?.focus({ preventScroll: true });
  };
  if (back) albumTurn(render);
  else render();
}
// Which story the player gets, and the one real event behind it.
function storyForCard(me) {
  const t = (zh, eng) => (en ? eng : zh);
  const wrong = P[me.j].bad || [];
  const journal = personalLog(P[me.j].log || [], me.j, {
    oneLeft: !me.win && me.left === 1,
    offByOne:
      !mask &&
      wrong.length === 1 &&
      [...wrong[0]].filter((x, a) => x !== T[a]).length === 1,
  });
  const scenes = storyOptions(journal);
  const scene = pickStamp(scenes);
  const line = journal.find((x) => scene[0].test(x));
  const round = Number(line?.match(/^R([0-9]+)/)?.[1]);
  const kind = line?.includes("破案失败")
    ? "破案失败"
    : line?.includes("截获")
      ? "截获"
      : line?.includes("查验")
        ? "查验"
        : /保留 |已盲换 |抽到面具牌/.test(line)
          ? "面具"
          : "密谈";
  const trace = live ? P[me.j].trace : P[me.j].metrics?.trace;
  const changes = trace?.filter((e) => e[0] === round && e[1] === kind) || [];
  const ownEvent = line && !/ 与 P[1-5] 密谈|抽到面具牌/.test(line);
  const evidence =
    ownEvent && changes.length
      ? t("候选排列", "Possibilities") +
        " " +
        changes[0][2] +
        " → " +
        changes.at(-1)[3]
      : "";
  const detail = line?.startsWith("终")
    ? t(
        "你已锁定答案，只差提交。",
        "You had the answer. You hadn’t submitted it.",
      )
    : line
      ? intel(line.split("。收到")[0].replace("（又一条）", ""), true)
      : t("本局记录", "Game journal");
  return { scenes, scene, detail, evidence };
}
// The reverse sides: who was who, the player's title, the event behind the story.
function ticketBacks(me, rows, story) {
  const t = (zh, eng) => (en ? eng : zh);
  return [
    '<div class="cards ranked">' +
      seats
        .map(
          (j) =>
            '<div class="card ' +
            (j === w ? "mine" : "") +
            '">' +
            tag(j) +
            "<strong>#" +
            (rows.find((x) => x.j === j)?.rank ?? "") +
            "</strong>" +
            animal(T[j]) +
            "<bdi>" +
            alias(T[j]) +
            "</bdi></div>",
        )
        .join("") +
      "</div><p>" +
      (rows[0].left > 1
        ? t(
            "从 " + rows[0].left + " 种可能中猜中",
            "Solved from " + rows[0].left + " possibilities",
          )
        : t("锁定唯一答案", "Solved with one answer left")) +
      "</p>" +
      (hidden
        ? t("无人认领的身份 · ", "Unclaimed role · ") +
          letters
            .filter((x) => !T.includes(x))
            .map(alias)
            .join(" · ")
        : ""),
    "<h2>" +
      alias(T[me.j]) +
      " · " +
      titleLabel(me.title) +
      "</h2><p>" +
      t(...ownLine(me)) +
      "</p>",
    "<h2>" +
      story.scene[en ? 2 : 1][0] +
      "</h2><p>" +
      story.detail +
      "</p><strong>" +
      story.evidence +
      "</strong>" +
      B(t("我的复盘", "My replay"), "event.stopPropagation();openDetails(2)"),
  ];
}
// A stamp earned for the first time carries a clerk's "new" mark on screen.
// It is not printed on the shared picture.
function markNewStamp(card, scene) {
  card.querySelector(".newStamp")?.remove();
  if (!(finalState.freshStamps || []).includes(scene[1][0])) return;
  card
    .querySelector(".ticketFlip canvas")
    .insertAdjacentHTML(
      "afterend",
      '<em class="newStamp" aria-hidden="true">' +
        (en ? "New" : "新") +
        "</em>",
    );
}
// Draw one ticket front and prepare its share files.
function paintTicket(c, j, me, scene, label) {
  if (!window.Path2D) return;
  c.shareFile = null;
  const ticket = (c.ticketData = {
    ...me,
    role: T[me.j],
    duration: finalState.duration,
    round: r,
    score: j === 0,
    story: j === 2,
    highlight: highlight(me, finalState.acts),
    choices: [scene],
    scene: 0,
  });
  drawTicket(c, ticket, false);
  c.setAttribute(
    "aria-label",
    label + " · " + c.getAttribute("aria-label") + (en ? " · Flip" : " · 翻面"),
  );
  c.toBlob((blob) => {
    if (blob && c.ticketData === ticket)
      c.shareFile = new File(
        [blob],
        "ANMA-" + ["score", "role", "story"][j] + ".png",
        { type: "image/png" },
      );
    prepareTall(c);
  });
}
// Swiping, arrows, the index and the depth effect of the rail. Returns a
// function that reports which ticket is in front.
function bindTicketRail(rail, index, stage, me) {
  const slides = Array.from(rail.children);
  const nav = index.parentElement;
  let current = -1;
  nav.replaceChildren(index);
  for (const step of [-1, 1]) {
    const arrow = document.createElement("button");
    arrow.className = "deckArrow";
    arrow.ariaLabel =
      step < 0
        ? en
          ? "Previous card"
          : "上一张"
        : en
          ? "Next card"
          : "下一张";
    arrow.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
    arrow.onclick = () => goTicket(current + step);
    index.insertAdjacentElement(step < 0 ? "beforebegin" : "afterend", arrow);
  }
  const update = () => {
    const progress =
      rail.scrollLeft / (slides[1].offsetLeft - slides[0].offsetLeft || 1);
    const n = Math.max(0, Math.min(2, Math.round(progress)));
    slides.forEach((slide, j) => {
      const delta = Math.max(-1, Math.min(1, j - progress));
      const distance = Math.abs(delta);
      const body = slide.firstElementChild;
      body.style.setProperty("--depth", String(1 - distance * 0.09));
      body.style.setProperty("--tilt", delta * -9 + "deg");
      body.style.setProperty("--light", String(1 - distance * 0.56));
    });
    if (n === current) return;
    // The role ticket announces itself once. Roles are public by now.
    if (n === 1 && current >= 0 && !finalState.called) {
      finalState.called = true;
      roleCall(T[me.j]);
    }
    current = n;
    stage.dataset.ticket = n;
    nav.firstElementChild.disabled = n === 0;
    nav.lastElementChild.disabled = n === slides.length - 1;
    Array.from(index.children).forEach((b, j) =>
      b.setAttribute("aria-pressed", String(j === n)),
    );
  };
  rail.onscroll = update;
  bindTicketDrag(rail);
  stage.onkeydown = (e) => {
    if (
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      !["ArrowLeft", "ArrowRight"].includes(e.key)
    )
      return;
    e.preventDefault();
    const next = Math.min(
      2,
      Math.max(0, current + (e.key === "ArrowRight" ? 1 : -1)),
    );
    goTicket(next);
    slides[next].querySelector("canvas").focus({ preventScroll: true });
  };
  update();
  return () => current;
}
// Tap or Enter turns the front ticket over. One turn at a time.
function bindTicketFlip(slide, j, rail, stage, front) {
  const flip = slide.querySelector(".ticketFlip"),
    c = flip.firstElementChild,
    back = c.nextElementSibling;
  const toggle = () => {
    if (
      flip
        .getAnimations?.()
        .some(
          (a) =>
            a.transitionProperty === "transform" && a.playState === "running",
        )
    )
      return;
    stage.classList.add("learned");
    write("flipped", "1");
    const turned = flip.classList.toggle("turned");
    turnShare(flip);
    back.inert = !turned;
    c.setAttribute("aria-pressed", String(turned));
  };
  flip.onclick = () => {
    if (!rail.classList.contains("dragged"))
      j === front() ? toggle() : goTicket(j);
  };
  c.onkeydown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggle();
    }
  };
  return c;
}
function mountTickets() {
  const rail = document.querySelector(".ticketRail");
  if (!rail) return;
  const { me, rows } = finalState;
  const t = (zh, eng) => (en ? eng : zh);
  const labels = [t("战绩", "Score"), t("身份", "Role"), t("印章", "Stamp")];
  const story = storyForCard(me);
  const backs = ticketBacks(me, rows, story);
  // Samples and previews do not earn stamps. A game earns the one it shows.
  if ($("board").classList.contains("ended")) {
    if (collectStamps([story.scene]).length) stampPick.fresh = true;
    finalState.freshStamps = stampPick.fresh ? [stampPick.title] : [];
  }
  labelHeader();
  const index = document.querySelector(".ticketIndex");
  index.innerHTML = labels
    .map((label, j) => B(label, "goTicket(" + j + ")"))
    .join("");
  rail.innerHTML = labels
    .map(
      (label, j) => `<article class="ticketSlide">
 <div class="ticketBody"><div class="ticketFlip"><canvas width="1080" height="1350" tabindex=0 role=button></canvas>
 <div class=ticketBack inert>${brandMark(22)}<small class="reverseLabel">${[t("身份揭晓", "The reveal"), t("你的头衔", "Your title"), t("车厢逸闻", "Field notes")][j]}</small>${backs[j]}</div></div>
 <button class="ticketShare" aria-label="${t("分享", "Share ") + label}" onclick="shareTicket(${j})"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 9H5.75A1.75 1.75 0 0 0 4 10.75v8.5C4 20.22 4.78 21 5.75 21h12.5A1.75 1.75 0 0 0 20 19.25v-8.5A1.75 1.75 0 0 0 18.25 9H17M12 14V2.5m-4 4 4-4 4 4"/></svg></button></div></article>`,
    )
    .join("");
  const stage = rail.closest(".ticketStage");
  markNewStamp(rail.lastElementChild, story.scene);
  stage.classList.toggle("learned", read("flipped") === "1");
  stage.style.setProperty("--mine", palette.dark.roles[T[me.j]] || "");
  const front = bindTicketRail(rail, index, stage, me);
  Array.from(rail.children).forEach((slide, j) =>
    paintTicket(
      bindTicketFlip(slide, j, rail, stage, front),
      j,
      me,
      story.scene,
      labels[j],
    ),
  );
}
// Touch and trackpad use native momentum. Only emulate drag for a mouse.
function bindTicketDrag(rail) {
  let drag = null,
    suppress = false;
  rail.onpointerdown = (e) => {
    suppress = false;
    rail.classList.remove("dragged");
    if (
      e.pointerType !== "mouse" ||
      e.button !== 0 ||
      e.target.closest("button")
    )
      return;
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      start: rail.scrollLeft,
    };
    e.target.setPointerCapture(e.pointerId);
  };
  rail.onpointermove = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = drag.x - e.clientX;
    if (!suppress) {
      if (Math.abs(dx) < 5 || Math.abs(dx) < Math.abs(e.clientY - drag.y))
        return;
      suppress = true;
      rail.classList.add("dragging", "dragged");
    }
    rail.scrollLeft = drag.start + dx;
  };
  rail.onpointerup =
    rail.onpointercancel =
    rail.onlostpointercapture =
      (e) => {
        if (!drag || drag.id !== e.pointerId) return;
        const { start, x } = drag;
        drag = null;
        if (!suppress) return;
        const stride =
          rail.children[1].offsetLeft - rail.children[0].offsetLeft;
        const dx = x - e.clientX;
        const step =
          e.type === "pointerup" && Math.abs(dx) > Math.min(48, stride * 0.16)
            ? Math.sign(dx)
            : 0;
        rail.classList.remove("dragging");
        goTicket(Math.round(start / stride) + step);
      };
}
function goTicket(j) {
  j = Math.max(0, Math.min(2, j));
  const rail = document.querySelector(".ticketRail");
  rail.scrollLeft = rail.children[j].offsetLeft - rail.children[0].offsetLeft;
}
// The share ratio is remembered, so a direct share keeps the last choice.
function tallShare() {
  return read("ratio") === "tall";
}
function prepareTall(c) {
  c.tallFile = null;
  if (!tallShare() || !c.ticketData) return;
  const sheet = document.createElement("canvas"),
    ticket = c.ticketData;
  sheet.width = 1080;
  sheet.height = 1920;
  drawTicket(sheet, ticket, true);
  sheet.toBlob((blob) => {
    if (blob && c.ticketData === ticket && c.shareFile)
      c.tallFile = new File([blob], c.shareFile.name, { type: "image/png" });
  });
}
function ratioPref(btn) {
  write("ratio", tallShare() ? "" : "tall");
  btn.textContent = ratioPrefLabel();
  document.querySelectorAll(".ticketRail canvas").forEach(prepareTall);
}
function ratioPrefLabel() {
  return (en ? "Share as " : "分享比例 ") + (tallShare() ? "9∶16" : "4∶5");
}
function ratioLabel(vertical) {
  return vertical
    ? en
      ? "9∶16 story · switch to 4∶5"
      : "9∶16 竖屏 · 换成 4∶5"
    : en
      ? "4∶5 post · switch to 9∶16"
      : "4∶5 帖子 · 换成 9∶16";
}
function ticketRatio(btn, j) {
  const c = document.querySelectorAll(".ticketRail canvas")[j],
    p = $("print");
  const vertical = p.height === 1350;
  p.height = vertical ? 1920 : 1350;
  if (vertical) drawTicket(p, c.ticketData, true);
  else p.getContext("2d").drawImage(c, 0, 0);
  btn.textContent = ratioLabel(vertical);
  write("ratio", vertical ? "tall" : "");
  document.querySelectorAll(".ticketRail canvas").forEach(prepareTall);
  const pref = document.querySelector(".ratioPref");
  if (pref) pref.textContent = ratioPrefLabel();
  const save = document.querySelector("#printroom .saveTicket");
  if (save) save.textContent = en ? "Save image" : "保存图片";
  const share = document.querySelector(".confirmShare");
  if (share) {
    share.disabled = true;
    const serial = (p.serial = (p.serial || 0) + 1);
    p.toBlob((blob) => {
      if (!blob || p.serial !== serial) return;
      p.shareFile = new File([blob], c.shareFile.name, { type: "image/png" });
      share.disabled = false;
    });
  }
}
async function shareTicket(j, confirmed = false) {
  const c = document.querySelectorAll(".ticketRail canvas")[j];
  const files = [
    (confirmed && $("print")?.shareFile) ||
      (tallShare() && c.tallFile) ||
      c.shareFile,
  ];
  const turned = !!c.closest(".turned");
  let native;
  try {
    native = !!(files[0] && navigator.share && navigator.canShare?.({ files }));
    if (native && (confirmed || !turned)) {
      await navigator.share({ files });
      return;
    }
  } catch (err) {
    if (err.name === "AbortError") return;
    native = false;
    if (confirmed) {
      // Sharing failed after the preview opened. Saving and the link remain.
      document.querySelector(".confirmShare")?.remove();
      document.querySelector("#printroom .saveTicket")?.classList.add("gold");
      $("printStatus").innerHTML = pairText(
        "未能打开系统分享，可以保存图片。",
        "Couldn’t open the share sheet. Save the image instead.",
      );
      return;
    }
  }
  popup(
    turned
      ? en
        ? "Share the front"
        : "分享卡片正面"
      : en
        ? "Save card"
        : "保存卡片",
    "<div id=printroom><small>" +
      pairText(
        "只含卡片正面，不含昵称和私人记录。",
        "Front only. No names or private notes.",
      ) +
      "</small><canvas id=print width=1080 height=1350></canvas>" +
      B(ratioLabel(false), "ticketRatio(this," + j + ")", "ratioSwitch") +
      (native
        ? B(
            pairText("分享正面", "Share front"),
            "shareTicket(" + j + ",true)",
            "confirmShare gold",
          )
        : "") +
      row(
        B(
          en ? "Save image" : "保存图片",
          "saveTicket(this)",
          "saveTicket" + (native ? "" : " gold"),
        ) + B(en ? "Copy game link" : "复制游戏链接", "copyGame(this)"),
      ) +
      "<div id=printStatus role=status></div></div>",
    "ticket",
  );
  $("print").dataset.name = c.shareFile?.name || "ANMA.png";
  $("print").getContext("2d").drawImage(c, 0, 0);
  // Open on the remembered ratio.
  if (tallShare()) {
    write("ratio", "");
    ticketRatio(document.querySelector("#printroom .ratioSwitch"), j);
  }
}
function saveTicket(btn) {
  const link = document.createElement("a");
  link.href = $("print").toDataURL();
  link.download = $("print").dataset.name;
  link.click();
  // The browser reports nothing about the download itself.
  btn.textContent = en ? "✓ Image ready" : "✓ 图片已生成";
}

// The share button sits over the card, on both faces. While the card turns it
// folds toward the card's centre line and opens out again, in step with it, so
// it reads as printed on the card and never hangs in the air.
function turnShare(flip) {
  const button = flip.parentElement.parentElement.querySelector(".ticketShare");
  const time = parseFloat(getComputedStyle(flip).transitionDuration) * 1000;
  if (!button?.animate || !time || matchMediaSafe()) return;
  const card = flip.getBoundingClientRect(),
    own = button.getBoundingClientRect();
  button.style.transformOrigin =
    card.left + card.width / 2 - own.left + "px 50%";
  button.getAnimations().forEach((a) => a.cancel());
  button.animate(
    [
      { transform: "scaleX(1)", opacity: 1 },
      { transform: "scaleX(0)", opacity: 0, offset: 0.5 },
      { transform: "scaleX(1)", opacity: 1 },
    ],
    { duration: time, easing: getComputedStyle(flip).transitionTimingFunction },
  );
}

// After the final reveal come the awards: every seat's title, last place
// first, the winner last. It runs by itself; Skip leaves at once.
let titlesAt = 0,
  titlesTimer = 0;
function titlesStep() {
  if ($("verdict")?.dataset.kind !== "titles") return;
  titlesAt++;
  drawTitles();
}
function titlesReady() {
  return (
    typeof finalState !== "undefined" &&
    finalState?.rows?.length > 1 &&
    // Alone against bots there is no table to read to.
    (live || H > 1) &&
    $("board").classList.contains("ended")
  );
}
function readTitles() {
  if (!titlesReady()) return false;
  titlesAt = 0;
  drawTitles();
  return true;
}
function drawTitles() {
  const rows = finalState.rows,
    answer = live?.game?.answer || T,
    mine = live ? v : H === 1 ? 0 : -1,
    t = pairText,
    say = (a) => t(titleLabels[a.title] || a.title, english(a.title)),
    why = (a) => (a.j === mine ? t(...ownLine(a)) : publicLine(a));
  // Last place is read first, the winner last. Seats that finished level are
  // read together: one press, and a shared title is said once.
  const groups = [];
  for (const a of [...rows].sort(
    (a, b) => b.rank - a.rank || (a.win ? 1 : -1),
  )) {
    const last = groups.at(-1);
    if (last && last[0].rank === a.rank && !a.win && !last[0].win) last.push(a);
    else groups.push([a]);
  }
  const done = titlesAt >= groups.length,
    now = groups[titlesAt - 1] || [],
    read = groups.slice(0, titlesAt).flat(),
    left = rows.length - read.length,
    kinds = [...new Set(now.map((a) => a.title))],
    sayNow = kinds
      .map((k) => {
        const same = now.filter((a) => a.title === k);
        return say(same[0]) + (same.length > 1 ? " ×" + same.length : "");
      })
      .join(t("、", ", "));
  let box = $("verdict");
  if (!box) {
    box = document.createElement("div");
    box.id = "verdict";
    box.dataset.kind = "titles";
    // The seat just read is announced from a region that outlives each
    // redraw; the list itself is rebuilt underneath it.
    box.innerHTML =
      '<p class="titlesSaid" role="status" aria-live="polite"></p><div class="titlesBody"></div>';
    document.body.append(box);
  }
  const hidden = [..."ABCDEF"].find((x) => !answer.includes(x));
  // The head is the stage: the title being read, large enough to hold up.
  // The list underneath is the record.
  box.querySelector(".titlesBody").innerHTML =
    '<div class="titlesHead' +
    (now.length ? " reading" : "") +
    (now[0]?.win ? " winner" : "") +
    '"><small>' +
    (now.length
      ? now
          .map(
            (a) =>
              tag(a.j) + (now.length > 1 ? "" : " · " + roleCode(answer[a.j])),
          )
          .join(t("、", ", "))
      : t("第 " + r + " 轮结束", "End of round " + r)) +
    "</small><strong>" +
    (now.length ? sayNow : t("本局表彰", "Commendations")) +
    "</strong><small>" +
    (done
      ? hidden
        ? t("没人认领的是", "Nobody claimed the ") +
          roleCode(hidden) +
          t("。", ".")
        : ""
      : now.length
        ? t("还有 " + left + " 位", left + " to go")
        : t("从最后一名开始。", "From the bottom up.")) +
    '</small></div><ol class="titleSeats">' +
    [...rows]
      .sort((a, b) => a.rank - b.rank || (a.win ? -1 : 1))
      .map((a) => {
        const open = read.includes(a);
        return (
          '<li class="titleSeat' +
          (open ? "" : " sealed") +
          (now.includes(a) ? " now" : "") +
          (a.win && open ? " winner" : "") +
          '"' +
          (open ? "" : " aria-hidden=true") +
          // Seats read together land one after another, not as a block.
          (now.includes(a) ? ' style="--n:' + now.indexOf(a) + '"' : "") +
          ">" +
          // Until a seat is read its card stays face down.
          (open ? animal(answer[a.j]) : brandMark(40)) +
          '<div><span class="who"><b>' +
          tag(a.j) +
          "</b>" +
          (open ? " · " + roleCode(answer[a.j]) : "") +
          '</span><span class="what">' +
          say(a) +
          '</span><span class="why">' +
          why(a) +
          "</span></div>" +
          // No places here: a title is a joke, a place is a report card.
          (a.win && open
            ? '<span class="rank">' + t("破案", "Solved") + "</span>"
            : "") +
          "</li>"
        );
      })
      .join("") +
    '</ol><div class="titlesFoot">' +
    (done
      ? B(t("查看结果", "See results"), "nextVerdict()", "gold") +
        B(t("全桌合影", "Table card"), "nextVerdict();tableCard()", "plain")
      : B(t("跳过", "Skip"), "nextVerdict()", "plain")) +
    "</div>";
  box.querySelector(".titlesSaid").innerHTML = now
    .map(
      (a) =>
        tag(a.j) +
        t("，", ", ") +
        roleCode(answer[a.j]) +
        t("。", ". ") +
        say(a) +
        t("。", ". ") +
        why(a),
    )
    .join(" ");
  // Skip stays quiet while the awards run; focus moves only to what comes
  // after them.
  box.querySelector(".titlesFoot .gold")?.focus({ preventScroll: true });
  // On a short phone the seat just read may be off screen; bring it in.
  box.querySelector(".titleSeat.now")?.scrollIntoView?.({ block: "nearest" });
  if (now.length) now[0].win ? roleCall(answer[now[0].j]) : cue("turn");
  // The next one follows after time to read this one; the winner after a
  // longer breath. Tests drive the steps themselves.
  clearTimeout(titlesTimer);
  if (done || typeof window.matchMedia !== "function") return;
  // Time to read what just turned over: longer when several seats did.
  const wait = !titlesAt
    ? 1200
    : (titlesAt === groups.length - 1 ? 3000 : 2400) + 800 * (now.length - 1);
  titlesTimer = setTimeout(titlesStep, wait);
  // A tap on the list moves on at once; a finger held there holds the awards
  // and letting go gives the same time again. Nothing is lost by not reading
  // in time, since every title stays on screen at the end.
  const list = box.querySelector(".titleSeats");
  let downAt = 0;
  list.onpointerdown = () => {
    downAt = performance.now();
    clearTimeout(titlesTimer);
  };
  list.onpointercancel = () => {
    clearTimeout(titlesTimer);
    titlesTimer = setTimeout(titlesStep, wait);
  };
  list.onpointerup = () => {
    clearTimeout(titlesTimer);
    if (performance.now() - downAt < 250) titlesStep();
    else titlesTimer = setTimeout(titlesStep, wait);
  };
}
// One picture with the whole table on it: five emblems, five titles.
let tableTall = false;
function tableCard() {
  if (!finalState?.rows) return;
  popup(
    en ? "Table card" : "全桌合影",
    '<canvas id="tablePrint" width="1080" height="1350"></canvas>' +
      row(
        B("4:5", "tableRatio(false)", "ratioPick") +
          B("9:16", "tableRatio(true)", "ratioPick"),
      ) +
      row(
        B(pairText("保存图片", "Save picture"), "saveTable()") +
          B(pairText("分享", "Share"), "shareTable()", "gold", true),
      ) +
      '<div id="tableStatus" role="status"></div>',
    "table",
  );
  tableRatio(tableTall);
}
function tableRatio(tall) {
  tableTall = tall;
  const c = $("tablePrint");
  if (!c) return;
  document
    .querySelectorAll("#pop .ratioPick")
    .forEach((b, n) => b.setAttribute("aria-pressed", String(!!n === tall)));
  drawTableCard(c, finalState.rows, tall);
  c.shareFile = null;
  const share = document.querySelector("#pop .gold");
  share.disabled = true;
  c.toBlob?.((blob) => {
    if (c !== $("tablePrint")) return;
    if (blob && typeof File === "function")
      c.shareFile = new File([blob], "ANMA-table.png", { type: "image/png" });
    share.disabled = false;
  }, "image/png");
}
function saveTable() {
  const a = document.createElement("a");
  a.href = $("tablePrint").toDataURL();
  a.download = "ANMA-table.png";
  a.click();
}
async function shareTable() {
  const files = [$("tablePrint").shareFile];
  try {
    if (files[0] && navigator.share && navigator.canShare?.({ files })) {
      await navigator.share({ files });
      return;
    }
  } catch (e) {
    if (e.name === "AbortError") return;
  }
  if ($("tableStatus"))
    $("tableStatus").textContent = en
      ? "Save the picture to share it in your app."
      : "请保存图片后在应用内分享。";
}
