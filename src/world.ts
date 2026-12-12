/** Stateless coordinates make the scrapyard repeatable without storing an infinite map. */
export const CHUNK_SIZE = 20;
export type Obstacle = { x: number; z: number; radius: number };
export const landmarkRadii = { crane: 2.1, tower: 2, furnace: 2.35, heap: 2.75, mesa: 3, pylon: 1.5 } as const;
export const haulLine = { x: CHUNK_SIZE + 6, z: -2 * CHUNK_SIZE - 6, span: 3 * CHUNK_SIZE, spacing: 4 * CHUNK_SIZE };
export type LandmarkKind = keyof typeof landmarkRadii;
export type YardProp = Obstacle & { kind: "tires" | "salvage" | LandmarkKind; height: number; rotation: number; colorIndex: 0 | 1 | 2 };
export type Landmark = YardProp & { kind: LandmarkKind };
export function isLandmark(prop: YardProp): prop is Landmark {
  return prop.kind in landmarkRadii;
}

// Frame the first straightaway, with a clear route between the crane and the water tower.
// Each structure takes the place of an existing corner prop, including its collision slot.
const entrance: Record<string, [slot: number, kind: LandmarkKind, yaw: number, scale?: number]> = {
  "-1,-1": [0, "crane", 0.23, 0.93],
  "1,-1": [1, "tower", -0.54, 0.77],
  "0,-1": [2, "heap", -0.27],
  "-1,-2": [0, "mesa", 0.36],
  "0,-2": [1, "furnace", 0.22],
  "1,-2": [1, "crane", 2.75],
  "0,-3": [0, "mesa", 1.2],
};
const district: LandmarkKind[] = ["heap", "tower", "crane", "mesa", "heap", "furnace", "mesa"];
const cache = new Map<string, YardProp[]>();
function hash(x: number, z: number, salt: number) {
  let n = Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ salt;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
export function getChunkProps(cx: number, cz: number): readonly YardProp[] {
  const key = `${cx},${cz}`;
  const cached = cache.get(key);
  if (cached) { cache.delete(key); cache.set(key, cached); return cached; }
  const props: YardProp[] = [];
  const site = entrance[key];
  const line = (cz * CHUNK_SIZE - 6 - haulLine.z) % haulLine.spacing === 0;
  const slot = site?.[0] ?? Math.floor(hash(cx, cz, 272) * (line ? 2 : 3));
  for (let i = 0; i < 3; i++) {
    const sideX = i === 1 ? -1 : 1;
    const sideZ = i === 2 ? -1 : 1;
    const x = cx * CHUNK_SIZE + sideX * (5 + hash(cx, cz, i * 31 + 3) * 2.4);
    const z = cz * CHUNK_SIZE + sideZ * (5 + hash(cx, cz, i * 37 + 7) * 2.4);
    if (Math.hypot(x, z) < 8) continue;
    const prop: YardProp = { x, z, radius: 0.72 + hash(cx, cz, i * 51 + 19) * 0.3,
      kind: hash(cx, cz, i * 29 + 23) < 0.55 ? "tires" : "salvage",
      height: 2 + Math.floor(hash(cx, cz, i * 41 + 29) * 2),
      rotation: hash(cx, cz, i * 43 + 31) * Math.PI * 2,
      colorIndex: Math.floor(hash(cx, cz, i * 47 + 53) * 3) as 0 | 1 | 2 };
    if (line && i === 2) {
      // Reserve this strip for the moving overhead carriers.
      if ((cx * CHUNK_SIZE + 6 - haulLine.x) % haulLine.span === 0) {
        prop.kind = "pylon";
        prop.x = cx * CHUNK_SIZE + 6;
        prop.z = cz * CHUNK_SIZE - 6;
        prop.radius = landmarkRadii.pylon;
        prop.rotation = 0;
      }
    } else if ((cx || cz) && (i === slot || (i === (slot + 1) % 3 && hash(cx, cz, 966) < 0.38))) {
      const kind = i !== slot ? "heap" : site?.[1] ?? district[Math.floor(hash(cx, cz, 713) * district.length)];
      prop.kind = kind;
      if (site && i === slot) prop.rotation = site[2];
      // Keep the centre clear for contracts and leave lanes between adjacent cells.
      prop.x = cx * CHUNK_SIZE + sideX * (5.6 + hash(cx, cz, i * 31 + 3) * 0.7);
      prop.z = cz * CHUNK_SIZE + sideZ * (5.6 + hash(cx, cz, i * 37 + 7) * 0.7);
      const size = site && i === slot ? site[3] ?? 1 : 0.8 + hash(cx, cz, 821 + i) * 0.23;
      prop.radius = Math.min(2.97, landmarkRadii[kind] * size);
    }
    props.push(prop);
  }
  cache.set(key, props);
  if (cache.size > 96) cache.delete(cache.keys().next().value!);
  return props;
}
/** Adjacent chunks are included so collision queries also work at every seam. */
export function getObstacles(x: number, z: number): Obstacle[] {
  const cx = Math.floor((x + CHUNK_SIZE / 2) / CHUNK_SIZE);
  const cz = Math.floor((z + CHUNK_SIZE / 2) / CHUNK_SIZE);
  const result: Obstacle[] = [];
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++)
    result.push(...getChunkProps(cx + dx, cz + dz));
  return result;
}
