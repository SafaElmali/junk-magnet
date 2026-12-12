import { chromium } from "@playwright/test";
import assert from "node:assert/strict";

const url = process.env.GAME_URL ?? "http://127.0.0.1:5184/play/";
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
const read = page => page.evaluate(() => window.__JUNK_MAGNET__.snapshot());

async function start(viewport, mobile = false) {
  const page = await browser.newPage({ viewport, hasTouch: mobile, isMobile: mobile });
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", msg => { if (msg.type() === "error") errors.push(msg.text()); });
  await page.goto(url);
  await page.waitForFunction(() => window.__JUNK_MAGNET__);
  if (mobile) await page.locator("#start").tap();
  else await page.locator("#start").click();
  await page.waitForFunction(() => window.__JUNK_MAGNET__.snapshot().time > 0);
  await page.locator("#radar").waitFor({ state: "visible" });
  return page;
}

try {
  const desktop = await start({ width: 1366, height: 768 });
  await desktop.keyboard.press("Space");
  await desktop.waitForFunction(() => window.__JUNK_MAGNET__.snapshot().dash?.hitIds.length >= 2, null, { timeout: 3000 });
  await desktop.waitForFunction(() => !document.querySelector("#dash").disabled);
  const combo = await read(desktop);
  assert.ok(combo.player.z < -6 && combo.kills >= 2);
  await desktop.mouse.move(420, 300);
  await desktop.mouse.down();
  await desktop.mouse.move(640, 220, { steps: 6 });
  await desktop.mouse.up();
  const turn = await read(desktop);
  assert.ok(Math.abs(turn.world.camera.heading + 1.54) < 0.01);
  assert.ok(Math.abs(turn.world.camera.tilt + 0.208) < 0.01);
  await desktop.keyboard.down("KeyW");
  await desktop.keyboard.press("Space");
  await desktop.waitForFunction(() => window.__JUNK_MAGNET__.snapshot().player.x > 5, null, { timeout: 2000 });
  await desktop.keyboard.up("KeyW");
  await desktop.keyboard.press("Escape");
  await desktop.locator("#resume").waitFor({ state: "visible" });
  const pause = await read(desktop);
  await desktop.waitForTimeout(250);
  assert.equal((await read(desktop)).time, pause.time);
  await desktop.reload();
  await desktop.waitForFunction(() => window.__JUNK_MAGNET__);
  assert.equal(await desktop.locator("#start-label").textContent(), "CONTINUE");
  await desktop.locator("#start").click();
  assert.equal((await read(desktop)).dash.started, pause.dash.started);
  await desktop.close();
  console.log("PASS keyboard dash, two-hit recharge, camera-relative steering, pause and reload");

  for (const viewport of [{ width: 390, height: 844 }, { width: 844, height: 390 }]) {
    const page = await start(viewport, true);
    const session = await page.context().newCDPSession(page);
    const touch = (type, touchPoints) => session.send("Input.dispatchTouchEvent", { type, touchPoints });
    const center = async (id, selector) => {
      const rect = await page.locator(selector).boundingBox();
      return { id, x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
    };
    const stick = await center(1, "#touch-stick");
    const dash = await center(2, "#dash");
    await touch("touchStart", [stick]);
    stick.x += 34;
    await touch("touchMove", [stick]);
    await touch("touchStart", [stick, dash]);
    await page.waitForFunction(() => window.__JUNK_MAGNET__.snapshot().dash, null, { timeout: 2000 });
    await touch("touchEnd", [dash]);
    await page.waitForTimeout(400);
    const after = await read(page);
    assert.ok(after.player.x > 6 && Math.abs(after.player.z) < 0.1);
    assert.ok(await page.locator("#touch-stick.is-dragging").count());
    const camera = { id: 3, x: viewport.width * 0.65, y: viewport.height * 0.5 };
    await touch("touchStart", [stick, camera]);
    camera.x -= 72;
    camera.y += 58;
    await touch("touchMove", [stick, camera]);
    await touch("touchEnd", []);
    await page.waitForFunction(() => window.__JUNK_MAGNET__.snapshot().world.camera.heading > 0.4, null, { timeout: 2000 });
    assert.ok((await read(page)).world.camera.tilt > 0.13);
    await page.close();
    console.log("PASS simultaneous touch steering, dash and orbit at " + viewport.width);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
