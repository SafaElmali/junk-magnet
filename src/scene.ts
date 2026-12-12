import type { PartnerState } from "./coop-session";
import * as THREE from "three";
import { ChaseCamera } from "./chase";
import { Horizon } from "./skyline";
import { groundCover } from "./yard-models";
import { ContactShadows, TreadEffects } from "./ground-fx";
import { Depot } from "./depot";
import { RobotRig } from "./robot-rig";
import { ExpansionView } from "./expansion-view";
import { LightningView } from "./lightning-view";
import { ArsenalView } from "./arsenal-view";
import { ELITE } from "./arsenal";
import { DroneView } from "./drone-view";
import { createTurretTemplate } from "./turret-view";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { SSAOPass } from "three/addons/postprocessing/SSAOPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import {
  type State,
  type Vec,
  type GameEvent,
  orbitPosition,
  MAX_SCRAP,
  ENTITY_LIMITS,
} from "./simulation";

import { CHUNK_SIZE, getChunkProps, isLandmark, type YardProp } from "./world";
import {
  getGraphicsQuality,
  graphicsProfile,
  type GraphicsQuality,
} from "./graphics";
import { FINAL_BOSS } from "./encounters";
import type { StageId } from "./progression";

/**
 * Stage lighting. The Night Shift turns the sun into cool moonlight, so shadows keep their
 * single caster on every preset; the warm lamp around the robot never casts shadows.
 */
const LOOKS: Record<
  StageId,
  {
    background: number;
    fog: [near: number, far: number];
    sky: number;
    ground: number;
    fill: number;
    sun: number;
    sunIntensity: number;
    environment: number;
    exposure: number;
    floor: number;
    lamp: number;
    xpGlow: [color: number, intensity: number];
    markings: number;
  }
> = {
  yard: {
    background: 0xffcd98,
    fog: [10, 84],
    sky: 0xf5f8ed,
    ground: 0x806247,
    fill: 0.76,
    sun: 0xffe0ae,
    sunIntensity: 3.65,
    environment: 0.27,
    exposure: 1,
    floor: 0xe9c4a9,
    lamp: 0,
    xpGlow: [0x0068f1, 0.85],
    markings: 1,
  },
  night: {
    background: 0x263555,
    fog: [11, 76],
    sky: 0x6a82bb,
    ground: 0x111a29,
    fill: 0.8,
    sun: 0xa7bfff,
    sunIntensity: 1.05,
    environment: 0.12,
    exposure: 1,
    floor: 0x7589c2,
    lamp: 48,
    xpGlow: [0x2d9cf0, 1.3],
    markings: 0.4,
  },
};

