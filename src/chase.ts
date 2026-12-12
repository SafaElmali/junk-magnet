import * as THREE from "three";
import type { State, Vec } from "./simulation";

const views = [
  { name: "follow", scale: 1, tilt: 0 },
  { name: "close", scale: 0.72, tilt: -0.145 },
  { name: "high", scale: 1.22, tilt: 0.39 },
] as const;
export const orbitKeys = ["KeyI", "KeyJ", "KeyK", "KeyL"];

/** Local +z is toward the camera. Both sticks and the radar share this basis. */
export function toWorld(input: Vec, yaw: number): Vec {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return { x: input.x * c + input.z * s, z: input.z * c - input.x * s };
}

export class ChaseCamera extends THREE.PerspectiveCamera {
  heading = 0;
  tilt = 0;
  private preset = 0;
  private distanceScale = 1;
  private adjustingTilt = false;

  get currentView() {
    return views[this.preset];
  }
  cycleView() {
    this.preset = (this.preset + 1) % views.length;
    this.adjustingTilt = true;
  }
  resetView() {
    this.heading = this.tilt = this.preset = 0;
    this.distanceScale = 1;
    this.adjustingTilt = false;
  }
  constructor() {
    super(60, 1, 0.12, 110);
    this.rotation.order = "YXZ";
  }
  resize(aspect: number) {
    this.aspect = aspect;
    this.fov = aspect < 1 ? 69 : 60;
    this.updateProjectionMatrix();
  }
  orbit(dx: number, dy: number) {
    this.rotateView(dx * 0.007, dy * 0.0026);
  }
  turnWithKeys(keys: ReadonlySet<string>, dt: number) {
    const horizontal = Number(keys.has("KeyL")) - Number(keys.has("KeyJ"));
    const vertical = Number(keys.has("KeyK")) - Number(keys.has("KeyI"));
    this.rotateView(horizontal * 2.2 * dt, vertical * 0.94 * dt);
  }
  private rotateView(yaw: number, pitch: number) {
    this.heading -= yaw;
    if (pitch) {
      this.adjustingTilt = false;
      this.tilt = THREE.MathUtils.clamp(this.tilt + pitch, -0.275, 0.39);
    }
  }
  follow(state: State, reduced: boolean, dt = 0) {
    const blend = reduced ? 1 : 1 - Math.exp(-14 * dt);
    this.distanceScale = THREE.MathUtils.lerp(this.distanceScale, this.currentView.scale, blend);
    if (this.adjustingTilt) this.tilt = THREE.MathUtils.lerp(this.tilt, this.currentView.tilt, blend);
    const portrait = this.aspect < 1;
    const age = state.dash ? state.time - state.dash.started : Infinity;
    const boost = reduced ? 0 : Math.sin(Math.min(1, age / 0.46) * Math.PI);
    // Orbit about the robot's body to keep it framed while looking up at machinery.
    const boom = (portrait ? 10.2 : 8.25) * this.distanceScale + boost * 0.86;
    const lift = (portrait ? 5.4 : 3.55) * this.distanceScale;
    const sin = Math.sin(this.tilt), cos = Math.cos(this.tilt);
    const offset = toWorld({ x: 0, z: boom * cos - lift * sin }, this.heading);
    this.position.set(state.player.x + offset.x, 1 + lift * cos + boom * sin, state.player.z + offset.z);
    this.rotation.set((portrait ? -0.324 : -0.237) - this.tilt, this.heading, 0);
    this.updateMatrixWorld();
  }
}
