// Career Mode pictures: small drawings for choices and awards. The page's CSS turns the choice drawings into neon outlines.
const CareerArt = (() => {
  const I = '#0d0d12', W = '#ffffff';
  const R = (x, y, w, h, f = I, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" rx="${r}"/>`, O = (x, y, r, f = I) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`, P = (d, f = I) => `<path d="${d}" fill="${f}"/>`, L = (d, w = 4, c = I) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const wins = (x, y, c, r, g, f = '#f9c846') => { let o = ''; for (let i = 0; i < c; i++) for (let j = 0; j < r; j++) o += R(x + i * g, y + j * g, 6, 7, f); return o; }, G = '#1f8f6d', sun = O(134, 20, 9, W), land = R(0, 78, 160, 12, G), T = '#ff5a4a', B = '#5b2be0', wheels = (a, b, y = 72) => O(a, y, 9) + O(b, y, 9) + O(a, y, 4, W) + O(b, y, 4, W), dumb = R(48, 42, 64, 7) + R(40, 28, 12, 35, B, 3) + R(108, 28, 12, 35, B, 3) + R(32, 35, 9, 21, I, 2) + R(119, 35, 9, 21, I, 2);
  const cottage = land + sun + R(48, 46, 62, 32, W) + P('M40 48 79 20l39 28z', T) + R(94, 22, 9, 17, I) + R(72, 56, 14, 22, B) + R(54, 54, 11, 11, '#f9c846') + R(93, 54, 11, 11, '#f9c846') + O(34, 72, 9, G) + O(124, 71, 10, G), phone = R(58, 10, 44, 72, I, 8) + R(63, 18, 34, 54, W, 2) + P('M73 34v22l18-11z', T), note = R(38, 28, 84, 42, G, 5) + R(45, 35, 70, 28, '#d8ffe9', 3) + O(80, 49, 10, G);
  const PIC = {
    flat: land + sun + R(54, 14, 50, 64, B) + wins(61, 21, 4, 5, 11) + R(24, 38, 28, 40, I) + wins(29, 44, 2, 3, 11, W) + R(106, 30, 30, 48, I) + wins(112, 37, 2, 4, 11, W),
    cottage,
    home: cottage,
    town: land + [[34, T], [64, W], [94, B]].map(([x, f]) => R(x, 24, 30, 54, f) + R(x - 1, 19, 32, 6) + R(x + 5, 32, 7, 11, '#f9c846') + R(x + 18, 32, 7, 11, '#f9c846') + R(x + 11, 58, 9, 20)).join(''),
    manor: land + sun + R(22, 40, 116, 38, W) + P('M18 41 32 26h96l14 15z', B) + P('M60 40 80 18l20 22z', T) + R(60, 40, 40, 38, '#ffe9b8') + R(74, 56, 12, 22) + wins(28, 50, 2, 1, 14) + wins(108, 50, 2, 1, 14),
    pent: land + R(46, 10, 68, 68, '#8fd8ff') + L('M46 30h68M46 50h68M69 10v68M92 10v68', 3) + R(38, 6, 84, 6) + R(76, 64, 9, 14, '#f9c846') + R(20, 50, 22, 28, B) + R(118, 44, 24, 34, B),
    farm: land + sun + P('M38 78V44l27-22 27 22v34z', T) + L('M54 78V54h22v24M54 54l22 24M76 54 54 78', 3, W) + O(120, 66, 11, W) + O(130, 62, 5) + R(113, 74, 3, 8) + R(124, 74, 3, 8),
    box: land + R(48, 34, 64, 44, '#c98a3a', 3) + R(74, 34, 12, 16, '#f0cf73') + R(48, 34, 64, 6, '#9f6a42'),
    flats: land + R(28, 26, 44, 52, W) + wins(35, 33, 3, 4, 12, B) + R(88, 26, 44, 52, T) + wins(95, 33, 3, 4, 12, W),
    film: R(38, 34, 60, 38, I, 6) + P('M98 47l24-13v38L98 59z') + O(55, 24, 11, T) + O(82, 24, 11, B) + O(55, 24, 4, W) + O(82, 24, 4, W) + O(52, 53, 6, T),
    mic: R(66, 10, 28, 42, T, 14) + L('M56 40q0 24 24 24t24-24M80 64v14M64 79h32', 5) + L('M70 24h20M70 33h20', 3, W),
    phone,
    lock: L('M62 42V30q0-17 18-17t18 17v12', 7) + R(50, 40, 60, 40, B, 8) + O(80, 57, 6, '#f9c846') + R(78, 58, 4, 12, '#f9c846'),
    whistle: O(70, 52, 23, T) + R(68, 29, 54, 18, T, 4) + O(70, 52, 10) + L('M52 38Q38 16 60 12', 4),
    physio: O(80, 46, 33, W) + R(72, 24, 16, 44, T, 4) + R(58, 38, 44, 16, T, 4),
    mind: P('M54 80V62q-13-9-13-25 0-25 34-25 32 0 32 28l9 14h-10v14H92v12z', B) + L('M62 42q0-14 14-14t13 11-12 9 3 10', 5, '#f9c846'),
    nothing: O(80, 45, 30, W) + L('M68 45h24', 6),
    magazine: R(52, 8, 56, 74, W, 2) + R(52, 8, 56, 15, T) + O(80, 42, 11, W) + P('M62 82V66q0-11 18-11t18 11v16z', B) + R(58, 30, 9, 3) + R(58, 36, 7, 3),
    dumbbell: dumb,
    bat: `<g transform="rotate(35 80 45)">${R(71, 24, 18, 58, '#f0cf73', 5) + R(76, 2, 8, 26, T, 3)}</g>` + O(116, 66, 10, T) + L('M109 60q7 5 13 12', 2, W),
    sports: land + P('M22 70q2-15 24-18l18-15h32l18 16q24 3 24 17z', T) + P('M68 41h11v11H56zM84 41h10l11 11H84z', '#8fd8ff') + wheels(50, 112),
    classic: land + P('M24 70V54q20-4 28-4l9-18h36l11 18h22q8 4 8 20z', '#27a884') + P('M65 37h13v13H59zM83 37h12l7 13H83z', W) + wheels(48, 114),
    camper: land + R(28, 24, 100, 46, W, 9) + R(28, 46, 100, 24, '#45b8ff', 4) + R(36, 30, 20, 13, I, 2) + R(62, 30, 20, 13, I, 2) + R(100, 30, 22, 14, I, 2) + wheels(52, 106),
    beach: R(0, 60, 160, 30, '#ffe39a') + R(0, 50, 160, 12, '#2f8fe0') + O(130, 22, 12, W) + L('M70 80Q74 50 68 30', 5, '#9f6a42') + P('M68 30Q42 22 34 42q18-8 34-12Q58 8 82 8q-2 14-14 22 24-10 38 10-20-4-38-10z', G) + P('M96 76l30-6v5l-30 7z', T),
    mountain: P('M8 84 58 18l36 66z', B) + P('M74 84l38-46 40 46z') + P('M43 38 58 18l12 22-10-5-7 7z', W) + P('M101 51l11-13 12 14-10-3z', W) + L('M20 78l40-14', 3, W),
    coffee: P('M48 36h56v24q0 20-28 20T48 60z', W) + L('M104 42q18-2 16 11t-20 11', 6, W) + `<g class="mv">${L('M64 28q-6-8 0-16M80 28q-6-8 0-16M94 28q-6-8 0-16', 4)}</g>` + R(40, 80, 76, 6, I, 3),
    rocket: `<g class="mv">${P('M80 4q20 20 16 50H64Q60 24 80 4z', W) + P('M64 40 48 60h16zM96 40l16 20H96z', T) + O(80, 30, 7, '#45b8ff') + P('M70 56h20L80 82z', '#ff9640')}</g>` + O(26, 24, 3, W) + O(132, 40, 3, W) + O(122, 14, 2, W),
    crown: P('M38 70 32 28l26 18 22-32 22 32 26-18-6 42z', '#ffe08a') + R(38, 70, 84, 9) + O(80, 54, 6, T) + O(56, 57, 4, B) + O(104, 57, 4, B),
    bank: land + P('M36 34 80 12l44 22z') + [44, 66, 88, 110].map(x => R(x - 3, 38, 11, 32, W)).join('') + R(38, 70, 86, 8),
    cheque: note + `<g transform="translate(8 -13)">${note}</g>`,
    tools: `<g transform="rotate(-38 80 45)">${R(75, 24, 9, 60, '#9f6a42', 3) + R(60, 10, 40, 18, I, 3)}</g>` + `<g transform="rotate(40 80 45)">${R(75, 8, 10, 50, '#f0cf73', 2) + R(72, 56, 16, 26, T, 4)}</g>`,
    plane: `<g class="mv">${P('M22 50q30-14 98-20 18 0 18 7t-20 10L46 62z', W) + P('M66 50 44 80h13l42-36zM74 36 58 14h11l30 18z', T) + P('M28 48 18 28h10l16 14z', B)}</g>`,
    ticket: `<g transform="rotate(-9 80 45)">${R(32, 24, 96, 44, W, 6) + O(32, 46, 7, T) + O(128, 46, 7, T) + R(98, 30, 3, 32) + R(46, 34, 40, 6) + R(46, 46, 28, 5, B) + R(46, 55, 34, 4, B)}</g>`,
    heart: P('M80 78Q36 48 40 28q5-18 24-14 11 3 16 13 5-10 16-13 19-4 24 14 4 20-40 50z', T) + L('M52 28q4-6 10-5', 5, W),
    stumps: land + [62, 77, 92].map(x => R(x, 24, 6, 54, '#f0cf73', 2)).join('') + R(63, 19, 17, 5, T, 2) + R(81, 19, 17, 5, T, 2) + O(122, 68, 9, T)
  };
  const art = k => `<svg viewBox="0 0 160 90" aria-hidden="true">${PIC[k] || PIC.nothing}</svg>`;
  const seam = `<circle cx="60" cy="44" r="33" fill="#f97316"/><path d="M35 23a33 33 0 0 1 40-9A40 40 0 0 0 35 66a33 33 0 0 1 0-43z" fill="#ffe08a"/><path d="M50 13q18 30 0 62M62 11q18 33 0 66" fill="none" stroke="${I}" stroke-width="3"/><path d="M57 20l9-3M61 30l10-2M63 41l10 0M62 52l10 2M58 63l9 3" stroke="${I}" stroke-width="3" stroke-linecap="round"/>`, base = `<path d="M50 78h20l4 16H46z" fill="#f97316"/><rect x="34" y="94" width="52" height="16" rx="4" fill="${I}"/>`;
  const CUP = { ball: seam + base, star: `<path d="M34 12h52v24q0 34-26 34T34 36z" fill="#f9c846"/><path d="M34 18H18q0 28 22 30M86 18h16q0 28-22 30" fill="none" stroke="#f9c846" stroke-width="7"/><path d="m60 20 5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="${I}"/><path d="M53 68h14v18H53z" fill="#f97316"/><rect x="36" y="86" width="48" height="18" rx="4" fill="#fff"/>`, young: `<path d="M60 8l13 27 30 4-22 20 6 30-27-15-27 15 6-30-22-20 30-4z" fill="#27d3a2"/><circle cx="60" cy="52" r="15" fill="#fff"/><path d="M52 52l6 6 11-12" fill="none" stroke="${I}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` };
  CUP.top = `<path d="M40 6h16l8 34H50zM80 6H64l-8 34h14z" fill="#ff5a4a"/><circle cx="60" cy="68" r="34" fill="#f9c846"/><circle cx="60" cy="68" r="25" fill="#ffe08a"/><path d="M58 52h8v32h-8V62l-6 3v-8z" fill="${I}"/>`; CUP.avg = CUP.top.replace('#ff5a4a', '#45b8ff');
  const cup = k => `<svg class="cup" viewBox="0 0 120 114" aria-hidden="true">${CUP[k] || CUP.star}</svg>`, medal = () => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 7 7.500.600-5.700 4.900 1.800 7.300L12 17.800l-6.600 4 1.800-7.300L1.500 9.600 9 9z" fill="#f9c846"/></svg>`;
  return { art, cup, medal, PIC };
})();
if (typeof module !== 'undefined') module.exports = { CareerArt };
