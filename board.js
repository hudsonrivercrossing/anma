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
    "<span>" +
    pairText("你", "You") +
    "<em>" +
    T[v] +
    " " +
    roleCode(T[v]) +
    "</em></span>" +
    (mask
      ? "<small>◇ " + tag(mask.a) + " · R" + mask.r + " 面具</small>"
      : "") +
    '<div id="remaining" class="' +
    (aux && count <= 12 ? "closeCase" : "") +
    '">' +
    (aux ? "剩 " + count + " 种排列" : "只显示直接证据") +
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
  previousHands.set(key, { invite, entry, count: p.k.length, open: expanded });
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

    if (previewStyle !== "a")
      el.insertAdjacentHTML(
        "afterbegin",
        "<small>" + prior.count + " → </small>",
      );
  }
  if (!entry || $("dock").querySelector(".result")) return signal;
  const stale =
    idx > 0 && p.log.slice(0, idx).some((t) => t.includes("抽到面具牌"));
  if (stale && entry.includes(name(mask.a) + " ")) {
    panel.innerHTML =
      "<details><summary>◷ " +
      pairText("面具前的记录", "Before the Mask") +
      "</summary>" +
      intel(entry, true) +
      "</details>";
    return signal;
  }
  const talk = entry.match(
    /^(R\d+)　你(合作|背叛)，对方(合作|背叛)。收到 (.*?)。送出 (.*)$/,
  );
  if (!talk) {
    panel.innerHTML = intel(entry);
    if (changed) panel.className = "arrived clueLine";
    return signal;
  }
  const [, round, mine, theirs, inbox, outbox] = talk;
  const fresh = inbox.split("、").filter((x) => x.includes("【新】"));
  const known = (inbox.match(/【已知】/g) || []).length;
  const sent = outbox === "无" ? 0 : outbox.split("、").length;
  const afterMask = p.log.slice(0, idx).some((t) => t.includes("抽到面具牌"));
  const clues = fresh.map((t) => {
    const m = t.match(/P([1-5]) (是|≠) ([A-G])/);
    if (!m || t.includes("面具前") || (afterMask && +m[1] - 1 === mask?.a))
      return "◷ " + intel(t);
    const [, n, op, x] = m;
    return (
      tag(+n - 1) +
      (op === "是"
        ? pairText(" 是 ", " is ")
        : pairText(" 不是 ", " is not ")) +
      roleCode(x) +
      " " +
      x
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
        ? pairText("双方合作", "Both shared")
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
        ? pairText("你的身份已泄露", "Your identity leaked")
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
  const cards = panel.querySelectorAll(".choices b");
  cards.forEach((card, n) =>
    card.classList.add([mine, theirs][n] === "合作" ? "shared" : "betrayed"),
  );
  if (changed)
    signal = mine === "合作" && theirs === "合作" ? "share" : "betray";
  panel.querySelector("details").ontoggle = (e) => {
    if (panel.isConnected) previousHands.get(key).open = e.target.open;
  };
  return signal;
}
