import test from "node:test";
import assert from "node:assert/strict";
import { Vector3 } from "three";
import { ChaseCamera, toWorld } from "./chase";
import { createState, update, DASH_COOLDOWN, type State } from "./simulation";
import { parseRun, serializeRun } from "./run-save";
import { getChunkProps } from "./world";
import { DEFAULT_RUN_CONFIG } from "./progression";

const still = { x: 0, z: 0 };
function run() {
  const s = createState();
  s.phase = "playing";
  s.openingRemaining = 0;
  s.enemies = [];
  s.spawnTimer = 100;
  s.pickups = [];
  s.pulseTimer = 100;
  return s;
}

function frames(s: State, n: number, dt = 0.05) {
  for (let i = 0; i < n; i++) update(s, dt, still, { world: false });
}

test("a dash locks normalized travel, then recharges on simulation time", () => {
  const s = run();
  update(s, 0.05, { x: 1, z: -1 }, { dash: true });
  s.phase = "paused";
  const paused = structuredClone(s);
  frames(s, 20);
  assert.deepEqual(s, paused);
  s.phase = "playing";
  update(s, 0.05, { x: -1, z: 0 });
  frames(s, 6);
  assert.ok(Math.abs(Math.hypot(s.player.x, s.player.z) - 6.5) < 1e-6);
  assert.equal(s.player.x, -s.player.z);
  const before = { ...s.player };
  update(s, 0.05, still, { dash: true });
  assert.deepEqual(s.player, before);
  frames(s, 60);
  update(s, 0.05, { x: 0, z: 1 }, { dash: true });
  assert.ok(s.player.z > before.z);
  assert.ok(s.dash!.started >= DASH_COOLDOWN);
});

test("two distinct hits refund the dash, one tough enemy only takes one impact", () => {
  const s = run();
  s.enemies = [1, 2].map(id => ({ id, x: 0, z: -id * 2, type: "can", hit: 0, seed: id, hp: 100 }));
  update(s, 0.01, still, { dash: true, world: false });
  frames(s, 30, 0.01);
  assert.deepEqual(s.dash?.hitIds, [1, 2]);
  for (const e of s.enemies) assert.equal(e.hp, 100 - 8 * s.config.damageMultiplier);
  assert.equal(s.hp, 100);
  const now = s.time;
  update(s, 0.05, { x: 1, z: 0 }, { dash: true, world: false });
  assert.equal(s.dash!.started, now);
  assert.ok(s.player.x > 1);
});

test("a dash sweeps up the XP and scrap it leaves behind", () => {
  const s = run();
  s.enemies.push({ id: 300, x: 0, z: -1, type: "can", hit: 0, seed: 1, hp: 2 });
  update(s, 0.05, still, { dash: true });
  frames(s, 11);
  assert.equal(s.kills, 1);
  assert.equal(s.xp, 1);
  assert.equal(s.scrap, 2);
  assert.equal(s.dash!.ready, DASH_COOLDOWN);
});

test("dashing at the frame cap cannot tunnel through a prop", () => {
  const s = run();
  const prop = getChunkProps(0, 0)[0];
  s.player = { x: prop.x, z: prop.z + 3 };
  update(s, 0.05, still, { dash: true });
  frames(s, 5);
  assert.ok(s.player.z >= prop.z + prop.radius + 0.4 - 1e-6);
});

test("continuing an in-flight dash resumes the remaining travel only", () => {
  const s = run();
  update(s, 0.05, still, { dash: true });
  const saved = parseRun(serializeRun(s, "dash"))!.state;
  frames(s, 10);
  frames(saved, 10);
  assert.deepEqual(saved, s);
  assert.ok(Math.abs(saved.player.z + 6.5) < 1e-6);
});

