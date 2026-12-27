let bonus = true;
const seats = [0, 1, 2, 3, 4],
  letters = [..."ABCDE"],
  types = ["独查", "互惠", "友善", "投机", "多疑"];
let seed = 42,
  rand = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296,
  pick = (a) => a[Math.floor(rand() * a.length)];
function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i; i--) {
    let j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function perms(a) {
  return a.length
    ? a.flatMap((x) => perms(a.filter((y) => y != x)).map((s) => x + s))
    : [""];
}
let all, hidden;
let expert, mask, countdown;
function mode(h) {
  expert = h == 3;
  hidden = expert ? 1 : +h;
  letters.splice(0, letters.length, ..."ABCDEFG".slice(0, 5 + hidden));
  all = [...new Set(perms(letters).map((s) => s.slice(0, 5)))];
}
mode(0);
let P, T, r, i, w, hard, old, order, stats;
function init(h = false, o = false) {
  mask = null;
  countdown = expert ? pick([1, 2, 3, 4, 5, 6]) : 0;
  hard = h;
  old = o;
  T = pick(all);
  order = shuffle(seats);
  r = 1;
  i = 0;
  w = -1;
  stats = [0, 0, 0, 0, 0];
  P = seats.map((j) => ({
    k: all.filter((s) => s[j] == T[j]),
    type: order[j],
    metrics: { ...newCounters(), initial: all.length / 5 },
    f: [[j, T[j], true]],
    used: 0,
    lock: 0,
    m: {},
    log: [],
    bad: [],
  }));
}
const name = (j) => "P" + (j + 1),
  say = (j, s) => P[j].log.unshift("R" + r + "　" + s),
  pub = (s) => seats.forEach((j) => say(j, s)),
  desc = ([j, x, b]) => name(j) + (b ? " 是 " : " ≠ ") + x,
  match = (s, [j, x, b]) => (s[j] == x) == b;
function flip(s, a) {
  return s.slice(0, a) + letters.find((x) => !s.includes(x)) + s.slice(a + 1);
}
function hit() {
  return (
    expert &&
    !mask &&
    r >= 2 &&
    P[i].k.length > 1 &&
    !(hard && P[i].lock == r) &&
    --countdown == 0
  );
}
function change(take) {
  mask = { a: i, r };
  measure(P[i]).mask = take;
  let before = T;
  if (take) T = flip(T, i);
  P.forEach((p, j) => {
    p.pre = new Set(p.k);
    p.history = p.f.filter((f) => f[0] == i);
    p.f = p.f.filter((f) => f[0] != i);
    p.pastBad = p.bad;
    p.bad = [];
    if (j == i) {
      if (take) p.k = p.k.map((s) => flip(s, i)).filter((s) => s[i] == T[i]);
      p.f.push([i, T[i], true, r]);
    } else p.k = [...new Set(p.k.flatMap((s) => [s, flip(s, i)]))];
  });
  P.forEach((p) => record(p, "面具", r));
  pub(name(i) + " 抽到面具牌 · 选择保密");
  say(i, take ? "已盲换 " + before[i] + " → " + T[i] : "保留 " + T[i]);
}
function possible(p, s, f) {
  return !f[4]
    ? match(s, f)
    : [s, flip(s, mask.a)].some((t) => p.pre.has(t) && match(t, f));
}
function add(j, f) {
  let p = P[j];
  f = [...f];
  if (!f[3]) f[3] = r;
  if (f[4]) {
    p.pre = new Set([...p.pre].filter((t) => match(t, f)));
    p.k = p.k.filter((s) => possible(p, s, f));
    if (!p.history.some((g) => desc(g) == desc(f))) p.history.push(f);
  } else {
    p.k = p.k.filter((s) => match(s, f));
    if (!p.f.some((g) => desc(g) == desc(f))) p.f.push(f);
  }
}
function note(f) {
  return desc(f) + "（R" + (f[3] || 1) + (f[4] ? " · 面具前" : "") + "）";
}
function options(j, x) {
  let k = P[j].k;
  return seats.filter(
    (a) => k.some((s) => s[a] == x) && k.some((s) => s[a] != x),
  );
}
function draw() {
  return pick(letters.filter((x) => options(i, x).length));
}
function check(a, x) {
  let f = [a, x, T[a] == x];
  measure(P[i]).checks++;
  if (f[2]) measure(P[i]).hits++;
  add(i, f);
  record(P[i], "查验", r);
  say(i, "查验　" + desc(f));
}
function can(j) {
  return r >= 2 && P[j].used != r && !(hard && P[j].lock == r);
}
function targets() {
  return can(i) ? seats.filter((j) => j != i && can(j)) : [];
}
function gift(a, b, limit = 2) {
  let k = P[b].k,
    fs = P[a].f.filter((f) => f[0] != a),
    out = [];
  if (mask) {
    let past = P[a].history
      .filter((f) => f[0] != a)
      .map((f) => [...f.slice(0, 4), true]);
    return fs.slice().reverse().concat(past).slice(0, limit);
  }
  for (let n = 0; n < limit; n++) {
    let f,
      best = k;
    for (let g of fs) {
      let sub = k.filter((s) => match(s, g));
      if (sub.length < best.length) {
        f = g;
        best = sub;
      }
    }
    if (!f) break;
    out.push(f);
    k = best;
  }
  return out.concat(fs.filter((g) => !out.includes(g))).slice(0, limit);
}
function trade(j, x, y) {
  stats[0]++;
  measure(P[i]).invites++;
  P[i].used = P[j].used = r;
  P[i].m[j] = y;
  P[j].m[i] = x;
  pub(name(i) + " 与 " + name(j) + " 密谈");
  let a = y ? gift(j, i) : [],
    b = x ? gift(i, j, y ? 1 : 2) : [];
  if (!x && !y) {
    stats[1]++;
    if (old) {
      a = [[j, T[j], true]];
      b = [[i, T[i], true]];
    } else {
      for (let z of [i, j]) {
        let c = pick(seats.filter((q) => q !== i && q !== j));
        measure(P[c]).leaks++;
        add(c, [z, T[z], true]);
        say(c, "截获　" + name(z) + " 是 " + T[z]);
        record(P[c], "截获", r);
        say(z, "你的身份已泄露");
      }
    }
  }
  for (let [z, u, v, inbox, sent] of [
    [i, x, y, a, b],
    [j, y, x, b, a],
  ]) {
    const m = measure(P[z]);
    m.talks++;
    m[u ? "shares" : "betrayals"]++;
    m[u ? (v ? "mutual" : "victim") : v ? "fox" : "collisions"]++;
    let received = inbox.map((f) => {
      let fresh = P[z].k.some((t) => !possible(P[z], t, f));
      m[fresh ? "fresh" : "repeats"]++;
      add(z, f);
      return note(f) + (fresh ? "【新】" : "【已知】");
    });
    record(P[z], "密谈", r);
    say(
      z,
      "你" +
        (u ? "合作" : "背叛") +
        "，对方" +
        (v ? "合作" : "背叛") +
        "。收到 " +
        (received.join("、") || (v ? "对方没有可分享的记录" : "无")) +
        "。送出 " +
        (sent.map(note).join("、") || "无"),
    );
  }
}
function solve(s) {
  if (s == T) w = i;
  else {
    stats[4]++;
    measure(P[i]).misses++;
    P[i].bad.push(s);
    P[i].lock = r + 1;
    P[i].k = P[i].k.filter((t) => t != s);
    record(P[i], "破案失败", r);
    pub(name(i) + " 破案失败");
  }
}
function advance() {
  if (++i == 5) {
    i = 0;
    r++;
  }
}
function share(a, b) {
  let p = P[a];
  return p.type == 1
    ? (p.m[b] ?? true)
    : rand() < [0.45, 0, 0.85, r < 4 ? 0.8 : 0.15, 0.25][p.type];
}
function bot() {
  let p = P[i],
    k = p.k,
    t = targets();
  if (
    r >= 3 &&
    p.lock != r &&
    (k.length == 1 || (k.length == 2 && rand() < 0.35))
  ) {
    solve(pick(k));
    return;
  }
  if (k.length == 1) return;
  if (p.type && t.length && rand() < 0.48) return pick(t);
  if (hit()) {
    change(rand() < 0.5);
    return;
  }
  let x = draw(),
    a = options(i, x),
    d = (z) => Math.abs(k.filter((s) => s[z] == x).length - k.length / 2);
  check(shuffle(a).sort((a, b) => d(a) - d(b))[0], x);
}
function sim(n, h, o) {
  let wins = seats.map(() => 0),
    pos = wins.slice(),
    ss = wins.slice(),
    rounds = 0,
    early = 0;
  for (let q = 0; q < n; q++) {
    seed = q + 12345;
    init(h, o);
    while (w < 0) {
      let j = bot();
      if (j != null) trade(j, share(i, j), share(j, i));
      if (w < 0) advance();
      if (r > 40) throw Error("loop");
    }
    if (P.some((p) => !p.k.includes(T))) throw Error("logic");
    wins[P[w].type]++;
    pos[w]++;
    rounds += r;
    early += r <= 5;
    stats.forEach((v, j) => (ss[j] += v));
  }
  return { wins, pos, rounds, early, ss };
}
