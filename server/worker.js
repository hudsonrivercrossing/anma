import { DurableObject } from "cloudflare:workers";
import { instance } from "./generated.mjs";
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
    if (url.pathname === "/health") return Response.json({ version: 2 });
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
  async persist(d) {
    d.until = Date.now() + (d.game?.w >= 0 ? 1800000 : 7200000);
    await Promise.all([
      this.storage.put("state", d),
      this.storage.setAlarm(d.until),
    ]);
    this.data = d;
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
    const players = d.players.map(({ nick }, j) => ({
      nick,
      online: connections.some(([, z]) => j === z),
    }));
    for (let [s, z] of connections) {
      try {
        s.send(
          JSON.stringify({
            code: d.code,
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
              level: m.level,
              fill: m.fill,
              match: 0,
            };
          }
          assert(d, "房间不存在");
          let seat = d.players.findIndex((p) => p.token === m.token);
          if (seat < 0) {
            assert(!m.resume, "原座位已失效");
            assert(!d.game && d.players.length < 5, "已开局或房间已满");
            assert(
              typeof m.nick === "string" &&
                /^[\p{L}\p{N}_-]{1,12}$/u.test(m.nick),
              "昵称限 1–12 个汉字、字母、数字或 _ -",
            );
            assert(!d.players.some((p) => p.nick === m.nick), "昵称已有人使用");
            seat = d.players.push({ nick: m.nick, token: m.token }) - 1;
            await this.persist(d);
          }
          for (let other of this.ctx.getWebSockets())
            if (other !== s && other.deserializeAttachment()?.seat === seat) {
              other.serializeAttachment({});
              other.close(4001, "Replaced");
            }
          s.serializeAttachment({ seat, code: d.code });
        } else {
          assert(d && d.players[z] && m.match === d.match);
          let g = instance();
          if (m.action === "start") {
            assert(z === 0 && (!d.game || d.game.w >= 0));
            assert(d.fill || d.players.length === 5, "等待五人入座");
            assert(
              d.players.every((_, j) =>
                this.ctx
                  .getWebSockets()
                  .some(
                    (ws) =>
                      ws.readyState === 1 &&
                      ws.deserializeAttachment()?.seat === j,
                  ),
              ),
              "等待所有玩家上线",
            );
            g.begin(d.players.length, d.level);
            d.match++;
          } else {
            assert(d.game);
            g.load(d.game);
            g.act(z, m);
          }
          d.game = g.snapshot();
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
  webSocketClose(s) {
    s.serializeAttachment({});
    this.broadcast();
  }
  webSocketError(s) {
    s.close(1011, "Reconnect");
  }
  async alarm() {
    if (this.data?.until > Date.now())
      return this.storage.setAlarm(this.data.until);
    for (const s of this.ctx.getWebSockets()) s.close(4004, "Expired");
    this.data = null;
    await this.storage.deleteAll();
  }
}
