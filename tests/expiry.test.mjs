import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
test("room expires after 24 hours of human inactivity, including across results and reconnects", async () => {
  let now = 10_000_000,
    alarm,
    closed,
    state,
    ready;
  const hour = 3600000;
  const Room = runInNewContext(
    readFileSync("server/worker.js", "utf8")
      .replace(/^import .*$/gm, "")
      .replace("export default", "const worker =")
      .replace("export class", "class") + ";Room",
    {
      Date: { now: () => now },
      structuredClone,
      instance: () => ({ load() {} }),
      DurableObject: class {
        constructor(ctx) {
          this.ctx = ctx;
        }
      },
    },
  );
  const socket = {
    serializeAttachment() {},
    deserializeAttachment: () => ({}),
    close(code) {
      closed = code;
    },
  };
  const ctx = {
    blockConcurrencyWhile: (f) => (ready = f()),
    getWebSockets: () => [socket],
    storage: {
      get: () => state,
      put: (_, d) => (state = d),
      setAlarm: (t) => (alarm = t),
      deleteAll: () => (state = null),
      deleteAlarm: () => (alarm = null),
    },
  };
  const room = new Room(ctx);
  await ready;
  const hello = JSON.stringify({
    action: "hello",
    nick: "X",
    token: "a".repeat(36),
  });
  await room.persist({ players: [], match: 0 });
  for (const timed of [true, false]) {
    const d = {
      timed,
      players: [{}],
      game: { w: -1, stage: { kind: "turn" }, step: 1, i: 0 },
    };
    await room.persist(d);
    assert.equal(room.due(d, 0), timed ? now + 60000 : Infinity);
    d.players[0].away = now;
    assert.equal(room.due(d, 0), timed ? now + 30000 : Infinity);
    d.players[0].out = true;
    assert.equal(room.due(d, 0), 1);
  }
  await room.persist({ players: [], match: 0 });
  const first = now;
  now += hour;
  await room.webSocketMessage(socket, hello);
  assert.equal(alarm, now + 24 * hour);
  now += hour;
  await room.webSocketMessage(socket, hello);
  assert.equal(alarm, first + 25 * hour);
  await room.persist({ ...state, game: { w: 0 } });
  now += 23 * hour;
  await room.alarm();
  assert.equal(alarm, now + hour);
  now += hour;
  await room.webSocketMessage(socket, hello);
  assert.equal(closed, 4004);
  assert.equal(state, null);
  assert.equal(alarm, null);
  state = { players: [], game: { w: 1 }, until: now + hour / 2 };
  const legacy = new Room(ctx);
  await ready;
  assert.equal(alarm, now + 24 * hour);
  now = alarm;
  await legacy.alarm();
  assert.equal(state, null);
});
