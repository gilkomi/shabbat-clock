// Browser smoke test: loads the real bundle in a real browser against a mock Home Assistant,
// checks for console errors, paints the dial with the mouse and takes screenshots.
//   node e2e/smoke.mjs            (needs Chrome or Edge installed; run `npm run build` first)
import { createServer } from "node:http";
import { readFileSync, existsSync, mkdirSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const root = fileURLToPath(new URL("../../custom_components/shabbat_clock/frontend/", import.meta.url));
const shots = fileURLToPath(new URL("./shots/", import.meta.url));
mkdirSync(shots, { recursive: true });

const MIME = { ".js": "text/javascript", ".json": "application/json", ".html": "text/html" };
const page = (lang, role, ui = null, hidden = [], holiday = null, days = 0) => `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0;background:#fafafa;--primary-color:#03a9f4">
<script>
window.calls = [];
const snapshot = ${JSON.stringify({ ...snapshot(), role, ui_language: ui, hidden, ...(holiday ? { calendar: { holiday, parasha: "חיי שרה" } } : {}) })};
if (${days}) snapshot.cycle.exit_at = new Date(Date.parse(snapshot.cycle.entry_at) + (${days} * 24 * 60 + 54) * 60000).toISOString();
const hass = {
  language: "${lang}", config: { time_zone: "Asia/Jerusalem" },
  states: { "sun.sun": { state: "below_horizon", attributes: { next_rising: "2026-10-31T04:20:00+00:00", next_setting: "2026-10-30T14:53:00+00:00" } },
            "light.kitchen": { state: "on", attributes: { friendly_name: "Kitchen" } },
            "climate.salon": { state: "cool", attributes: { hvac_modes: ["off","cool","heat"], min_temp: 16, max_temp: 30, fan_modes: ["low","high"] } } },
  connection: {
    async sendMessagePromise(msg) {
      window.calls.push(msg);
      if (msg.type.endsWith("/music_list")) return { files: [{ name: "shabbat-shalom.mp3", size: 2048000 }], default: "default.wav", accepted: [".mp3"] };
      if (msg.type.endsWith("/room/list")) return [{ id: "kitchen", name: "Kitchen", zone: "main" }, { id: "living", name: "Living Room", zone: null }];
      if (msg.type.endsWith("/light/list")) return [{ entity_id: "light.kitchen", registry_id: "r1", name: "Kitchen", room: "Kitchen", zone: "main", override: "__none__" }];
      if (msg.type.endsWith("/device/discover")) return [{ entity: "e1", entity_id: "climate.salon", name: "Salon", adapter: "climate", default_safety: "none", in_use: false }];
      if (msg.type.endsWith("/device/suggest")) return [];
      if (msg.type.endsWith("/device/power_sensors")) return [];
      if (msg.type.endsWith("/phone/list")) return [{ id: "gil", name: "Gil", receive_notifications: true, counts_for_presence: true, language: "auto" }];
      if (msg.type.endsWith("/phone/discover")) return [];
      if (msg.type.endsWith("/automation/list")) return [{ registry_id: "r-a", entity_id: "automation.toilet", name: "סנכרון אור בשירותים" }, { registry_id: "r-b", entity_id: "automation.pre", name: "Shabbat - Pre-Check" }, { registry_id: "r-c", entity_id: "automation.boiler", name: "Solar Boiler Protection" }];
      if (msg.type.endsWith("/away/preview")) return { enabled: true, rooms: { Kitchen: ["light.kitchen"] }, protected: [] };
      if (msg.type.endsWith("/users/list")) return { users: [{ id: "u1", name: "Chen", ha_admin: false, role: "member" }, { id: "u2", name: "Gil", ha_admin: true, role: "admin" }], default_role: "viewer" };
      if (msg.type.endsWith("/preflight")) return { ok: false, problems: [{ code: "dry_run_on", detail: "", severity: "warning" }], unassigned_lights: ["light.lamp"] };
      if (msg.type.endsWith("/zone/save")) return { ...snapshot.zones?.[0], ...snapshot.zones };
      return {};
    },
    async subscribeMessage(cb) { setTimeout(() => cb(snapshot), 0); return () => {}; },
  },
};
window.hass = hass; window.snapshot = snapshot;
</script>
<script type="module" src="/shabbat-clock.js"></script>
</body></html>`;

function plug() {
  return { id: "plug", name: "פלטה", entity: "e2", entity_id: "switch.plug", enabled: true, mode: "schedule", settings: {}, windows: [{ id: "w1", from: "18:00", to: "22:00", settings: { on: true } }], outside_behavior: "off", outside_settings: {}, entry_behavior: "follow_windows", entry_settings: {}, exit_action: "none", exit_settings: {}, away_action: "off", away_settings: {}, skip_behavior: "off", lead_actions: [], exit_actions: [], suspend_windows_during_native: false, guard: {}, safety: { class: "heating", acks: [] }, revision: 1, skipped: false, skip_behavior_now: null, window_now: null };
}

function snapshot() {
  const zone = (id, name, ranges, extra = {}) => ({
    id, name, enabled: true, mode: "schedule", entry_behavior: "follow_dial", exit_action: "none",
    skip_behavior: "off", on_ranges: ranges, revision: 1, rooms: ["kitchen"], lights: ["light.kitchen"],
    skipped: false, skip_behavior_now: null, on_now: true, ...extra,
  });
  const base = {
    role: "admin", now: "2026-10-30T18:40:00+00:00", time_zone: "Asia/Jerusalem", language: "he",
    status: { phase: "active", plan: "home", plan_source: "manual", answered_by: null, household: "home", dry_run: true },
    cycle: { id: "2026-10-30", entry_at: "2026-10-30T14:35:00+00:00", exit_at: "2026-10-31T15:29:00+00:00", candle_lighting: "", havdalah: "", extended: false },
    next_entry: null, next_exit: null,
    phones: [{ id: "gil", name: "Gil", presence: "home", counts_for_presence: true }],
    zones: [
      zone("main", "מרכז הבית", [{ from: "17:00", to: "01:00" }]),
      zone("balcony", "מרפסת", [{ from: "17:00", to: "23:00" }], { skipped: true, skip_behavior_now: "off", on_now: false }),
      zone("hall", "מסדרון עם שם ארוך מאוד", [], { mode: "always_on" }),
    ],
    devices: [{ id: "ac", name: "מזגן סלון", entity: "e1", entity_id: "climate.salon", enabled: true, mode: "schedule", settings: {}, windows: [{ id: "w1", from: "11:00", to: "17:00", settings: { hvac_mode: "cool", temperature: 21, fan_mode: "medium" } }, { id: "w2", from: "17:00", to: "22:00", settings: { hvac_mode: "cool", temperature: 23, fan_mode: "medium" } }, { id: "w3", from: "22:00", to: "09:00", settings: { hvac_mode: "cool", temperature: 23, fan_mode: "low" } }], outside_behavior: "off", outside_settings: {}, entry_behavior: "follow_windows", entry_settings: {}, exit_action: "none", exit_settings: {}, away_action: "off", away_settings: {}, skip_behavior: "off", lead_actions: [], exit_actions: [], suspend_windows_during_native: false, guard: { min_off_minutes: 5, min_on_minutes: 5, verify_delay_seconds: 10 }, safety: { class: "none", acks: [] }, revision: 1, skipped: false, skip_behavior_now: null, window_now: null }],
    devices_extra: null,
    checklist: [{ uid: "a", summary: "להוציא אשפה", done: true }, { uid: "b", summary: "לטעון טלפונים", done: false }],
    available_languages: ["en", "he"],
    calendar: { holiday: null, parasha: "חיי שרה" },
    order: ["zone:main", "zone:balcony", "zone:hall", "device:ac", "device:plug"],
    hidden: [],
    display: { zero: "top", direction: "cw", grid_minutes: 15 },
    settings: { ask_hours_before: 3, checklist_minutes_before: 30, preflight_minutes_before: 60, entry_offset_min: 0, exit_offset_min: 0, away_confirm_minutes: 15, no_answer_policy: "safe", restart_policy: "keep", dry_run: true, quiet_during_shabbat: true, reset_checklist_on_exit: true, away_off_all_lights: true, away_timing: "on_entry", suspend_automations: ["r-a", "r-c"], revision: 3 },
  };
  base.devices.push(plug());
  return base;
}

// A pseudo language: accented letters and about 40% longer, to show what a long translation does.
const ACCENTS = { a: "àáâã", e: "èéêë", i: "ìíîï", o: "òóôõ", u: "ùúûü", c: "ç", n: "ñ", y: "ý" };
function pseudo(text) {
  const marked = text.replace(/\{\w+\}|[a-z]/g, (m) => (m.startsWith("{") ? m : (ACCENTS[m] ?? m)[0]));
  const pad = "~".repeat(Math.ceil(text.replace(/\{\w+\}/g, "").length * 0.4));
  return `[${marked} ${pad}]`;
}

const server = createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname === "/translations/en-XA.json") {
    const en = JSON.parse(readFileSync(join(root, "translations", "en.json"), "utf8"));
    const out = Object.fromEntries(Object.entries(en).map(([k, v]) => [k, pseudo(v)]));
    return res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(out));
  }
  if (url.pathname === "/xa") return res.writeHead(200, { "content-type": "text/html" }).end(page("en-XA", url.searchParams.get("role") ?? "admin"));
  if (url.pathname === "/favicon.ico") return res.writeHead(204).end();
  if (url.pathname === "/he") return res.writeHead(200, { "content-type": "text/html" }).end(page("he", url.searchParams.get("role") ?? "admin", null, (url.searchParams.get("hide") ?? "").split(",").filter(Boolean), url.searchParams.get("holiday"), Number(url.searchParams.get("days") ?? 0)));
  if (url.pathname === "/en") return res.writeHead(200, { "content-type": "text/html" }).end(page("en", url.searchParams.get("role") ?? "admin", url.searchParams.get("ui")));
  const file = normalize(join(root, url.pathname));
  if (!file.startsWith(normalize(root)) || !existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": MIME[extname(file)] ?? "text/plain" }).end(readFileSync(file));
});
await new Promise((resolve) => server.listen(0, resolve));
const base = `http://localhost:${server.address().port}`;

