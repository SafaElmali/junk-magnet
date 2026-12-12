import assert from "node:assert/strict";
import test from "node:test";
import * as THREE from "three";
import { ChaseCamera } from "./chase";
import { createState, update } from "./simulation";
import { Horizon } from "./skyline";
import { CHUNK_SIZE, getChunkProps, getObstacles, haulLine, isLandmark } from "./world";
import { cableHeight } from "./yard-models";

const crane = getChunkProps(-1, -1).find(p => p.kind === "crane")!;

function findCrane(world: Horizon) {
  const model = world.getObjectsByProperty("name", "crane").find(o =>
    o.visible && o.position.x === crane.x && o.position.z === crane.z);
  assert.ok(model);
  return model;
}

test("the same crane stays on its footing as the player approaches, passes and revisits it", () => {
  const world = new Horizon(), camera = new ChaseCamera();
  const state = createState();
  const centre = new THREE.Vector3(crane.x, 0, crane.z);
  for (const z of [0, -7, -15, -25, -700, -8]) {
    state.player = { x: -9, z };
    camera.follow(state, true);
    world.update(camera, 0, false, state.player);
    world.updateMatrixWorld();
    if (z === -700) {
      assert.equal(world.getObjectsByProperty("name", "crane")
        .some(o => o.visible && o.position.equals(centre)), false);
    } else {
      const model = findCrane(world);
      assert.deepEqual(model.getWorldPosition(new THREE.Vector3()), centre);
      assert.ok(getObstacles(crane.x, crane.z).some(o => o.x === centre.x && o.z === centre.z));
    }
  }
});

test("a crane blocks a dash, but does not obscure the robot when the view reverses", () => {
  const state = createState(), camera = new ChaseCamera(), world = new Horizon();
  state.phase = "playing";
  state.player = { x: crane.x, z: crane.z + 4 };
  state.enemies = [];
  for (let i = 0; i < 8; i++)
    update(state, 0.05, { x: 0, z: -1 }, { dash: i === 0, world: false });
  assert.ok(Math.abs(state.player.z - crane.z - crane.radius - 0.4) < 0.00001);
  for (const heading of [0, Math.PI, 0]) {
    camera.heading = heading;
    camera.follow(state, false);
    world.update(camera, state.time, false, state.player);
    const base = findCrane(world).children[0] as THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
    assert.equal(base.material.opacity < 0.1, heading !== 0);
    assert.ok(base.castShadow);
  }
});

test("machinery follows simulation time and the two bucket lines run in opposite directions", () => {
  const world = new Horizon(), camera = new ChaseCamera();
  const pose = (time: number) => {
    world.update(camera, time, true);
    const cab = findCrane(world).children[1];
    const nearest = (name: string) => {
      const bins = world.getObjectByName(name) as THREE.InstancedMesh;
      const matrix = new THREE.Matrix4(), p = new THREE.Vector3();
      let x = Infinity;
      for (let i = 0; i < bins.count; i++) {
        bins.getMatrixAt(i, matrix);
        p.setFromMatrixPosition(matrix);
        const offset = THREE.MathUtils.euclideanModulo(p.x - haulLine.x, haulLine.span);
        assert.ok(Math.abs(p.y - cableHeight(offset)) < 1e-5);
        if (Math.abs(p.x) < Math.abs(x)) x = p.x;
      }
      assert.ok(Number.isFinite(x));
      return x;
    };
    return { yaw: cab.rotation.y, lift: cab.children[1].position.y, east: nearest("loaded"), west: nearest("return") };
  };
  const a = pose(0), b = pose(0.5);
  assert.deepEqual(pose(0.5), b);
  assert.deepEqual(pose(0), a);
  assert.notEqual(a.lift, b.lift);
  assert.notEqual(a.yaw, b.yaw);
  assert.ok(a.east < b.east && a.west > b.west);
});

test("pylons line up across negative sectors and leave room for a salvage contract", () => {
  for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) {
    const x = haulLine.x + i * haulLine.span, z = haulLine.z + j * haulLine.spacing;
    const cx = Math.round(x / CHUNK_SIZE), cz = Math.round(z / CHUNK_SIZE);
    const sites = getChunkProps(cx, cz).filter(isLandmark);
    assert.ok(sites.some(p => p.kind === "pylon" && p.x === x && p.z === z));
    for (const p of sites)
      assert.ok(Math.hypot(p.x - cx * CHUNK_SIZE, p.z - cz * CHUNK_SIZE) - p.radius > 4.7);
  }
});

test("vertical orbit keeps the robot in frame and the lens above the yard", () => {
  const camera = new ChaseCamera(), state = createState();
  for (const aspect of [0.45, 1.77, 2.1]) {
    camera.resize(aspect);
    for (const dy of [2500, -2500]) {
      camera.orbit(220, dy);
      camera.follow(state, false);
      assert.ok(camera.position.y > 1.8);
      for (const y of [0, 2]) {
        const p = new THREE.Vector3(0, y, 0).project(camera);
        assert.ok(Math.abs(p.x) < 1e-6 && p.y > -0.6 && p.y < 0.1);
      }
    }
  }
});
