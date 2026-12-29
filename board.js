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
  const expanded = prior?.entry === entry && prior.open;
  const state = { invite, entry, count: p.k.length, open: expanded };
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
      "<details><summary>◷ " +
      pairText("面具前的记录", "Before the Mask") +
      "</summary>" +
      intel(entry, true) +
      "</details>";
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
      (leaks.length
        ? "<small class=cause>" + leakCause(p, entry) + "</small>"
        : "") +
      (leaks.length > 1
        ? leaks.map((x) => intel(x)).join("<br>")
        : intel(entry));
    if (changed) panel.className = "arrived clueLine";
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
    '<div class="revealLine">' +
    round +
    " " +
    choices +
    "</div><strong>" +
    (clues.join("<br>") ||
      (mine === theirs && mine === "背叛" && !old
        ? pairText("你的身份已泄露", "Your role leaked")
        : pairText("没有新线索", "No new clues"))) +
    "</strong>" +
    "<details " +
    (expanded ? "open" : "") +
    "><summary>" +
    pairText(
      "已知 " + known + " · 送出 " + sent + " · 详情",
      known + " known · " + sent + " sent · Details",
    ) +
    "</summary>" +
    intel(entry, true) +
    "</details>";
  if (changed && delta.includes(entry)) panel.classList.add("duel");
  const cards = panel.querySelectorAll(".choices b");
  cards.forEach((card, n) =>
    card.classList.add([mine, theirs][n] === "合作" ? "shared" : "betrayed"),
  );
  if (changed)
    signal = mine === "合作" && theirs === "合作" ? "share" : "betray";
  panel.querySelector("details").ontoggle = (e) => {
    if (panel.isConnected) previousHands.get(key).open = e.target.open;
  };
  return { signal, log };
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
  const messages = [];
  const clue = (j, op, x) =>
    tag(j) + (op === "是" ? " = " : " ≠ ") + animal(x) + roleCode(x);
  const justMasked = mask && !prior.masked;
  if (justMasked)
    messages.push(tag(mask.a) + " " + pairText("抽到了面具", "drew the Mask"));
  // Say how much of the player's own notebook the Mask just put in doubt.
  const doubted = justMasked
    ? (p.history || []).filter((f) => f[0] === mask.a).length
    : 0;
  if (doubted)
    messages.push(
      pairText(
        doubted + " 条旧线索需要重新确认",
        doubted +
          (doubted === 1 ? " earlier clue needs" : " earlier clues need") +
          " rechecking",
      ),
    );
  for (const line of delta) {
    const m = line.match(/　(查验|截获)　P([1-5]) (是|≠) ([A-F])/);
    if (m) {
      const [, kind, n, op, x] = m;
      if (
        justMasked &&
        +n - 1 === mask.a &&
        delta.findIndex((a) => a.includes("抽到面具牌")) < delta.indexOf(line)
      )
        continue;
      if (kind === "截获") {
        const why = leakCause(p, line);
        if (why && !messages.includes(why)) messages.push(why);
      }
      messages.push(
        (kind === "截获"
          ? pairText("截获", "Intercepted")
          : op === "是"
            ? pairText("确认", "Confirmed")
            : pairText("排除", "Ruled out")) +
          " · " +
          clue(n - 1, op, x),
      );
    }
    const talk = line.match(/　你(合作|背叛)，对方(合作|背叛)/);
    if (talk) {
      const [, mine, other] = talk;
      messages.push(
        mine === other
          ? mine === "合作"
            ? pairText("双方合作", "Both cooperated")
            : pairText("双方背叛 · 身份已泄露", "Both betrayed · Role leaked")
          : mine === "合作"
            ? pairText("对方背叛了你", "They betrayed you")
            : pairText("你背叛了对方", "You betrayed them"),
      );
      for (const [, seat, cmp, role, source] of line.matchAll(
        /P([1-5]) (是|≠) ([A-F])（([^）]*)）【新】/g,
      )) {
        if (!source.includes("面具前") && !(justMasked && seat - 1 === mask.a))
          messages.push(clue(seat - 1, cmp, role));
      }
    }
  }
  if (aux && state.count === 1 && prior.count > 1)
    messages.unshift(pairText("已锁定唯一解", "Only one solution left"));
  if (!messages.length || $("done")) return;
  showNotice(messages.slice(0, 4));
}
// The notice stays for as long as it takes to read, waits while a finger is on
// it, and leaves toward the record it became, which lights up as it goes.
function showNotice(messages) {
  document.querySelector(".intelFlash")?.remove();
  const bubble = document.createElement("aside");
  bubble.className = "intelFlash";
  bubble.setAttribute("role", "status");
  bubble.innerHTML =
    messages.map((m) => "<div>" + m + "</div>").join("") +
    '<i class="noticeTime" aria-hidden="true"></i>';
  // Sit above the action dock so the notebook and the progress change stay visible.
  // The dock can still grow by a hint line after this runs, so measure it late.
  const lift = () =>
    (bubble.style.bottom = ($("dock")?.offsetHeight || 0) + 12 + "px");
  lift();
  requestAnimationFrame(lift);
  $("board").append(bubble);
  // Only the language on screen counts: innerText skips the hidden one.
  const shown = bubble.innerText || bubble.textContent;
  // A floor, then time per character. Latin text reads faster per character.
  const hold = Math.min(
    6500,
    Math.max(1800, 900 + shown.length * (en ? 55 : 95)),
  );
  const still = matchMediaSafe();
  let gone = false;
  const leave = (tapped) => {
    if (gone) return;
    gone = true;
    const record = $("dispatch");
    if (record?.childElementCount) {
      record.classList.add("noticed");
      setTimeout(() => record.classList.remove("noticed"), 1600);
    }
    if (!bubble.animate) return bubble.remove();
    // A short step toward the record, not a flight across the screen.
    const up =
      !record ||
      record.getBoundingClientRect().top < bubble.getBoundingClientRect().top;
    bubble.animate(
      [
        { opacity: 1, transform: "none" },
        {
          opacity: 0,
          transform:
            still || tapped
              ? "none"
              : "translateY(" + (up ? -16 : 16) + "px) scale(0.98)",
        },
      ],
      { duration: 200, easing: "ease-in", fill: "forwards" },
    ).onfinish = () => bubble.remove();
  };
  const line = bubble.lastElementChild;
  if (!line.animate) return setTimeout(leave, hold);
  const clock = line.animate(
    [{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }],
    { duration: hold, easing: "linear", fill: "forwards" },
  );
  clock.onfinish = () => leave();
  let downAt = 0;
  const release = (tap) => {
    if (!downAt) return;
    const quick = tap && performance.now() - downAt < 220;
    downAt = 0;
    bubble.classList.remove("held");
    if (quick) leave(true);
    else clock.play();
  };
  bubble.onpointerdown = () => {
    downAt = performance.now();
    clock.pause();
    bubble.classList.add("held");
  };
  bubble.onpointerup = () => release(true);
  bubble.onpointercancel = bubble.onpointerleave = () => release(false);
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