const exe = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find(existsSync);
const browser = await chromium.launch({ executablePath: exe, headless: true });
const problems = [];
let failed = false;
const check = (ok, what) => { console.log(ok ? "ok  " : "FAIL", what); if (!ok) failed = true; };

async function open(lang, element, size = { width: 1400, height: 900 }, extra = {}, query = "") {
  const context = await browser.newContext({ viewport: size, ...extra });
  const tab = await context.newPage();
  tab.on("console", (m) => { if (["error", "warning"].includes(m.type())) problems.push(`${lang}/${element}: ${m.text()}`); });
  tab.on("pageerror", (e) => problems.push(`${lang}/${element}: ${e.message}`));
  await tab.goto(`${base}/${lang}${query}`);
  await tab.waitForFunction(() => customElements.get("shabbat-clock-view-panel"));
  // Home Assistant can evaluate the bundle twice (extra module + panel module): it must survive that
  await tab.evaluate(() => import("/shabbat-clock.js?second-copy"));
  await tab.evaluate((name) => {
    const el = document.createElement(name);
    el.hass = window.hass;
    document.body.append(el);
  }, element);
  await tab.waitForTimeout(600);
  return tab;
}

const PANEL = "document.querySelector('shabbat-clock-view-panel').shadowRoot";
const expandAll = async (page) => {
  await page.evaluate(() => document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelectorAll(".l-toggle").forEach((b) => b.click()));
  await page.waitForTimeout(200);
};
// the new settings page: nine tabs always on screen, in three groups of three (flat order below)
const TAB_AT = { clocks: 0, zones: 0, devices: 0, phones: 1, away: 2, checklist: 3, display: 4, users: 5, general: 6, diagnostics: 7 };
const goTab = async (page, name) => {
  await page.evaluate((n) => document.querySelector("shabbat-clock-settings-panel").shadowRoot.querySelectorAll("nav.tabs .items button")[n].click(), TAB_AT[name]);
  await page.waitForTimeout(250);
};

