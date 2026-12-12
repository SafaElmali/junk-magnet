import * as THREE from "three";
import { DASH_DURATION, ENTITY_LIMITS, type State } from "./simulation";

/** Soft grounding for moving objects at every shadow-map resolution. */
export class ContactShadows {
  readonly mesh: THREE.InstancedMesh;
  private stamp = new THREE.Object3D();

  constructor(parent: THREE.Object3D, capacity = ENTITY_LIMITS.enemies + 64) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext("2d")!;
    const gradient = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
    gradient.addColorStop(0, "#180a06ff");
    gradient.addColorStop(0.56, "#240f0690");
    gradient.addColorStop(1, "#37170700");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    this.mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true,
        opacity: 0.74, depthWrite: false, toneMapped: false }), capacity);
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    parent.add(this.mesh);
  }
  add(x: number, z: number, width: number, depth = width, yaw = 0) {
    this.stamp.position.set(x, 0.016, z);
    this.stamp.rotation.y = yaw;
    this.stamp.scale.set(width, 1, depth);
    this.stamp.updateMatrix();
    this.mesh.setMatrixAt(this.mesh.count++, this.stamp.matrix);
    this.mesh.instanceMatrix.needsUpdate = true;
  }
  tracks(x: number, z: number, yaw: number) {
    this.add(x, z, 2.25, 1.55, yaw);
    for (const side of [-0.61, 0.61])
      this.add(x + Math.cos(yaw) * side, z - Math.sin(yaw) * side, 0.68, 1.5, yaw);
  }
}

/** Distance-spaced tracks and a short electrical wake. No geometry allocated in the loop. */
export class TreadEffects {
  private trail = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.29, 0.09).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x612611, transparent: true, opacity: 0.24, depthWrite: false }), 128);
  private plasma = new THREE.InstancedMesh(new THREE.BoxGeometry(),
    new THREE.MeshBasicMaterial({ color: 0x78fff7, toneMapped: false, transparent: true,
      opacity: 0.85, depthWrite: false }), 12);
  private last = new THREE.Vector3();
  private stamp = new THREE.Object3D();
  private next = 0;
  private primed = false;

  constructor(scene: THREE.Scene) {
    for (const mesh of [this.trail, this.plasma]) {
      mesh.frustumCulled = false;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      scene.add(mesh);
    }
    this.clear();
  }
  clear() {
    this.primed = false;
    this.next = this.trail.count = this.plasma.count = 0;
  }
  update(s: State, robot: THREE.Group, reduced: boolean) {
    const p = robot.position, yaw = robot.rotation.y;
    const { last, stamp, trail, plasma } = this;
    const distance = last.distanceTo(p);
    if (!this.primed || distance > 3) {
      this.primed = true;
      last.copy(p);
    } else if (distance >= 0.18) {
      const steps = Math.floor(distance / 0.18);
      stamp.rotation.y = yaw;
      stamp.scale.setScalar(1);
      for (let i = 0; i < steps; i++) {
        last.lerp(p, 0.18 / (distance - i * 0.18));
        for (const side of [-0.61, 0.61]) {
          stamp.position.set(last.x + side * Math.cos(yaw), 0.011, last.z - side * Math.sin(yaw));
          stamp.updateMatrix();
          trail.setMatrixAt(this.next, stamp.matrix);
          this.next = (this.next + 1) % trail.instanceMatrix.count;
          trail.count = Math.min(trail.instanceMatrix.count, trail.count + 1);
        }
      }
      trail.instanceMatrix.needsUpdate = true;
    }
    const age = s.dash ? s.time - s.dash.started : Infinity;
    plasma.count = 0;
    if (reduced || age > DASH_DURATION + 0.16) return;
    const fade = Math.min(1, age * 12, (DASH_DURATION + 0.16 - age) / 0.16);
    for (let i = 0; i < 12; i++) {
      const side = (i % 2 ? -1 : 1) * (0.52 + 0.29 * Math.sin(i * 3.6));
      const length = fade * (1.9 + Math.sin(i + age * 30));
      const offset = length / 2 + 0.41;
      stamp.position.set(p.x + side * s.facing.z - offset * s.facing.x,
        0.12 + (i % 6) * 0.135, p.z - side * s.facing.x - offset * s.facing.z);
      stamp.rotation.y = Math.atan2(s.facing.x, s.facing.z);
      stamp.scale.set(0.065 * fade, 0.045 * fade, length);
      stamp.updateMatrix();
      plasma.setMatrixAt(plasma.count++, stamp.matrix);
    }
    plasma.instanceMatrix.needsUpdate = true;
  }
}
