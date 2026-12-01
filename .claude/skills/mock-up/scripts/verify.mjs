#!/usr/bin/env node
/* ==========================================================================
   verify.mjs: screenshot + error check for a mock-up folder.
   Usage:  node verify.mjs <mockup-dir> [--out <dir>] [--quick]
   - Serves the folder on a local port, drives headless Chrome over CDP.
   - Captures every route on desktop (light), the first route in dark mode,
     every main tab on iPhone (in-frame), the bubble menu open, iPad portrait
     and landscape, and the desktop device-preview stage.
   - Reports console errors, uncaught exceptions, failed requests, and
     horizontal overflow on phone (the most common responsive bug).
   Requires Node 22+ (global WebSocket) and Google Chrome / Chromium.
   Set CHROME_PATH if Chrome is not in a standard location.
   ========================================================================== */
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const args = process.argv.slice(2);
const root = path.resolve(args.find((a) => !a.startsWith('--')) || '.');
const outIdx = args.indexOf('--out');
const out = path.resolve(outIdx > -1 ? args[outIdx + 1] : path.join(os.tmpdir(), 'mockup-verify-' + Date.now()));
const quick = args.includes('--quick');
fs.mkdirSync(out, { recursive: true });
if (!fs.existsSync(path.join(root, 'index.html'))) { console.error('No index.html in ' + root); process.exit(2); }
if (typeof WebSocket === 'undefined') { console.error('Node 22+ is required (global WebSocket).'); process.exit(2); }

/* ---------- static server ---------- */
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p);
  if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (e, d) => {
    if (e) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'content-type': types[path.extname(f).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(d);
  });
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = 'http://127.0.0.1:' + server.address().port + '/';

/* ---------- chrome ---------- */
function findChrome() {
  const c = [process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser',
    'C:/Program Files/Google/Chrome/Application/chrome.exe'];
  return c.find((p) => p && fs.existsSync(p));
}
const chromePath = findChrome();
if (!chromePath) { console.error('Chrome not found. Install Google Chrome or set CHROME_PATH.'); server.close(); process.exit(3); }
const port = 9300 + Math.floor(Math.random() * 500);
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mockup-chrome-'));
const chrome = spawn(chromePath, ['--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + profile, '--no-first-run',
  '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars', '--disable-background-timer-throttling',
  '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--disable-extensions', 'about:blank'], { stdio: 'ignore' });
const cleanup = () => { try { chrome.kill('SIGKILL'); } catch (e) { /* */ } server.close(); try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) { /* */ } };
process.on('exit', cleanup);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ver = null;
for (let i = 0; i < 60 && !ver; i++) { try { ver = await (await fetch('http://127.0.0.1:' + port + '/json/version')).json(); } catch (e) { await sleep(250); } }
if (!ver) { console.error('Chrome did not start.'); process.exit(3); }

// Drive the tab Chrome opened at launch: a tab created later can be treated as
// "background" by headless Chrome, which stalls rendering and screenshots.
let tab = null;
for (let i = 0; i < 20 && !tab; i++) {
  const list = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
  tab = list.find((t) => t.type === 'page') || null;
  if (!tab) await sleep(200);
}
if (!tab) tab = await (await fetch('http://127.0.0.1:' + port + '/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const pending = new Map(); const problems = []; let phase = 'boot';
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
  if (m.method === 'Runtime.exceptionThrown') problems.push('[' + phase + '] EXCEPTION: ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).split('\n').slice(0, 3).join(' | '));
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') problems.push('[' + phase + '] console.error: ' + m.params.args.map((a) => a.value || a.description).join(' '));
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error' && !/favicon/.test(m.params.entry.url || '')) problems.push('[' + phase + '] ' + m.params.entry.text + ' ' + (m.params.entry.url || ''));
});
const send = (method, params = {}) => Promise.race([
  new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); }),
  sleep(method === 'Page.captureScreenshot' ? 12000 : 20000).then(() => ({ timeout: true, method })),
]);
await send('Runtime.enable'); await send('Page.enable'); await send('Log.enable');
await send('Page.bringToFront');
await send('Emulation.setFocusEmulationEnabled', { enabled: true });

const evalJS = async (expr) => {
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.timeout) { problems.push('[' + phase + '] timeout evaluating: ' + expr.slice(0, 60)); return undefined; }
  if (r.result?.exceptionDetails) { problems.push('[' + phase + '] eval error: ' + (r.result.exceptionDetails.exception?.description || '').split('\n')[0]); return undefined; }
  return r.result?.result?.value;
};
const size = (w, h, dpr, mobile) => send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr || 1, mobile: !!mobile });
const nav = async (url, wait) => { await send('Page.navigate', { url }); await sleep(wait || 1600); };
const shots = [];
const shot = async (name) => {
  const r = await send('Page.captureScreenshot', { format: 'png' });
  if (r.timeout || !r.result) { problems.push('[' + phase + '] screenshot timed out: ' + name); return; }
  const f = path.join(out, name + '.png'); fs.writeFileSync(f, Buffer.from(r.result.data, 'base64')); shots.push(f);
};
const go = async (route, wait) => { await evalJS("location.hash = '#/" + route + "'"); await sleep(wait || 700); };
const overflow = async (label) => {
  const o = await evalJS("(() => { const d = document.documentElement; const v = document.getElementById('view'); return { doc: d.scrollWidth - d.clientWidth, view: v ? v.scrollWidth - v.clientWidth : 0 }; })()");
  if (o && (o.doc > 1 || o.view > 1)) problems.push('[' + label + '] horizontal overflow on phone: page +' + o.doc + 'px, view +' + o.view + 'px');
};

