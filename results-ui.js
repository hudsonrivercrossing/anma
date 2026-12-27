let finalState,
  localRoom = { match: 0 },
  startedAt = Date.now();
function formatPoints(x) {
  return Number(x.toFixed(2));
}
function titleName(a) {
  return name(a) + " · " + (a >= H ? "Bot" : live ? nick(a) : "真人");
}
function finishLocal() {
  localRoom.match++;
  const rows = rankMatch(P, w, H, all.length / 5);
  credit(localRoom, rows);
  showResults(rows, localRoom.leaders, Date.now() - startedAt);
}
function showResults(rows, leaders = [], elapsed) {
  freeTurn = false;
  dockSize?.disconnect();
  finalState = { rows, leaders, elapsed };
  const me =
    live || H === 1 ? rows.find((x) => x.j === (live ? v : 0)) : rows[0];
  const seconds = Math.floor((elapsed || 0) / 1000);
  $("board").style.paddingBottom = "155px";
  $("board").innerHTML = `<section class="finish">
 <div class="bar"><small>R${r}　·　${levels[expert ? 3 : hidden]}</small><small>${elapsed ? Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0") : ""}</small></div>
 <h2>${titleName(w)} 破案成功</h2>
 ${cards(w, true)}
 <div class=bar><small>${rows[0].left > 1 ? "从 " + rows[0].left + " 种可能中猜中" : "锁定唯一答案"}</small><small>${hidden ? "隐藏牌　" + letters.filter((x) => !T.includes(x)).join(" · ") : ""}</small></div>
 <div class=award><b>${me.j === w ? "胜者头衔" : "你的头衔"}　/　${me.title}</b><div>${me.line}</div></div>
 <div class="row tabs">${["本局排名", "房间排行", live || H === 1 ? "我的复盘" : "本局复盘"].map((x, j) => B(x, "resultTab(" + j + ")")).join("")}</div>
 <div id=standings></div></section>
 <div class=dock>${live ? (v === live.host ? row(B("返回大厅", "sendMove('lobby')") + B("再来一局", "sendMove('start')", "gold")) : row(B("房间", "roomMenu()") + "<span>等待房主开局</span>")) : row(B("首页", "location.reload()") + B("再来一局", "start()", "gold"))}</div>`;
  resultTab(0);
  scrollTo(0, 0);
}
function ladder(leaders) {
  if (!leaders?.length) return "<p>房间内至少两位真人完成一局后开始计分。</p>";
  const list = [...leaders].sort(
    (a, b) => b.points - a.points || b.wins - a.wins,
  );
  return (
    "<p class=sub>仅真人 · 胜场只计算击败全场的破案者</p>" +
    list
      .map(
        (a, j) =>
          `<div class=placing><div class=bar><b>#${list.findIndex((x) => x.points === a.points && x.wins === a.wins) + 1}　${titleName(a.j)}</b><strong>${formatPoints(a.points)} 分</strong></div><small>${a.games} 局 · ${a.wins} 胜 · 平均进度 ${(a.total / a.games).toFixed(1)}%</small></div>`,
      )
      .join("")
  );
}
function resultTab(n) {
  const { rows, leaders } = finalState;
  document
    .querySelectorAll(".tabs button")
    .forEach((b, j) => b.setAttribute("aria-pressed", String(n === j)));
  $("standings").innerHTML =
    n === 1
      ? ladder(leaders)
      : n === 2
        ? replay()
        : `<p class=sub>进度按揭晓前的候选数计算 · 点开查看头衔</p>` +
          rows
            .map(
              (
                a,
              ) => `<details class=placing><summary><span class=bar><strong>#${a.rank}　${titleName(a.j)}</strong><b>${a.title} ＋</b></span>
 <span class=track><i style="width:${a.progress}%"></i></span>
 <span class=bar><small>${a.progress}% · 剩 ${a.left} 种</small><small>${a.bot ? "Bot" : H < 2 ? "练习局" : a.assisted ? "托管超半局 · 不计分" : "真人 #" + a.humanRank + "　+" + formatPoints(a.points) + " 分"}</small></span></summary><p>${a.line}</p></details>`,
            )
            .join("");
}
function replay() {
  if (!live && H > 1) return B("查看各席位记录", "review()");
  const p = P[live ? v : 0];
  const trace = live ? p.trace : p.metrics?.trace;
  return (
    "<p class=sub>私人记录 · 候选数变化</p>" +
    (trace || [])
      .map(
        ([turn, event, from, to]) =>
          `<div class=bar>R${turn}　${event}<b>${from} → ${to}</b></div>`,
      )
      .join("") +
    "<div class=logs>" +
    p.log.map((t) => "<p>" + t + "</p>").join("") +
    "</div>"
  );
}
