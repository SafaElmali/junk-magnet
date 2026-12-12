import * as THREE from "three";
import { CHUNK_SIZE, getChunkProps, haulLine, isLandmark, landmarkRadii, type Landmark, type LandmarkKind } from "./world";
import { bucket, cableHeight, cableSpan, cloud, seededRandom, steam, structures } from "./yard-models";

const { smoothstep } = THREE.MathUtils;

// Keep a clear sight line to the robot when the camera passes through a structure.
// The silhouette can fade, but its location, collision and shadow never move.
function visibility(site: Landmark, camera: THREE.Camera, target?: { x: number; z: number }) {
  const x = site.x - camera.position.x, z = site.z - camera.position.z;
  const distance = Math.hypot(x, z);
  if (distance > 60) return 1 - smoothstep(distance, 60, 80);
  if (!target || distance > 17) return 1;
  const dx = target.x - camera.position.x, dz = target.z - camera.position.z;
  const length = Math.hypot(dx, dz);
  if (length === 0) return 1;
  const t = THREE.MathUtils.clamp((dx * x + dz * z) / (length * length), 0, 1);
  const clearance = Math.hypot(x - t * dx, z - t * dz) - site.radius;
  // Don't cut away obstacles in front of the robot, even when touching them.
  const behind = smoothstep((1 - t) * length, 0, 1);
  return 1 - 0.94 * behind * (1 - smoothstep(clearance, 0.35, 1.54));
}

function build(kind: LandmarkKind) {
  const root = new THREE.Group();
  const paint = new THREE.MeshLambertMaterial({ vertexColors: true });
  const part = (geometry: THREE.BufferGeometry, parent: THREE.Object3D = root) => {
    const mesh = new THREE.Mesh(geometry, paint);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const base = part(structures[kind].base);
  let animate: ((time: number) => void) | undefined;
  if (kind === "crane") {
    const cab = part(structures.crane.cab);
    cab.position.y = 6.5;
    const cable = part(structures.crane.cable, cab);
    const load = part(structures.crane.load, cab);
    cable.position.set(6.25, 2.68, 0);
    load.position.x = 6.25;
    animate = (time) => {
      cab.rotation.y = 0.82 * Math.sin(time * 0.58);
      cable.scale.y = 2.6 + 1.32 * Math.cos(time * 1.16);
      load.position.y = cable.position.y - cable.scale.y;
    };
  } else if (kind === "tower") {
    const rotor = part(structures.tower.rotor);
    rotor.position.set(0, 11.94, 0.57);
    animate = (time) => { rotor.rotation.z = -time * 1.5; };
  } else if (kind === "furnace") {
    const vapor = new THREE.MeshLambertMaterial({ color: 0xbeb7ab, transparent: true, depthWrite: false });
    const puffs = Array.from({ length: 10 }, () => {
      const puff = new THREE.Mesh(steam, vapor);
      root.add(puff);
      return puff;
    });
    animate = (time) => {
      vapor.opacity = 0.66 * paint.opacity;
      for (let i = 0; i < puffs.length; i++) {
        const puff = puffs[i], age = (time * 0.31 + i / 10) % 1;
        const size = (0.53 + age * 0.9) * (1 - smoothstep(age, 0.54, 1));
        const drift = 4 * age * age;
        puff.position.set((i % 2 ? 0.87 : -0.87) + drift * Math.cos(root.rotation.y),
          (i % 2 ? 8.5 : 10.5) + age * 5, drift * Math.sin(root.rotation.y));
        puff.scale.setScalar(size);
        puff.rotation.z = age * 3;
      }
    };
  }
  return { root, base, paint, animate };
}

type Structure = ReturnType<typeof build>;

/** Loaded bins travel east, empties return on the parallel cable. */
class Ropeway extends THREE.Group {
  private paint = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true });
  private wires = new THREE.InstancedMesh(cableSpan, this.paint, 12);
  private bins = [false, true].map(full => new THREE.InstancedMesh(bucket(full), this.paint, 48));
  private stamp = new THREE.Object3D();

  constructor() {
    super();
    // A single span can cover the full fade interval. Match the pylon fade per fragment.
    this.paint.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace("#include <opaque_fragment>", `
        diffuseColor.a *= 1.0 - smoothstep(60.0, 80.0, length(vViewPosition));
        if (diffuseColor.a < 0.01) discard;
        #include <opaque_fragment>
      `);
    };
    this.bins[0].name = "return";
    this.bins[1].name = "loaded";
    for (const batch of [this.wires, ...this.bins]) {
      batch.frustumCulled = false;
      batch.castShadow = batch.receiveShadow = true;
      batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.add(batch);
    }
  }

  update(camera: THREE.Camera, time: number) {
    const { span, spacing, x, z } = haulLine;
    const col = Math.round((camera.position.x - x) / span);
    const row = Math.round((camera.position.z - z) / spacing);
    const tr = this.stamp;
    let count = 0;
    for (const bins of this.bins) bins.count = 0;
    for (let j = row - 1; j <= row + 1; j++) {
      const pz = z + j * spacing;
      if (Math.abs(pz - camera.position.z) > 88) continue;
      for (let i = col - 2; i < col + 2; i++) {
        const px = x + i * span;
        const nearest = THREE.MathUtils.clamp(camera.position.x, px, px + span);
        if (Math.hypot(camera.position.x - nearest, camera.position.z - pz) > 85) continue;
        tr.position.set(px, 0, pz);
        tr.rotation.z = 0;
        tr.updateMatrix();
        this.wires.setMatrixAt(count, tr.matrix);
        for (let k = 0; k < 2; k++) {
          const direction = k ? 1 : -1;
          for (let b = 0; b < 4; b++) {
            const offset = (b + THREE.MathUtils.euclideanModulo(time * 0.22 * direction + k * 0.5, 1)) * span / 4;
            tr.position.set(px + offset, cableHeight(offset), pz + direction * 1.87);
            if (camera.position.distanceToSquared(tr.position) > 83 ** 2) continue;
            tr.rotation.z = 0.045 * Math.sin(time * 2 + (px + offset) * 0.3);
            tr.updateMatrix();
            this.bins[k].setMatrixAt(this.bins[k].count++, tr.matrix);
          }
        }
        count++;
      }
    }
    this.wires.count = count;
    this.wires.instanceMatrix.needsUpdate = true;
    for (const bins of this.bins) bins.instanceMatrix.needsUpdate = true;
  }
}

