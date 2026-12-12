import * as THREE from "three";
import { CHUNK_SIZE, haulLine } from "./world";

// Bake the many small, static pieces into a single vertex-coloured draw per layer.
// Templates are expanded only once, when the yard loads.
const cube = new THREE.BoxGeometry().toNonIndexed();
const drum = new THREE.CylinderGeometry(1, 1, 1, 12).toNonIndexed();
const rock = new THREE.DodecahedronGeometry(1);
const boulder = new THREE.IcosahedronGeometry(1);
const mesa = new THREE.CylinderGeometry(0.77, 1, 1, 8).toNonIndexed();
const flag = new THREE.ConeGeometry(0.5, 1, 3).toNonIndexed();
const point = new THREE.Vector3();
const tint = new THREE.Color();
const transform = new THREE.Object3D();

class Scenery {
  private positions: number[] = [];
  private colors: number[] = [];
  private frame = new THREE.Matrix4();
  private matrix = new THREE.Matrix4();

  origin(x = 0, z = 0, yaw = 0) {
    this.frame.makeRotationY(yaw).setPosition(x, 0, z);
  }
  piece(geometry: THREE.BufferGeometry, color: number, x: number, y: number, z: number,
    w: number, h: number, d: number, roll = 0, yaw = 0, pitch = 0) {
    transform.position.set(x, y, z);
    transform.scale.set(w, h, d);
    transform.rotation.set(pitch, yaw, roll, "YXZ");
    transform.updateMatrix();
    this.matrix.multiplyMatrices(this.frame, transform.matrix);
    tint.setHex(color);
    const a = geometry.getAttribute("position");
    for (let i = 0; i < a.count; i++) {
      point.fromBufferAttribute(a, i).applyMatrix4(this.matrix);
      this.positions.push(point.x, point.y, point.z);
      this.colors.push(tint.r, tint.g, tint.b);
    }
  }
  beam(color: number, x: number, y: number, x2: number, y2: number, z: number, width: number) {
    this.piece(cube, color, (x + x2) / 2, (y + y2) / 2, z,
      Math.hypot(x2 - x, y2 - y), width, width, Math.atan2(y2 - y, x2 - x));
  }
  geometry() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(this.colors, 3));
    geometry.computeVertexNormals();
    return geometry;
  }
  mesh() {
    return new THREE.Mesh(this.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true }));
  }
}

export function seededRandom(seed: number) {
  return () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
}

const iron = 0x344555, ochre = 0xe78c28, red = 0xb54129, white = 0xffe7ba;
const scrap = [iron, 0x535966, 0x586c74, 0x824634, 0xa45832, 0x427677, 0xc37236];

// Small scale detail loops on the same 20 m grid as collision chunks.
export function groundCover() {
  const s = new Scenery(), r = seededRandom(9016);
  for (let i = 0; i < 82; i++) {
    const x = (r() - 0.5) * CHUNK_SIZE, z = (r() - 0.5) * CHUNK_SIZE;
    const size = 0.025 + r() ** 3 * 0.17;
    s.piece(boulder, i % 2 ? 0xa86b43 : 0xd89b63, x, 0, z, size * 1.6, size * 0.68, size, 0, r() * 6);
    if (i % 6 === 1) {
      for (let j = 0; j < 6; j++) {
        const h = 0.09 + r() * 0.3;
        s.piece(flag, j % 2 ? 0xd29b32 : 0xa47426, x + 0.25, h * 0.3, z,
          0.078, h, 0.066, r() * 2 - 1, r() * 6);
      }
    }
    if (i % 9 === 0)
      s.piece(cube, scrap[i % scrap.length], x + 0.34, 0.015, z, 0.14, 0.045, r() * 0.46, 0, r() * 3);
  }
  const cover = s.mesh();
  const tiles = new THREE.InstancedMesh(cover.geometry, cover.material, 9);
  tiles.receiveShadow = true;
  let i = 0;
  for (let x = -1; x <= 1; x++)
    for (let z = -1; z <= 1; z++)
      tiles.setMatrixAt(i++, new THREE.Matrix4().makeTranslation(x * CHUNK_SIZE, 0, z * CHUNK_SIZE));
  return tiles;
}

