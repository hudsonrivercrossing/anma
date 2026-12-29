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
  const seconds = Math.floor((elapsed || 0) / 1000);
  $("board").style.paddingBottom = "155px";
  $("board").innerHTML = `<section class="finish">
 <div class="ticketStage">
 <div class="recapTitle"><strong>${me.win ? pairText("你破解了暗码", "You cracked the code") : me.left === 1 ? pairText("只差一步", "One move away") : me.title === "天选之人" ? pairText("秘密找上了你", "Secrets found you") : me.rank === 2 ? pairText("险些破案", "So close") : pairText("真相揭晓", "The reveal")}</strong>${me.win ? "" : "<small>" + tag(w) + pairText(" 破案成功", " solved the case") + "</small>"}</div>
 <div class="ticketRail"></div><div class="deckNav"><div class="ticketIndex"></div></div>
 <small class="turnHint"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="6" y="3" width="12" height="18" rx="2"/><path d="M4 9C-3 15 10 17 16 15M20 9Q25 12 20 14M13 12l3 3-3 3"/></svg>${pairText("轻点翻面", "Tap to flip")}</small>
 ${miss ? '<div class="verdictNote">' + pairText("第 " + miss[0] + " 轮 · 你破案失败", "Round " + miss[0] + " · Your guess was incorrect") + "</div>" : ""}
 </div><button class=detailEntry onclick="openDetails()">${pairText("查看本局详情", "Game details")} ︿</button>
 <dialog id=detailPanel aria-labelledby=detailTitle><div class="bar detailTitle"><strong id=detailTitle>${pairText("本局详情", "Game details")}</strong>${B(pairText("关闭", "Close"), "$('detailPanel').close()", "dismissDetails")}</div>
 <div class="row tabs">${["本局排名", "房间排行", live || H === 1 ? "我的复盘" : "本局复盘"].map((x, j) => B(x, "resultTab(" + j + ",true)")).join("")}</div>
 <div id=standings></div></dialog></section>
 <div class=dock>${live?.players[v]?.ready ? "<small>" + pairText("已准备，开局时自动进入。", "Ready. You’ll join automatically.") + "</small>" + B(pairText("返回等待室", "Back to waiting room"), "guestRoom()", "gold") : live ? row(B(pairText("退出房间", "Leave room"), "exitRoom()", "leave") + B(pairText("再来一局", "Play again") + '<small class="readyAction">' + pairText("准备并进入等待室", "Ready up and wait") + "</small>", "sendMove('ready')", "gold")) : row(B("返回首页", "location.reload()") + B("再来一局", "start()", "gold"))}</div>`;
  document
    .querySelector(".finish + .dock")
    .prepend(document.querySelector(".detailEntry"));
  finalState.me = me;
  finalState.duration =
    Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
  mountTickets();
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
              ) => `<details class=placing data-me="${live ? v === a.j : H === 1 && a.j === 0}"><summary><span class=bar><strong>#${a.rank}　${titleName(a.j)}</strong><b>${a.title}<span class=expand aria-hidden=true>＋</span></b></span>
 <span class=track><i style="width:${a.progress}%"></i></span>
 <span class=bar><small>${a.progress}% · 剩 ${a.left} 种</small><small>${a.bot ? "" : H < 2 ? "练习局" : a.assisted ? "托管超半局 · 不计分" : "真人 #" + a.humanRank + "　+" + formatPoints(a.points) + " 分"}</small></span></summary><p>${(live ? v === a.j : H === 1 && a.j === 0) ? a.line : publicLine(a)}</p></details>`,
            )
            .join("");
  if (n === 1) revealScores();
  if (n === 2) {
    activateReplay();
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

function nextScene(count) {
  finalState.scene = ((finalState.scene || 0) + 1) % count;
  mountTickets(true);
  document.querySelector(".nextScene")?.focus({ preventScroll: true });
}
function mountTickets(sceneOnly = false) {
  const rail = document.querySelector(".ticketRail");
  if (!rail) return;
  const { me, duration, rows } = finalState;
  const t = (zh, eng) => (en ? eng : zh);
  const labels = [t("战绩", "Score"), t("身份", "Role"), t("故事", "Story")];
  const journal = P[me.j].log || [];
  const scenes = storyOptions(journal);
  const scene = scenes[finalState.scene || 0];
  const line = journal.find((x) => scene[0].test(x));
  const round = Number(line?.match(/^R([0-9]+)/)?.[1]);
  const kind = line?.includes("截获")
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
  const detail = line
    ? intel(line.split("。收到")[0], true)
    : t("本局记录", "Game journal");
  let hint = rail.parentElement.querySelector(".sceneControl");
  if (!hint) {
    hint = document.createElement("div");
    hint.className = "sceneControl";
    rail.parentElement.append(hint);
  }
  hint.innerHTML =
    scenes.length > 1
      ? B(
          t("换个片段", "Next scene") +
            " · " +
            ((finalState.scene || 0) + 1) +
            "/" +
            scenes.length,
          "nextScene(" + scenes.length + ")",
          "nextScene",
        )
      : "";

  const backs = [
    cards(w, true) +
      "<p>" +
      (rows[0].left > 1
        ? t(
            "从 " + rows[0].left + " 种可能中猜中",
            "Solved from " + rows[0].left + " possibilities",
          )
        : t("锁定唯一答案", "One solution left")) +
      "</p>" +
      (hidden
        ? t("隐藏牌 ", "Hidden ") +
          letters
            .filter((x) => !T.includes(x))
            .map(alias)
            .join(" · ")
        : ""),
    "<h2>" +
      alias(T[me.j]) +
      " · " +
      (en ? english(me.title) : me.title) +
      "</h2><p>" +
      (en ? english(me.line) : me.line) +
      "</p>",
    "<h2>" +
      scene[en ? 2 : 1][0] +
      "</h2><p>" +
      detail +
      "</p><strong>" +
      evidence +
      "</strong>" +
      B(t("我的复盘", "My replay"), "event.stopPropagation();openDetails(2)"),
  ];
  if (sceneOnly) {
    const card = rail.lastElementChild;
    const back = card.querySelector(".ticketBack");
    back.innerHTML = back.firstElementChild.outerHTML + backs[2];
    paint(card.querySelector("canvas"), 2);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      card.animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: 170 });
    return;
  }
  const index = document.querySelector(".ticketIndex");
  index.innerHTML = labels
    .map((label, j) => B(label, "goTicket(" + j + ")"))
    .join("");
  rail.innerHTML = labels
    .map(
      (label, j) => `<article class="ticketSlide">
 <div class="ticketBody"><div class="ticketFlip"><canvas width="1080" height="1350" tabindex=0 role=button></canvas>
 <div class=ticketBack inert><small class="reverseLabel">${[t("身份揭晓", "The reveal"), t("你的头衔", "Your title"), t("车厢逸闻", "Field notes")][j]}</small>${backs[j]}</div></div>
 <button class="ticketShare" aria-label="${t("分享", "Share ") + label}" onclick="shareTicket(${j})"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 9H5.75A1.75 1.75 0 0 0 4 10.75v8.5C4 20.22 4.78 21 5.75 21h12.5A1.75 1.75 0 0 0 20 19.25v-8.5A1.75 1.75 0 0 0 18.25 9H17M12 14V2.5m-4 4 4-4 4 4"/></svg></button></div></article>`,
    )
    .join("");
  const slides = Array.from(rail.children);
  const nav = index.parentElement;
  nav.replaceChildren(index);
  for (const step of [-1, 1]) {
    const arrow = document.createElement("button");
    arrow.className = "deckArrow";
    arrow.ariaLabel =
      step < 0 ? t("上一张", "Previous card") : t("下一张", "Next card");
    arrow.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
    arrow.onclick = () => goTicket(current + step);
    index.insertAdjacentElement(step < 0 ? "beforebegin" : "afterend", arrow);
  }
  const stage = rail.closest(".ticketStage");
  let current = -1;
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
  Array.from(rail.children).forEach((slide, j) => {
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
      const turned = flip.classList.toggle("turned");
      back.inert = !turned;
      c.setAttribute("aria-pressed", String(turned));
    };
    flip.onclick = () => {
      if (!rail.classList.contains("dragged"))
        j === current ? toggle() : goTicket(j);
    };
    c.onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle();
      }
    };
    paint(c, j);
  });
  function paint(c, j) {
    if (!window.Path2D) return;
    c.shareFile = null;
    const ticket = (c.ticketData = {
      ...me,
      role: T[me.j],
      duration,
      round: r,
      score: j === 0,
      story: j === 2,
      choices: [scene],
      scene: 0,
    });
    drawTicket(c, ticket, false, [1, 0, 2][j]);
    c.setAttribute(
      "aria-label",
      labels[j] +
        " · " +
        c.getAttribute("aria-label") +
        t(" · 翻面", " · Flip"),
    );
    c.toBlob((blob) => {
      if (blob && c.ticketData === ticket)
        c.shareFile = new File(
          [blob],
          "ANMA-" + ["score", "role", "story"][j] + ".png",
          { type: "image/png" },
        );
    });
  }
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
function ticketRatio(btn, j) {
  const c = document.querySelectorAll(".ticketRail canvas")[j],
    p = $("print");
  const vertical = p.height === 1350;
  p.height = vertical ? 1920 : 1350;
  if (vertical) drawTicket(p, c.ticketData, true, [1, 0, 2][j]);
  else p.getContext("2d").drawImage(c, 0, 0);
  btn.textContent = vertical ? "9∶16 ⇄" : "4∶5 ⇄";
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
  const files = [(confirmed && $("print")?.shareFile) || c.shareFile];
  let native = false;
  try {
    native = !!(files[0] && navigator.share && navigator.canShare?.({ files }));
    if (native && (confirmed || !c.closest(".turned"))) {
      await navigator.share({ files });
      return;
    }
  } catch (err) {
    if (err.name === "AbortError") return;
    native = false;
    if (confirmed) {
      document.querySelector(".confirmShare")?.remove();
      return;
    }
  }
  popup(
    en ? "Share front" : "分享卡片正面",
    "<div id=printroom><small>" +
      pairText(
        "仅分享正面，不含昵称和私人记录。",
        "Front only. No names or private notes.",
      ) +
      "</small><div class=printFrame><canvas id=print width=1080 height=1350></canvas>" +
      B("4∶5 ⇄", "ticketRatio(this," + j + ")", "ratioSwitch") +
      "</div>" +
      (native
        ? B(
            pairText("分享正面", "Share front"),
            "shareTicket(" + j + ",true)",
            "confirmShare gold",
          )
        : "") +
      B(en ? "Save PNG" : "保存图片", "saveTicket()", native ? "" : "gold") +
      B(en ? "Copy game link" : "复制游戏链接", "copyGame(this)") +
      "</div>",
    "ticket",
  );
  $("print").getContext("2d").drawImage(c, 0, 0);
}
function saveTicket() {
  const link = document.createElement("a");
  link.href = $("print").toDataURL();
  link.download = "ANMA.png";
  link.click();
}
