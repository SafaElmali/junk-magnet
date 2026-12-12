import * as THREE from "three";
import { CHUNK_SIZE } from "./world";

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
  mesh() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(this.colors, 3));
    geometry.computeVertexNormals();
    return new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true }));
  }
}

function seededRandom(seed: number) {
  return () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
}

const iron = 0x344555, ochre = 0xe78c28, red = 0xb54129, white = 0xffe7ba;
const scrap = [iron, 0x535966, 0x586c74, 0x824634, 0xa45832, 0x427677, 0xc37236];

function crane(s: Scenery, height: number, side: number) {
  const h = height;
  s.piece(drum, iron, 0, 1, 0, 2.6, 2, 2.6);
  for (const x of [-1, 1]) {
    s.beam(ochre, x * 1.6, 1, x * 0.75, h, 0, 0.4);
    s.beam(iron, x * 0.7, h, 0, h + 3.4, 0, 0.2);
  }
  for (let j = 1; j < 6; j++) {
    const a = j % 2 ? 1 : -1;
    s.beam(ochre, a * (1.65 - j * 0.15), j * h / 6, -a * (1.5 - j * 0.15), (j + 1) * h / 6, 0, 0.24);
  }
  s.piece(cube, iron, 0, h, 0, 5, 0.5, 2.6);
  s.piece(cube, ochre, -side, h + 0.85, 0, 3.5, 1.8, 2.5);
  s.piece(cube, iron, -side, h + 1.1, 1.27, 2.8, 0.86, 0.1);
  for (let i = 0; i < 9; i++) {
    const x = side * i, y = h + i * 0.5;
    for (const offset of [0, 0.86])
      s.beam(ochre, x, y + offset, x + side, y + offset + 0.5, 0, 0.24);
    s.beam(ochre, x, y, x + side, y + 1.36, 0, 0.14);
  }
  s.beam(iron, -side * 2, h + 1, 0, h + 4.2, 0, 0.1);
  s.beam(iron, 0, h + 4.2, side * 9, h + 5.4, 0, 0.1);
  for (const offset of [-0.22, 0.22])
    s.beam(iron, side * 9 + offset, h + 5, side * 9 + offset, h - 0.3, 0, 0.09);
  s.piece(drum, red, side * 9, h - 0.8, 0, 1.55, 1.05, 1.55);
  s.piece(drum, iron, side * 9, h - 1.35, 0, 1.65, 0.34, 1.65);
  s.piece(drum, white, side * 9, h - 0.8, 0, 1.58, 0.18, 1.58);
}

function tank(s: Scenery) {
  for (const side of [-1, 1]) {
    s.beam(iron, side * 2.2, 0, side * 1.6, 7.5, 0, 0.3);
    s.beam(iron, side * 1.9, 3, -side * 1.6, 7.5, 0, 0.2);
  }
  s.piece(drum, red, 0, 9.2, 0, 2.3, 4.5, 2.3);
  for (const y of [7, 8.7, 11.4])
    s.piece(drum, y === 8.7 ? white : iron, 0, y, 0, 2.4, y === 8.7 ? 0.78 : 0.28, 2.4);
  s.piece(mesa, iron, 0, 11.9, 0, 2.7, 1, 2.7);
  s.piece(drum, iron, 0, 13.4, 0, 0.09, 2.6, 0.09);
  s.piece(cube, red, 1, 14.2, 0, 2, 0.85, 0.08, 0.13);
}

