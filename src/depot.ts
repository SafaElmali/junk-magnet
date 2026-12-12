import * as THREE from "three";
import type { RobotId, StageId } from "./progression";
import { ContactShadows } from "./ground-fx";
import type { Horizon } from "./skyline";
import { bunting, groundCover } from "./yard-models";

/** The title screen shares the game's loaded assets, never a live or saved run. */
export class Depot {
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(45, 1, 0.1, 110);
  private robots = new Map<RobotId, THREE.Group>();
  private drone: THREE.Group;
  private scrap: THREE.Group[] = [];
  private sun = new THREE.DirectionalLight(0xffe4b8, 3.65);
  private fill = new THREE.HemisphereLight(0xfffaff, 0xf6ac76, 1.1);
  private floor: THREE.MeshStandardMaterial;
  private fog = new THREE.Fog(0xffca8c, 6, 80);
  private time = 0;

  constructor(game: THREE.Scene, floor: THREE.Mesh, instantiate: (name: string) => THREE.Group) {
    const scene = this.scene;
    scene.environment = game.environment;
    scene.fog = this.fog;
    this.sun.position.set(-6, 6, 3);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.bias = -0.00025;
    this.sun.shadow.normalBias = 0.012;
    this.sun.shadow.radius = 2.5;
    Object.assign(this.sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, far: 25 });
    const rim = new THREE.DirectionalLight(0xffbf68, 1.7);
    rim.position.set(2, 3, -6);
    scene.add(this.sun, this.fill, rim);
    const sand = floor.clone();
    this.floor = sand.material = (floor.material as THREE.MeshStandardMaterial).clone();
    scene.add(sand, groundCover());

    function prop(name: string, x: number, y: number, z: number, scale = 1, yaw = 0) {
      const item = instantiate(name);
      item.position.set(x, y, z);
      item.rotation.y = yaw;
      item.scale.setScalar(scale);
      scene.add(item);
      return item;
    }
    for (const id of ["scrap", "scout", "magna", "volt"] as const)
      this.robots.set(id, prop(id === "scrap" ? "robot" : "robot-" + id, 0, 0, 0, id === "magna" ? 1.13 : 1, -0.76));
    this.drone = prop("helper-drone", 1.15, 1.65, -0.42, 0.52, -0.85);
    prop("container", -6.8, 0, -5.4, 1.2, 1.22);
    prop("container", 6.8, 0, -7.7, 1.28, -1.01);
    prop("container", 7.3, 2.87, -8.4, 1.28, -1.25);
    prop("container", -3.5, 0, -15, 1, 1.6);
    for (const x of [-2.8, 2.25]) {
      for (let j = 0; j < 3; j++) prop("tire", x + j * 0.038, j * 0.52, -2.4, 1.22);
      prop("tire", x - 0.48, 0.57, -1.5, 1, 0.4).rotation.x = 1.11;
      prop("cone", x + 0.18, 0, -0.64, 0.92);
    }
    prop("cone", -1.86, 0, -1.08, 0.72);
    const shadows = new ContactShadows(scene, 12);
    shadows.tracks(0, 0, -0.67);
    for (const x of [-2.8, 2.25]) {
      shadows.add(x, -2.4, 2.4);
      shadows.add(x - 0.48, -1.5, 2);
      shadows.add(x + 0.18, -0.64, 1.3);
    }
    shadows.add(-1.86, -1.08, 1);
    const flags = bunting(18);
    flags.position.set(-10, 0.75, -8);
    scene.add(flags);
    for (const name of ["scrap-nut", "scrap-bolt", "scrap-saw", "scrap-nut", "scrap-bolt"])
      this.scrap.push(prop(name, 0, 0, 0, name === "scrap-saw" ? 0.41 : 0.56));

    const ring = new THREE.Mesh(new THREE.RingGeometry(1.32, 1.37, 72),
      new THREE.MeshBasicMaterial({ color: 0xffedbf, opacity: 0.55, transparent: true, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.008;
    scene.add(ring);
  }

  get visibleRobot() {
    for (const [id, robot] of this.robots) if (robot.visible) return id;
  }

  draw(renderer: THREE.WebGLRenderer, horizon: Horizon, id: RobotId, stage: StageId, dt: number) {
    const night = stage === "night";
    const { clientWidth: w, clientHeight: h } = renderer.domElement;
    const portrait = w / h < 0.92;
    this.camera.aspect = w / h;
    const z = portrait ? Math.max(7.8, 3.7 * h / w) : 4.66;
    const x = portrait ? 0 : -0.155 * z * w / h;
    const y = portrait ? 1.45 : 1.48;
    this.camera.position.set(x, y, z);
    this.camera.lookAt(x, portrait ? 1.05 - 0.069 * z : 1, 0);
    this.camera.updateProjectionMatrix();
    if (horizon.parent !== this.scene) this.scene.add(horizon);
    horizon.update(this.camera, this.time, night);
    this.fog.color.setHex(night ? 0x29385d : 0xffcf98);
    this.floor.color.setHex(night ? 0x7887be : 0xe9c4a9);
    this.sun.color.setHex(night ? 0xa0bdff : 0xffe6bd);
    this.sun.intensity = night ? 1.25 : 3.3;
    this.fill.intensity = night ? 0.5 : 0.88;
    this.scene.environmentIntensity = night ? 0.14 : 0.32;
    this.time += dt;
    for (const [key, robot] of this.robots) {
      robot.visible = id === key;
      robot.rotation.y = (portrait ? -0.46 : -0.79) + 0.06 * Math.sin(this.time * 0.8);
    }
    this.drone.position.y = 1.68 + 0.068 * Math.sin(this.time * 2.4);
    this.drone.rotation.z = Math.sin(this.time * 1.85) * 0.085;
    this.scrap.forEach((item, i) => {
      const a = this.time * 0.51 + i * 2 * Math.PI / this.scrap.length;
      item.position.set(1.26 * Math.cos(a), 0.87 + Math.sin(a * 2) * 0.14 - 0.5 * Math.sin(a), Math.sin(a) * 1.2);
      item.rotation.set(0.4 + a, a * 3, 0.2 + a);
    });
    renderer.info.reset();
    renderer.render(this.scene, this.camera);
  }
}