// The 9x9 streaming window starts beyond the far fade even on a cell boundary.
// Reuse the same meshes and materials on the return trip or after a long run.
class Yard extends THREE.Group {
  private pool = new Map<LandmarkKind, Structure[]>();
  private active: { model: Structure; site: Landmark; phase: number }[] = [];
  private cx = NaN;
  private cz = NaN;

  private stream(cx: number, cz: number) {
    if (this.cx === cx && this.cz === cz) return;
    this.cx = cx;
    this.cz = cz;
    for (const { model } of this.active) model.root.visible = false;
    this.active.length = 0;
    const used = new Map<LandmarkKind, number>();
    for (let x = cx - 4; x <= cx + 4; x++) {
      for (let z = cz - 4; z <= cz + 4; z++) {
        for (const site of getChunkProps(x, z)) {
          if (!isLandmark(site)) continue;
          const kind = site.kind;
          let pool = this.pool.get(kind);
          if (!pool) this.pool.set(kind, pool = []);
          const index = used.get(kind) ?? 0;
          used.set(kind, index + 1);
          if (index === pool.length) {
            pool.push(build(kind));
            this.add(pool[index].root);
          }
          const model = pool[index];
          model.root.name = kind;
          model.root.position.set(site.x, 0, site.z);
          model.root.rotation.y = site.rotation;
          model.root.scale.setScalar(site.radius / landmarkRadii[kind]);
          if (kind === "heap") model.base.geometry = structures.heap.wrecks[site.colorIndex];
          if (kind === "mesa") model.root.scale.y *= 0.64 + site.colorIndex * 0.37;
          this.active.push({ model, site, phase: Math.abs(site.x * 0.41 - site.z * 0.67) % 10 });
        }
      }
    }
  }

  update(camera: THREE.Camera, time: number, target?: { x: number; z: number }) {
    this.stream(Math.round(camera.position.x / CHUNK_SIZE), Math.round(camera.position.z / CHUNK_SIZE));
    for (const { model, site, phase } of this.active) {
      const opacity = visibility(site, camera, target);
      model.root.visible = opacity > 0;
      if (!model.root.visible) continue;
      const paint = model.paint;
      if (paint.transparent !== (opacity < 1)) {
        paint.transparent = opacity < 1;
        paint.needsUpdate = true;
      }
      paint.opacity = opacity;
      model.animate?.(time + phase);
    }
  }
}
export class Horizon extends THREE.Group {
  private sky = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { night: { value: 0 }, haze: { value: new THREE.Color() } },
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
      uniform vec3 haze;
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
        gl_FragColor.rgb = mix(haze, gl_FragColor.rgb, smoothstep(-.013,.095,ray.y));
        #include <colorspace_fragment>
      }`,
  });
  private yard = new Yard();
  private ropeway = new Ropeway();
  private clouds: { mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshLambertMaterial>; x: number; z: number }[] = [];

  constructor() {
    super();
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), this.sky);
    dome.renderOrder = -10;
    dome.frustumCulled = false;
    this.add(dome, this.yard, this.ropeway);
    const r = seededRandom(765);
    for (let i = 0; i < 40; i++) {
      const mesh = new THREE.Mesh(cloud, new THREE.MeshLambertMaterial({
        vertexColors: true, fog: false, transparent: true,
      }));
      mesh.position.y = 10 + r() * 14;
      mesh.scale.setScalar(0.56 + r() * 0.85);
      mesh.rotation.y = (r() - 0.5) * 1.32;
      this.clouds.push({ mesh, x: r() * 188, z: r() * 188 });
      this.add(mesh);
    }
  }

  update(camera: THREE.Camera, time: number, night: boolean, target?: { x: number; z: number }) {
    this.sky.uniforms.night.value = Number(night);
    this.sky.uniforms.haze.value.setHex(night ? 0x263555 : 0xffcd98);
    this.yard.update(camera, time, target);
    this.ropeway.update(camera, time);
    // A tile repeats only after its clouds have drifted out of sight.
    for (const { mesh, x, z } of this.clouds) {
      const wx = x + time * 0.84;
      mesh.position.x = wx + 188 * Math.round((camera.position.x - wx) / 188);
      mesh.position.z = z + 188 * Math.round((camera.position.z - z) / 188);
      mesh.material.color.setHex(night ? 0x485887 : 0xfff8ef);
      mesh.material.opacity = 1 - smoothstep(mesh.position.distanceTo(camera.position), 70, 93);
      mesh.visible = mesh.material.opacity > 0;
    }
  }
}