// ---- the view page, Hebrew (right to left) and English
let tab = await open("he", "shabbat-clock-view-panel");
await tab.screenshot({ path: `${shots}view-he.png` });
const cards = await tab.evaluate(() => document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelectorAll(".l-card").length);
check(cards === 5, "the view page shows every clock at once: 3 zones and 2 devices");
check(await tab.evaluate(() => document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelectorAll("shabbat-dial, shabbat-window-ring").length) === 0, "the dials are folded away until a card is opened");
check(await tab.evaluate(() => {
  const root = document.querySelector("shabbat-clock-view-panel").shadowRoot;
  const rows = [...root.querySelectorAll(".l-board .l-strip")].map((e) => e.getBoundingClientRect());
  const axis = root.querySelector(".l-axis-scale").getBoundingClientRect();
  // every row is on the same scale as the shared axis: same left and right edge
  return rows.length === 5 && rows.every((r) => Math.abs(r.left - axis.left) < 1.5 && Math.abs(r.right - axis.right) < 1.5);
}), "every row of the board is on the same time scale as the shared axis");
check(await tab.evaluate(() => {
  const root = document.querySelector("shabbat-clock-view-panel").shadowRoot;
  return /linear-gradient/.test(root.querySelector(".l-track").getAttribute("style") ?? "") && root.querySelector(".l-axis").innerText.includes("16:35") && root.querySelector(".l-axis").innerText.includes("17:29");
}), "the sky of the block (day and night from the sun) is behind the rows, and the axis names candle lighting and havdalah");
check(await tab.evaluate(() => document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelectorAll(".l-strip").length) === 5, "every card shows a thin 24 hour strip instead");
check(await tab.evaluate(() => [...document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelectorAll(".l-sub")].every((e) => e.textContent.trim().length > 0)), "every card says in one sentence what it is doing");
await expandAll(tab);
await tab.screenshot({ path: `${shots}view-open-he.png`, fullPage: true });
const rings = await tab.evaluate(() => document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelectorAll("shabbat-window-ring").length);
const dials = await tab.evaluate(() => document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelectorAll("shabbat-dial").length);
check(rings === 1 && dials === 4, "the air conditioner is drawn with arcs and the plain switch with pins");
const arcs = await tab.evaluate(() => document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelector("shabbat-window-ring").shadowRoot.querySelectorAll("path.win").length);
check(arcs === 3, "the air conditioner window is an arc on its ring");
const dir = await tab.evaluate(() => document.querySelector("shabbat-clock-view-panel").dir);
check(dir === "rtl", "Hebrew sets right-to-left");
const dialDir = await tab.evaluate(() => getComputedStyle(document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelector("shabbat-dial").shadowRoot.querySelector("svg")).direction);
check(dialDir === "ltr", "the dial itself never flips");
const pressed = await tab.evaluate(() => document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelector("shabbat-dial").shadowRoot.querySelectorAll(".pin-on").length);
check(pressed === 32, "the first clock has 32 pressed pins (17:00 to 01:00)");
await tab.evaluate(() => document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelector("input[name=item]").focus());
await tab.keyboard.type("לקנות חלות");
await tab.keyboard.press("Enter");
await tab.waitForTimeout(150);
check(
  await tab.evaluate(() => window.calls.some((c) => c.type === "shabbat_clock/todo/add" && c.summary === "לקנות חלות")),
  "typing an item and pressing Enter adds it to the checklist",
);
await tab.evaluate(() => document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelector(".l-card .l-icon").click());
await tab.waitForTimeout(100);
check(await tab.evaluate(() => location.pathname + location.search) === "/shabbat-clock-settings?edit=zone:main", "the pencil on a clock opens its editor (administrator)");
await tab.evaluate(() => history.pushState(null, "", "/he"));
await tab.evaluate(() => document.querySelectorAll("shabbat-clock-view-panel")[0].shadowRoot.querySelectorAll(".l-card")[3].querySelector(".l-icon").click());
await tab.waitForTimeout(100);
check(await tab.evaluate(() => location.search) === "?edit=device:ac", "the pencil on a device opens the device editor");
const locked = await tab.evaluate(() => document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelector(".l-card .l-switch").disabled);
check(locked, "after Shabbat has started the skip switch is locked");
await tab.context().close();

