function pairText(zh, englishText) {
  return (
    '<span data-pair><span lang="zh">' +
    zh +
    '</span><span lang="en">' +
    englishText +
    "</span></span>"
  );
}
let previewStyle = null;
const previousHands = new Map();
function handStatus() {
  const count = P[v].k.length;
  const solve =
    $("dock").classList.contains("turn") &&
    $("dock").querySelector(".row button:last-child");
  if (solve)
    solve.parentElement.firstElementChild.classList.toggle("gold", r === 1);
  if (solve && !solve.disabled)
    solve.classList.toggle("gold", aux && count === 1);
  $("hand").innerHTML =
    // The role is a paper slip with its emblem printed on it.
    '<button class="myRole" onclick="personalRole()"><em><b>' +
    animal(T[v]) +
    "</b>" +
    roleCode(T[v]) +
    "</em></button>" +
    (mask
      ? "<small>" +
        maskGlyph() +
        " " +
        tag(mask.a) +
        " · R" +
        mask.r +
        " 面具</small>"
      : "") +
    '<div id="remaining" class="' +
    (aux && count <= 12 ? "closeCase" : "") +
    '">' +
    (aux ? "剩 " + count + " 种可能" : "只显示直接证据") +
    (aux ? gauge(count, all.length / letters.length, 1) : "") +
    "</div>";
}
// Read only the private journal already supplied to this seat. Unknown formats
// fall back to the full entry, which also stays available in the log.
// One result at a time. Each of the player's own results stays up long enough
// to read before the next takes its place, however fast the others move.
const ownResult = /　(你(合作|背叛)，|查验　|截获　|已盲换 |保留 )/;
let onShow = { key: "", text: null, until: 0, queue: [], timer: 0, p: null };
function holdFor(told) {
  if (typeof window.matchMedia !== "function") return 0;
  return 2000 + (told.duel ? 900 : 0) + (told.loud ? 500 : 0);
}
// How long the result on show still has, in milliseconds.
function sayHold() {
  return Math.max(0, onShow.until - performance.now());
}
// Online: an update that brings a new result waits until the one on show has
// had its time. The wait is one reading time at most and never adds up: when
// it ends, everything that queued behind is applied together, and the result
// line shows those results one at a time on its own.
const heldUpdates = [];
let replaying = false;
function holdUpdate(d, replay) {
  if (replaying) return false;
  const log = d.game?.mine?.log || [],
    seen = onShow.p?.log || [],
    fresh =
      d.game?.w < 0 &&
      onShow.key === [d.match, d.z].join("/") &&
      log.length > seen.length &&
      log.slice(0, log.length - seen.length).some((t) => ownResult.test(t));
  if (!heldUpdates.length && !(fresh && sayHold())) return false;
  heldUpdates.push(replay);
  if (heldUpdates.length === 1) setTimeout(releaseUpdates, sayHold() + 30);
  return true;
}
function releaseUpdates() {
  replaying = true;
  try {
    // In order. One that fails must not strand the ones behind it.
    for (const replay of heldUpdates.splice(0)) {
      try {
        replay();
      } catch (e) {
        console.error(e);
      }
    }
  } finally {
    replaying = false;
  }
}
function showDispatch(p) {
  const panel = $("dispatch"),
    key = [live?.match || "practice", v].join("/");
  const prior = previousHands.get(key);
  const invite = live?.game?.phase.kind === "vote" || !!$("yes");
  let signal = invite && !prior?.invite ? "invite" : null;

  const newest = p.log.find((t) => ownResult.test(t));
  const state = { invite, entry: newest, count: p.k.length };
  previousHands.set(key, state);
  const delta =
    prior?.logSize == null
      ? []
      : p.log.slice(0, Math.max(0, p.log.length - prior.logSize));
  const log = delta.join("\n");
  revealChanges(p, prior, state, delta);
  // Which result to show: the next in line once the current one has had its
  // time, otherwise the one already up.
  const now = performance.now();
  if (onShow.key !== key)
    onShow = { key, text: null, until: 0, queue: [], timer: onShow.timer, p };
  onShow.p = p;
  if (prior?.logSize != null)
    for (const t of delta.filter((t) => ownResult.test(t)).reverse())
      if (t !== onShow.text && !onShow.queue.includes(t)) onShow.queue.push(t);
  let changed = false;
  if (onShow.queue.length && now >= onShow.until) {
    onShow.text = onShow.queue.shift();
    changed = true;
  }
  if (!onShow.queue.length && now >= onShow.until && !changed)
    onShow.text = newest;
  if (onShow.text == null || !p.log.includes(onShow.text)) onShow.text = newest;
  const idx = onShow.text == null ? -1 : p.log.indexOf(onShow.text);
  const entry = p.log[idx] || p.log[0] || "";
  if (aux && prior && prior.count !== p.k.length) {
    const el = $("remaining");
    el.classList.add("shift");
    const mark = [1, 2, 3, 12].find((n) => prior.count > n && p.k.length <= n);
    if (mark) {
      el.dataset.mark = mark;
      el.insertAdjacentHTML(
        "beforeend",
        '<div class="milestone">' +
          {
            1: pairText("唯一解", "Solved"),
            2: pairText("二选一", "Final two"),
            3: pairText("最后三种", "Final three"),
            12: pairText("范围缩小", "Closing in"),
          }[mark] +
          "</div>",
      );
      if (mark === 1) signal = "solve";
    }
    if (prior.count > p.k.length) signal ||= "clue";
  }
  if (!entry || $("dock").querySelector(".result")) return { signal, log };
  const told = sayLine(p, idx);
  if (changed) onShow.until = now + holdFor(told);
  clearTimeout(onShow.timer);
  if (onShow.queue.length)
    onShow.timer = setTimeout(
      () => $("board").hidden || !$("dispatch") || showDispatch(onShow.p),
      Math.max(0, onShow.until - now) + 30,
    );
  const earlier = p.log
    .map((_, j) => j)
    .filter(
      (j) =>
        !told.uses.includes(j) &&
        inboxLine.test(p.log[j]) &&
        !onShow.queue.includes(p.log[j]) &&
        !(/ 与 P\d 密谈/.test(p.log[j]) && p.log[j].includes(name(v))),
    );
  panel.className = (changed ? "arrived" : "") + (told.duel ? "" : " clueLine");
  panel.innerHTML =
    '<div class="latest' +
    (told.loud ? " loud" : "") +
    '"><div class="revealLine">' +
    roundLabel(entry) +
    (told.duel
      ? ' <span class="choices"><b>' +
        pairText("你", "You") +
        " · " +
        told.duel[0] +
        "</b><b>" +
        told.duel[2] +
        " · " +
        told.duel[1] +
        "</b></span>"
      : "") +
    "</div><strong>" +
    told.head +
    "</strong>" +
    (told.why ? '<small class="cause">' + told.why + "</small>" : "") +
    "</div>" +
    (earlier.length
      ? '<button type="button" class="logMore" aria-expanded="' +
        logOpen +
        '" onclick="toggleLog(this)">' +
        pairText("记录", "Log") +
        '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg></button><ol class="inbox' +
        (logOpen ? " open" : "") +
        '"' +
        (logOpen ? "" : " inert") +
        ">" +
        earlier.map((j) => logRow(p, j)).join("") +
        "</ol>"
      : "");
  if (told.duel) {
    if (changed) panel.classList.add("duel");
    panel
      .querySelectorAll(".choices b")
      .forEach((card, n) =>
        card.classList.add(told.duel[n] === "合作" ? "shared" : "betrayed"),
      );
    if (changed)
      signal =
        told.duel[0] === "合作" && told.duel[1] === "合作" ? "share" : "betray";
  }
  // Gold points at the one place in the notebook this result changed.
  const table = $("matrix").querySelector("table");
  table.querySelector(".newest")?.classList.remove("newest");
  const at = told.at && table.rows[told.at[0] + 1];
  (told.at?.[1] == null
    ? at?.cells[0]
    : at?.cells[told.at[1] + 1]
  )?.classList.add("newest");
  return { signal, log };
}

