// Mở app qua file:// bằng Playwright có sẵn trong máy; đặt localStorage trước khi trang chạy, gom lỗi console.
const path = require('path');
const { chromium } = require('playwright');
const { makeUnit, makeReview } = require('./fixtures/unit');
// Dữ liệu mẫu cho test giao diện: Unit 1 (8 ngày) + Review 1 (2 ngày), không có audio.
function fixtureData() {
  const units = { '1': { name: 'Leisure time', name_vi: 'Thời gian rảnh rỗi' }, R1: { name: 'Review 1', name_vi: 'Ôn tập Unit 1–3' } };
  const days = [];
  [makeUnit('1'), makeReview('R1')].forEach((u) => u.days.forEach((d) => days.push(Object.assign({ day: days.length + 1, unit: u.id }, d))));
  return { units, days };
}
const http = require('http'), fs = require('fs');
const ROOT = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg' };
// Phục vụ thư mục app qua http như GitHub Pages (file:// chặn font preload vì CORS).
let server, INDEX;
function serve() {
  if (server) return Promise.resolve(INDEX);
  server = http.createServer((req, res) => {
    const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => { INDEX = 'http://127.0.0.1:' + server.address().port + '/index.html'; server.unref(); ok(INDEX); }));
}

async function openApp(opt = {}) {
  await serve();
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  const preset = Object.assign({}, opt.preset || {});
  if (opt.seed) preset.e8gs_progress_v1 = JSON.stringify(opt.seed);
  await ctx.addInitScript((p) => {
    if (sessionStorage.getItem('__seeded')) return;
    sessionStorage.setItem('__seeded', '1');
    Object.keys(p).forEach((k) => localStorage.setItem(k, p[k]));
  }, preset);
  // speech: 'fake' = giọng máy giả (ghi lại câu được đọc vào window.__spoken), 'none' = trình duyệt không có giọng đọc.
  if (opt.speech === 'none') await ctx.addInitScript(() => { delete window.speechSynthesis; delete window.SpeechSynthesisUtterance; });
  if (opt.speech === 'fake') await ctx.addInitScript(() => {
    window.__spoken = []; let cur = null, t = null;
    function U(text) { this.text = text; this.lang = ''; this.rate = 1; this.pitch = 1; this.voice = null; }
    const fin = (u, ev) => { if (u[ev]) u[ev]({ type: ev, error: 'interrupted' }); };
    const syn = {
      speaking: false, onvoiceschanged: null,
      getVoices: () => [{ name: 'Fake US', lang: 'en-US' }, { name: 'Fake GB', lang: 'en-GB' }],
      speak(u) { window.__spoken.push({ text: u.text, rate: u.rate, pitch: u.pitch, voice: u.voice && u.voice.name }); if (cur) return; cur = u; t = setTimeout(function next() { const x = cur; cur = null; fin(x, 'onend'); }, 20); },
      cancel() { clearTimeout(t); const x = cur; cur = null; if (x) fin(x, 'onerror'); },
      pause() {}, resume() {},
    };
    Object.defineProperty(window, 'speechSynthesis', { value: syn, configurable: true });
    window.SpeechSynthesisUtterance = U;
  });
  const data = opt.data === 'real' ? null : (opt.data || fixtureData());
  if (data) await ctx.route('**/data.js', (r) => r.fulfill({ contentType: 'text/javascript', body: 'window.UNITS=' + JSON.stringify(data.units) + ';window.DAYS=' + JSON.stringify(data.days) + ';' }));
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  try {
  await page.goto(INDEX + (opt.hash || ''));
  await page.waitForSelector('#app > *', { timeout: 5000 });
  const skip = await page.$('.ob-skip'); if (skip) { await skip.click(); await page.waitForSelector('.ob', { state: 'detached' }); }
  } catch (e) { await browser.close(); throw e; }
  return { page, browser, errors };
}
module.exports = { openApp, fixtureData };