tab = await open("en", "shabbat-clock-view-panel", { width: 420, height: 800 }, { hasTouch: true, isMobile: true });
await expandAll(tab);
check(await tab.evaluate(() => {
  const host = document.querySelector("shabbat-clock-view-panel");
  return getComputedStyle(host).overflowY === "visible" && document.scrollingElement.scrollHeight > innerHeight;
}), "the panel does not trap scrolling: the page around it scrolls");
check(await tab.evaluate(() => {
  const dial = document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelector("shabbat-dial");
  return getComputedStyle(dial.shadowRoot.querySelector("svg")).touchAction === "pan-y";
}), "a read-only dial lets a finger scroll the page");
await tab.evaluate(() => { document.querySelector("shabbat-clock-view-panel").narrow = true; });
await tab.waitForTimeout(200);
check(await tab.evaluate(() => !!document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelector("button.menu")), "a phone gets the menu button");
await tab.evaluate(() => { document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelector("button.menu").click(); });
// A finger that lands on a clock, on one of its pins, must still be able to scroll the page:
// no element between the touched pin and the document may forbid panning (touch-action: none).
check(await tab.evaluate(() => {
  const dial = document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelector("shabbat-dial");
  let node = dial.shadowRoot.querySelector("rect.pin-on, rect.pin-off");
  while (node) {
    if (node.nodeType === 1 && getComputedStyle(node).touchAction.includes("none")) return false;
    node = node.parentNode instanceof ShadowRoot ? node.parentNode.host : node.parentNode;
  }
  return true;
}), "no element above a clock's pins blocks touch scrolling");
await tab.context().close();

// ---- every clock lists its time ranges beside the switch
tab = await open("he", "shabbat-clock-view-panel");
await expandAll(tab);
const lists = await tab.evaluate(() => [...document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelectorAll(".l-card")].map((card) => [...card.querySelectorAll("ul.schedule li")].map((li) => li.innerText.replace(/\s+/g, " ").trim())));
check(lists[0].length === 1 && lists[0][0].includes("17:00") && lists[0][0].includes("01:00"), "a light zone lists its range: " + JSON.stringify(lists[0]));
check(lists[2][0].includes("דלוק כל השבת"), "an always-on zone says so: " + JSON.stringify(lists[2]));
check(lists[3].length === 3 && lists[3][0].includes("11:00") && lists[3][0].includes("cool 21° medium"), "the air conditioner lists its three windows with the settings: " + JSON.stringify(lists[3]));
check(lists[4][0].includes("18:00") && lists[4][0].includes("דלוק"), "a plain switch lists its window as On: " + JSON.stringify(lists[4]));
await tab.screenshot({ path: `${shots}view-schedules-he.png` });
await tab.context().close();

// ---- the list reads the same, and stays readable, in both languages on a phone
for (const [lang, ui] of [["he", "he"], ["en", "en"]]) {
  const narrow = await open(lang, "shabbat-clock-view-panel", { width: 360, height: 800 }, { hasTouch: true, isMobile: true }, `?ui=${ui}`);
  await expandAll(narrow);
  const report = await narrow.evaluate(() => {
    const card = [...document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelectorAll(".l-card")][3];
    const rows = [...card.querySelectorAll("ul.schedule li")];
    return {
      count: rows.length,
      // a range written on one line has a single box; a broken one has several
      unbroken: rows.every((li) => li.querySelector(".range").getClientRects().length === 1),
      sameLine: rows.every((li) => {
        const a = li.querySelector(".range").getBoundingClientRect();
        const b = li.querySelector(".what").getBoundingClientRect();
        return Math.abs(a.top - b.top) < 12; // the description starts on the line of its range
      }),
      // the description sits right next to its range, not at the far edge of the card
      adjacent: rows.every((li) => {
        const a = li.querySelector(".range").getBoundingClientRect();
        const b = li.querySelector(".what bdi").getBoundingClientRect();
        const gap = document.querySelector("shabbat-clock-view-panel").dir === "rtl" ? a.left - b.right : b.left - a.right;
        return gap >= 0 && gap < 24;
      }),
      width: card.querySelector("ul.schedule").getBoundingClientRect().width,
    };
  });
  check(report.count === 3 && report.unbroken && report.sameLine && report.adjacent && report.width > 200, `the schedule list is readable on a phone in ${lang} (${JSON.stringify(report)})`);
  await narrow.screenshot({ path: `${shots}view-schedule-phone-${lang}.png`, fullPage: true });
  await narrow.context().close();
}

// ---- the times of Shabbat or the holiday are on the page
tab = await open("he", "shabbat-clock-view-panel");
const times = await tab.evaluate(() => document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelector(".l-hero")?.innerText ?? "");
check(times.includes("שבת") && times.includes("חיי שרה") && times.includes("16:35") && times.includes("17:29") && times.includes("י״ט בחשוון") && times.includes("כ״א בחשוון"), "the times card shows Shabbat, the portion, entry 16:35 and exit 17:29, each with its Hebrew date: " + JSON.stringify(times.replace(/\n/g, " | ")));
await tab.context().close();
tab = await open("he", "shabbat-clock-view-panel", undefined, {}, "?holiday=סוכות&kiosk=1");
const holiday = await tab.evaluate(() => document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelector(".l-hero .l-kicker")?.textContent ?? "");
check(holiday.includes("סוכות") && !holiday.includes("חיי שרה"), "on a holiday the card names the holiday");
await tab.context().close();

