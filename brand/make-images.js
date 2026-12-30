// Draws the X header and the link preview image from the game's own drawings in index.html.
// Run: PW=/path/to/playwright node brand/make-images.js   (uses the Chrome on this computer)
// Text is placed by the visible edge of its letters, not its box, so edges line up exactly.
const { chromium } = require(process.env.PW || 'playwright'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const symbols = html.match(/<symbol id="art-[\s\S]*?<\/symbol>/g).join('');
const modes = [['t20', 'T20 Blast', '19-0', '#60a5fa'], ['test', 'Test Cricket', '21-0', '#f87171'], ['wc', 'World Cup', '11-0', '#c084fc']];

const IMAGES = [
  // X stores 1500 x 500 but a profile shows only the middle 1250 (checked December 2026), with the
  // profile picture over the bottom left. So everything sits between 197 and 1303, and above 330.
  { file: 'brand/x-banner.png', w: 1500, h: 500, left: 197, right: 1303, top: 112, lines: ['Free cricket games'], logoCap: 120, gap: 36, games: true, scale: 1 },
  // Chats show this at about 300px wide, so few words and big ones
  { file: 'og-image.png', w: 1200, h: 630, left: 72, right: 1128, top: 72, lines: ['Take one player', 'from club cricket', 'to England'], logoCap: 124, gap: 44, leading: 1.18, tiles: { gap: 48, bottom: 558 } },
];

// Runs in the page
function draw(i, symbols, modes) {
  const F = 'system-ui, -apple-system, sans-serif', ctx = document.createElement('canvas').getContext('2d');
  const ink = (t, size, ls) => { ctx.font = `900 ${size}px ${F}`; ctx.letterSpacing = ls * size + 'px'; const m = ctx.measureText(t); return { l: -m.actualBoundingBoxLeft, w: m.actualBoundingBoxLeft + m.actualBoundingBoxRight, cap: ctx.measureText('1').actualBoundingBoxAscent }; };
  const text = (t, size, ls, base, fill) => `<text x="${i.left - ink(t, size, ls).l}" y="${base}" font-size="${size}" letter-spacing="${ls * size}" fill="${fill}">${t}</text>`;
  const logo = i.logoCap / ink('19-0', 1000, -.05).cap * 1000, L = ink('19-0', logo, -.05), base = i.top + i.logoCap;
  // The longest line is exactly as wide as the logo
  // (measured a few times over, because the system font changes its spacing with size)
  let size = 50; for (let n = 0; n < 6; n++) size *= L.w / Math.max(...i.lines.map(t => ink(t, size, -.03).w));
  const cap = ink('T', size, -.03).cap;
  const bases = i.lines.map((_, n) => base + i.gap + cap + n * size * (i.leading || 1)), foot = bases[bases.length - 1];
  // Steps: ball level with the top of the logo, floor level with the last line, right side on the margin
  const floor = 211, k = (foot - i.top) / (floor - 7);
  let art = i.games ? '' : `<svg x="${i.right - 341 * k}" y="${i.top - 7 * k}" width="${350 * k}" height="${floor * k}" viewBox="0 0 350 ${floor}">${symbols.match(/<symbol id="art-ladder"[^>]*>([\s\S]*?)<\/symbol>/)[1]}</svg>`;
  // Or all four games in a row: drawings as tall as the logo, names level with the line under it
  if (i.games) { const a = i.logoCap / .72, step = 176, last = i.right - 60;
    art = [['career', 'Career Mode', '', '#f9c846'], ...modes].map(([id, n, , c], x) => `<g transform="translate(${last - (3 - x) * step} 0)"><svg x="${-a / 2}" y="${i.top - a * .16}" width="${a}" height="${a}" viewBox="0 0 100 100" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><use href="#art-${id}"/></svg><text y="${foot}" text-anchor="middle" font-size="25" letter-spacing="-.4" style="font-weight:800" fill="#fff">${n}</text></g>`).join(''); }
  let tiles = '';
  if (i.tiles) { const y = foot + i.tiles.gap, h = i.tiles.bottom - y, g = 20, w = (i.right - i.left - g * 2) / 3, a = 78;
    tiles = modes.map(([id, n, s, c], x) => `<g transform="translate(${i.left + x * (w + g)} ${y})"><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="16" fill="${c}" fill-opacity=".13" stroke="${c}" stroke-opacity=".6" stroke-width="2"/><svg x="22" y="${(h - a) / 2}" width="${a}" height="${a}" viewBox="0 0 100 100" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><use href="#art-${id}"/></svg><text x="122" y="${h / 2 - 5}" font-size="28" letter-spacing="-.5" fill="#fff">${n}</text><text x="122" y="${h / 2 + 27}" font-size="22" style="font-weight:400" fill="#d6d6e6">Try to go ${s}</text></g>`).join(''); }
  document.body.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${i.w}" height="${i.h}" style="display:block;background:#0d0d12;font-family:${F};font-weight:900"><defs>${symbols}<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f9c846"/><stop offset=".55" stop-color="#f97316"/><stop offset="1" stop-color="#e11d48"/></linearGradient></defs>${art}${text('19-0', logo, -.05, base, 'url(#g)')}${i.lines.map((t, n) => text(t, size, -.03, bases[n], '#fff')).join('')}${tiles}</svg>`;
  return { logo: Math.round(logo), text: Math.round(size), width: Math.round(L.w), foot: Math.round(foot) };
}
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  for (const i of IMAGES) {
    const p = await b.newPage({ viewport: { width: i.w, height: i.h }, deviceScaleFactor: i.scale || 2 });
    await p.setContent('<!DOCTYPE html><body style="margin:0">');
    console.log(i.file, await p.evaluate(`(${draw})(${JSON.stringify(i)}, ${JSON.stringify(symbols)}, ${JSON.stringify(modes)})`));
    await p.screenshot({ path: path.join(root, i.file) }); await p.close();
  }
  await b.close();
})();