/** Sagging strings of triangular signal flags at the depot. */
export function bunting(width: number) {
  const s = new Scenery();
  const wire = (x: number) => 4.4 - 1.22 * Math.sin(Math.PI * x / width);
  for (let i = 0; i < width; i++) {
    s.beam(iron, i, wire(i), i + 1, wire(i + 1), 0, 0.035);
    s.piece(flag, [red, white, ochre, 0x238c8e][i % 4],
      i + 0.5, wire(i + 0.5) - 0.41, 0, 0.75, 0.92, 0.06, Math.PI + (wire(i + 1) - wire(i)));
  }
  for (const x of [0, width]) {
    s.piece(drum, iron, x, 2.35, 0, 0.075, 4.7, 0.075);
    s.piece(drum, ochre, x, 4.68, 0, 0.11, 0.26, 0.11);
  }
  return s.mesh();
}

// Each movable part has its own pivot. All copies of a machine share these buffers.
const glass = 0x1f4657, cream = 0xffcb65, teal = 0x218789, steel = 0x758387;
const wheel = new THREE.CylinderGeometry(1, 1, 1, 8).toNonIndexed();

function footing(s: Scenery, radius: number) {
  s.piece(drum, iron, 0, 0.32, 0, radius, 0.64, radius);
  s.piece(drum, ochre, 0, 0.35, 0, radius + 0.01, 0.28, radius + 0.01);
  for (let i = 0; i < 12; i++) {
    s.origin(0, 0, (i + 0.5) * Math.PI / 6);
    s.piece(cube, iron, 0, 0.35, radius * 0.974, 0.33, 0.32, 0.05, -0.5);
    s.piece(cube, steel, 0, 0.66, radius * 0.85, 0.13, 0.12, 0.13);
  }
  s.origin();
}

function crane() {
  const base = new Scenery(), cab = new Scenery(), cable = new Scenery(), load = new Scenery();
  footing(base, 2.1);
  for (let i = 0; i < 4; i++) {
    base.origin(0, 0, Math.PI / 2 * i);
    base.piece(cube, ochre, 0.85, 3.45, 0.85, 0.24, 5.65, 0.24);
    for (let j = 0; j < 4; j++) {
      const x = j % 2 ? -0.85 : 0.85;
      base.beam(ochre, x, 0.66 + j * 1.4, -x, 2.06 + j * 1.4, 0.85, 0.14);
    }
  }
  base.piece(drum, iron, 0, 6.34, 0, 1.51, 0.38, 1.51);
  cab.piece(cube, ochre, 0, 0.12, 0, 4.2, 0.36, 2.44);
  cab.piece(cube, iron, -1.93, 0.72, 0, 1.34, 1.32, 2.32);
  cab.piece(cube, ochre, -1.93, 0.72, 0, 1.37, 0.23, 2.34);
  cab.piece(cube, red, -0.34, 0.65, 0, 1.8, 0.79, 2.08);
  cab.piece(cube, glass, -0.34, 1.5, 0, 1.68, 1.06, 1.91);
  cab.piece(cube, ochre, -0.34, 2.07, 0, 2, 0.19, 2.23);
  for (const z of [-0.96, 0.96]) {
    for (const x of [-1.16, -0.34, 0.48]) cab.piece(cube, ochre, x, 1.52, z, 0.09, 1, 0.09);
    cab.piece(cube, 0x77d6db, -0.33, 1.86, z, 1.62, 0.1, 0.03);
    cab.piece(cube, white, 1.99, 0.13, z, 0.3, 0.2, 0.34);
  }
  for (const z of [-0.36, 0.36]) {
    for (const y of [0.32, 1.05]) cab.beam(ochre, 0.67, y, 6.35, y + 2.1, z, 0.16);
    for (let i = 0; i < 7; i++) {
      const x = 0.67 + i * 0.81, y = 0.32 + i * 0.3;
      cab.beam(ochre, x, y + (i % 2 ? 0.73 : 0), x + 0.81, y + (i % 2 ? 0.3 : 1.03), z, 0.12);
    }
    cab.beam(iron, -2.1, 1.2, -0.16, 3.14, z, 0.095);
    cab.beam(iron, -0.16, 3.14, 6.35, 3.14, z, 0.067);
  }
  cab.piece(wheel, iron, 6.25, 2.68, 0, 0.36, 0.97, 0.36, 0, 0, Math.PI / 2);
  for (const z of [-0.24, 0.24]) cable.piece(cube, iron, 0, -0.5, z, 0.055, 1, 0.055);
  load.piece(wheel, iron, 0, -0.12, 0, 0.41, 0.32, 0.41);
  load.piece(drum, red, 0, -0.48, 0, 1.01, 0.53, 1.01);
  load.piece(drum, white, 0, -0.48, 0, 1.03, 0.14, 1.03);
  load.piece(drum, iron, 0, -0.82, 0, 1.1, 0.21, 1.1);
  for (let i = 0; i < 5; i++)
    load.piece(cube, scrap[i], 0.33 * (i - 2), -1.04, 0, 0.27, 0.31, 1.22, 0.28 * i, 0.8 - i * 0.46);
  return { base: base.geometry(), cab: cab.geometry(), cable: cable.geometry(), load: load.geometry() };
}