const base = import.meta.env.BASE_URL;
const C = {
  ink: 0x173342,
  cream: 0xfff4d8,
  teal: 0x459b9c,
  rust: 0x8c4e36,
  steel: 0xa2aca6,
};
const mat = (color: number, roughness = 0.65, metalness = 0.05) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });
const models = new Map<string, THREE.Group>();
const tempV = new THREE.Vector3();
const PULSE_DURATION = 0.26;
const PULSE_SEGMENTS = 16;
function prepare(group: THREE.Object3D) {
  group.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return group;
}
function instance(name: string, x = 0, y = 0, z = 0, scale = 1) {
  const o = models.get(name)!.clone(true);
  o.position.set(x, y, z);
  o.scale.setScalar(scale);
  prepare(o);
  return o;
}
function labelTexture(text: string, width = 512, height = 256) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext("2d")!;
  c.fillStyle = "#fff0cf";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = '800 64px "Barlow Condensed"';
  const lines = text.split("\n");
  lines.forEach((line, i) =>
    c.fillText(line, width / 2, height / 2 + (i - (lines.length - 1) / 2) * 68),
  );
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export class YardScene {
  composer?: EffectComposer;
  ao?: SSAOPass;
  private frames = 0;
  renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  camera = new ChaseCamera();
  private horizon = new Horizon();
  private cover = groundCover();
  private shadows = new ContactShadows(this.scene);
  private tracks = new TreadEffects(this.scene);
  private depot!: Depot;
  private drone = new DroneView(this.scene);
  private partnerDrone = new DroneView(this.scene);
  private droneVisible = false;
  private partnerDroneVisible = false;
  robot!: THREE.Group;
  private expansion?: ExpansionView;
  floor!: THREE.Mesh;
  sun!: THREE.DirectionalLight;
  private fill!: THREE.HemisphereLight;
  /** Created on the first Night Shift; hidden lights leave day shaders untouched. */
  private lamp?: THREE.PointLight;
  stage: StageId = "yard";
  private dimmed: { material: THREE.Material; opacity: number }[] = [];
  enemyBatches: THREE.InstancedMesh[] = [];
  bossBatches: Record<"boss" | "miniboss", THREE.InstancedMesh[]> = {
    boss: [],
    miniboss: [],
  };
  /** The Scrap Colossus: the Titan mesh with its own recolored materials. */
  finalBatches: THREE.InstancedMesh[] = [];
  private colossusHeat?: THREE.MeshStandardMaterial;
  private seenRevives = 0;
  private reviveUntil = -Infinity;
  pickupBatches: THREE.InstancedMesh[][] = [];
  shotBatches: THREE.InstancedMesh[][] = [];
  renderedEnemies = 0;
  transform = new THREE.Object3D();
  instanceColor = new THREE.Color();
  orbit: THREE.Group[] = [];
  fx: {
    o: THREE.Object3D;
    vx: number;
    vy: number;
    vz: number;
    life: number;
    max: number;
  }[] = [];
  ring!: THREE.Mesh;
  quality: GraphicsQuality = getGraphicsQuality();
  private partnerRoot?: THREE.Group;
  private partnerVariants = new Map<string, THREE.Group>();
  private partnerRigs = new Map<string, RobotRig>();
  private partnerOrbit: THREE.Group[] = [];
  private partnerFill?: THREE.Mesh;
  private partnerMarker?: THREE.Mesh;
  private partnerBadge?: THREE.Sprite;
  private partnerMaterials: {
    material: THREE.MeshStandardMaterial;
    emissive: THREE.Color;
    intensity: number;
  }[] = [];
  renderPartner(p: PartnerState | null, dt: number) {
    if (!p) {
      this.partnerDrone.clear();
      this.partnerDroneVisible = false;
      if (this.partnerRoot) this.partnerRoot.visible = false;
      if (this.partnerMarker) this.partnerMarker.visible = false;
      if (this.partnerBadge) this.partnerBadge.visible = false;
      for (const o of this.partnerOrbit) o.visible = false;
      return;
    }
    if (!this.partnerRoot) {
      this.partnerRoot = new THREE.Group();
      this.partnerRoot.name = "coop-teammate";
      for (const id of ["scrap", "scout", "volt", "magna"]) {
        const model = instance(id === "scrap" ? "robot" : `robot-${id}`);
        this.partnerRigs.set(id, new RobotRig(model));
        const materials = new Map<THREE.Material, THREE.Material>();
        model.traverse((o) => {
          if (!(o instanceof THREE.Mesh)) return;
          const clone = (m: THREE.Material) => {
            let copy = materials.get(m);
            if (!copy) {
              copy = m.clone();
              materials.set(m, copy);
              if (copy instanceof THREE.MeshStandardMaterial)
                this.partnerMaterials.push({
                  material: copy,
                  emissive: copy.emissive.clone(),
                  intensity: copy.emissiveIntensity,
                });
            }
            return copy;
          };
          o.material = Array.isArray(o.material)
            ? o.material.map(clone)
            : clone(o.material);
        });
        this.partnerVariants.set(id, model);
        this.partnerRoot.add(model);
      }
      this.scene.add(this.partnerRoot);
      this.partnerMarker = new THREE.Mesh(
        new THREE.RingGeometry(0.75, 0.8, 48),
        new THREE.MeshBasicMaterial({
          color: 0xa3eeb9,
          side: THREE.DoubleSide,
        }),
      );
      this.partnerMarker.rotation.x = -Math.PI / 2;
      this.scene.add(this.partnerMarker);
      const badge = document.createElement("canvas");
      badge.width = 128;
      badge.height = 64;
      const ctx = badge.getContext("2d")!;
      ctx.fillStyle = "#163a40";
      ctx.fillRect(0, 0, 128, 64);
      ctx.fillStyle = "#b5f5c9";
      ctx.font = "bold 40px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("2P", 64, 45);
      this.partnerBadge = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: new THREE.CanvasTexture(badge),
          depthTest: false,
        }),
      );
      this.partnerBadge.scale.set(1, 0.5, 1);
      this.scene.add(this.partnerBadge);
      this.partnerFill = new THREE.Mesh(
        new THREE.PlaneGeometry(0.95, 0.09),
        new THREE.MeshBasicMaterial({ color: 0xa3eeb9, depthTest: false }),
      );
      this.partnerBadge.add(this.partnerFill);
      this.partnerFill.position.y = -0.65;
      for (let i = 0; i < MAX_SCRAP; i++) {
        const o = instance(
          ["scrap-saw", "scrap-bolt", "scrap-nut"][i % 3],
          0,
          0.7,
          0,
          i % 3 === 0 ? 0.85 : 1.25,
        );
        this.partnerOrbit.push(o);
        this.scene.add(o);
      }
      this.partnerRoot.position.set(p.player.x, 0, p.player.z);
    }
    this.partnerDroneVisible = p.hp > 0;
    if (this.partnerDroneVisible) this.partnerDrone.update({ drone: p.drone, time: p.time }, this.reduced);
    else this.partnerDrone.clear();
    const root = this.partnerRoot;
    if (!root.visible) root.position.set(p.player.x, 0, p.player.z);
    root.visible = true;
    root.position.lerp(
      new THREE.Vector3(p.player.x, 0, p.player.z),
      Math.min(1, dt * 24),
    );
    const facing = Math.atan2(p.facing.x, p.facing.z);
    root.rotation.y +=
      Math.atan2(
        Math.sin(facing - root.rotation.y),
        Math.cos(facing - root.rotation.y),
      ) * Math.min(1, dt * 14);
    root.rotation.z = p.hp <= 0 ? -Math.PI / 2 : 0;
    for (const [id, model] of this.partnerVariants)
      model.visible = id === p.config.robotId;
    this.partnerRigs
      .get(p.config.robotId)
      ?.update(
        root.position.x,
        root.position.z,
        root.rotation.y,
        dt,
        this.reduced,
      );
    for (const { material, emissive, intensity } of this.partnerMaterials) {
      material.emissive.copy(emissive);
      material.emissiveIntensity = intensity;
      if (p.immunity > 0.55 && p.immunity < 0.86) {
        material.emissive.setHex(0xff4b32);
        material.emissiveIntensity = 0.7;
      }
    }
    this.partnerMarker!.visible = true;
    this.partnerMarker!.position.set(root.position.x, 0.05, root.position.z);
    (this.partnerMarker!.material as THREE.MeshBasicMaterial).color.setHex(
      p.hp <= 0 ? 0xf2bb55 : 0xa3eeb9,
    );
    this.partnerMarker!.scale.setScalar(p.hp <= 0 ? 1.5 + p.revive / 3 : 1);
    this.partnerBadge!.visible = true;
    this.partnerBadge!.position.set(root.position.x, 2.2, root.position.z);
    this.partnerFill!.scale.x = Math.max(0.001, p.hp / 100);
    for (let i = 0; i < this.partnerOrbit.length; i++) {
      const o = this.partnerOrbit[i];
      o.visible = p.hp > 0 && i < p.scrap;
      if (o.visible) {
        const at = orbitPosition(p, i);
        o.position.set(at.x, 0.7, at.z);
        o.rotation.y = p.time * 4 + i;
      }
    }
  }
  private robotModels = new Map<State["config"]["robotId"], THREE.Group>();
  private robotRigs = new Map<State["config"]["robotId"], RobotRig>();
  private hurtAt = -Infinity;
  private hurtDirection = new THREE.Vector2(0, -1);
  private hurtStrength = 0;
  private hurtRecoil = 0;
  private robotMaterials: {
    material: THREE.MeshStandardMaterial;
    color: THREE.Color;
    emissive: THREE.Color;
    intensity: number;
  }[] = [];
  private hurtRed = new THREE.Color(0xff3b24);
  private hurtWhite = new THREE.Color(0xfff4d8);
  pulse!: THREE.Group;
  private pulseBeam!: THREE.InstancedMesh<
    THREE.BufferGeometry,
    THREE.MeshBasicMaterial
  >;
  private pulseCore!: THREE.InstancedMesh<
    THREE.BufferGeometry,
    THREE.MeshBasicMaterial
  >;
  private pulseHead!: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private pulseRing!: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private pulsePoints = Array.from(
    { length: PULSE_SEGMENTS + 1 },
    () => new THREE.Vector3(),
  );
  private pulseStart = new THREE.Vector3();
  private pulseEnd = new THREE.Vector3();
  private beamDirection = new THREE.Vector3();
  private beamUp = new THREE.Vector3(0, 1, 0);
  private shotTrails!: THREE.InstancedMesh;
  private shotHeads!: THREE.InstancedMesh;
  private impactBatch!: THREE.InstancedMesh;
  private impacts: { x: number; z: number; life: number }[] = [];
  private barrelAppearances: { x: number; z: number; color: number }[] = [];
  pulseLife = 0;
  clock = 0;
  chunkKey = "";
  private tireStacks: YardProp[] = [];
  private structures: YardProp[] = [];
  private tireBatches: THREE.InstancedMesh[] = [];
  salvageBatch!: THREE.InstancedMesh;
  salvageRims!: THREE.InstancedMesh;
  private drumStripe!: THREE.InstancedMesh;
  markingBatch!: THREE.InstancedMesh;
  turretTemplate!: THREE.Group;
  turretModels = new Map<number, THREE.Group>();
  abilityFx: {
    o: THREE.Object3D;
    life: number;
    max: number;
    radius: number;
    dispose: boolean;
  }[] = [];
  burstGeometry = new THREE.RingGeometry(0.94, 1, 48);
  burstMaterial = new THREE.MeshBasicMaterial({
    color: 0x71efe0,
    transparent: true,
    opacity: 0.7,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  private lightning = new LightningView(this.scene);
  private arsenal = new ArsenalView(this.scene);
  private eliteRing = new THREE.MeshBasicMaterial({
    color: 0xffc444,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
    depthWrite: false,
    toneMapped: false,
  });
  private slagRing = new THREE.MeshBasicMaterial({
    color: 0xff7a26,
    transparent: true,
    opacity: 0.75,
    side: THREE.DoubleSide,
    depthWrite: false,
    toneMapped: false,
  });
  particles = new THREE.IcosahedronGeometry(0.065, 0);
  sparkMat = new THREE.MeshBasicMaterial({ color: 0xffdc6a, toneMapped: false });
  xpMat = new THREE.MeshStandardMaterial({
    color: 0x248fc6,
    metalness: 0.3,
    roughness: 0.3,
    emissive: 0x0169bd,
    emissiveIntensity: 0.15,
  });
  frustum = new THREE.Frustum();
  projection = new THREE.Matrix4();
  cullSphere = new THREE.Sphere();
  raycaster = new THREE.Raycaster();
  floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  reduced = false;
  mobile = window.matchMedia("(pointer: coarse)").matches;
  constructor(public host: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    this.renderer.info.autoReset = false;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    this.reduced = motionQuery.matches;
    motionQuery.addEventListener("change", (e) => {
      this.reduced = e.matches;
    });
    this.renderer.setPixelRatio(
      graphicsProfile(this.quality, window.devicePixelRatio).pixelRatio,
    );
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.domElement.setAttribute(
      "aria-label",
      "Junk Magnet 3D scrapyard. Move with WASD, arrow keys, or touch. Attacks are automatic.",
    );
    host.prepend(this.renderer.domElement);
    this.scene.background = new THREE.Color(0xdcb394);
    this.scene.fog = new THREE.Fog(0xdcb394, 58, 90);
    this.scene.add(this.cover, this.horizon);
    this.fill = new THREE.HemisphereLight(0xf5f8ed, 0x806247, 0.85);
    this.scene.add(this.fill);
    this.sun = new THREE.DirectionalLight(0xffe0ae, 3.1);
    this.sun.position.set(-12, 22, -8);
    this.sun.castShadow = true;
    Object.assign(this.sun.shadow.camera, {
      left: -24,
      right: 24,
      top: 24,
      bottom: -24,
      near: 1,
      far: 65,
    });
    const shadowSize = graphicsProfile(this.quality).shadowMapSize;
    this.sun.shadow.mapSize.set(shadowSize, shadowSize);
    this.sun.shadow.bias = -0.0003;
    this.sun.shadow.normalBias = 0.03;
    this.sun.shadow.radius = 1.6;
    this.scene.add(this.sun, this.sun.target);
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const env = new RoomEnvironment();
    this.scene.environment = pmrem.fromScene(env, 0.04).texture;
    this.scene.environmentIntensity = 0.32;
    env.dispose();
    pmrem.dispose();
    this.setQuality(this.quality);
  }
  setQuality(quality: GraphicsQuality) {
    this.quality = quality;
    const profile = graphicsProfile(quality, window.devicePixelRatio);
    this.renderer.setPixelRatio(profile.pixelRatio);
    if (this.sun.shadow.mapSize.x !== profile.shadowMapSize) {
      this.sun.shadow.map?.dispose();
      this.sun.shadow.map = null;
      this.sun.shadow.mapSize.set(profile.shadowMapSize, profile.shadowMapSize);
      this.sun.shadow.needsUpdate = true;
    }
    if (profile.ambientOcclusion && !this.composer) {
      const target = new THREE.WebGLRenderTarget(1, 1, {
        type: THREE.HalfFloatType,
        samples: profile.samples,
      });
      this.composer = new EffectComposer(this.renderer, target);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.ao = new SSAOPass(this.scene, this.camera, 1, 1, 16);
      this.ao.kernelRadius = 0.85;
      this.ao.minDistance = 0.001;
      this.ao.maxDistance = 0.035;
      this.composer.addPass(this.ao);
      this.composer.addPass(new OutputPass());
    }
    if (!profile.ambientOcclusion && this.composer) {
      for (const pass of this.composer.passes) pass.dispose();
      // SSAOPass.dispose in this Three.js version leaves these owned resources alive.
      this.ao?.ssaoMaterial.dispose();
      this.ao?.noiseTexture.dispose();
      this.composer.dispose();
      this.composer = undefined;
      this.ao = undefined;
    }
    this.composer?.setPixelRatio(profile.pixelRatio);
    this.resize();
  }
  /** Relights the same yard for a stage; render() calls it when the run's stage changes. */
  setStage(stage: StageId) {
    const look = LOOKS[stage] ?? LOOKS.yard;
    this.stage = stage;
    (this.scene.background as THREE.Color).setHex(look.background);
    const fog = this.scene.fog as THREE.Fog;
    fog.color.setHex(look.background);
    [fog.near, fog.far] = look.fog;
    this.fill.color.setHex(look.sky);
    this.fill.groundColor.setHex(look.ground);
    this.fill.intensity = look.fill;
    this.sun.color.setHex(look.sun);
    this.sun.intensity = look.sunIntensity;
    this.scene.environmentIntensity = look.environment;
    this.renderer.toneMappingExposure = look.exposure;
    (this.floor?.material as THREE.MeshStandardMaterial | undefined)?.color.setHex(look.floor);
    this.xpMat.emissive.setHex(look.xpGlow[0]);
    this.xpMat.emissiveIntensity = look.xpGlow[1];
    // Unlit floor paint would glow at night; keep it a faint mark.
    for (const { material, opacity } of this.dimmed)
      material.opacity = opacity * look.markings;
    if (look.lamp) {
      this.lamp ??= new THREE.PointLight(0xffb86b, look.lamp, 13, 2);
      this.lamp.intensity = look.lamp;
      this.lamp.castShadow = false;
      if (!this.lamp.parent) this.scene.add(this.lamp);
      this.lamp.visible = true;
    } else if (this.lamp) this.lamp.visible = false;
  }

  async load(onProgress: (n: number) => void) {
    const names = [
      "robot",
      "robot-scout",
      "helper-drone",
      "robot-volt",
      "robot-magna",
      "discovery-chest",
      "discovery-repair",
      "discovery-salvage",
      "enemy-can",
      "enemy-charger-kit",
      "enemy-spitter-kit",
      "enemy-warden-kit",
      "enemy-boss",
      "enemy-miniboss",
      "container",
      "tire",
      "cone",
      "scrap-saw",
      "scrap-bolt",
      "scrap-nut",
    ];
    let done = 0;
    const loader = new GLTFLoader();
    // Only the CrazyGames build ships Draco-compressed models (scripts/build-crazygames.mjs).
    const draco =
      import.meta.env.MODE === "crazygames"
        ? new DRACOLoader()
            .setDecoderPath(`${base}draco/`)
            .setDecoderConfig({ type: "wasm" })
        : undefined;
    if (draco) loader.setDRACOLoader(draco);
    await Promise.all(
      names.map(async (name) => {
        const g = await loader.loadAsync(`${base}models/${name}.glb`);
        models.set(name, g.scene);
        onProgress(++done / (names.length + 1));
      }),
    );
    draco?.dispose();
    this.drone.setModel(models.get("helper-drone")!);
    this.partnerDrone.setModel(models.get("helper-drone")!);
    const texture = await new THREE.TextureLoader().loadAsync(
      `${base}textures/yard-concrete.png`,
    );
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(11, 11);
    texture.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    this.floor = new THREE.Mesh(
      new THREE.PlaneGeometry(220, 220),
      new THREE.MeshStandardMaterial({
        map: texture,
        color: 0xe9c4a9,
        roughness: 1,
        metalness: 0,
      }),
    );
    this.floor.rotation.x = -Math.PI / 2;
    this.floor.receiveShadow = true;
    this.scene.add(this.floor);
    this.depot = new Depot(this.scene, this.floor, instance);
    this.setStage("yard");
    onProgress(1);
    if (this.mobile) this.mobileModels();
    this.environment();
    this.enemyBatches = this.modelBatches(
      this.mobile ? "enemy-mobile" : "enemy-can",
      ENTITY_LIMITS.enemies,
    );
    for (const kind of ["boss", "miniboss"] as const)
      this.bossBatches[kind] = this.modelBatches(
        `enemy-${kind}`,
        ENTITY_LIMITS.enemies,
      );
    this.finalBatches = this.colossusBatches();
    this.pickupBatches = [
      this.modelBatches(
        this.mobile ? "bolt-mobile" : "scrap-bolt",
        ENTITY_LIMITS.pickups,
      ),
      this.modelBatches(
        this.mobile ? "gem-mobile" : "scrap-nut",
        ENTITY_LIMITS.pickups,
        this.xpMat,
      ),
    ];
    this.shotBatches = ["scrap-saw", "scrap-bolt", "scrap-nut"].map((name) =>
      this.modelBatches(name, ENTITY_LIMITS.shots * 2),
    );
    this.robot = new THREE.Group();
    for (const id of ["scrap", "scout", "volt", "magna"] as const) {
      const model = instance(id === "scrap" ? "robot" : `robot-${id}`);
      model.name = `robot-${id}`;
      model.visible = id === "scrap";
      this.robotModels.set(id, model);
      this.robotRigs.set(id, new RobotRig(model));
      this.robot.add(model);
    }
    // GLTF clones normally share materials: isolate the robot before tinting hits.
    const isolated = new Map<THREE.Material, THREE.Material>();
    this.robot.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const clone = (source: THREE.Material) => {
        let material = isolated.get(source);
        if (!material) {
          material = source.clone();
          isolated.set(source, material);
          if (material instanceof THREE.MeshStandardMaterial) {
            this.robotMaterials.push({
              material,
              color: material.color.clone(),
              emissive: material.emissive.clone(),
              intensity: material.emissiveIntensity,
            });
          }
        }
        return material;
      };
      object.material = Array.isArray(object.material)
        ? object.material.map(clone)
        : clone(object.material);
    });
    this.scene.add(this.robot);
    for (let i = 0; i < MAX_SCRAP; i++) {
      const o = instance(
        ["scrap-saw", "scrap-bolt", "scrap-nut"][i % 3],
        0,
        0.7,
        0,
        i % 3 === 0 ? 0.85 : 1.25,
      );
      this.orbit.push(o);
      this.scene.add(o);
    }
    this.ring = new THREE.Mesh(
      new THREE.RingGeometry(1.82, 1.86, 96),
      new THREE.MeshBasicMaterial({
        color: 0x7cd9d0,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    this.ring.rotation.x = -Math.PI / 2;
    this.ring.position.y = 0.045;
    this.scene.add(this.ring);
    // Actual mesh widths stay readable on Retina and mobile WebGL alike.
    const beamGeometry = new THREE.CylinderGeometry(1, 1, 1, 8);
    const magnetic = new THREE.MeshBasicMaterial({
      color: 0x10ded0,
      toneMapped: false,
    });
    const hot = new THREE.MeshBasicMaterial({
      color: 0xffde72,
      toneMapped: false,
    });
    this.pulse = new THREE.Group();
    const pulseMaterial = (color: number, opacity: number) =>
      new THREE.MeshBasicMaterial({
        color,
        opacity,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      });
    this.pulseBeam = new THREE.InstancedMesh(
      beamGeometry,
      pulseMaterial(0x39cbbb, 0.28),
      PULSE_SEGMENTS,
    );
    this.pulseCore = new THREE.InstancedMesh(
      beamGeometry,
      pulseMaterial(0xcaffdf, 1),
      PULSE_SEGMENTS,
    );
    for (const mesh of [this.pulseBeam, this.pulseCore]) {
      mesh.frustumCulled = false;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    }
    this.pulseBeam.renderOrder = 11;
    this.pulseCore.renderOrder = 12;
    this.pulseHead = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.18, 1),
      pulseMaterial(0xfff0b0, 1),
    );
    this.pulseRing = new THREE.Mesh(
      new THREE.RingGeometry(0.86, 1, 32),
      pulseMaterial(0xffd56d, 0.8),
    );
    this.pulseRing.material.side = THREE.DoubleSide;
    this.pulse.add(
      this.pulseBeam,
      this.pulseCore,
      this.pulseHead,
      this.pulseRing,
    );
    this.pulse.visible = false;
    this.scene.add(this.pulse);
    this.shotTrails = new THREE.InstancedMesh(
      beamGeometry,
      magnetic,
      ENTITY_LIMITS.shots * 2,
    );
    this.shotHeads = new THREE.InstancedMesh(
      new THREE.IcosahedronGeometry(0.13, 0),
      hot,
      ENTITY_LIMITS.shots * 2,
    );
    this.impactBatch = new THREE.InstancedMesh(
      new THREE.RingGeometry(0.7, 1, 16),
      hot,
      24,
    );
    for (const batch of [this.shotTrails, this.shotHeads, this.impactBatch]) {
      batch.count = 0;
      batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      batch.frustumCulled = false;
      this.scene.add(batch);
    }
  }
  private mobileModels() {
    // Small screens keep the same silhouettes with inexpensive geometry.
    const steel = mat(C.steel, 0.5, 0.45);
    steel.name = "Brushed steel";
    const dark = mat(0x414746),
      ink = mat(C.ink),
      rubber = mat(0x303b36),
      rust = mat(0x9f572d),
      eye = new THREE.MeshStandardMaterial({
        color: 0xff8c29,
        emissive: 0xff4108,
        emissiveIntensity: 1.5,
      });
    const add = (
      group: THREE.Group,
      geometry: THREE.BufferGeometry,
      material: THREE.Material,
      x: number,
      y: number,
      z: number,
    ) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      group.add(mesh);
      return mesh;
    };
    const can = new THREE.Group();
    add(
      can,
      new THREE.CylinderGeometry(0.31, 0.31, 0.62, 12),
      steel,
      0,
      0.59,
      0,
    );
    for (const y of [0.31, 0.38, 0.81]) {
      const rim = new THREE.TorusGeometry(0.313, 0.021, 3, 12);
      rim.rotateX(Math.PI / 2);
      add(can, rim, dark, 0, y, 0);
    }
    add(
      can,
      new THREE.CylinderGeometry(0.345, 0.345, 0.08, 12),
      dark,
      0,
      0.9,
      0,
    );
    add(
      can,
      new THREE.CylinderGeometry(0.285, 0.285, 0.025, 12),
      rust,
      0,
      0.946,
      0,
    );
    add(can, new THREE.BoxGeometry(0.48, 0.27, 0.14), ink, 0, 0.72, 0.282);
    for (const x of [-0.135, 0.135]) {
      const socket = new THREE.CylinderGeometry(0.104, 0.104, 0.085, 8);
      socket.rotateX(Math.PI / 2);
      add(can, socket, dark, x, 0.77, 0.355);
      const lens = add(
        can,
        new THREE.SphereGeometry(1, 8, 6),
        eye,
        x,
        0.785,
        0.408,
      );
      lens.scale.set(0.073, 0.066, 0.03);
      const brow = add(
        can,
        new THREE.BoxGeometry(0.205, 0.042, 0.085),
        steel,
        x,
        0.875,
        0.391,
      );
      brow.rotation.z = x < 0 ? -0.18 : 0.18;
    }
    for (const x of [-0.1, 0, 0.1])
      add(
        can,
        new THREE.BoxGeometry(0.043, 0.065, 0.025),
        steel,
        x,
        0.615,
        0.359,
      );
    add(can, new THREE.BoxGeometry(0.29, 0.28, 0.055), dark, 0, 0.61, -0.296);
    for (const y of [0.54, 0.61, 0.68])
      add(can, new THREE.BoxGeometry(0.21, 0.024, 0.015), rust, 0, y, -0.329);
    for (const x of [-0.25, 0.25]) {
      add(
        can,
        new THREE.CylinderGeometry(0.047, 0.047, 0.28, 6),
        dark,
        x,
        0.18,
        0,
      );
      add(can, new THREE.BoxGeometry(0.21, 0.13, 0.29), rubber, x, 0.065, 0.08);
      const shoulder = new THREE.CylinderGeometry(0.085, 0.085, 0.12, 8);
      shoulder.rotateZ(Math.PI / 2);
      add(can, shoulder, dark, x * 1.38, 0.63, 0);
      add(
        can,
        new THREE.BoxGeometry(0.085, 0.25, 0.13),
        steel,
        x * 1.66,
        0.49,
        0.04,
      );
      add(
        can,
        new THREE.BoxGeometry(0.19, 0.075, 0.12),
        dark,
        x * 1.66,
        0.36,
        0.08,
      );
      for (const dx of [-0.067, 0.067])
        add(
          can,
          new THREE.BoxGeometry(0.048, 0.14, 0.16),
          steel,
          x * 1.66 + dx,
          0.3,
          0.15,
        );
    }
    const tab = new THREE.TorusGeometry(0.086, 0.023, 3, 8);
    tab.rotateX(Math.PI / 2);
    add(can, tab, steel, 0, 0.974, -0.045);
    models.set("enemy-mobile", can);
    const gem = new THREE.Group();
    add(gem, new THREE.IcosahedronGeometry(0.23, 0), this.xpMat, 0, 0, 0);
    models.set("gem-mobile", gem);
    const bolt = new THREE.Group();
    add(bolt, new THREE.CylinderGeometry(0.072, 0.072, 0.6, 6), steel, 0, 0, 0);
    add(bolt, new THREE.CylinderGeometry(0.15, 0.15, 0.13, 6), dark, 0, 0.3, 0);
    models.set("bolt-mobile", bolt);
    const tire = new THREE.Group();
    for (const y of [0.13, 0.23, 0.33]) {
      const ring = new THREE.TorusGeometry(0.4, 0.135, 5, 16);
      ring.rotateX(Math.PI / 2);
      add(tire, ring, rubber, 0, y, 0);
    }
    for (let i = 0; i < 16; i++) {
      const angle = (i * Math.PI * 2) / 16;
      const tread = add(
        tire,
        new THREE.BoxGeometry(0.065, 0.25, 0.105),
        dark,
        Math.cos(angle) * 0.519,
        0.23,
        Math.sin(angle) * 0.519,
      );
      tread.rotation.y = -angle;
    }
    models.set("tire-mobile", tire);
  }
  private modelBatches(
    name: string,
    capacity: number,
    override?: THREE.Material,
  ) {
    const source = models.get(name)!;
    source.updateMatrixWorld(true);
    const parts = new Map<THREE.Material, THREE.BufferGeometry[]>();
    source.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || Array.isArray(o.material)) return;
      const geometry = o.geometry.index
        ? o.geometry.toNonIndexed()
        : o.geometry.clone();
      geometry.deleteAttribute("uv1");
      geometry.deleteAttribute("tangent");
      geometry.applyMatrix4(o.matrixWorld);
      const material = override ?? o.material;
      const group = parts.get(material) ?? [];
      group.push(geometry);
      parts.set(material, group);
    });
    return [...parts].map(([material, geometries]) => {
      const merged = mergeGeometries(geometries, false)!;
      geometries.forEach((geometry) => geometry.dispose());
      const batch = new THREE.InstancedMesh(merged, material, capacity);
      batch.count = 0;
      batch.castShadow = !override;
      batch.receiveShadow = true;
      batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.scene.add(batch);
      return batch;
    });
  }
  /** Oxblood armor, blackened steel and a white-hot furnace set the Colossus apart from the Titan. */
  private colossusBatches() {
    const colors: Record<string, number> = {
      "Boss ochre enamel": 0x9a2d22,
      "Boss graphite": 0x15171b,
      "Boss furnace vermilion": 0x4a1410,
      "Boss machined steel": 0x6b7278,
    };
    const batches = this.modelBatches("enemy-boss", 2);
    for (const batch of batches) {
      const material = (batch.material as THREE.MeshStandardMaterial).clone();
      if (Object.hasOwn(colors, material.name))
        material.color.setHex(colors[material.name]);
      if (material.name === "Boss furnace heat") {
        material.color.setHex(0xfff2c4);
        material.emissive.setHex(0xffc24d);
        this.colossusHeat = material;
      }
      batch.material = material;
    }
    return batches;
  }
  private finishBatch(batches: THREE.InstancedMesh[], count: number) {
    for (const batch of batches) {
      batch.count = count;
      batch.instanceMatrix.needsUpdate = true;
      if (batch.instanceColor) batch.instanceColor.needsUpdate = true;
      batch.computeBoundingSphere();
    }
  }
  environment() {
    this.tireBatches = this.modelBatches(this.mobile ? "tire-mobile" : "tire", 81);
    this.drumStripe = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.98, 0.99, 0.14, 12, 1, true),
      mat(0xf9c958, 0.8), 75,
    );
    this.drumStripe.receiveShadow = true;
    this.scene.add(this.drumStripe);
    this.salvageBatch = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.95, 1, 1, 12),
      mat(0xffffff, 0.7, 0.3),
      75,
    );
    this.salvageBatch.castShadow = this.salvageBatch.receiveShadow = true;
    this.scene.add(this.salvageBatch);
    const rimParts: THREE.BufferGeometry[] = [0.07, 0.5, 0.93].map((y) => {
      const geometry = new THREE.TorusGeometry(0.97, 0.035, 4, 12);
      geometry.rotateX(Math.PI / 2);
      geometry.translate(0, y - 0.5, 0);
      return geometry;
    });
    const cap = new THREE.CylinderGeometry(0.14, 0.14, 0.07, 8);
    cap.translate(0.58, 0.51, 0);
    rimParts.push(cap);
    const rimGeometry = mergeGeometries(rimParts);
    rimParts.forEach((g) => g.dispose());
    this.salvageRims = new THREE.InstancedMesh(
      rimGeometry!,
      mat(C.steel, 0.5, 0.45),
      75,
    );
    this.salvageRims.castShadow = true;
    this.scene.add(this.salvageRims);
    this.markingBatch = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(0.18, 2.3),
      new THREE.MeshBasicMaterial({
        color: 0xffe3a5,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      }),
      100,
    );
    this.scene.add(this.markingBatch);
    const label = new THREE.Mesh(
      new THREE.PlaneGeometry(4.8, 2.4),
      new THREE.MeshBasicMaterial({
        map: labelTexture("SORT / RECYCLE\nYARD 07"),
        transparent: true,
        opacity: 0.25,
        depthWrite: false,
      }),
    );
    label.rotation.x = -Math.PI / 2;
    label.position.set(-3, 0.012, 2);
    this.scene.add(label);
    for (const material of [
      this.markingBatch.material,
      label.material,
    ] as THREE.MeshBasicMaterial[])
      this.dimmed.push({ material, opacity: material.opacity });
    this.turretTemplate = createTurretTemplate();
    this.updateWorld(0, 0);
  }
  private updateWorld(x: number, z: number) {
    const cx = Math.floor((x + CHUNK_SIZE / 2) / CHUNK_SIZE);
    const cz = Math.floor((z + CHUNK_SIZE / 2) / CHUNK_SIZE);
    const key = `${cx},${cz}`;
    if (key === this.chunkKey) return;
    this.chunkKey = key;
    this.floor.position.set(cx * CHUNK_SIZE, 0, cz * CHUNK_SIZE);
    this.cover.position.copy(this.floor.position);
    const texture = (this.floor.material as THREE.MeshStandardMaterial).map!;
    texture.offset.set(cx, -cz);
    const transform = new THREE.Object3D();
    this.barrelAppearances = [];
    this.tireStacks = [];
    this.structures = [];
    let piles = 0,
      markings = 0;
    for (let dx = -1; dx <= 1; dx++)
      for (let dz = -1; dz <= 1; dz++) {
        for (const prop of getChunkProps(cx + dx, cz + dz)) {
          if (isLandmark(prop)) {
            this.structures.push(prop);
          } else if (prop.kind === "tires") {
            this.tireStacks.push(prop);
          } else {
            const height = 0.55 + prop.height * 0.25;
            transform.position.set(prop.x, height / 2, prop.z);
            transform.rotation.set(0, prop.rotation, 0);
            transform.scale.set(prop.radius, height, prop.radius);
            transform.updateMatrix();
            this.salvageBatch.setMatrixAt(piles, transform.matrix);
            this.salvageRims.setMatrixAt(piles, transform.matrix);
            this.drumStripe.setMatrixAt(piles, transform.matrix);
            this.salvageBatch.setColorAt(
              piles,
              new THREE.Color([C.teal, C.rust, C.steel][prop.colorIndex]),
            );
            this.barrelAppearances.push({
              x: prop.x,
              z: prop.z,
              color: [C.teal, C.rust, C.steel][prop.colorIndex],
            });
            piles++;
          }
        }
        for (let stripe = 0; stripe < 4; stripe++) {
          transform.position.set(
            (cx + dx) * CHUNK_SIZE - 3,
            0.018,
            (cz + dz) * CHUNK_SIZE - 6 + stripe * 4,
          );
          transform.rotation.set(-Math.PI / 2, 0, 0);
          transform.scale.setScalar(1);
          transform.updateMatrix();
          this.markingBatch.setMatrixAt(markings++, transform.matrix);
        }
      }
    this.finishBatch([this.salvageBatch, this.salvageRims, this.drumStripe], piles);
    this.markingBatch.count = markings;
    this.markingBatch.instanceMatrix.needsUpdate = true;
    this.markingBatch.computeBoundingSphere();
  }
  /** Cull stacks behind the camera. Lower the top tires when the view crosses a stack. */
  private drawTires(x: number, z: number) {
    const sin = Math.sin(this.camera.heading), cos = Math.cos(this.camera.heading);
    const tr = this.transform;
    let count = 0;
    for (const stack of this.tireStacks) {
      if (!this.visible(stack.x, stack.z, 2.6)) continue;
      const dx = stack.x - x, dz = stack.z - z;
      const ahead = dx * sin + dz * cos, side = Math.abs(dx * cos - dz * sin);
      const overlap = THREE.MathUtils.smoothstep(ahead, 0, 1.2)
        * (1 - THREE.MathUtils.smoothstep(ahead, 3, 5))
        * (1 - THREE.MathUtils.smoothstep(side, stack.radius, stack.radius + 0.85));
      const scale = stack.radius / 0.55;
      for (let i = 0; i < stack.height; i++) {
        const height = i * 0.4 * scale * (1 - overlap);
        tr.position.set(stack.x, height, stack.z);
        tr.rotation.set(0, stack.rotation + i * 0.6, 0);
        tr.scale.set(scale, scale * (1 - 0.5 * overlap), scale);
        tr.updateMatrix();
        for (const batch of this.tireBatches) batch.setMatrixAt(count, tr.matrix);
        count++;
        if (overlap === 1) break;
      }
    }
    this.finishBatch(this.tireBatches, count);
  }
  diagnostics() {
    return {
      frames: this.frames,
      previewRobot: this.horizon.parent === this.scene ? undefined : this.depot.visibleRobot,
      camera: {
        x: this.robot.position.x, z: this.robot.position.z,
        heading: this.camera.heading, tilt: this.camera.tilt, view: this.camera.currentView.name,
      },
      chunks: 9,
      drones: { local: this.droneVisible, partner: this.partnerDroneVisible },
      renderedEnemies: this.renderedEnemies,
      fx:
        this.fx.length +
        this.abilityFx.length +
        this.impacts.length +
        this.lightning.diagnostics().arcs,
      attackFx: {
        lightning: this.lightning.diagnostics(),
        pulseVisible: this.pulse?.visible ?? false,
        pulseLife: this.pulseLife,
        pulseWidth: 0.15,
        shotTrails: this.shotTrails?.count ?? 0,
        impacts: this.impacts.length,
        impactLimit: 24,
        arsenal: this.arsenal.diagnostics(),
      },
      barrels: this.barrelAppearances.map((prop) => ({ ...prop })),
      geometries: this.renderer.info.memory.geometries,
      textures: this.renderer.info.memory.textures,
      graphics: {
        quality: this.quality,
        pixelRatio: this.renderer.getPixelRatio(),
        width: this.renderer.domElement.width,
        height: this.renderer.domElement.height,
        postProcessing: graphicsProfile(this.quality).ambientOcclusion,
        shadowMapSize: this.sun.shadow.mapSize.x,
      },
      robotHurt: { strength: this.hurtStrength, recoil: this.hurtRecoil },
    };
  }
  resize() {
    const w = this.host.clientWidth,
      h = this.host.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h);
    this.camera.resize(w / h);
    this.composer?.setSize(w, h);
  }
  pointer(x: number, y: number): Vec | null {
    const r = this.renderer.domElement.getBoundingClientRect();
    this.raycaster.setFromCamera(
      new THREE.Vector2(
        ((x - r.left) / r.width) * 2 - 1,
        (-(y - r.top) / r.height) * 2 + 1,
      ),
      this.camera,
    );
    const hit = this.raycaster.ray.intersectPlane(this.floorPlane, tempV);
    return hit ? { x: hit.x, z: hit.z } : null;
  }
  events(events: GameEvent[], s: State) {
    for (const ev of events) {
      if (ev.kind === "hurt") {
        this.hurtAt = s.time;
        const nearest = s.enemies.reduce<
          (typeof s.enemies)[number] | undefined
        >(
          (best, enemy) =>
            !best ||
            Math.hypot(enemy.x - s.player.x, enemy.z - s.player.z) <
              Math.hypot(best.x - s.player.x, best.z - s.player.z)
              ? enemy
              : best,
          undefined,
        );
        this.hurtDirection
          .set(
            nearest ? s.player.x - nearest.x : -s.facing.x,
            nearest ? s.player.z - nearest.z : -s.facing.z,
          )
          .normalize();
      }
      if (ev.kind === "lightning") {
        this.lightning.strike(ev, s.player);
        continue;
      }
      if (ev.kind === "burst" && this.abilityFx.length < 40) {
        const ring = new THREE.Mesh(this.burstGeometry, this.burstMaterial);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(ev.x, 0.08, ev.z);
        this.scene.add(ring);
        this.abilityFx.push({
          o: ring,
          life: 0.38,
          max: 0.38,
          radius: ev.radius ?? 3,
          dispose: false,
        });
        continue;
      }
      if (ev.kind === "pulse") {
        this.pulseStart.set(
          ev.fromX ?? s.player.x,
          0.75,
          ev.fromZ ?? s.player.z,
        );
        this.pulseEnd.set(ev.x, 1.15, ev.z);
        // Bow the magnetic filament away from the direct aim line. Keep the
        // curve fixed for the strike so it stays still when gameplay pauses.
        const dx = this.pulseEnd.x - this.pulseStart.x;
        const dz = this.pulseEnd.z - this.pulseStart.z;
        const distance = Math.hypot(dx, dz);
        const bend = Math.min(0.42, distance * 0.18);
        for (let i = 0; i <= PULSE_SEGMENTS; i++) {
          const t = i / PULSE_SEGMENTS;
          const bow = Math.sin(t * Math.PI) * bend;
          this.pulsePoints[i].copy(this.pulseStart).lerp(this.pulseEnd, t);
          this.pulsePoints[i].x -= (dz / (distance || 1)) * bow;
          this.pulsePoints[i].z += (dx / (distance || 1)) * bow;
          this.pulsePoints[i].y += bow * 0.65;
        }
        this.pulseLife = PULSE_DURATION;
        this.pulse.visible = true;
      }
      if (ev.kind === "hit" && this.impacts.length < 24)
        this.impacts.push({ x: ev.x, z: ev.z, life: 0.26 });
      // Slag impacts and elite kills flash a coloured ring; the hook itself shows a throw.
      if ((ev.kind === "slag" || (ev.kind === "kill" && ev.elite)) && this.abilityFx.length < 40) {
        const ring = new THREE.Mesh(this.burstGeometry, ev.kind === "slag" ? this.slagRing : this.eliteRing);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(ev.x, 0.09, ev.z);
        this.scene.add(ring);
        const radius = ev.kind === "slag" ? (ev.radius ?? 1.2) : 1.7;
        this.abilityFx.push({ o: ring, life: 0.34, max: 0.34, radius, dispose: false });
      }
      if (ev.kind === "collect" || ev.kind === "turret" || ev.kind === "harpoon") continue;
      const count =
        ev.kind === "kill"
          ? ev.elite
            ? 24
            : 12
          : ev.kind === "launch"
            ? 10
            : ev.kind === "slag"
              ? 8
              : 4;
      for (let i = 0; i < count && this.fx.length < 160; i++) {
        const o = new THREE.Mesh(this.particles, this.sparkMat);
        o.position.set(ev.x, 0.5, ev.z);
        this.scene.add(o);
        const a = i * 2.4 + this.clock;
        this.fx.push({
          o,
          vx: Math.cos(a) * 2,
          vy: 1.6 + (i % 3) * 0.7,
          vz: Math.sin(a) * 2,
          life: 0.35 + (i % 4) * 0.08,
          max: 0.6,
        });
      }
    }
  }
  private visible(x: number, z: number, radius: number) {
    this.cullSphere.center.set(x, 0.75, z);
    this.cullSphere.radius = radius;
    return this.frustum.intersectsSphere(this.cullSphere);
  }
  renderDepot(config: State["config"], dt: number) {
    this.depot.draw(this.renderer, this.horizon, config.robotId, config.stage, dt);
  }
  render(s: State, dt: number) {
    this.clock += dt;
    if (!this.robot) return;
    this.frames++;
    if (this.horizon.parent !== this.scene) this.scene.add(this.horizon);
    const { x, z } = s.player;
    this.camera.follow(s, this.reduced, dt);
    this.horizon.update(this.camera, this.reduced ? 0 : s.time, s.config.stage === "night", s.player);
    this.projection.multiplyMatrices(
      this.camera.projectionMatrix,
      this.camera.matrixWorldInverse,
    );
    this.frustum.setFromProjectionMatrix(this.projection);
    this.sun.position.set(s.player.x - 16, 18, s.player.z - 7);
    this.sun.target.position.set(s.player.x, 0, s.player.z);
    const stage = s.config.stage ?? "yard";
    if (stage !== this.stage) this.setStage(stage);
    if (this.lamp?.visible) this.lamp.position.set(s.player.x, 3.4, s.player.z);
    this.updateWorld(x, z);
    this.drawTires(x, z);
    this.droneVisible = s.hp > 0 && s.phase !== "ready" && s.phase !== "lost";
    if (this.droneVisible) this.drone.update(s, this.reduced);
    else this.drone.clear();
    // The tracks stay planted; RobotRig bobs and rocks the body above them.
    this.robot.position.set(s.player.x, 0, s.player.z);
    const facing = Math.atan2(s.facing.x, s.facing.z);
    const diff = Math.atan2(
      Math.sin(facing - this.robot.rotation.y),
      Math.cos(facing - this.robot.rotation.y),
    );
    if (s.time <= dt) this.robot.rotation.y = facing;
    else this.robot.rotation.y += diff * Math.min(1, dt * 14);
    this.robot.visible = true;
    this.expansion ??= new ExpansionView(
      this.scene,
      {
        chest: models.get("discovery-chest")!,
        repair: models.get("discovery-repair")!,
        salvage: models.get("discovery-salvage")!,
      },
      {
        charger: models.get("enemy-charger-kit")!,
        spitter: models.get("enemy-spitter-kit")!,
        warden: models.get("enemy-warden-kit")!,
      },
    );
    this.expansion.update(s, this.reduced);
    for (const [id, model] of this.robotModels)
      model.visible = id === s.config.robotId;
    this.robotRigs
      .get(s.config.robotId)
      ?.update(s.player.x, s.player.z, this.robot.rotation.y, dt, this.reduced);
    this.renderRobotHurt(s.time);
    this.tracks.update(s, this.robot, this.reduced);
    this.shadows.mesh.count = 0;
    this.shadows.tracks(x, z, this.robot.rotation.y);
    for (const prop of this.structures) this.shadows.add(prop.x, prop.z, prop.radius * 3.38);
    for (const prop of this.tireStacks) this.shadows.add(prop.x, prop.z, 2.6);
    for (const prop of this.barrelAppearances) this.shadows.add(prop.x, prop.z, 2.6);
    for (const p of s.discovery.points) this.shadows.add(p.x, p.z, 2.3);
    if (s.hp <= 0) this.robot.rotation.z = -Math.PI / 2;
    for (let i = 0; i < this.orbit.length; i++) {
      const o = this.orbit[i];
      o.visible = i < s.scrap;
      if (o.visible) {
        const p = orbitPosition(s, i);
        o.position.set(p.x, 0.65 + Math.sin(s.time * 3 + i) * 0.1, p.z);
        o.rotation.set(i % 3 === 1 ? 0.7 : 0, s.time * 4 + i, 0.15);
      }
    }
    // A revive's protection glows gold, so it never reads as a fresh hit.
    const revives = s.stats?.revivesUsed ?? 0;
    if (revives > this.seenRevives) this.reviveUntil = s.time + s.immunity;
    this.seenRevives = revives;
    this.ring.visible = s.scrap > 0 || s.immunity > 0;
    (this.ring.material as THREE.MeshBasicMaterial).color.setHex(
      s.dash && s.time - s.dash.started < 0.46 ? 0x34ffff : s.immunity > 0
        ? s.time < this.reviveUntil
          ? 0xf2c14e
          : 0xe55235
        : 0x7cd9d0,
    );
    this.ring.position.set(s.player.x, 0.04, s.player.z);
    const orbitPoint = orbitPosition(s, 0);
    this.ring.scale.setScalar(
      Math.hypot(orbitPoint.x - s.player.x, orbitPoint.z - s.player.z) / 1.85,
    );
    this.renderedEnemies = 0;
    let regularCount = 0,
      finalCount = 0;
    const bossCounts = { boss: 0, miniboss: 0 };
    const transform = this.transform;
    for (let i = 0; i < s.enemies.length; i++) {
      const e = s.enemies[i];
      if (
        !this.visible(
          e.x,
          e.z,
          e.type === "boss"
            ? e.final
              ? 7
              : 5
            : e.type === "miniboss"
              ? 4
              : e.type === "brute"
                ? 2
                : 1.3,
        )
      )
        continue;
      this.shadows.add(e.x, e.z,
        e.type === "boss" || e.type === "miniboss" ? 3.6 : e.type === "brute" ? 2.2 : 1.46);
      transform.position.set(
        e.x,
        Math.abs(Math.sin(s.time * 8 + e.seed)) * 0.065,
        e.z,
      );
      transform.rotation.set(
        0,
        Math.atan2(s.player.x - e.x, s.player.z - e.z),
        Math.sin(s.time * 8 + e.seed) * 0.06,
      );
      const k =
        (e.hit > 0 ? 1 + Math.sin(e.hit * 20) * 0.08 : 1) *
        (e.elite ? ELITE.scale : 1);
      if (e.type === "boss" || e.type === "miniboss") {
        // Purpose-built silhouettes are authored at gameplay scale. Heavy tracks
        // stay planted; the crusher leans into its actual charge telegraph.
        const warning = s.encounters.warnings.find((w) => w.owner === e.id);
        const charge = warning
          ? 1 - Math.max(0, warning.remaining) / warning.duration
          : 0;
        transform.position.y = 0;
        // The Colossus leans into its charges like the crusher.
        transform.rotation.x =
          e.type === "miniboss" || (e.final && warning?.kind === "charge")
            ? charge * 0.1
            : 0;
        transform.rotation.z = 0;
        transform.scale.setScalar(k * (e.final ? FINAL_BOSS.scale : 1));
        transform.updateMatrix();
        this.instanceColor.setHex(e.hit > 0 ? 0xffd4ba : 0xffffff);
        const batches = e.final ? this.finalBatches : this.bossBatches[e.type];
        const index = e.final ? finalCount++ : bossCounts[e.type]++;
        for (const batch of batches) {
          batch.setMatrixAt(index, transform.matrix);
          batch.setColorAt(index, this.instanceColor);
        }
        this.renderedEnemies++;
        continue;
      }
      if (e.type === "charger")
        transform.scale.set(k * 0.9, k * 1.2, k * 1.3);
      else if (e.type === "warden")
        transform.scale.set(k * 1.4, k * 1.2, k * 1.4);
      else if (e.type === "brute")
        transform.scale.set(k * 1.85, k * 1.6, k * 1.85);
      else if (e.type === "runner")
        transform.scale.set(k * 0.85, k * 1.2, k * 0.85);
      else transform.scale.setScalar(k * 1.12);
      transform.updateMatrix();
      for (const batch of this.enemyBatches) {
        batch.setMatrixAt(regularCount, transform.matrix);
        const metal = /Brushed steel/i.test(
          (batch.material as THREE.Material).name,
        );
        // Elites wear rust-gold plating with warm trim, readable on every preset.
        this.instanceColor.setHex(
          e.elite
            ? metal
              ? 0xf5b13a
              : 0xffd49a
            : metal && e.type !== "can"
              ? e.type === "runner" || e.type === "charger"
                ? 0xff8a55
                : e.type === "warden"
                  ? 0x8b9dc5
                  : 0x62bec6
              : 0xffffff,
        );
        if (e.hit > 0.14 && !this.reduced) this.instanceColor.multiplyScalar(2.8);
        batch.setColorAt(regularCount, this.instanceColor);
      }
      regularCount++;
      this.renderedEnemies++;
    }
    this.finishBatch(this.enemyBatches, regularCount);
    for (const kind of ["boss", "miniboss"] as const)
      this.finishBatch(this.bossBatches[kind], bossCounts[kind]);
    // More than two would exceed the pool; only one final boss is ever alive.
    this.finishBatch(this.finalBatches, Math.min(finalCount, 2));
    if (finalCount && this.colossusHeat)
      this.colossusHeat.emissiveIntensity = this.reduced
        ? 2
        : 2 + Math.sin(s.time * 5) * 0.6;
    const pickupCounts = [0, 0];
    for (const p of s.pickups) {
      if (!this.visible(p.x, p.z, 0.5)) continue;
      const kind = p.kind === "xp" ? 1 : 0;
      transform.position.set(
        p.x,
        0.16 + Math.sin(s.time * 3 + p.id) * 0.04,
        p.z,
      );
      // Tilt metal pickups so the bolt silhouette reads as salvage, not a pin.
      transform.rotation.set(p.kind === "scrap" ? 0.7 : 0, s.time + p.id, 0);
      transform.scale.setScalar(
        p.kind === "scrap" ? 1.1 : (p.value ?? 1) > 3 ? 0.95 : 0.7,
      );
      transform.updateMatrix();
      for (const batch of this.pickupBatches[kind])
        batch.setMatrixAt(pickupCounts[kind], transform.matrix);
      pickupCounts[kind]++;
    }
    this.pickupBatches.forEach((batches, index) =>
      this.finishBatch(batches, pickupCounts[index]),
    );
    const shotCounts = [0, 0, 0];
    let trailCount = 0;
    for (const p of s.shots) {
      if (!this.visible(p.x, p.z, 0.8)) continue;
      const kind = p.kind % 3;
      transform.position.set(p.x, 0.65, p.z);
      transform.rotation.set(s.time * 8, s.time * 12, 0);
      transform.scale.setScalar(1.15);
      transform.updateMatrix();
      for (const batch of this.shotBatches[kind])
        batch.setMatrixAt(shotCounts[kind], transform.matrix);
      shotCounts[kind]++;
      const speed = Math.hypot(p.vx, p.vz) || 1;
      const trailLength = this.reduced ? 0.45 : 0.95;
      this.beamDirection.set(p.vx / speed, 0, p.vz / speed);
      transform.position.set(
        p.x - (this.beamDirection.x * trailLength) / 2,
        0.6,
        p.z - (this.beamDirection.z * trailLength) / 2,
      );
      transform.quaternion.setFromUnitVectors(this.beamUp, this.beamDirection);
      transform.scale.set(0.046, trailLength, 0.046);
      transform.updateMatrix();
      this.shotTrails.setMatrixAt(trailCount, transform.matrix);
      transform.position.set(p.x, 0.65, p.z);
      transform.scale.setScalar(1);
      transform.updateMatrix();
      this.shotHeads.setMatrixAt(trailCount++, transform.matrix);
    }
    this.finishBatch([this.shotTrails, this.shotHeads], trailCount);
    this.shotBatches.forEach((batches, index) =>
      this.finishBatch(batches, shotCounts[index]),
    );
    this.sync(
      this.turretModels,
      s.turrets.map((t) => t.id),
    );
    for (const turret of s.turrets) {
      let model = this.turretModels.get(turret.id);
      if (!model) {
        model = this.turretTemplate.clone(true);
        this.turretModels.set(turret.id, model);
        this.scene.add(model);
      }
      model.position.set(turret.x, 0, turret.z);
      const head = model.getObjectByName("head")!;
      const barrels = head.getObjectByName("barrels")!;
      let target: (typeof s.enemies)[number] | undefined,
        nearest = 8;
      for (const enemy of s.enemies) {
        const d = Math.hypot(enemy.x - turret.x, enemy.z - turret.z);
        if (d < nearest) {
          nearest = d;
          target = enemy;
        }
      }
      if (target)
        head.rotation.y = Math.atan2(target.x - turret.x, target.z - turret.z);
      const interval =
        (0.9 - turret.rank * 0.1) * (s.evolutions.fortress ? 0.7 : 1);
      const shotAge = interval - turret.fireTimer;
      const recoil =
        target && turret.fireTimer > 0 && shotAge >= 0 && shotAge < 0.16
          ? Math.pow(1 - shotAge / 0.16, 2)
          : 0;
      barrels.position.z = this.reduced ? 0 : -0.1 * recoil;
      model.scale.setScalar(turret.life < 1 ? Math.max(0.1, turret.life) : 1);
    }
    this.lightning.update(dt, this.reduced);
    this.arsenal.update(s, this.reduced);
    for (const f of this.abilityFx) {
      f.life -= dt;
      if (f.radius)
        f.o.scale.setScalar(f.radius * (0.55 + (1 - f.life / f.max) * 0.45));
      if (f.life <= 0) {
        f.o.removeFromParent();
        if (f.dispose) (f.o as THREE.Line).geometry.dispose();
      }
    }
    this.abilityFx = this.abilityFx.filter((f) => f.life > 0);
    for (const f of this.fx) {
      f.life -= dt;
      f.o.position.x += f.vx * dt;
      f.o.position.y += f.vy * dt;
      f.o.position.z += f.vz * dt;
      f.vy -= 8 * dt;
      f.o.scale.setScalar(Math.max(0.01, f.life / f.max));
      if (f.life <= 0) f.o.removeFromParent();
    }
    this.fx = this.fx.filter((f) => f.life > 0);
    this.pulseLife = Math.max(0, this.pulseLife - dt);
    this.pulse.visible = this.pulseLife > 0;
    if (this.pulse.visible) {
      const progress = 1 - this.pulseLife / PULSE_DURATION;
      const fade = Math.max(0, 1 - progress / 0.72) ** 2;
      this.pulseBeam.material.opacity = fade * 0.28;
      this.pulseCore.material.opacity = fade;
      for (let i = 0; i < PULSE_SEGMENTS; i++) {
        const from = this.pulsePoints[i],
          to = this.pulsePoints[i + 1];
        this.beamDirection.subVectors(to, from);
        const length = this.beamDirection.length();
        transform.position.copy(from).lerp(to, 0.5);
        transform.quaternion.setFromUnitVectors(
          this.beamUp,
          this.beamDirection.normalize(),
        );
        const taper =
          0.3 + Math.sin(((i + 0.5) / PULSE_SEGMENTS) * Math.PI) * 0.7;
        for (const [mesh, radius] of [
          [this.pulseBeam, 0.075],
          [this.pulseCore, 0.027],
        ] as const) {
          const width = radius * taper * (0.5 + fade * 0.5);
          transform.scale.set(width, length * 1.06, width);
          transform.updateMatrix();
          mesh.setMatrixAt(i, transform.matrix);
        }
      }
      this.pulseBeam.instanceMatrix.needsUpdate = true;
      this.pulseCore.instanceMatrix.needsUpdate = true;
      this.pulseHead.position.copy(this.pulseEnd);
      this.pulseHead.scale.setScalar(this.reduced ? 0.8 : 1.2 - progress * 0.9);
      this.pulseHead.material.opacity = (1 - progress) ** 2;
      this.pulseRing.position.copy(this.pulseEnd);
      this.pulseRing.quaternion.copy(this.camera.quaternion);
      this.pulseRing.scale.setScalar(
        this.reduced ? 0.28 : 0.12 + progress * 0.4,
      );
      this.pulseRing.material.opacity = (1 - progress) ** 2 * 0.8;
    }
    for (const impact of this.impacts) impact.life -= dt;
    this.impacts = this.impacts.filter((impact) => impact.life > 0);
    this.impacts.forEach((impact, index) => {
      const progress = 1 - impact.life / 0.26;
      transform.position.set(impact.x, 1.35, impact.z);
      transform.rotation.copy(this.camera.rotation);
      transform.scale.setScalar(this.reduced ? 0.38 : 0.2 + progress * 0.45);
      transform.updateMatrix();
      this.impactBatch.setMatrixAt(index, transform.matrix);
    });
    this.finishBatch([this.impactBatch], this.impacts.length);
    this.renderer.info.reset();
    if (this.composer && graphicsProfile(this.quality).ambientOcclusion)
      this.composer.render();
    else this.renderer.render(this.scene, this.camera);
  }
  private renderRobotHurt(time: number) {
    // Simulation time keeps feedback frozen in menus, upgrades and pause.
    const age = Math.max(0, time - this.hurtAt);
    const strength = Math.max(0, 1 - age / 0.85);
    this.hurtStrength = strength;
    const tint = !this.reduced && age < 0.075 ? this.hurtWhite : this.hurtRed;
    for (const { material, color, emissive, intensity } of this
      .robotMaterials) {
      material.color.copy(color);
      material.color.lerp(tint, strength * 0.82);
      material.emissive.copy(emissive).lerp(tint, strength * 0.55);
      material.emissiveIntensity = intensity + strength * 0.8;
    }
    const recoil =
      !this.reduced && age < 0.25 ? Math.sin((age / 0.25) * Math.PI) : 0;
    this.hurtRecoil = recoil;
    this.robot.position.x += this.hurtDirection.x * recoil * 0.16;
    this.robot.position.z += this.hurtDirection.y * recoil * 0.16;
    this.robot.rotation.z = recoil * 0.1;
    this.robot.rotation.x = recoil * -0.06;
  }
  private sync<T extends THREE.Object3D>(map: Map<number, T>, ids: number[]) {
    const alive = new Set(ids);
    for (const [id, o] of map)
      if (!alive.has(id)) {
        o.removeFromParent();
        map.delete(id);
      }
  }
  clear() {
    this.camera.resetView();
    this.tracks.clear();
    this.robot?.rotation.set(0, Math.PI, 0);
    this.drone.clear();
    this.droneVisible = false;
    this.renderPartner(null, 0);
    this.lightning.clear();
    this.arsenal.clear();
    this.hurtAt = -Infinity;
    this.seenRevives = 0;
    this.reviveUntil = -Infinity;
    if (this.robot) this.renderRobotHurt(0);
    this.renderedEnemies = 0;
    for (const batch of [
      ...this.enemyBatches,
      ...this.bossBatches.boss,
      ...this.bossBatches.miniboss,
      ...this.finalBatches,
      ...this.pickupBatches.flat(),
      ...this.shotBatches.flat(),
    ])
      batch.count = 0;
    for (const map of [this.turretModels]) {
      for (const o of map.values()) o.removeFromParent();
      map.clear();
    }
    for (const f of this.fx) f.o.removeFromParent();
    this.fx = [];
    for (const f of this.abilityFx) {
      f.o.removeFromParent();
      if (f.dispose) (f.o as THREE.Line).geometry.dispose();
    }
    this.abilityFx = [];
    this.pulseLife = 0;
    if (this.pulse) this.pulse.visible = false;
    this.impacts = [];
    for (const batch of [this.shotTrails, this.shotHeads, this.impactBatch])
      if (batch) batch.count = 0;
  }
}
