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
    '<button class="myRole" onclick="personalRole()">' +
    animal(T[v]) +
    "<em>" +
    T[v] +
    " " +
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
function showDispatch(p) {
  const panel = $("dispatch"),
    key = [live?.match || "practice", v].join("/");
  const prior = previousHands.get(key);
  const invite = live?.game?.phase.kind === "vote" || !!$("yes");
  let signal = invite && !prior?.invite ? "invite" : null;

  const idx = p.log.findIndex((t) =>
    /　(你(合作|背叛)，|查验　|截获　|已盲换 |保留 )/.test(t),
  );
  const entry = p.log[idx] || p.log[0] || "";
  const changed = prior && prior.entry !== entry;
  const state = { invite, entry, count: p.k.length };
  previousHands.set(key, state);
  const delta =
    prior?.logSize == null
      ? []
      : p.log.slice(0, Math.max(0, p.log.length - prior.logSize));
  const log = delta.join("\n");
  revealChanges(p, prior, state, delta);
  if (aux && prior && prior.count !== p.k.length) {
    const el = $("remaining");
    el.classList.add("shift");
    const diff =
      (100 * Math.log(prior.count / p.k.length)) /
      Math.log(all.length / letters.length);
    const gain = document.createElement("small");
    gain.className = "deltaNote" + (diff < 0 ? " loss" : "");
    gain.innerHTML =
      (diff < 0 ? pairText("线索过期 ", "Clues expired ") : "+") +
      diff.toFixed(1) +
      "%";
    el.append(gain);
    setTimeout(() => gain.remove(), 2300);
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

    if (previewStyle !== "a")
      el.insertAdjacentHTML(
        "afterbegin",
        "<small>" + prior.count + " → </small>",
      );
  }
  if (!entry || $("dock").querySelector(".result")) return { signal, log };
  const stale =
    idx > 0 && p.log.slice(0, idx).some((t) => t.includes("抽到面具牌"));
  if (stale && entry.includes(name(mask.a) + " ")) {
    panel.innerHTML =
      '<div class="latest"><small class="cause">◷ ' +
      pairText("面具前的记录", "Before the Mask") +
      "</small>" +
      intel(entry, true) +
      "</div>" +
      inboxRows(p, [idx]);
    return { signal, log };
  }
  const talk = entry.match(
    /^(R\d+)　你(合作|背叛)，对方(合作|背叛)。收到 (.*?)。送出 (.*)$/,
  );
  if (!talk) {
    const leaks = entry.includes("截获　")
      ? p.log
          .slice(idx, idx + 2)
          .filter(
            (x) =>
              x.includes("截获　") && x.split("　")[0] === entry.split("　")[0],
          )
      : [];
    panel.innerHTML =
      '<div class="latest">' +
      (leaks.length
        ? "<small class=cause>" + leakCause(p, entry) + "</small>"
        : "") +
      (leaks.length > 1
        ? leaks.map((x) => intel(x)).join("<br>")
        : intel(entry)) +
      "</div>" +
      inboxRows(
        p,
        leaks.length > 1 ? leaks.map((x) => p.log.indexOf(x)) : [idx],
      );
    panel.className = changed ? "arrived clueLine" : "";
    return { signal, log };
  }
  const [, round, mine, theirs, inbox, outbox] = talk;
  const fresh = inbox.split("、").filter((x) => x.includes("【新】"));
  const known = (inbox.match(/【已知】/g) || []).length;
  const sent = outbox === "无" ? 0 : outbox.split("、").length;
  const afterMask = p.log.slice(0, idx).some((t) => t.includes("抽到面具牌"));
  const clues = fresh.map((t) => {
    const m = t.match(/P([1-5]) (是|≠) ([A-F])/);
    if (!m || t.includes("面具前") || (afterMask && +m[1] - 1 === mask?.a))
      return "◷ " + intel(t);
    const [, n, op, x] = m;
    return (
      tag(+n - 1) +
      (op === "是"
        ? pairText(" 是 ", " is ")
        : pairText(" 不是 ", " is not ")) +
      animal(x) +
      roleCode(x)
    );
  });
  const partner = p.log
    .slice(idx + 1)
    .find((t) => t.startsWith(round + "　") && /P\d 与 P\d 密谈/.test(t))
    ?.match(/P\d/g)
    ?.find((t) => t !== name(v));
  const who = partner ? tag(+partner[1] - 1) : pairText("对方", "Partner");
  const outcome =
    mine === theirs
      ? mine === "合作"
        ? pairText("双方合作", "Both cooperated")
        : pairText("双方背叛", "Both betrayed")
      : mine === "合作"
        ? pairText("对方背叛了你", "They betrayed you")
        : pairText("你背叛了对方", "You betrayed them");
  const choices =
    previewStyle === "a"
      ? who + " · " + outcome
      : '<span class="choices"><b>' +
        pairText("你", "You") +
        " · " +
        mine +
        "</b><b>" +
        who +
        " · " +
        theirs +
        "</b></span>";
  panel.className = changed ? "arrived" : "";
  panel.innerHTML =
    '<div class="latest"><div class="revealLine">' +
    round +
    " " +
    choices +
    "</div><strong>" +
    (clues.join("<br>") ||
      (mine === theirs && mine === "背叛" && !old
        ? pairText("你的身份已泄露", "Your role leaked")
        : pairText("没有新线索", "No new clues"))) +
    '</strong><small class="tally">' +
    pairText(
      "已知 " + known + " · 送出 " + sent,
      known + " known · " + sent + " sent",
    ) +
    "</small></div>" +
    inboxRows(p, [idx]);
  if (changed && delta.includes(entry)) panel.classList.add("duel");
  const cards = panel.querySelectorAll(".choices b");
  cards.forEach((card, n) =>
    card.classList.add([mine, theirs][n] === "合作" ? "shared" : "betrayed"),
  );
  if (changed)
    signal = mine === "合作" && theirs === "合作" ? "share" : "betray";
  return { signal, log };
}

// Everything that reached this player, newest first, under the latest one.
// It is a record to read, so nothing in it can be pressed.
const inboxLine = /　(你(合作|背叛)，|查验　|截获　|已盲换 |保留 )|抽到面具牌/;
function inboxRows(p, skip) {
  const rows = p.log.filter((t, j) => !skip.includes(j) && inboxLine.test(t));
  return rows.length
    ? '<ol class="inbox" aria-label="' +
        (en ? "Earlier" : "更早的消息") +
        '">' +
        rows.map((t) => "<li>" + intel(t) + "</li>").join("") +
        "</ol>"
    : "";
}
// A leak is written straight after the whisper that caused it, and that
// whisper is public. Name the two who betrayed each other.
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
          " 密谈破裂，互相背叛。身份泄露：",
          " both betrayed. A role leaked:",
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