function tower() {
  const s = new Scenery(), rotor = new Scenery();
  footing(s, 2);
  for (let j = 0; j < 4; j++) {
    s.origin(0, 0, Math.PI / 2 * j);
    s.piece(cube, iron, 1.08, 3.2, 1.08, 0.24, 5.3, 0.24);
    for (const side of [-1, 1]) s.beam(steel, -side * 1.08, 0.72, side * 1.08, 5.6, 1.08, 0.13);
  }
  s.origin();
  s.piece(drum, iron, 0, 5.7, 0, 2.21, 0.4, 2.21);
  s.piece(drum, red, 0, 7.23, 0, 1.98, 2.78, 1.98);
  s.piece(drum, white, 0, 7.27, 0, 2, 0.68, 2);
  for (const y of [6.1, 6.85, 7.7, 8.56]) s.piece(drum, iron, 0, y, 0, 2.03, 0.1, 2.03);
  s.piece(mesa, teal, 0, 9, 0, 2.28, 0.78, 2.28);
  s.piece(drum, iron, 0, 9.39, 0, 1.76, 0.12, 1.76);
  for (const x of [-0.32, 0.32]) s.piece(cube, ochre, x, 4.98, 2.18, 0.08, 8.82, 0.11);
  for (let i = 0; i < 18; i++) s.piece(cube, ochre, 0, 1 + i * 0.48, 2.17, 0.64, 0.07, 0.09);
  s.piece(drum, iron, 0, 10.64, 0, 0.12, 2.6, 0.12);
  s.piece(wheel, red, 0, 11.94, 0.15, 0.36, 0.79, 0.36, 0, 0, Math.PI / 2);
  rotor.piece(wheel, ochre, 0, 0, 0, 0.25, 0.33, 0.25, 0, 0, Math.PI / 2);
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5;
    rotor.piece(cube, white, Math.cos(a), Math.sin(a), 0, 1.6, 0.29, 0.07, a);
    rotor.piece(cube, red, Math.cos(a) * 1.71, Math.sin(a) * 1.71, 0, 0.21, 0.3, 0.08, a);
  }
  return { base: s.geometry(), rotor: rotor.geometry() };
}