/* ---------- run ---------- */
phase = 'desktop';
await size(1440, 900);
await nav(base, 2200);
const info = await evalJS('JSON.stringify({ routes: (App.ROUTES || []).map(r => r.id), main: (App.NAV.main || []).map(r => r.id), more: (App.NAV.more || []).map(r => r.id), placeholders: /\\{\\{[A-Z_]+\\}\\}/.test(document.documentElement.outerHTML), views: Object.keys(App.views || {}) })');
if (!info) { console.error('App did not boot. Problems:\n' + problems.join('\n')); process.exit(1); }
const meta = JSON.parse(info);
if (meta.placeholders) problems.push('[config] unfilled {{PLACEHOLDER}} text is visible in the page');
if (meta.main.length !== 4) problems.push('[config] App.NAV.main has ' + meta.main.length + ' tabs; the mobile standard is exactly 4');
if (meta.more.length > 6) problems.push('[config] App.NAV.more has ' + meta.more.length + ' items; only 6 fit as bubbles');
const missing = meta.routes.filter((r) => !meta.views.includes(r));
if (missing.length) problems.push('[config] routes without a view (show "coming next"): ' + missing.join(', '));

for (const r of meta.routes) { phase = 'desktop/' + r; await go(r); await shot('desktop-' + r); }
phase = 'desktop/dark';
await evalJS("App.state.settings.theme = 'dark'; App.applyBranding(); App.rerender(); 'ok'"); await sleep(400);
await go(meta.routes[0]); await shot('desktop-dark-' + meta.routes[0]);
if (!quick && meta.routes[1]) { await go(meta.routes[1]); await shot('desktop-dark-' + meta.routes[1]); }
await evalJS("App.state.settings.theme = 'light'; App.saveNow(); App.applyBranding(); 'ok'");

phase = 'iphone';
await size(393, 852, 2, true);
await nav(base + '?embed=iphone#/' + meta.routes[0], 2000);
for (const r of meta.main) { phase = 'iphone/' + r; await go(r); await overflow('iphone/' + r); await shot('iphone-' + r); }
if (!quick) for (const r of meta.more) { phase = 'iphone/' + r; await go(r); await overflow('iphone/' + r); await shot('iphone-' + r); }
phase = 'iphone/bubbles';
await go(meta.routes[0]);
await evalJS("document.querySelector('.fab').click()"); await sleep(900); await shot('iphone-bubbles-open');
await evalJS("document.querySelector('.fab').click()"); await sleep(600);
const stillOpen = await evalJS("document.body.classList.contains('fab-open')");
if (stillOpen) problems.push('[iphone/bubbles] the X did not close the bubble menu');

phase = 'ipad';
await size(820, 1180, 1, true);
await nav(base + '?embed=ipad#/' + meta.routes[0], 1800);
await overflow('ipad/' + meta.routes[0]); await shot('ipad-' + meta.routes[0]);
if (!quick && meta.main[1]) { await go(meta.main[1]); await overflow('ipad/' + meta.main[1]); await shot('ipad-' + meta.main[1]); }
await size(1180, 820, 1, true);
await nav(base + '?embed=ipad#/' + meta.routes[0], 1500); await shot('ipad-landscape-' + meta.routes[0]);

phase = 'stage';
await size(1440, 900);
await nav(base + '#/' + meta.routes[0], 1800);
const hasStage = await evalJS("!!document.querySelector('[data-device=iphone]')");
if (hasStage) {
  await evalJS("document.querySelector('[data-device=iphone]').click()"); await sleep(2500); await shot('stage-iphone');
  if (!quick) { await evalJS("document.querySelector('[data-ds=ipad]') && document.querySelector('[data-ds=ipad]').click()"); await sleep(2500); await shot('stage-ipad'); }
}

/* ---------- optional scripted flows: --steps flows.json ----------
   [{ "device": "desktop"|"iphone"|"ipad", "route": "pos", "eval": "document.querySelector('…').click()",
      "expect": "App.state.orders.length > 100", "wait": 600, "shot": "name" }, …]
   "device" reloads into that device; "expect" must evaluate truthy or it is reported. */
const stepsIdx = args.indexOf('--steps');
if (stepsIdx > -1) {
  const steps = JSON.parse(fs.readFileSync(path.resolve(args[stepsIdx + 1]), 'utf8'));
  const sizes = { desktop: [1440, 900, 1, false, ''], iphone: [393, 852, 2, true, '?embed=iphone'], ipad: [820, 1180, 1, true, '?embed=ipad'] };
  for (const [i, s] of steps.entries()) {
    phase = 'step ' + (i + 1) + (s.shot ? ' (' + s.shot + ')' : '');
    if (s.device) { const z = sizes[s.device]; await size(z[0], z[1], z[2], z[3]); await nav(base + z[4] + '#/' + (s.route || meta.routes[0]), 1800); }
    else if (s.route) await go(s.route);
    if (s.eval) { await evalJS(s.eval); await sleep(s.wait || 500); }
    if (s.expect) { const ok = await evalJS('!!(' + s.expect + ')'); if (!ok) problems.push('[' + phase + '] expectation failed: ' + s.expect); }
    if (s.shot) await shot('step-' + s.shot);
  }
}

/* ---------- report ---------- */
const report = ['Mock-up verification', 'Folder: ' + root, 'Screenshots: ' + out, 'Routes: ' + meta.routes.join(', '), '',
  problems.length ? 'PROBLEMS (' + problems.length + '):' : 'No console errors, exceptions, overflow or config problems found.', ...problems, '', 'Files:', ...shots.map((f) => '  ' + f)].join('\n');
fs.writeFileSync(path.join(out, 'report.txt'), report);
console.log(report);
try { await fetch('http://127.0.0.1:' + port + '/json/close/' + tab.id); } catch (e) { /* */ }
ws.close();
cleanup();
process.exit(problems.length ? 1 : 0);