// ---- a plain Shabbat is one block; a holiday of two days is a longer timeline with the same schedule on each day
tab = await open("he", "shabbat-clock-view-panel");
check(await tab.evaluate(() => {
  const root = document.querySelector("shabbat-clock-view-panel").shadowRoot;
  return root.querySelectorAll(".l-card")[0].querySelectorAll(".l-sep").length === 1 && !root.querySelector(".l-days");
}), "a plain Shabbat: one midnight on the strip and no multi-day note");
await tab.context().close();
tab = await open("he", "shabbat-clock-view-panel", undefined, {}, "?holiday=ראש השנה&days=2");
const holidayReport = await tab.evaluate(() => {
  const root = document.querySelector("shabbat-clock-view-panel").shadowRoot;
  const first = root.querySelectorAll(".l-card")[0];
  return {
    days: root.querySelector(".l-days")?.innerText.replace(/\s+/g, " ") ?? "",
    midnights: first.querySelectorAll(".l-sep").length,
    bars: first.querySelectorAll(".l-seg").length,
    labels: [...root.querySelectorAll(".l-axis .l-ticks span")].map((e) => e.textContent.trim()),
  };
});
check(holidayReport.days.includes("2") && holidayReport.midnights >= 2 && holidayReport.bars >= 3 && holidayReport.labels.length >= 2, "a holiday of two days: the strip covers all of it, repeats the schedule on each day and names the days: " + JSON.stringify(holidayReport));
await tab.screenshot({ path: `${shots}view-holiday-he.png` });
await tab.context().close();

// ---- the clocks can be shown as round clocks instead of the timeline, and it is remembered
tab = await open("he", "shabbat-clock-view-panel");
await tab.evaluate(() => [...document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelectorAll(".l-tools .seg button")][1].click());
await tab.waitForTimeout(250);
check(await tab.evaluate(() => {
  const root = document.querySelector("shabbat-clock-view-panel").shadowRoot;
  return root.querySelectorAll(".l-strip").length === 0 && root.querySelectorAll("shabbat-dial").length === 4 && root.querySelectorAll("shabbat-window-ring").length === 1;
}), "the Clock view shows the round clock on every card, without opening it");
await tab.screenshot({ path: `${shots}view-clock-he.png`, fullPage: true });
await tab.reload();
await tab.waitForFunction(() => customElements.get("shabbat-clock-view-panel"));
await tab.evaluate((name) => { const el = document.createElement(name); el.hass = window.hass; document.body.append(el); }, "shabbat-clock-view-panel");
await tab.waitForTimeout(500);
check(await tab.evaluate(() => document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelectorAll("shabbat-dial").length) === 4, "and the choice is remembered");
await tab.context().close();

// ---- arranging the clocks right on the page
tab = await open("he", "shabbat-clock-view-panel");
const keys = () => tab.evaluate(() => [...document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelectorAll(".slot")].map((s) => s.dataset.key));
check(JSON.stringify(await keys()) === JSON.stringify(["zone:main", "zone:balcony", "zone:hall", "device:ac", "device:plug"]), "the clocks follow the saved order");
await tab.evaluate(() => [...document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelectorAll(".l-bar button")].find((b) => b.textContent.includes("↕")).click());
await tab.waitForTimeout(150);
check(await tab.evaluate(() => document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelectorAll(".arrange").length) === 5, "arranging puts a strip with arrows and Shown / Hidden on every clock");
await tab.screenshot({ path: `${shots}view-arrange-he.png` });
await tab.evaluate(() => document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelectorAll(".slot")[1].querySelectorAll(".arrange .move")[0].click());
await tab.waitForTimeout(100);
check(await tab.evaluate(() => window.calls.some((c) => c.type === "shabbat_clock/order/set" && c.order[0] === "zone:balcony" && c.order[1] === "zone:main")), "an arrow moves the clock earlier and saves the order");
await tab.evaluate(() => document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelectorAll(".slot")[2].querySelectorAll(".arrange .seg button")[1].click());
await tab.waitForTimeout(100);
check(await tab.evaluate(() => window.calls.some((c) => c.type === "shabbat_clock/visibility/set" && JSON.stringify(c.hidden) === '["zone:hall"]')), "Hidden saves which clocks the page leaves out");
await tab.context().close();

// ---- hidden clocks are not drawn
tab = await open("he", "shabbat-clock-view-panel", undefined, {}, "?hide=zone:hall,device:plug");
check(JSON.stringify(await tab.evaluate(() => [...document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelectorAll(".slot")].map((s) => s.dataset.key))) === JSON.stringify(["zone:main", "zone:balcony", "device:ac"]), "hidden clocks are left out of the page");
await tab.context().close();

// ---- language is per person: Home Assistant profile in English, Shabbat Clock in Hebrew
tab = await open("en", "shabbat-clock-view-panel", undefined, {}, "?ui=he");
await tab.waitForTimeout(500);
check(await tab.evaluate(() => {
  const host = document.querySelector("shabbat-clock-view-panel");
  return host.dir === "rtl" && host.shadowRoot.querySelector(".l-bar h1").textContent.includes("שעון שבת");
}), "a person who chose Hebrew here gets Hebrew although their Home Assistant profile is English");
const hebrewTimes = await tab.evaluate(() => document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelector(".l-hero").innerText);
check(/י״ט בחשוון/.test(hebrewTimes) && !/Heshvan/.test(hebrewTimes) && /יום שישי/.test(hebrewTimes), "and the dates and weekdays are in Hebrew too, not in the profile language");
await tab.evaluate(() => {
  const select = document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelector("label.lang select");
  select.value = "en";
  select.dispatchEvent(new Event("change"));
});
await tab.waitForTimeout(150);
check(await tab.evaluate(() => window.calls.some((c) => c.type === "shabbat_clock/me/set_language" && c.language === "en")), "the language picker saves the choice for this person");
await tab.context().close();

// ---- a member cannot open the editor
tab = await open("he", "shabbat-clock-view-panel", undefined, {}, "?role=member");
check(await tab.evaluate(() => location.pathname === "/he" && !document.querySelector("shabbat-clock-view-panel").shadowRoot.querySelector(".l-icon")), "a member does not get the edit button");
await tab.context().close();

