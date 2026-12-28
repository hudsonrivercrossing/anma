let finalState,
  localRoom = { match: 0 },
  startedAt = Date.now();
function formatPoints(x) {
  return Number(x.toFixed(2));
}
function titleName(a) {
  return tag(a) + (a >= H ? " · Bot" : live ? " · " + name(a) : " · 真人");
}
function finishLocal() {
  localRoom.match++;
  const rows = rankMatch(P, w, H, all.length / letters.length);
  credit(localRoom, rows);
  endVerdict(w, H === 1 ? 0 : -1);
  showResults(rows, localRoom.leaders, Date.now() - startedAt);
}
function showResults(rows, leaders = [], elapsed) {
  freeTurn = false;
  dockSize?.disconnect();
  finalState = { rows, leaders, elapsed };
  const me =
    live || H === 1 ? rows.find((x) => x.j === (live ? v : 0)) : rows[0];
  const personal = live ? P[v]?.trace : H === 1 ? P[0]?.metrics?.trace : [];
  const miss = me.j !== w && personal?.findLast((e) => e[1] === "破案失败");
  const share =
    (live || H === 1) && T[me.j] <= "F"
      ? B(
          pairText("分享 ↗", "Share ↗"),
          "openDossier(false,true)",
          "shareEntry",
        )
      : "";
  const seconds = Math.floor((elapsed || 0) / 1000);
  $("board").style.paddingBottom = "155px";
  $("board").innerHTML = `<section class="finish">
 <div class="bar resultNav">${live ? B("离开房间", "exitRoom()", "leave") : ""}${share}</div>
 <div class="bar"><small>R${r}</small><small>${elapsed ? Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0") : ""}</small></div>
 ${miss ? '<div class="verdictNote">' + pairText("第 " + miss[0] + " 轮 · 你破案失败", "Round " + miss[0] + " · Your guess was incorrect") + "</div>" : ""}
 <h2>${titleName(w)} 破案成功</h2>
 ${cards(w, true)}
 <div class=bar><small>${rows[0].left > 1 ? "从 " + rows[0].left + " 种可能中猜中" : "锁定唯一答案"}</small><small>${hidden ? "隐藏牌　" + letters.filter((x) => !T.includes(x)).join(" · ") : ""}</small></div>
 <div class=award><b>${me.j === w ? "胜者头衔" : "你的头衔"}　/　${me.title}</b><div>${!live && H > 1 ? publicLine(me) : me.line}</div></div>
 <div class="row tabs">${["本局排名", "房间排行", live || H === 1 ? "我的复盘" : "本局复盘"].map((x, j) => B(x, "resultTab(" + j + ")")).join("")}</div>
 <div id=standings></div></section>
 <div class=dock>${live ? (v === live.host ? row(B("返回房间", "sendMove('lobby')") + B("再来一局", "sendMove('start')", "gold")) : row(B("返回房间", "guestRoom()") + "<span>等待房主开局</span>")) : row(B("返回首页", "location.reload()") + B("再来一局", "start()", "gold"))}</div>`;
  if (!live && H === 1)
    document.querySelectorAll(".tabs button")[1].hidden = true;
  resultTab(0);
  scrollTo(0, 0);
}
function ladder(leaders, rows = []) {
  if (!leaders?.length) return "<p>房间内至少两位真人完成一局后开始计分。</p>";
  const order = (a, b) => b.points - a.points || b.wins - a.wins || a.j - b.j;
  const list = [...leaders].sort(order);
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
    "<p class=sub>仅真人 · 胜场只计算击败全场的破案者</p>" +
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
function resultTab(n) {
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
              ) => `<details class=placing data-me="${live ? v === a.j : H === 1 && a.j === 0}"><summary><span class=bar><strong>#${a.rank}　${titleName(a.j)}</strong><b>${a.title}<span class=expand aria-hidden=true>＋</span></b></span>
 <span class=track><i style="width:${a.progress}%"></i></span>
 <span class=bar><small>${a.progress}% · 剩 ${a.left} 种</small><small>${a.bot ? "" : H < 2 ? "练习局" : a.assisted ? "托管超半局 · 不计分" : "真人 #" + a.humanRank + "　+" + formatPoints(a.points) + " 分"}</small></span></summary><p>${(live ? v === a.j : H === 1 && a.j === 0) ? a.line : publicLine(a)}</p></details>`,
            )
            .join("");
  if (n === 1) revealScores();
  if (n === 2) {
    activateReplay();
    document
      .querySelector(".finish .tabs")
      ?.scrollIntoView?.({ block: "start" });
  }
}
// Keep the personal award in second person and the table in neutral voice.
function publicLine(a) {
  const [x, y] = a.line.match(/\d+/g) || [];
  const copy = {
    赌神: [
      `从 ${x} 种可能中猜中答案。`,
      `Guessed correctly with ${x} possibilities left.`,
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
      `Trusted a partner and was betrayed ${x} times.`,
    ],
    天选之人: [`截获 ${x} 条身份情报。`, `Intercepted ${x} identity clues.`],
    外交家: [
      `双方合作 ${x} 次，全场最多。`,
      `Led the table with ${x} mutual exchanges.`,
    ],
    双面间谍: [
      `合作 ${x} 次，背叛 ${y} 次。`,
      `Shared ${x} times and betrayed ${y} times.`,
    ],
    神枪手: [`查验 ${x} 次，命中 ${y} 次。`, `${y} hits in ${x} checks.`],
    屡败屡战: [`尝试破案，猜错 ${x} 次。`, `${x} unsuccessful guesses.`],
    绝不信任: [`${x} 次密谈，次次背叛。`, `Betrayed in all ${x} whispers.`],
    老好人: [`${x} 次密谈，始终合作。`, `Shared in all ${x} whispers.`],
    千面人: [
      "选择盲换，将旧身份放回暗牌区。",
      "Swapped blindly, leaving the old identity hidden.",
    ],
    虚晃一枪: [
      "抽到面具，选择不换身份。",
      "Drew the Mask and kept the same identity.",
    ],
    独行侠: [
      `查验 ${x} 次，从未主动密谈。`,
      `Made ${x} checks without initiating a whisper.`,
    ],
    迷雾之中: [
      `揭晓前还剩 ${x} 种可能。`,
      `${x} possibilities remained at the reveal.`,
    ],
    情报员: [`密谈获得 ${x} 条新证据。`, `New clues from whispers: ${x}.`],
    调查员: [`完成 ${x} 次查验。`, `Checks made: ${x}.`],
    观察者: [`锁定在 ${x} 种可能内。`, `${x} possibilities remained.`],
  };
  return pairText(...(copy[a.title] || [a.title, english(a.title)]));
}