function logRow(p, j) {
  const line = sayLine(p, j);
  return (
    '<li class="' +
    (line.table ? "table" : "") +
    '"><span>' +
    roundLabel(p.log[j]) +
    "</span><span>" +
    line.head +
    "</span></li>"
  );
}
// What the others did since this player last acted, as one short line.
function tableRecap(p) {
  const own = p.log.findIndex((t) =>
    /　(你(合作|背叛)，|查验　|截获　|已盲换 |保留 )/.test(t),
  );
  const lines = p.log
    .slice(0, own < 0 ? p.log.length : own)
    .map((_, j) => sayLine(p, j))
    .filter((x) => x.table)
    .reverse();
  return lines
    .slice(0, 2)
    .map((x) => x.head)
    .join(" ");
}
// The record under the notebook opens in place and stays as the player left it.
let logOpen = false;
function toggleLog(button) {
  logOpen = !logOpen;
  button.setAttribute("aria-expanded", logOpen);
  const list = button.nextElementSibling;
  list.classList.toggle("open", logOpen);
  list.inert = !logOpen;
}
// Everything in the journal belongs in the one log: the player's own results
// and what happened at the table.
const inboxLine = /　/;
function roundLabel(line) {
  const n = line.match(/^R(\d+)/)?.[1];
  return n ? pairText("第 " + n + " 轮", "Round " + n) : "";
}
// One journal line as a sentence a person would say: what happened, then why
// or what it cost. `at` is the notebook row and column it changed, `uses` the
// journal lines it speaks for.
function sayLine(p, idx) {
  const entry = p.log[idx],
    round = entry.split("　")[0];
  const stop = pairText("。", ".");
  const role = (x) => animal(x) + roleCode(x);
  const fact = (n, op, x) =>
    tag(n) +
    (op === "是"
      ? pairText("就是", " is the ")
      : pairText("不是", " is not the ")) +
    role(x);
  const out = {
    head: "",
    why: "",
    duel: null,
    loud: false,
    at: null,
    uses: [idx],
  };
  const talk = entry.match(
    /^R\d+　你(合作|背叛)，对方(合作|背叛)。收到 (.*?)。送出 (.*)$/,
  );
  if (talk) {
    const [, mine, theirs, inbox, outbox] = talk;
    const partner = p.log
      .slice(idx + 1)
      .find((t) => t.startsWith(round + "　") && /P\d 与 P\d 密谈/.test(t))
      ?.match(/P\d/g)
      ?.find((t) => t !== name(v));
    const seat = partner ? +partner[1] - 1 : null;
    const who = seat == null ? pairText("对方", "your partner") : tag(seat);
    const facts = (text, only) =>
      text
        .split("、")
        .filter((t) => !only || t.includes(only))
        .map((t) => t.match(/P([1-5]) (是|≠) ([A-F])/))
        .filter(Boolean);
    const got = facts(inbox, "【新】"),
      gave = outbox === "无" ? [] : facts(outbox);
    out.duel = [mine, theirs, who];
    out.loud = mine === "合作" && theirs === "背叛";
    const list = (m) =>
      m.map((x) => fact(x[1] - 1, x[2], x[3])).join(pairText("；", "; "));
    const outcome =
      mine === theirs
        ? mine === "合作"
          ? pairText("你们都选了合作", "You both cooperated")
          : pairText("你们互相背叛", "You betrayed each other")
        : mine === "合作"
          ? who + pairText("背叛了你", " betrayed you")
          : pairText("你背叛了", "You betrayed ") + who;
    // What you learned leads when there is something; otherwise what happened.
    out.head = got.length
      ? who +
        pairText("告诉你：", " told you: ") +
        fact(got[0][1] - 1, got[0][2], got[0][3]) +
        stop
      : outcome + stop;
    out.why =
      (got.length
        ? outcome +
          stop +
          (got.length > 1
            ? " " + pairText("还有：", "Also: ") + list(got.slice(1)) + stop
            : "")
        : mine === "背叛" && theirs === "背叛"
          ? pairText(
              "两个空信封，郑重地交换了。你们的身份各漏给了一位旁人。",
              "Two empty envelopes, solemnly exchanged. Each of your roles leaked to a bystander.",
            )
          : mine === "合作" && theirs === "合作"
            ? pairText(
                "他知道的，你都已经知道了。",
                "Everything he knew, you already knew.",
              )
            : pairText("你没有得到新线索。", "You learned nothing new.")) +
      (gave.length
        ? " " +
          pairText("你交出去的：", "You handed over: ") +
          list(gave) +
          stop
        : "");
    // Point at the first new fact, or at the partner when there is none.
    out.at = got.length
      ? [got[0][1] - 1, letters.indexOf(got[0][3])]
      : seat == null
        ? null
        : [seat, null];
    return out;
  }
  const seen = entry.match(/　(查验|截获)　P([1-5]) (是|≠) ([A-F])/);
  if (seen) {
    const [, kind, n, op, x] = seen;
    out.at = [n - 1, letters.indexOf(x)];
    if (kind === "查验") out.head = fact(n - 1, op, x) + stop;
    else {
      out.head =
        pairText("你截获了", "You intercepted ") +
        tag(n - 1) +
        pairText("的身份：", "’s role: ") +
        role(x) +
        stop;
      out.why = leakCause(p, entry);
    }
    // A clue from before the Mask may no longer hold.
    if (
      mask &&
      +n - 1 === mask.a &&
      p.log.slice(0, idx).some((t) => t.includes("抽到面具牌"))
    )
      out.why =
        pairText(
          "这是面具之前的线索，可能已经失效。",
          "This is from before the Mask and may no longer hold.",
        ) + (out.why ? " " + out.why : "");
    return out;
  }
  // What the others did. These are public, so they are told plainly.
  const met = entry.match(/P([1-5]) 与 P([1-5]) 密谈/);
  if (met) {
    out.table = true;
    out.head =
      tag(met[1] - 1) +
      pairText("和", " and ") +
      tag(met[2] - 1) +
      pairText("密谈了", " whispered") +
      stop;
    return out;
  }
  const missed = entry.match(/P([1-5]) 破案失败/);
  if (missed) {
    const mine = +missed[1] - 1 === v;
    out.table = !mine;
    out.loud = mine;
    out.head =
      (mine ? pairText("你", "You") : tag(missed[1] - 1)) +
      pairText("猜错了", " guessed wrong") +
      stop;
    out.why = mine
      ? pairText(
          "别人只知道你猜错了。下一轮你不能破案。",
          "The others know only that you missed. You cannot solve next round.",
        )
      : pairText("下一轮他不能破案。", "They cannot solve next round.");
    out.at = [missed[1] - 1, null];
    return out;
  }
  const drew = entry.match(/P([1-5]) 抽到面具牌/);
  if (drew) {
    out.table = +drew[1] - 1 !== v;
    out.head =
      tag(drew[1] - 1) + pairText("抽到了面具", " drew the Mask") + stop;
    out.at = [drew[1] - 1, null];
    return out;
  }
  const swapped = entry.match(/　已盲换 [A-F] → ([A-F])/),
    kept = entry.match(/　保留 ([A-F])/);
  if (swapped || kept) {
    out.head = swapped
      ? pairText("你用面具换了身份", "You swapped roles with the Mask") + stop
      : pairText("你留着原来的身份", "You kept your own role") + stop;
    out.why =
      pairText("你现在是", "You are now the ") +
      role((swapped || kept)[1]) +
      stop;
    return out;
  }
  out.head = intel(entry);
  return out;
}
// A leak is written straight after the whisper that caused it, and that
// whisper is public. Say who betrayed whom.
function leakCause(p, line) {
  const at = p.log.indexOf(line);
  const source = p.log
    .slice(at + 1)
    .find(
      (t) => / 与 P\d 密谈/.test(t) && t.split("　")[0] === line.split("　")[0],
    );
  const m = source?.match(/P([1-5]) 与 P([1-5]) 密谈/);
  return m
    ? tag(m[1] - 1) +
        pairText(" 和 ", " and ") +
        tag(m[2] - 1) +
        pairText(
          " 互相背叛，身份漏到了你这里。",
          " betrayed each other, and the role leaked to you.",
        )
    : "";
}
// Compare only snapshots already visible to this seat. Rebuilding the action
// panel or reconnecting to the same step must not replay an old event.
function revealChanges(p, prior, state, delta) {
  const cells = Array.from($("matrix").querySelectorAll("td"));
  state.cells = cells.map((c) => c.textContent);
  state.logSize = p.log.length;
  state.masked = !!mask;
  if (!prior || prior.logSize == null) return;

  const hand = $("remaining").querySelector(".gauge i");
  // After a whisper the order is: choices turn over, the clue appears, the
  // cells update, then progress moves. Other events have no flip to wait for.
  const afterWhisper = delta.some((line) => /　你(合作|背叛)，对方/.test(line));
  if (hand && prior.count !== state.count && !matchMediaSafe()) {
    const from =
      100 * (1 - Math.log(prior.count) / Math.log(all.length / letters.length));
    hand.animate?.(
      [
        { width: from + "%" },
        { width: hand.parentElement.style.getPropertyValue("--fill") },
      ],
      {
        duration: 320,
        delay: afterWhisper ? 700 : 420,
        fill: "backwards",
        easing: "ease-out",
      },
    );
  }
  cells.forEach((cell, index) => {
    if (prior.cells?.[index] !== state.cells[index])
      cell.classList.add("deduced");
  });
  for (const hit of cells.filter((c) => c.matches(".y.deduced"))) {
    let n = 0;
    for (const cell of hit.parentElement.querySelectorAll("td.n.deduced")) {
      cell.classList.add("cascade");
      cell.style.setProperty("--lag", 145 + 55 * n++ + "ms");
    }
  }
}
function matchMediaSafe() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
}
function gauge(n, initial = all.length / letters.length, style = 0) {
  const pct = Math.max(
    0,
    Math.round(1000 * (1 - Math.log(n) / Math.log(initial))) / 10,
  );
  return (
    '<div class="gauge g' +
    style +
    '" style="--fill:' +
    pct +
    "%;--tone:" +
    (n === 1
      ? "var(--good)"
      : pct >= 75
        ? "var(--accent)"
        : pct >= 50
          ? "var(--green-400)"
          : "var(--soft)") +
    '"><i></i></div>'
  );
}