function skyline() {
  const r = seededRandom(4311), s = new Scenery();
  for (let i = 0; i < 64; i++) {
    const a = i * Math.PI / 32;
    const dist = 55 + r() * 8, h = 4 + Math.pow(r(), 3) * 14;
    s.origin(Math.sin(a) * dist, -Math.cos(a) * dist, -a);
    s.piece(mesa, 0x984231, 0, h / 2 - 1, 0, 5 + r() * 6, h, 6, 0.05 * r());
    s.piece(mesa, 0xce7350, 4, h * 0.25, 3, 6, h * 0.5, 4);
    if (i % 3 === 1) s.piece(mesa, 0xa44a38, 6, h / 2, 0, 2, h * 1.2, 2);
  }
  for (let i = 0; i < 36; i++) {
    const a = i * Math.PI / 18, dist = 36 + r() * 6;
    s.origin(Math.sin(a) * dist, -Math.cos(a) * dist, -a);
    switch (i % 12) {
      case 3: crane(s, 8 + r() * 3, -1); break;
      case 9: crane(s, 10, 1); break;
      case 5: case 11: tank(s); break;
      case 1: case 7:
        for (let j = 0; j < 3; j++) {
          const h = 6 + r() * 6;
          s.piece(mesa, iron, j * 2, h / 2, 0, 0.88, h, 0.88);
          for (let k = 0; k < 3; k++)
            s.piece(drum, k === 1 ? white : red, j * 2, h - k * 0.9, 0, 0.77, 0.9, 0.77);
        }
        break;
    }
    const height = 1.4 + r() * 3.6;
    s.piece(rock, 0x655052, 0, 0, 0, 7, height, 4);
    for (let j = 0; j < 38; j++) {
      const x = r() * 10 - 5;
      s.piece(cube, scrap[Math.floor(r() * scrap.length)], x, r() * height * (1 - Math.abs(x) / 9),
        r() * 3 + 1, 0.5 + r() * 3.5, 0.4 + r() * 1.6, 0.7 + r() * 2, r() * 1.7 - 0.85, r() * 3, r());
    }
    if (i % 4 === 0) {
      s.piece(cube, iron, 0, 3.6, 4, 0.2, 7.2, 0.2);
      s.piece(cube, iron, 0, 6.7, 4, 2.6, 0.19, 0.2);
      for (let j = 0; j < 15; j++) {
        const wire = (n: number) => 6.7 - 1.7 * Math.sin(n * Math.PI / 15);
        s.beam(iron, j - 7, wire(j), j - 6, wire(j + 1), 4, 0.055);
      }
    }
  }
  return s.mesh();
}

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

export class Horizon extends THREE.Group {
  private sky = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { night: { value: 0 } },
    vertexShader: `
      varying vec3 vRay;
      void main() {
        vRay = position;
        gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
        gl_Position.z = gl_Position.w;
      }`,
    fragmentShader: `
      varying vec3 vRay;
      uniform float night;
      float hash(vec2 v) {
        vec3 p = fract(vec3(v.xyx) * .1031);
        p += dot(p, p.yzx + 33.33);
        return fract((p.x + p.y) * p.z);
      }
      void main() {
        vec3 ray = normalize(vRay);
        float h = smoothstep(-.035, .33, ray.y);
        vec3 sky = mix(vec3(1.,.77,.43), vec3(.034,.38,.81), pow(h,.38));
        vec2 star = ray.xy * 280.;
        float sparkle = step(.994,hash(floor(star))) * (1.-smoothstep(.04,.35,length(fract(star)-.5)));
        sky = mix(sky, mix(vec3(.108,.166,.31),vec3(.005,.013,.065),sqrt(h)) + sparkle * .8, night);
        float d = length(ray - normalize(vec3(-.52,.255,-1.)));
        vec3 sun = mix(vec3(1.,.8,.42),vec3(.48,.82,1.),night);
        gl_FragColor = vec4(sky + sun * (.36*exp(-d*5.) + .77*exp(-d*19.) + 2.*(1.-smoothstep(.064,.066,d))),1.);
        #include <colorspace_fragment>
      }`,
  });
  private clouds: THREE.MeshLambertMaterial;
  constructor() {
    super();
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), this.sky);
    dome.renderOrder = -10;
    dome.frustumCulled = false;
    const yard = skyline();
    yard.scale.y = 0.81;
    this.add(dome, yard);
    const puffs = new Scenery(), r = seededRandom(765);
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12, h = 12 + r() * 19;
      puffs.origin(Math.sin(a) * 71, -Math.cos(a) * 71, -a);
      for (let j = -3; j <= 3; j++) {
        const size = 0.8 + r() * (4 - Math.abs(j));
        puffs.piece(rock, 0xfff8ef, j * 2.5, h + size * 0.7, r() * 2, size * 2.3, size, size);
      }
    }
    const clouds = puffs.mesh();
    this.clouds = clouds.material;
    this.clouds.fog = false;
    this.add(clouds);
  }
  setNight(night: boolean) {
    this.sky.uniforms.night.value = Number(night);
    this.clouds.color.setHex(night ? 0x485887 : 0xfff8ef);
  }
}
