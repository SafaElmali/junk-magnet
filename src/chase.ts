import * as THREE from "three";
import type { State, Vec } from "./simulation";

/** Local +z is toward the camera. Both sticks and the radar share this basis. */
export function toWorld(input: Vec, yaw: number): Vec {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return { x: input.x * c + input.z * s, z: input.z * c - input.x * s };
}

export class ChaseCamera extends THREE.PerspectiveCamera {
  heading = 0;
  tilt = 0;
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
    this.heading -= dx * 0.007;
    this.tilt = THREE.MathUtils.clamp(this.tilt + dy * 0.0026, -0.275, 0.39);
  }
  follow(state: State, reduced: boolean) {
    const portrait = this.aspect < 1;
    const age = state.dash ? state.time - state.dash.started : Infinity;
    const boost = reduced ? 0 : Math.sin(Math.min(1, age / 0.46) * Math.PI);
    // Orbit about the robot's body to keep it framed while looking up at machinery.
    const boom = (portrait ? 10.2 : 8.25) + boost * 0.86;
    const lift = portrait ? 5.4 : 3.55;
    const sin = Math.sin(this.tilt), cos = Math.cos(this.tilt);
    const offset = toWorld({ x: 0, z: boom * cos - lift * sin }, this.heading);
    this.position.set(state.player.x + offset.x, 1 + lift * cos + boom * sin, state.player.z + offset.z);
    this.rotation.set((portrait ? -0.324 : -0.237) - this.tilt, this.heading, 0);
    this.updateMatrixWorld();
  }
}
