// Pure ranking and awards. A restored pre-upgrade match can lack counters.
function newCounters() {
  return {
    checks: 0,
    hits: 0,
    invites: 0,
    talks: 0,
    shares: 0,
    betrayals: 0,
    mutual: 0,
    collisions: 0,
    fox: 0,
    victim: 0,
    leaks: 0,
    fresh: 0,
    repeats: 0,
    misses: 0,
    auto: 0,
    turns: 0,
    trace: [],
  };
}
function measure(p) {
  return (p.metrics ??= newCounters());
}
function record(p, kind, round) {
  const m = measure(p);
  m.trace.push([
    round,
    kind,
    m.trace.at(-1)?.[3] ?? m.initial ?? p.k.length,
    p.k.length,
  ]);
}
function rankMatch(players, winner, n, initial) {
  if (winner < 0) return null;
  const rows = players
    .map((p, j) => {
      let left = p.k.length,
        m = measure(p);
      return {
        j,
        left,
        progress:
          Math.round(1000 * (1 - Math.log(left) / Math.log(initial))) / 10,
        win: j === winner,
        bot: j >= n,
        points: 0,
        assisted: m.turns > 0 && m.auto * 2 > m.turns,
      };
    })
    .sort((a, b) => Number(b.win) - Number(a.win) || a.left - b.left);
  function rank(list, field) {
    let prev;
    list.forEach((a, k) => {
      a[field] =
        prev && !prev.win && prev.left === a.left ? prev[field] : k + 1;
      prev = a;
    });
  }
  rank(rows, "rank");
  const real = rows.filter((x) => !x.bot);
  rank(real, "humanRank");
  // Everyone at the table scores, bots included. First place is worth the
  // table size, then one less per place, and ties share. Solving adds two.
  const size = rows.length;
  for (const a of rows) {
    const tied = rows.filter((x) => x.rank === a.rank);
    const points =
      tied.reduce(
        (sum, _, j) => sum + (a.rank + j === 1 ? size : size - a.rank - j),
        0,
      ) / tied.length;
    if (!a.assisted) a.points = points + (a.win ? 2 : 0);
  }
  const used = new Set();
  const maxHits = Math.max(
    ...players.map((p) =>
      measure(p).checks >= 3 ? measure(p).hits / measure(p).checks : 0,
    ),
  );
  const maxMutual = Math.max(...players.map((p) => measure(p).mutual));
  for (const a of rows) {
    const m = measure(players[a.j]),
      options = [];
    function title(ok, t, s) {
      if (ok) options.push([t, s]);
    }
    title(
      a.win && a.left > 1,
      "赌神",
      `还剩 ${a.left} 种可能，你押中了正确答案。`,
    );
    title(a.win, "神探", "你锁定了唯一答案，抢先破案。");
    title(a.left === 1, "一步之遥", "你已经锁定答案，只差提交。");
    title(
      m.fox >= 2,
      "老狐狸",
      `你成功背叛了 ${m.fox} 次，被单方面背叛了 ${m.victim} 次。`,
    );
    title(m.victim >= 2, "信任派", `你伸出橄榄枝，却被背叛了 ${m.victim} 次。`);
    title(
      m.leaks >= 2,
      "天选之人",
      `别人互相背叛，你截获了 ${m.leaks} 条身份情报。`,
    );
    title(
      m.mutual >= 2 && m.mutual === maxMutual,
      "外交家",
      `你谈成了 ${m.mutual} 次双向合作，全场最多。`,
    );
    title(
      m.betrayals >= 2 && m.shares > 0,
      "双面间谍",
      `你合作了 ${m.shares} 次，也背叛了 ${m.betrayals} 次。`,
    );
    title(
      m.checks >= 3 &&
        m.hits / m.checks >= 0.5 &&
        m.hits / m.checks === maxHits,
      "神枪手",
      `查验 ${m.checks} 次，命中 ${m.hits} 次。`,
    );
    title(
      m.misses >= 2,
      "屡败屡战",
      `两次以上的冒险，留下了 ${m.misses} 个错误答案。`,
    );
    title(
      m.talks >= 2 && !m.shares,
      "绝不信任",
      `${m.talks} 次密谈，你每次都选择了背叛。`,
    );
    title(
      m.shares >= 2 && !m.betrayals,
      "老好人",
      `${m.talks} 次密谈，你始终选择合作。`,
    );
    title(m.mask === true, "千面人", "你选择了盲换，旧身份从此无人认领。");
    title(m.mask === false, "虚晃一枪", "你拿到了面具，最后保留了身份。");
    title(
      m.checks >= 3 && !m.invites,
      "独行侠",
      `你查验了 ${m.checks} 次，从未主动密谈。`,
    );
    title(a.progress < 35, "迷雾之中", `还有 ${a.left} 种可能，谜底已经揭晓。`);
    title(m.fresh, "情报员", `通过密谈获得了 ${m.fresh} 条新证据。`);
    title(m.checks, "调查员", `你亲自查验了 ${m.checks} 次。`);
    title(true, "观察者", `你把候选范围缩小到 ${a.left} 种。`);
    const choice = options.find(([t]) => !used.has(t)) || options[0];
    used.add(choice[0]);
    [a.title, a.line] = choice;
  }
  return rows;
}
function credit(room, rows) {
  if (!rows || room.credited === room.match) return;
  room.credited = room.match;
  room.leaders ??= [];
  for (const a of rows) {
    const t = (room.leaders[a.j] ??= {
      j: a.j,
      points: 0,
      wins: 0,
      games: 0,
      total: 0,
    });
    t.points += a.points;
    t.games++;
    t.total += a.progress;
    if (a.win && !a.assisted) t.wins++;
  }
}
