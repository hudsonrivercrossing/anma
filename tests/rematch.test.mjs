import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { instance } from "../server/generated.mjs";

test("host exit, ready gate, seat migration and replacement without bot fill", async () => {
  const Room = runInNewContext(
    readFileSync("server/worker.js", "utf8")
      .replace(/^import .*$/gm, "")
      .replace("export default", "const worker =")
      .replace("export class", "class") + ";Room",
    {
      structuredClone,
      instance,
      DurableObject: class {
        constructor(ctx) {
          this.ctx = ctx;
        }
      },
    },
  );
  for (const fill of [true, false]) {
    let pending;
    const sockets = Array.from({ length: 5 }, (_, seat) => ({
      info: { seat },
      readyState: 1,
      send(raw) {
        this.last = JSON.parse(raw);
      },
      close() {
        this.readyState = 3;
      },
      serializeAttachment(info) {
        this.info = info;
      },
      deserializeAttachment() {
        return this.info;
      },
    }));
    const room = new Room({
      blockConcurrencyWhile: (fn) => (pending = fn()),
      getWebSockets: () => sockets,
      storage: { get() {}, put() {}, setAlarm() {} },
    });
    await pending;
    const game = instance();
    game.begin(5, 3);
    await room.persist({
      match: 1,
      game: { ...game.snapshot(), w: 1 },
      host: 0,
      fill,
      players: sockets.map((_, j) => ({
        nick: "N" + j,
        token: String(j).repeat(36),
      })),
      leaders: sockets.map((_, j) => ({ j, points: j })),
    });
    const send = (j, action, extra = {}) =>
      room.webSocketMessage(
        sockets[j],
        JSON.stringify({ action, match: 1, ...extra }),
      );
    const finished = structuredClone(room.data);
    await room.persist({ ...structuredClone(finished), game: null });
    sockets[3].readyState = 3;
    await room.webSocketClose(sockets[3]);
    const away = room.data.players[3].away;
    await send(2, "leave");
    assert.equal(room.data.players.length, 4);
    assert.equal(room.data.players[2].away, away);
    sockets[3].readyState = 1;
    await send(3, "hello", { resume: true, token: "3".repeat(36) });
    assert.equal(sockets[3].info.seat, 2);
    sockets[2].readyState = 1;
    await send(2, "hello", { token: "e".repeat(36), nick: "Replacement" });
    assert.equal(room.data.players.length, 5);
    assert.equal(sockets[2].info.seat, 4);
    sockets.forEach((s, seat) => (s.info = { seat }));
    await room.persist(structuredClone(finished));
    await send(2, "ready");
    await send(2, "ready", { value: false });
    assert.equal(room.data.players[2].ready, false);
    sockets[4].readyState = 3;
    await room.webSocketClose(sockets[4]);
    const target = { seat: 4, away: room.data.players[4].away };
    await send(0, "removeOffline", { value: target });
    assert(!room.data.players[4].out);
    target.away -= 61000;
    room.data.players[4].away = target.away;
    await send(1, "removeOffline", { value: target });
    assert(!room.data.players[4].out);
    sockets[4].readyState = 1;
    await send(4, "hello", { resume: true, token: "4".repeat(36) });
    await send(0, "removeOffline", { value: target });
    assert(!room.data.players[4].out);
    sockets[4].readyState = 3;
    await room.webSocketClose(sockets[4]);
    room.data.players[4].away = target.away;
    await send(0, "removeOffline", { value: target });
    assert(room.data.players[4].out);
    assert.equal(room.data.players.length, 5);
    sockets[4].readyState = 1;
    sockets[4].info = { seat: 4 };
    await room.persist(finished);
    await send(0, "leave");
    assert.equal(room.data.host, 1);
    for (const j of [1, 2, 3]) await send(j, "ready");
    await send(1, "start");
    assert.equal(room.data.game.w, 1);
    await send(4, "ready");
    await send(2, "start");
    assert.equal(room.data.match, 1);
    await send(1, "start");
    assert.equal(room.data.host, 0);
    assert.equal(sockets[1].info.seat, 0);
    assert.equal(room.data.leaders[0].points, 1);
    assert.equal(room.data.players[0].nick, "N1");
    assert(!room.data.players.some((p) => p.ready));
    if (!fill) {
      assert.equal(room.data.game, null);
      sockets[0].readyState = 1;
      await send(0, "hello", { token: "f".repeat(36), nick: "New" });
      assert.equal(room.data.players.length, 5);
      await send(1, "start");
    }
    assert.equal(room.data.match, 2);
    assert.equal(room.data.game.humans, fill ? 4 : 5);
    assert.equal(sockets[1].last.z, 0);
    await send(1, "ready");
    assert(!room.data.players[0].ready);
  }
});
