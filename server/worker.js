import { DurableObject } from "cloudflare:workers";
import { instance } from "./generated.mjs";
const idleLimit = 24 * 60 * 60 * 1000;
// How long bots wait before moving, in milliseconds.
const botPause = 1200;
const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const generate = () =>
  Array.from(
    crypto.getRandomValues(new Uint8Array(6)),
    (n) => alphabet[n % 32],
  ).join("");
const origin = "https://hudsonrivercrossing.github.io";
function assert(ok, msg = "操作已失效") {
  if (!ok) throw Error(msg);
}
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === "/health") return Response.json({ version: 3 });
    if (
      req.headers.get("Origin") !== origin ||
      req.headers.get("Upgrade")?.toLowerCase() !== "websocket"
    )
      return new Response("Forbidden", { status: 403 });
    const code = url.pathname.slice(1);
    if (code !== "new" && !/^[A-HJ-NP-Z2-9]{6}$/.test(code))
      return new Response("Bad code", { status: 400 });
    const id = code === "new" ? generate() : code;
    return env.ROOM.getByName(id).fetch(
      new Request("https://room/" + id + (code === "new" ? "?new=1" : ""), req),
    );
  },
};
export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.storage = ctx.storage;
    ctx.blockConcurrencyWhile(async () => {
      this.data = await this.storage.get("state");
      const d = this.data;
      if (d?.until && d.lastActivity == null) {
        // Recover the original timestamp from the old lobby/game or results TTL.
        d.lastActivity = d.until - (d.game?.w >= 0 ? 1800000 : 7200000);
        await this.persist(d, false);
      }
    });
  }
  async fetch(req) {
    const u = new URL(req.url),
      create = u.searchParams.has("new");
    const pair = new WebSocketPair(),
      s = pair[1];
    this.ctx.acceptWebSocket(s);
    s.serializeAttachment({ create, code: u.pathname.slice(1) });
    if (this.ctx.getWebSockets().length > 20 || (!create && !this.data)) {
      s.send(JSON.stringify({ error: "房间不存在或已满", fatal: true }));
      s.close(1008, "Unavailable");
    }
    return new Response(null, { status: 101, webSocket: pair[0] });
  }
  connected(j) {
    return this.ctx
      .getWebSockets()
      .some((s) => s.readyState === 1 && s.deserializeAttachment()?.seat === j);
  }
  waiting(d) {
    let g = d.game;
    // While bots are about to move, no human is being waited on.
    if (!g || g.w >= 0 || g.stage.kind === "bots") return [];
    return g.stage.kind === "whisper"
      ? [g.i, g.stage.j].filter((j) => g.choices[j] === undefined)
      : [g.i];
  }
  due(d, j) {
    let p = d.players[j];
    if (p.out) return 1;
    if (!d.timed) return Infinity;
    return Math.min(d.deadline || Infinity, p.away ? p.away + 30000 : Infinity);
  }
  async persist(d, activity = true) {
    const now = Date.now(),
      g = d.game;
    if (activity || d.lastActivity == null) d.lastActivity = now;
    d.until = d.lastActivity + idleLimit;
    const turn = g && g.w < 0 ? d.match + "." + g.step : "";
    if (turn !== d.turn) {
      d.turn = turn;
      d.deadline =
        turn && d.timed && g.stage.kind !== "bots"
          ? now + (g.stage.kind === "whisper" ? 30000 : 60000)
          : null;
    }
    // Bots wait a beat so each player sees their own result on its own first.
    if (g && g.w < 0 && g.stage.kind === "bots") d.botsAt ??= now + botPause;
    else delete d.botsAt;
    const h = d.players[d.host ?? 0];
    const hostDue =
      h?.away && d.players.some((p, j) => this.connected(j) && !p.out)
        ? h.away + 60000
        : Infinity;
    const alarm = Math.min(
      d.until,
      hostDue,
      d.botsAt ?? Infinity,
      ...this.waiting(d).map((j) => this.due(d, j)),
    );
    await Promise.all([
      this.storage.put("state", d),
      this.storage.setAlarm(Math.max(now + 500, alarm)),
    ]);
    this.data = d;
  }
  transfer(d) {
    const host = d.players[d.host ?? 0];
    if (host?.out || (host?.away && Date.now() - host.away >= 60000)) {
      const next = d.players.findIndex((p, j) => !p.out && this.connected(j));
      if (next >= 0) d.host = next;
    }
  }
  reseat(d, remaining) {
    d.host = Math.max(0, remaining.indexOf(d.host ?? 0));
    d.players = remaining.map((j) => ({
      nick: d.players[j].nick,
      token: d.players[j].token,
      ...(d.players[j].away ? { away: d.players[j].away } : {}),
    }));
    // Humans keep their tally under their new seat. A bot is known by its
    // seat, so its tally stays only while that seat is still a bot's.
    const tallies = [];
    remaining.forEach((j, k) => {
      if (d.leaders?.[j]) tallies[k] = { ...d.leaders[j], j: k };
    });
    for (let k = Math.max(remaining.length, d.players.length); k < 5; k++)
      if (d.leaders?.[k]) tallies[k] = d.leaders[k];
    d.leaders = tallies;
    for (const socket of this.ctx.getWebSockets()) {
      const info = socket.deserializeAttachment();
      if (info?.seat == null) continue;
      const seat = remaining.indexOf(info.seat);
      socket.serializeAttachment(seat < 0 ? {} : { ...info, seat });
    }
  }
  broadcast() {
    const d = this.data;
    if (!d) return;
    const g = instance();
    if (d.game) g.load(d.game);
    const connections = this.ctx
      .getWebSockets()
      .map((s) => [s, s.deserializeAttachment()?.seat])
      .filter(([s, z]) => Number.isInteger(z) && s.readyState === 1);
    const players = d.players.map(({ nick, away, out }, j) => ({
      away: away || null,
      out: !!out,
      ready: !!d.players[j].ready,
      nick,
      online: connections.some(([, z]) => j === z),
    }));
    for (let [s, z] of connections) {
      try {
        s.send(
          JSON.stringify({
            code: d.code,
            host: d.host ?? 0,
            timed: !!d.timed,
            deadline: d.deadline,
            now: Date.now(),
            leaders: d.leaders || [],
            results: d.game?.w >= 0 ? d.results : undefined,
            elapsed: d.finished && d.started ? d.finished - d.started : null,

            z,
            players,
            level: d.level,
            fill: d.fill,
            match: d.match,
            game: d.game ? g.view(z) : null,
          }),
        );
      } catch {}
    }
  }
  async webSocketMessage(s, raw) {
    return this.ctx.blockConcurrencyWhile(async () => {
      if (this.data?.until <= Date.now()) return this.expire();
      let info = s.deserializeAttachment(),
        z = info.seat;
      try {
        assert(typeof raw === "string" && raw.length < 1024);
        const m = JSON.parse(raw);
        let d = structuredClone(this.data);
        if (z == null) {
          assert(
            m.action === "hello" &&
              typeof m.token === "string" &&
              /^[a-f0-9-]{36}$/.test(m.token),
          );
          if (info.create) {
            assert(!d, "房号冲突，请重试");
            assert(
              [0, 1, 2, 3].includes(m.level) && typeof m.fill === "boolean",
            );
            d = {
              players: [],
              code: info.code,
              level: 3,
              fill: m.fill,
              match: 0,
              host: 0,
              timed: m.timed !== false,
              leaders: [],
            };
          }
          assert(d, "房间不存在");
          let seat = d.players.findIndex((p) => p.token === m.token);
          const joining = seat < 0;
          if (seat >= 0) assert(!d.players[seat].removed, "原座位已失效");
          if (joining) {
            assert(!m.resume, "原座位已失效");
            assert(!d.game && d.players.length < 5, "已开局或房间已满");
            assert(
              typeof m.nick === "string" &&
                /^[\p{L}\p{N}_-]{1,12}$/u.test(m.nick),
              "昵称限 1–12 个汉字、字母、数字或 _ -",
            );
            assert(!d.players.some((p) => p.nick === m.nick), "昵称已有人使用");
            seat = d.players.push({ nick: m.nick, token: m.token }) - 1;
          }
          for (let other of this.ctx.getWebSockets())
            if (other !== s && other.deserializeAttachment()?.seat === seat) {
              other.serializeAttachment({});
              other.close(4001, "Replaced");
            }
          s.serializeAttachment({ seat, code: d.code });
          delete d.players[seat].away;
          delete d.players[seat].out;
          this.transfer(d);
          await this.persist(d, joining);
        } else {
          assert(d && d.players[z] && m.match === d.match);
          let g = instance();
          if (m.action === "leave") {
            d.players[z].out = true;
            delete d.players[z].ready;
            d.players[z].away = Date.now();
            s.serializeAttachment({});
            s.close(4002, "Left");
            this.transfer(d);
            if (!d.game)
              this.reseat(
                d,
                d.players.flatMap((p, j) => (p.out ? [] : [j])),
              );
            await this.persist(d, false);
            this.broadcast();
            return;
          }
          if (m.action === "removeOffline") {
            const j = m.value?.seat;
            const target = d.players[j];
            assert(
              z === (d.host ?? 0) &&
                (!d.game || d.game.w >= 0) &&
                Number.isInteger(j) &&
                j !== z &&
                target?.away &&
                !target.out &&
                target.away === m.value.away &&
                !this.connected(j) &&
                Date.now() - target.away >= 60000,
            );
            target.out = true;
            target.removed = true;
            delete target.ready;
            if (!d.game)
              this.reseat(
                d,
                d.players.flatMap((p, k) => (p.out ? [] : [k])),
              );
            await this.persist(d);
            this.broadcast();
            return;
          }
          if (m.action === "ready") {
            assert(d.game?.w >= 0 && !d.players[z].out);
            d.players[z].ready = m.value !== false;
            await this.persist(d);
            this.broadcast();
            return;
          }
          if (m.action === "start") {
            assert(z === (d.host ?? 0) && (!d.game || d.game.w >= 0));
            if (d.game) {
              const remaining = d.players.flatMap((p, j) => (p.out ? [] : [j]));
              assert(
                remaining.every((j) => d.players[j].ready && this.connected(j)),
                "等待所有玩家准备",
              );
              // Retire departed seats only after everyone is done reading the previous match.
              this.reseat(d, remaining);
              if (!d.fill && d.players.length < 5) {
                d.game = null;
                d.results = null;
                await this.persist(d);
                this.broadcast();
                return;
              }
            } else {
              assert(d.fill || d.players.length === 5, "等待五人入座");
              assert(
                d.fill || d.players.every((_, j) => this.connected(j)),
                "等待所有玩家上线",
              );
            }
            d.started = Date.now();
            d.finished = null;
            d.results = null;
            d.level = 3;
            g.begin(d.players.length, d.level);
            d.match++;
          } else {
            assert(d.game);
            assert(d.game.w < 0 && m.step === d.game.step);
            assert(!d.players[z].out);
            g.load(d.game);
            g.act(z, m);
          }
          d.game = g.snapshot();
          if (d.game.w >= 0) {
            d.finished = Date.now();
            g.finalize(d);
          }
          await this.persist(d);
        }
        this.broadcast();
      } catch (e) {
        s.send(
          JSON.stringify({
            error: /[\u4e00-\u9fff]/.test(e.message)
              ? e.message
              : "操作无效，请重试",
            fatal: z == null,
          }),
        );
        if (z == null) s.close(1008, "Rejected");
        else this.broadcast();
      }
    });
  }
  async webSocketClose(s) {
    return this.ctx.blockConcurrencyWhile(async () => {
      const z = s.deserializeAttachment()?.seat;
      if (!this.data || z == null) return;
      s.serializeAttachment({});
      if (this.connected(z)) return;
      const d = structuredClone(this.data);
      d.players[z].away = Date.now();
      await this.persist(d, false);
      this.broadcast();
    });
  }
  async webSocketError(s) {
    await this.webSocketClose(s);
    s.close(1011, "Reconnect");
  }
  async expire() {
    for (const s of this.ctx.getWebSockets()) s.close(4004, "Expired");
    this.data = null;
    await this.storage.deleteAlarm();
    await this.storage.deleteAll();
  }
  async alarm() {
    return this.ctx.blockConcurrencyWhile(async () => {
      const d = structuredClone(this.data);
      if (!d || d.until <= Date.now()) return this.expire();
      this.transfer(d);
      const pending = this.waiting(d).find((j) => this.due(d, j) <= Date.now());
      const botsDue = d.botsAt != null && d.botsAt <= Date.now();
      if (pending != null || botsDue) {
        const g = instance();
        g.load(d.game);
        if (botsDue) g.resume();
        else g.auto(pending);
        d.game = g.snapshot();
        if (d.game.w >= 0) {
          d.finished = Date.now();
          g.finalize(d);
        }
      }
      await this.persist(d, false);
      this.broadcast();
    });
  }
}