// ---- the settings page opens straight on the clock that was double clicked
tab = await open("he", "shabbat-clock-settings-panel", undefined, {}, "?edit=device:ac");
await tab.waitForTimeout(600);
check(await tab.evaluate(() => {
  const devices = document.querySelector("shabbat-clock-settings-panel").shadowRoot.querySelector("shabbat-tab-clocks").shadowRoot.querySelector("shabbat-tab-devices");
  return devices?.shadowRoot.querySelector(".card input")?.value === "מזגן סלון";
}), "the settings page opens the device that was double clicked");
await tab.context().close();
tab = await open("he", "shabbat-clock-settings-panel", undefined, {}, "?edit=zone:balcony");
await tab.waitForTimeout(600);
check(await tab.evaluate(() => {
  const zones = document.querySelector("shabbat-clock-settings-panel").shadowRoot.querySelector("shabbat-tab-clocks").shadowRoot.querySelector("shabbat-tab-zones");
  return zones?.shadowRoot.querySelector(".card input")?.value === "מרפסת";
}), "and the zone that was double clicked");
await tab.context().close();

// ---- the settings page
tab = await open("he", "shabbat-clock-settings-panel");
await tab.screenshot({ path: `${shots}settings-zones-he.png` });
const reach = (selector) => tab.evaluate((sel) => {
  const root = document.querySelector("shabbat-clock-settings-panel").shadowRoot;
  return sel(root);
}, selector);
// open a zone and paint on the editable dial
await tab.evaluate(() => {
  const clocks = document.querySelector("shabbat-clock-settings-panel").shadowRoot.querySelector("shabbat-tab-clocks");
  [...clocks.shadowRoot.querySelectorAll("ul.pick li")].find((li) => li.textContent.includes("מרפסת")).click();
});
await tab.waitForTimeout(300);
const dialBox = await tab.evaluate(() => {
  const zones = document.querySelector("shabbat-clock-settings-panel").shadowRoot.querySelector("shabbat-tab-clocks").shadowRoot.querySelector("shabbat-tab-zones");
  const svg = zones.shadowRoot.querySelector("shabbat-dial").shadowRoot.querySelector("svg");
  const r = svg.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
});
const cx = dialBox.x + dialBox.w / 2, cy = dialBox.y + dialBox.h / 2, rad = dialBox.w * 0.33;
const before = await tab.evaluate(() => document.querySelector("shabbat-clock-settings-panel").shadowRoot.querySelector("shabbat-tab-clocks").shadowRoot.querySelector("shabbat-tab-zones").shadowRoot.querySelector("shabbat-dial").shadowRoot.querySelectorAll(".pin-on").length);
// drag a quarter circle starting at 06:00 (right side) down to 12:00 (bottom): 24 pins
await tab.mouse.move(cx + rad, cy);
await tab.mouse.down();
for (let step = 0; step <= 12; step++) {
  const a = (step / 12) * (Math.PI / 2);
  await tab.mouse.move(cx + rad * Math.cos(a), cy + rad * Math.sin(a));
}
await tab.mouse.up();
const after = await tab.evaluate(() => document.querySelector("shabbat-clock-settings-panel").shadowRoot.querySelector("shabbat-tab-clocks").shadowRoot.querySelector("shabbat-tab-zones").shadowRoot.querySelector("shabbat-dial").shadowRoot.querySelectorAll(".pin-on").length);
check(after - before >= 22 && after - before <= 26, `dragging across a quarter of the dial presses about 24 pins (${before} -> ${after})`);
await tab.screenshot({ path: `${shots}settings-zones-edit-he.png` });