test("camera-relative steering and radar transforms are inverses", () => {
  for (const angle of [0, Math.PI / 2, 1.5, -3]) {
    const world = toWorld({ x: 0.6, z: -0.8 }, angle);
    const local = toWorld(world, -angle);
    assert.ok(Math.abs(local.x - 0.6) + Math.abs(local.z + 0.8) < 1e-8);
  }
});

test("keyboard orbit is frame-rate independent, cancels opposing keys and respects pitch limits", () => {
  const keys = new Set(["KeyJ", "KeyI"]);
  for (const fps of [30, 60, 120]) {
    const camera = new ChaseCamera();
    for (let i = 0; i < fps / 2; i++) camera.turnWithKeys(keys, 1 / fps);
    assert.ok(Math.abs(camera.heading - 1.1) < 1e-8);
    assert.equal(camera.tilt, -0.275);
    const before = camera.heading;
    camera.turnWithKeys(new Set([...keys, "KeyK", "KeyL"]), 1);
    assert.equal(camera.heading, before);
    assert.equal(camera.tilt, -0.275);
    camera.turnWithKeys(new Set(["KeyL", "KeyK"]), 1);
    assert.ok(camera.heading < 0);
    assert.equal(camera.tilt, 0.39);
  }
});

test("view presets stay framed, keep the travel direction and reset for a new run", () => {
  const s = run();
  for (const aspect of [0.46, 1.77]) {
    const camera = new ChaseCamera();
    camera.resize(aspect);
    camera.heading = 1.1;
    camera.follow(s, true);
    const start = camera.position.clone();
    for (const view of ["close", "high", "follow"]) {
      camera.cycleView();
      camera.follow(s, true);
      assert.equal(camera.currentView.name, view);
      assert.equal(camera.heading, 1.1);
      if (view === "close") assert.ok(camera.position.y < start.y);
      if (view === "high") assert.ok(camera.position.y > start.y);
      for (const y of [0, 2]) {
        const p = new Vector3(0, y, 0).project(camera);
        assert.ok(Math.abs(p.x) < 1e-6 && Math.abs(p.y) < 0.7);
      }
    }
    assert.ok(camera.position.distanceTo(start) < 1e-6);
    camera.cycleView();
    camera.resetView();
    assert.equal(camera.heading, 0);
    assert.equal(camera.tilt, 0);
    assert.equal(camera.currentView.name, "follow");
  }
});

test("view changes pause with the game and manual tilt takes over mid-transition", () => {
  const camera = new ChaseCamera(), s = run();
  camera.cycleView();
  camera.follow(s, false, 1 / 60);
  assert.ok(camera.tilt < 0 && camera.tilt > camera.currentView.tilt);
  const before = camera.position.clone();
  camera.follow(s, false, 0);
  assert.deepEqual(camera.position, before);
  camera.orbit(0, 60);
  const manual = camera.tilt;
  camera.follow(s, false, 0.5);
  assert.equal(camera.tilt, manual);
});

test("the player stays below the horizon and on-screen in portrait and landscape", () => {
  const s = run();
  const camera = new ChaseCamera();
  for (const aspect of [0.45, 1, 16 / 9, 2.1]) {
    camera.resize(aspect);
    camera.heading = 1.3;
    camera.follow(s, true);
    const feet = new Vector3(0, 0, 0).project(camera);
    const magnet = new Vector3(0, 2, 0).project(camera);
    assert.ok(Math.abs(feet.x) < 1e-6);
    assert.ok(feet.y > -0.6 && feet.y < -0.2 && magnet.y > feet.y);
  }
});

test("the opening pack can be chained from the start without workshop bonuses", () => {
  for (const [seed, delay] of [[1, 0], [41, 33], [91, 7], [1048, 48]]) {
    const s = createState({ ...DEFAULT_RUN_CONFIG, seed });
    s.phase = "playing";
    for (let i = 0; i < delay + 24; i++) update(s, 1 / 60, still, { dash: i === delay });
    assert.equal(s.dash?.hitIds.length, 2);
    assert.ok(s.dash.ready < s.time);
  }
});