function furnace() {
  const s = new Scenery();
  s.piece(drum, iron, 0, 0.3, 0, 2.35, 0.6, 2.35);
  s.piece(cube, teal, 0, 1.86, 0, 3.62, 3.1, 3.28);
  s.piece(cube, iron, 0, 3.52, 0, 4, 0.27, 3.68);
  for (const side of [-1, 1]) {
    const x = side * 0.87, h = side === 1 ? 8 : 10;
    s.piece(mesa, iron, x, h / 2 + 1, 0, 0.86, h - 2, 0.86);
    for (let i = 0; i < 3; i++) s.piece(wheel, i === 1 ? white : red, x, h - i * 0.76, 0, 0.67, 0.76, 0.67);
    s.piece(wheel, iron, x, h + 0.48, 0, 0.73, 0.21, 0.73);
    s.piece(cube, iron, 0, 1.93, side * 1.65, 2.81, 2.63, 0.13);
    for (let i = -2; i <= 2; i++)
      s.piece(cube, cream, i * 0.52, 2.64, side * 1.73, 0.42, 0.55, 0.04);
    for (let j = 0; j < 5; j++)
      s.piece(cube, steel, 0, 0.86 + j * 0.28, side * 1.73, 2.54, 0.21, 0.11);
    for (let i = -4; i <= 4; i++)
      s.piece(cube, iron, side * 1.82, 1.98, i * 0.34, 0.07, 2.83, 0.08);
  }
  return { base: s.geometry() };
}

function wreck(variant: number) {
  const s = new Scenery(), r = seededRandom(862 + variant);
  s.piece(rock, iron, 0, 0, 0, 2.82, 1.26, 2.82);
  for (let i = 0; i < 29; i++) {
    const angle = r() * 6.28, dist = 0.8 + r() * 1.54;
    s.piece(cube, scrap[i % scrap.length], Math.sin(angle) * dist, 1.41 - dist * 0.46, Math.cos(angle) * dist,
      0.44 + r(), 0.47 + r() * 0.6, 0.44 + r(), r() - 0.5, r() * 4, r());
  }
  if (variant === 0) {
    s.piece(cube, red, 0, 1.91, 0, 4.18, 1.94, 1.91, -0.18);
    for (const z of [-0.97, 0.97]) {
      for (let i = -7; i <= 7; i++)
        s.piece(cube, i < -5 ? white : 0x8d3c2b, i * 0.27, 1.9 - i * 0.049, z, 0.1, 1.94, 0.08, -0.18);
      for (const y of [0.94, 2.88]) s.piece(cube, iron, (y - 1.9) * 0.18, y, z, 4.27, 0.14, 0.17, -0.18);
    }
    return s.geometry();
  }
  if (variant === 2) {
    for (const [x, y, z] of [[-0.11, 1.41, -0.64], [0.12, 1.41, 0.64], [0, 2.32, 0]]) {
      s.piece(drum, steel, x, y, z, 0.61, 3.98, 0.61, 1.46);
      for (const end of [-1, 1]) {
        s.piece(drum, iron, x + end * 1.99, y - end * 0.22, z, 0.47, 0.04, 0.47, 1.46);
        s.piece(drum, ochre, x + end * 1.58, y - end * 0.18, z, 0.64, 0.18, 0.64, 1.46);
      }
    }
    return s.geometry();
  }
  // A stripped-out car resting diagonally on the pile.
  s.piece(cube, teal, 0, 1.6, 0, 4.04, 0.84, 1.83, 0.21);
  s.piece(cube, glass, 0.16, 2.18, 0, 2.2, 0.77, 1.67, 0.21);
  s.piece(cube, teal, 0.06, 2.59, 0, 2.16, 0.14, 1.74, 0.21);
  for (const side of [-1, 1]) {
    s.piece(cube, steel, side * 2, 1.37 + side * 0.42, 0, 0.21, 0.23, 1.94, 0.21);
    s.piece(cube, teal, 0.17, 2.23, side * 0.84, 0.13, 0.84, 0.06, 0.21);
    for (const x of [-1.28, 1.28]) {
      s.piece(wheel, iron, x, 1.36 + x * 0.21, side * 0.9, 0.48, 0.32, 0.48, 0, 0, Math.PI / 2);
      s.piece(wheel, steel, x, 1.36 + x * 0.21, side * 1.07, 0.25, 0.05, 0.25, 0, 0, Math.PI / 2);
    }
  }
  return s.geometry();
}