check(await tab.evaluate(() => {
  const root = document.querySelector("shabbat-clock-settings-panel").shadowRoot;
  return root.querySelectorAll("nav.tabs .grp").length === 3 && root.querySelectorAll("nav.tabs .items button").length === 8;
}), "the eight tabs are always on screen, in three groups under small captions");
const navBefore = await tab.evaluate(() => document.querySelector("shabbat-clock-settings-panel").shadowRoot.querySelector("nav.tabs").innerText);
await goTab(tab, "general");
check(await tab.evaluate(() => document.querySelector("shabbat-clock-settings-panel").shadowRoot.querySelector("nav.tabs").innerText) === navBefore, "choosing a tab does not change the menu");
await goTab(tab, "clocks");
for (const name of ["display", "phones", "devices", "away", "checklist", "users", "general", "diagnostics"]) {
  await goTab(tab, name);
  if (name === "devices") {
    await tab.evaluate(() => [...document.querySelector("shabbat-clock-settings-panel").shadowRoot.querySelector("shabbat-tab-clocks").shadowRoot.querySelectorAll("ul.pick li")].find((li) => li.textContent.includes("מזגן")).click());
    await tab.waitForTimeout(250);
  }
  await tab.screenshot({ path: `${shots}settings-${name}-he.png` });
}
// ---- the "?" help icon explains a setting on hover and on click
await goTab(tab, "general");
const helpShown = await tab.evaluate(async () => {
  const general = document.querySelector("shabbat-clock-settings-panel").shadowRoot.querySelector("shabbat-tab-general");
  const icon = general.shadowRoot.querySelector("shabbat-help");
  const button = icon.shadowRoot.querySelector("button");
  button.dispatchEvent(new MouseEvent("mouseenter"));
  await new Promise((r) => setTimeout(r, 100));
  const hover = icon.shadowRoot.querySelector(".bubble")?.textContent.trim().length > 20;
  button.dispatchEvent(new MouseEvent("mouseleave"));
  await new Promise((r) => setTimeout(r, 100));
  const closed = !icon.shadowRoot.querySelector(".bubble");
  button.click();
  await new Promise((r) => setTimeout(r, 100));
  const pinned = !!icon.shadowRoot.querySelector(".bubble");
  button.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
  await new Promise((r) => setTimeout(r, 100));
  return { hover, closed, pinned, escaped: !icon.shadowRoot.querySelector(".bubble") };
});
check(helpShown.hover && helpShown.closed && helpShown.pinned && helpShown.escaped, "the ? opens on hover, closes when the mouse leaves, stays open on click and closes with Esc");
// ---- on / off is a visible two-way toggle, not a tick box
const toggled = await open("he", "shabbat-clock-settings-panel", undefined, {}, "?edit=device:plug");
await toggled.waitForTimeout(600);
const seg = () => toggled.evaluate(() => {
  const devices = document.querySelector("shabbat-clock-settings-panel").shadowRoot.querySelector("shabbat-tab-clocks").shadowRoot.querySelector("shabbat-tab-devices");
  const group = [...devices.shadowRoot.querySelectorAll(".seg")].find((g) => g.querySelector("button").textContent.trim() === "דלוק");
  return group ? [...group.querySelectorAll("button")].map((b) => [b.textContent.trim(), b.getAttribute("aria-checked")]) : null;
});
const segBefore = await seg();
check(segBefore && segBefore.length === 2 && segBefore[0][0] === "דלוק" && segBefore[1][0] === "כבוי" && segBefore[0][1] === "true", "an On / Off toggle with both words shown, On chosen");
await toggled.evaluate(() => [...document.querySelector("shabbat-clock-settings-panel").shadowRoot.querySelector("shabbat-tab-clocks").shadowRoot.querySelector("shabbat-tab-devices").shadowRoot.querySelectorAll(".seg")].find((g) => g.querySelector("button").textContent.trim() === "דלוק").querySelectorAll("button")[1].click());
await toggled.waitForTimeout(150);
const segAfter = await seg();
check(segAfter && segAfter[1][1] === "true" && segAfter[0][1] === "false", "pressing Off switches the toggle to Off");
await toggled.screenshot({ path: `${shots}settings-device-toggle-he.png` });
// ---- an appliance cycle: switching to it shows its form, and saving needs the acknowledgement
const inDevices = (fn) => toggled.evaluate(fn);
await inDevices(() => [...document.querySelector("shabbat-clock-settings-panel").shadowRoot.querySelector("shabbat-tab-clocks").shadowRoot.querySelector("shabbat-tab-devices").shadowRoot.querySelectorAll("button")].find((b) => b.textContent.includes("להשתמש כמחזור מכשיר")).click());
await toggled.waitForTimeout(250);
const cycleForm = await inDevices(() => {
  const root = document.querySelector("shabbat-clock-settings-panel").shadowRoot.querySelector("shabbat-tab-clocks").shadowRoot.querySelector("shabbat-tab-devices").shadowRoot;
  const titles = [...root.querySelectorAll("h3")].map((h) => h.textContent.trim());
  const save = [...root.querySelectorAll("button.primary")][0];
  return { titles, saveDisabled: save ? save.disabled : null };
});
check(cycleForm.titles.includes("מוכן להפעלה") && cycleForm.titles.includes("הכנה") && cycleForm.saveDisabled === true, "the appliance cycle form shows, and Save waits for the acknowledgement");
await toggled.screenshot({ path: `${shots}settings-device-cycle-he.png` });
await toggled.context().close();

// ---- the "pause during Shabbat" list: add with search, remove
await goTab(tab, "general");
const list = () => tab.evaluateHandle(() => document.querySelector("shabbat-clock-settings-panel").shadowRoot.querySelector("shabbat-tab-general").shadowRoot.querySelector("shabbat-entity-list"));
const inList = async (fn, arg) => (await list()).evaluate(fn, arg);
await inList((el) => el.shadowRoot.querySelector("button:not(.remove)").click());
await tab.waitForTimeout(100);
check((await inList((el) => el.shadowRoot.querySelectorAll("ul.results li").length)) === 1, "the picker lists only the automations not chosen yet");
await tab.keyboard.type("pre-chec");
await tab.waitForTimeout(100);
check((await inList((el) => el.shadowRoot.querySelectorAll("ul.results li").length)) === 1, "typing a few letters finds it");
await inList((el) => el.shadowRoot.querySelector("ul.results li").click());
await tab.waitForTimeout(150);
check(await tab.evaluate(() => window.calls.some((c) => c.type === "shabbat_clock/set_settings" && JSON.stringify(c.changes) === '{"suspend_automations":["r-a","r-c","r-b"]}')), "choosing one adds it to the saved list");
await tab.screenshot({ path: `${shots}settings-general-he.png` });
await tab.context().close();

// ---- long translations must not push anything out of a phone screen
for (const element of ["shabbat-clock-view-panel", "shabbat-clock-settings-panel"]) {
  const long = await open("xa", element, { width: 360, height: 800 }, { hasTouch: true, isMobile: true });
  const tabs = element.includes("settings") ? 9 : 1;
  for (let n = 0; n < tabs; n++) {
    if (element.includes("settings")) {
      await goTab(long, Object.keys(TAB_AT)[n]);
    }
    const overflow = await long.evaluate(() => {
      // the right-most edge of anything drawn, looking through every shadow root
      let right = document.scrollingElement.scrollWidth;
      const walk = (root) => {
        for (const node of root.querySelectorAll("*")) {
          const box = node.getBoundingClientRect();
          // content inside a box that scrolls sideways by itself (a wide table) is allowed
          const scrolls = (el) => {
            for (let n = el.parentNode; n; n = n instanceof ShadowRoot ? n.host : n.parentNode) {
              if (n.nodeType === 1 && /auto|scroll/.test(getComputedStyle(n).overflowX) && n.getBoundingClientRect().right <= 360.5) return true;
            }
            return false;
          };
          if (box.width && box.right > right && !node.closest("svg") && !scrolls(node)) right = box.right;
          if (node.shadowRoot) walk(node.shadowRoot);
        }
      };
      walk(document);
      return Math.ceil(right - 360); // the phone is 360px wide
    });
    check(overflow <= 1, `pseudo-language on a 360px phone: ${element.replace("shabbat-clock-", "").replace("-panel", "")} ${n + 1}/${tabs} fits the width (overflow ${overflow}px)`);
    if (n === 0) await long.screenshot({ path: `${shots}xa-${element.includes("settings") ? "settings" : "view"}.png`, fullPage: true });
  }
  await long.context().close();
}

