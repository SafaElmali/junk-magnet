import { getLanguage, type Language } from "./i18n";
import { DASH_DURATION, DASH_COOLDOWN, type State, type Vec } from "./simulation";

const controls: Record<Language, [string, string, string, string]> = {
  en: ["Dash", "Hit two enemies to recharge instantly.", "Dash ready!", "Space"],
  tr: ["Atıl", "Anında dolması için iki düşmana çarp.", "Atılma hazır!", "Boşluk"],
  de: ["Schub", "Triff zwei Gegner zum sofortigen Aufladen.", "Schub bereit!", "Leertaste"],
  fr: ["Ruée", "Percute deux ennemis pour recharger aussitôt.", "Ruée prête !", "Espace"],
  es: ["Impulso", "Choca con dos enemigos para recargar al instante.", "¡Impulso listo!", "Espacio"],
  pt: ["Arrancada", "Acerte dois inimigos para recarregar na hora.", "Arrancada pronta!", "Espaço"],
};

export class ChaseHUD {
  private radar = document.createElement("canvas");
  private context = this.radar.getContext("2d")!;
  private dash = document.createElement("button");
  private notice = document.createElement("div");
  private heading = 0;
  private side = 0;
  private origin: Vec = { x: 0, z: 0 };
  private label = "";
  private rear = document.createElement("div");
  constructor(arena: HTMLElement, trigger: () => void) {
    this.radar.id = "radar";
    this.radar.width = this.radar.height = 256;
    this.radar.setAttribute("aria-hidden", "true");
    this.dash.id = "dash";
    this.dash.innerHTML = `<svg viewBox="0 0 36 32" aria-hidden="true"><path d="M2 4h9l9 12-9 12H2l9-12zm14 0h9l9 12-9 12h-9l9-12z" fill="currentColor"/></svg><span></span><kbd></kbd>`;
    // Pointer down also works while a second finger is captured by the stick.
    this.dash.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      trigger();
    });
    this.dash.addEventListener("click", event => {
      if (event.detail === 0) trigger();
    });
    this.notice.id = "dash-notice";
    this.rear.id = "rear-warning";
    this.rear.setAttribute("aria-hidden", "true");
    arena.append(this.radar, this.rear, this.dash, this.notice);
  }

  update(s: State, yaw: number, solo: boolean) {
    this.dash.hidden = !solo;
    const [name, hint, ready, key] = controls[getLanguage()];
    const remaining = Math.max(0, (s.dash?.ready ?? 0) - s.time);
    const label = remaining > 0 ? remaining.toFixed(1) + "s" : name;
    if (label !== this.label) {
      this.dash.title = name + " · " + hint;
      this.dash.querySelector("span")!.textContent = this.label = label;
      this.dash.querySelector("kbd")!.textContent = key;
      this.dash.disabled = remaining > 0;
    }
    if (remaining) this.dash.style.setProperty("--charge", (100 * (1 - remaining / DASH_COOLDOWN)) + "%");
    const age = s.dash ? s.time - s.dash.started : Infinity;
    const combo = s.dash && s.dash.hitIds.length > 1 && age >= DASH_DURATION && age < 1.45;
    const message = combo ? `×${s.dash!.hitIds.length}  ·  ${ready}` : s.time > 3.1 && s.time < 7.5 && !s.dash ? name + " · " + hint : "";
    this.notice.hidden = !solo || !message;
    if (message && message !== this.notice.textContent) this.notice.textContent = message;

    const c = this.context;
    this.origin = s.player;
    this.heading = Math.cos(yaw);
    this.side = Math.sin(yaw);
    c.clearRect(0, 0, 256, 256);
    c.save();
    c.translate(128, 128);
    c.strokeStyle = "#f5f4ce42";
    for (const radius of [56, 106]) {
      c.beginPath();
      c.arc(0, 0, radius, 0, Math.PI * 2);
      c.stroke();
    }
    c.fillStyle = "#7ae6da30";
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, 121, -2.3, -0.84);
    c.fill();
    for (const p of s.discovery.points) {
      if (!p.completed) this.blip(p, p.kind === "repair" ? "#6efaac" : "#ffdb69", 6, true);
    }
    let danger = Infinity;
    let angle = 0;
    for (const enemy of s.enemies) {
      const boss = enemy.type === "boss" || enemy.type === "miniboss";
      const dx = enemy.x - s.player.x, dz = enemy.z - s.player.z;
      const d = dx * dx + dz * dz;
      if (d < danger && dx * this.side + dz * this.heading > 0) {
        danger = d;
        angle = Math.atan2(dx * this.heading - dz * this.side, dx * this.side + dz * this.heading);
      }
      this.blip(enemy, boss ? "#ffad27" : "#ff6755", boss ? 11 : 6, false);
    }
    for (const shot of s.encounters.projectiles) this.blip(shot, "#ffac81", 4, false);
    this.rear.hidden = danger > 36;
    if (!this.rear.hidden) this.rear.style.transform = 'translate(-50%, -50%) rotate('+(-angle)+'rad)';
    c.beginPath();
    c.moveTo(0, -15);
    c.lineTo(12, 11);
    c.lineTo(0, 6);
    c.lineTo(-12, 11);
    c.fillStyle = "#fffcec";
    c.fill();
    c.restore();
  }
  private blip(p: Vec, color: string, size: number, square: boolean) {
    const x = (p.x - this.origin.x) * 6, z = (p.z - this.origin.z) * 6;
    if (x * x + z * z > 114 ** 2) return;
    const u = x * this.heading - z * this.side, v = x * this.side + z * this.heading;
    const c = this.context;
    c.fillStyle = color;
    if (square) c.fillRect(u - size, v - size, size * 2, size * 2);
    else {
      c.beginPath();
      c.arc(u, v, size, 0, Math.PI * 2);
      c.fill();
    }
  }
}