function outcrop() {
  const s = new Scenery();
  for (let j = 0; j < 3; j++) {
    s.origin(j === 0 ? 0 : j - 1.5, j === 0 ? 0 : j === 1 ? -1.6 : 1.6, j * 0.61);
    const h = [12, 5, 7][j], w = j === 0 ? 2.52 : 1.52;
    s.piece(mesa, 0xad4e30, 0, h * 0.34, 0, w, h * 0.71, w, 0.02);
    s.piece(mesa, 0xe1884d, 0, h * 0.73, 0, w * 0.81, h * 0.13, w * 0.8);
    s.piece(mesa, 0xc65e3d, 0, h * 0.84, 0, w * 0.74, h * 0.18, w * 0.76);
    s.piece(mesa, 0x994630, 0, h * 0.95, 0, w * 0.81, h * 0.1, w * 0.8, 0.04);
    s.piece(rock, 0xd07748, w * 0.78, 0, 0, w * 0.47, h * 0.21, 0.86, -0.1);
  }
  return { base: s.geometry() };
}

function pylon() {
  const s = new Scenery();
  footing(s, 1.5);
  for (const side of [-1, 1]) {
    s.beam(iron, side * 1.06, 0.61, side * 0.4, 11.7, 0, 0.41);
    s.piece(cube, red, 0, 11.53, side * 1.87, 1.44, 0.37, 0.46);
    s.piece(wheel, iron, 0, 11.81, side * 1.87, 0.37, 0.23, 0.37, 0, 0, Math.PI / 2);
  }
  s.piece(cube, ochre, 0, 11.4, 0, 0.56, 0.5, 4.2);
  for (let j = 0; j < 7; j++) {
    const x = (j % 2 ? 1 : -1) * (1 - j * 0.09);
    s.beam(ochre, x, 0.69 + 1.49 * j, -x, 0.69 + 1.49 * (j + 1), 0, 0.19);
  }
  return { base: s.geometry() };
}

// Local x runs from one pylon to the next. The buckets use the cable's curve too.
export function cableHeight(x: number) {
  const t = x / haulLine.span;
  return 12.18 - 9.6 * t * (1 - t);
}
export const cableSpan = (() => {
  const s = new Scenery();
  for (let i = 0; i < haulLine.span; i += 3) {
    for (const z of [-1.87, 1.87])
      s.beam(iron, i, cableHeight(i), i + 3, cableHeight(i + 3), z, 0.078);
  }
  return s.geometry();
})();
export function bucket(loaded: boolean) {
  const s = new Scenery();
  s.piece(cube, iron, 0, 0, 0, 0.65, 0.22, 0.32);
  for (const side of [-1, 1])
    s.beam(iron, 0, -0.05, side * 1.12, -1.34, side * 0.06, 0.12);
  s.piece(cube, loaded ? ochre : red, 0, -1.98, 0, 2.6, 1.19, 1.37);
  s.piece(cube, iron, 0, -1.43, 0, 2.76, 0.17, 1.46);
  s.piece(cube, iron, 0, -2.56, 0, 2.65, 0.13, 1.41);
  for (const x of [-0.65, 0, 0.65]) s.piece(cube, white, x, -2, 0, 0.27, 0.79, 1.39, -0.32);
  if (loaded) for (let i = 0; i < 5; i++)
    s.piece(cube, scrap[i], (i - 2) * 0.42, -1.35, 0, 0.5, 0.77, 0.83, i * 0.54, 0.16, i * 0.75);
  return s.geometry();
}

const wrecks = [wreck(0), wreck(1), wreck(2)];
export const structures = {
  crane: crane(), tower: tower(), furnace: furnace(), heap: { base: wrecks[0], wrecks }, mesa: outcrop(), pylon: pylon(),
};
export const steam = new THREE.IcosahedronGeometry(1);
export const cloud = (() => {
  const s = new Scenery();
  for (let i = -3; i <= 3; i++) {
    const size = 3.8 - Math.abs(i);
    s.piece(rock, 0xfffaf3, i * 2.64, size * 0.5, Math.sin(i * 5), size * 1.54, size * 0.75, size);
  }
  return s.geometry();
})();
