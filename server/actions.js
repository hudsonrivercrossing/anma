// Closed over a fresh copy of the shared engine per room transition.
rand = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
let humans, d, stage, choices, step, report;
function requireOK(ok) {
  if (!ok) throw Error("Invalid action");
}
function begin(n, level) {
  humans = n;
  d = level;
  mode(d);
  init();
  stage = { kind: "turn" };
  step = 1;
  report = {};
}
function snapshot() {
  return {
    humans,
    d,
    stage,
    choices,
    step,
    report,
    P,
    T,
    r,
    i,
    w,
    mask,
    countdown,
    stats,
  };
}
function load(state) {
  ({
    humans,
    d,
    stage,
    choices,
    step,
    report,
    P,
    T,
    r,
    i,
    w,
    mask,
    countdown,
    stats,
  } = state);
  old = false;
  mode(d);
}
function whisper(j) {
  stage = { kind: "whisper", j };
  choices = {};
  for (const z of [i, j])
    if (z >= humans) choices[z] = share(z, z === i ? j : i);
}
function settle() {
  const j = stage.j;
  trade(j, choices[i], choices[j]);
  for (const z of [i, j]) report[z] = { id: step, log: P[z].log[0] };
  choices = null;
}
// After a human acts, the turn passes on. If a bot is next, the game holds in
// a "bots" stage: the room shows the human's own result first and calls
// resume() after a short pause.
function next() {
  if (i < humans) measure(P[i]).turns++;
  if (w >= 0) {
    stage = { kind: "end" };
    return;
  }
  advance();
  stage = i < humans ? { kind: "turn" } : { kind: "bots" };
}
// Bots play on until a human has to act.
function resume() {
  requireOK(stage.kind === "bots" && w < 0);
  step++;
  while (w < 0) {
    stage = { kind: "turn" };
    if (i < humans) return;
    const j = bot();
    if (j != null) {
      whisper(j);
      if (j < humans) return;
      settle();
    }
    if (w >= 0) break;
    advance();
  }
  stage = { kind: "end" };
}
function act(z, m) {
  requireOK(m.step === step && w < 0 && z >= 0 && z < humans);
  let { action: a, value: x } = m;
  if (stage.kind === "whisper") {
    requireOK(
      a === "vote" &&
        (z === i || z === stage.j) &&
        typeof x === "boolean" &&
        choices[z] === undefined,
    );
    choices[z] = x;
    if (Object.keys(choices).length < 2) return;
    settle();
  } else {
    requireOK(z === i);
    if (stage.kind === "draw") {
      requireOK(a === "check" && options(i, stage.x).includes(x));
      check(x, stage.x);
    } else if (stage.kind === "mask") {
      requireOK(a === "mask" && typeof x === "boolean");
      change(x);
    } else if (a === "solve") {
      requireOK(r >= 3 && P[i].lock !== r && P[i].k.includes(x));
      solve(x);
    } else if (a === "invite") {
      requireOK(targets().includes(x));
      whisper(x);
      step++;
      return;
    } else {
      requireOK(a === "draw");
      if (P[i].k.length > 1) {
        stage = hit() ? { kind: "mask" } : { kind: "draw", x: draw() };
        step++;
        return;
      }
    }
  }
  step++;
  next();
}
function auto(z) {
  if (stage.kind === "whisper") {
    act(z, { action: "vote", value: share(z, z === i ? stage.j : i), step });
    return;
  }
  requireOK(z === i);
  measure(P[i]).auto++;
  if (stage.kind === "turn") {
    const j = bot();
    if (j != null) {
      whisper(j);
      step++;
      if (choices[i] === undefined) choices[i] = share(i, j);
      if (choices[j] === undefined) return;
      settle();
    }
  } else if (stage.kind === "draw") {
    const x = stage.x,
      k = P[i].k,
      dist = (a) => Math.abs(k.length / 2 - k.filter((s) => s[a] === x).length);
    check(shuffle(options(i, x)).sort((a, b) => dist(a) - dist(b))[0], x);
  } else change(rand() < 0.5);
  step++;
  next();
}
function finalize(draft) {
  if (w < 0 || draft.credited === draft.match) return;
  draft.results = rankMatch(P, w, humans, all.length / letters.length);
  credit(draft, draft.results);
}
function view(z) {
  let p = P[z],
    phase = { kind: "wait" };
  if (stage.kind === "whisper") {
    phase = { kind: "whisper", j: stage.j };
    if (z === i || z === stage.j)
      phase.kind = choices[z] === undefined ? "vote" : "locked";
  } else if (stage.kind === "mask")
    phase = { kind: z === i ? "mask" : "maskWait" };
  else if (i === z) phase = stage;
  // Explicit allowlist. Never serialize the aggregate state or random source.
  return {
    step,
    r,
    i,
    w,
    mask,
    phase,
    report: report[z],
    identity: T[z],
    answer: w >= 0 ? T : undefined,
    mine: {
      trace: w >= 0 ? p.metrics?.trace : undefined,
      k: p.k,
      f: p.f,
      history: p.history,
      bad: p.bad,
      log: p.log,
      m: p.m,
    },
    publicSeats: P.map(({ lock, used }) => ({ lock, used })),
  };
}
return { begin, act, snapshot, load, view, auto, finalize, resume };