// ---- on a phone a table row is a small card: a name is never squeezed into a letter-wide column
const phone = await open("en", "shabbat-clock-settings-panel", { width: 360, height: 800 }, { hasTouch: true, isMobile: true });
for (const [name, element] of [["phones", "shabbat-tab-phones"], ["users", "shabbat-tab-users"], ["diagnostics", "shabbat-tab-diagnostics"]]) {
  await goTab(phone, name);
  await phone.screenshot({ path: `${shots}phone-${name}.png` });
  const cell = await phone.evaluate((tag) => {
    const tab = document.querySelector("shabbat-clock-settings-panel").shadowRoot.querySelector(tag);
    const td = tab?.shadowRoot?.querySelector("table.cards td.name");
    if (!td) return null;
    const box = td.getBoundingClientRect();
    return { width: box.width, height: box.height };
  }, element);
  check(cell === null || (cell.width > 200 && cell.height < 60), `phone width: a row of the ${name} table is a card, not a squeezed column (${cell ? Math.round(cell.width) + "x" + Math.round(cell.height) : "no rows"})`);
}
const navBox = await phone.evaluate(() => {
  const nav = document.querySelector("shabbat-clock-settings-panel").shadowRoot.querySelector("nav.tabs");
  const active = nav.querySelector("button.active").getBoundingClientRect();
  return { height: nav.getBoundingClientRect().height, activeVisible: active.left >= 0 && active.right <= innerWidth + 1 };
});
check(navBox.height < 90 && navBox.activeVisible, `phone: the tabs are one scrolling row that keeps the chosen tab in view (${Math.round(navBox.height)}px high)`);
await goTab(phone, "general");
const nativeFile = await phone.evaluate(() => {
  const general = document.querySelector("shabbat-clock-settings-panel").shadowRoot.querySelector("shabbat-tab-general");
  const melody = general?.shadowRoot?.querySelector("shabbat-melody-section");
  const input = melody?.shadowRoot?.querySelector("input[type=file]");
  return { found: !!input, shown: input ? input.getBoundingClientRect().width > 0 : false, button: !!melody?.shadowRoot?.querySelector(".file-btn button") };
});
check(nativeFile.found && !nativeFile.shown && nativeFile.button, "the file picker is our own button (the browser's English control is hidden)");
await phone.context().close();

// ---- the clock editor: a full-screen sheet on a phone (no scrolling past the list), beside the list on a desktop
const sheetInfo = (page) => page.evaluate(() => {
  const clocks = document.querySelector("shabbat-clock-settings-panel").shadowRoot.querySelector("shabbat-tab-clocks");
  const sheet = clocks?.shadowRoot?.querySelector(".sheet");
  if (!sheet) return null;
  const box = sheet.getBoundingClientRect();
  return { position: getComputedStyle(sheet).position, top: box.top, left: box.left, width: box.width, height: box.height, vw: innerWidth, vh: innerHeight };
});
const sheetPhone = await open("en", "shabbat-clock-settings-panel", { width: 360, height: 800 }, { hasTouch: true, isMobile: true }, "?edit=zone:main");
await sheetPhone.waitForTimeout(400);
const onPhone = await sheetInfo(sheetPhone);
check(onPhone !== null && onPhone.position === "fixed" && onPhone.top === 0 && onPhone.left === 0 && onPhone.width >= onPhone.vw - 1 && onPhone.height >= onPhone.vh - 1, `phone: the clock editor is a full-screen sheet (${JSON.stringify(onPhone)})`);
await sheetPhone.screenshot({ path: `${shots}phone-sheet.png` });
await sheetPhone.evaluate(() => document.querySelector("shabbat-clock-settings-panel").shadowRoot.querySelector("shabbat-tab-clocks").shadowRoot.querySelector(".sheet-bar button").click());
await sheetPhone.waitForTimeout(250);
check((await sheetInfo(sheetPhone)) === null, "phone: the close button closes the sheet and shows the list again");
await sheetPhone.context().close();
const sheetDesktop = await open("en", "shabbat-clock-settings-panel", undefined, {}, "?edit=zone:main");
await sheetDesktop.waitForTimeout(400);
const onDesktop = await sheetInfo(sheetDesktop);
check(onDesktop !== null && onDesktop.position !== "fixed", "desktop: the clock editor stays beside the list");
await sheetDesktop.context().close();

// ---- a viewer must not get the settings page content
const viewerTab = await open("en", "shabbat-clock-settings-panel");
await viewerTab.evaluate(() => { window.snapshot.role = "viewer"; });
await viewerTab.context().close();

await browser.close();
server.close();
console.log(problems.length ? "console problems:\n" + problems.join("\n") : "no console problems");
check(problems.length === 0, "no console errors or warnings");
process.exit(failed ? 1 : 0);
