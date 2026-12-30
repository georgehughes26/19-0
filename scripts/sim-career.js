// Plays thousands of quick careers with different kinds of player and reports balance,
// repetition and how long a career takes. Run: node scripts/sim-career.js [careers] [policy]
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const E = vm.runInNewContext(['career-clubs.js', 'career-county2.js', 'career-county3-players.js', 'career-events.js', 'career-engine.js'].map(read).join('\n') + '\n;CareerEngine', { console });
const N = +process.argv[2] || 1000, only = process.argv[3];
// Reading speed, seconds per tap, seconds the live season takes to play, seconds looking at a report's numbers
const WPM = 238, TAP = 1.2, LIVE = 9, REPORT = 9;
const words = t => String(t || '').split(/\s+/).filter(Boolean).length, any = a => a[Math.floor(Math.random() * a.length)];
const val = x => (x || '').split(' ').filter(Boolean).reduce((a, v) => a + +v.slice(1) * ({ F: 1, C: .8, B: .7, a: 3, p: 3, n: 3, X: 1, '£': .05, '%': .08, D: -5, Z: 5 }[v[0]]), 0);
const pol = {
  random: o => Math.floor(Math.random() * o.length),
  gambler: o => o.map((x, i) => [x[1], i]).sort((a, b) => b[0] - a[0])[0][1],
  careful: o => o.map((x, i) => [x[1], i]).sort((a, b) => a[0] - b[0])[0][1],
  sensible: (o, s, ev) => o.map((x, i) => { const p = x[1] ? E.odds(s, ev, x) : 1; return [p * val(x[3]) + (1 - p) * val(x[5]) + (ev.kind !== 'life' && x[1] ? (p - .5) * 8 : 0), i]; }).sort((a, b) => b[0] - a[0])[0][1],
};
const q = (a, p) => a.slice().sort((x, y) => x - y)[Math.floor(a.length * p)];
for (const [name, f] of Object.entries(pol)) {
  if (only && only !== name) continue;
  const c = { sec: [], seasons: [], taps: [], peak: [], rep: [], hon: [], intl: 0, fr: 0, fro: 0, cc: 0, money: [], fame: [], buys: 0, deal: {}, aw: [], bw: 0, bn: 0, at: {}, sea: 0, rate: [], v: {}, won: 0, tried: 0, co: 0, coage: [], test: 0, t20: 0, runs: [], wkts: [], top: [], rel: 0, hurt: 0 };
  for (let n = 0; n < N; n++) {
    const s = E.create({ seed: 'sim' + name + n, name: 'A B', type: any(Object.keys(E.TYPES)), league: any(Object.keys(E.LEAGUES)) }); let w = 40, sec = 0, seen = {}, reps = 0, g = 0; E.chooseOffer(s, any([0, 1, 2]));
    while (s.phase !== 'end' && g++ < 300) {
      if (s.phase === 'live') { const ev = E.current(s), i = f(ev.opts, s, ev), t = E.say(s, [ev.title, ev.text, ...ev.opts.flatMap(o => [o[0], o[2], o[4] || ''])].join(' ')); if (/[{}]|undefined/.test(t)) throw Error(ev.id + t); w += words(ev.title + ' ' + ev.text) + ev.opts.reduce((a, o) => a + words(o[0]) + 1, 0); if (seen[ev.id]) reps++; seen[ev.id] = 1; const before = s.moments.length; E.choose(s, i); if (ev.opts[i][1]) { c.tried++; const m = s.moments[before]; c.won += m.ok; w += words(m.text); } else w += words(ev.opts[i][2]); }
      else if (s.phase === 'report') { const R = s.report; sec += LIVE + REPORT; s.taps++; c.sea++;  c.rate.push(R.rating); if (R.tier === 3) (s.role === 'bat' ? c.runs : c.wkts).push(R.t.main); if (R.released) c.rel++; if (!Number.isFinite(R.rating + R.to + R.t.avg)) throw Error('NaN'); if (s.forced || s.age >= 33 || (s.age >= 30 && (s.team.tier < 3 || Math.random() < .3))) E.finish(s); else E.leaveReport(s); }
      else if (s.phase === 'offers') { w += s.offers.length * 14; E.chooseOffer(s, Math.floor(Math.random() * s.offers.length)); }
      else if (s.phase === 'deal') { const d = E.deal0(s), ok = d.opts.map((x, i) => i).filter(i => d.opts[i].cost <= s.money), i = process.argv[4] === 'nohelp' ? d.opts.length - 1 : any(ok); w += words(d.q + ' ' + d.text) + d.opts.reduce((a, x) => a + words(x.n + ' ' + x.l), 0); const R = E.chooseDeal(s, i); if (!R || /[{}]|undefined/.test(R.text + d.q + d.text)) throw Error('deal ' + d.id); w += words(R.text); sec += 1; c.buys++; c.deal[d.id] = (c.deal[d.id] || 0) + 1; }
      else if (s.phase === 'focus') { w += 45; E.chooseFocus(s, any(['all', 'red', 'white'])); }
      else if (s.phase === 'franchise') { w += s.frOffers.length * 14; E.chooseFranchise(s, Math.floor(Math.random() * (s.frOffers.length + 1)) - 1); }
      else if (s.phase === 'winter') { w += 8; const m = process.argv[4]; E.chooseWinter(s, s.body < (m === 'norest' ? 0 : 50) ? 'rest' : any(['a', 'p', 'n'])); }
    }
    if (s.phase !== 'end') throw Error('never ended ' + s.phase);
    c.score = c.score || { bat: [], bowl: [] }; c.score[s.role].push(s.end.score); c.hurt += s.hist.filter(h => h.hurt).length; c.intl += s.hist.filter(h => h.team === 'England').length; c.fr += s.frYears; c.money.push(s.earned); c.fame.push(s.fame); c.aw.push(s.awards.length); c.bw += s.ballon === 1; c.bn += s.ballon > 0; s.awards.forEach(a => c.at[a.t] = (c.at[a.t] || 0) + 1); c.sec.push(w / WPM * 60 + sec + s.taps * TAP); c.seasons.push(s.hist.length); c.taps.push(s.taps); c.peak.push(s.peak); c.rep.push(reps); c.hon.push(s.honours.length); c.test += s.caps.test > 0; c.t20 += s.caps.t20 > 0; const i3 = s.hist.find(h => h.tier === 3); if (i3) { c.co++; c.coage.push(i3.age); } c.v[s.end.id] = (c.v[s.end.id] || 0) + 1;
  }
  const pc = x => Math.round(x / N * 100) + '%', L = (a, d = 0) => [.1, .5, .95].map(p => q(a, p).toFixed(d)).join(' / ');
  console.log(`\n${name.toUpperCase()}  (10th / median / 95th)\n  minutes ${L(c.sec.map(x => x / 60), 1)}  seasons ${L(c.seasons)}  taps ${L(c.taps)}  peak ${L(c.peak)}  repeats ${L(c.rep)}  trophies ${L(c.hon)}\n  county ${pc(c.co)} at ${q(c.coage, .5)}  Test ${pc(c.test)}  T20I ${pc(c.t20)}  released ${(c.rel / N).toFixed(1)}/career  injuries ${(c.hurt / N).toFixed(1)}/career  England seasons ${(c.intl / N).toFixed(1)}  franchise seasons ${(c.fr / N).toFixed(1)}  earned £k ${L(c.money)}  fame ${L(c.fame)}  choices ${(c.buys / N).toFixed(0)}  awards ${L(c.aw)}  Ballon won ${pc(c.bw)} ranked ${pc(c.bn)}  season rating ${L(c.rate, 1)}  gambles won ${Math.round(c.won / c.tried * 100)}%\n  county season runs ${L(c.runs)}  wickets ${L(c.wkts)}`);
  console.log(`  score: batters ${L(c.score.bat)}  bowlers ${L(c.score.bowl)}`);
  console.log('  awards per career: ' + Object.entries(c.at).map(([k, n]) => `${k} ${(n / N).toFixed(1)}`).join(', ') + '\n  choices: ' + Object.entries(c.deal).map(([k, n]) => `${k} ${(n / N).toFixed(1)}`).join(', '));
  console.log('  ' + E.VERDICTS.map(v => `${v[0]} ${((c.v[v[0]] || 0) / N * 100).toFixed(1)}`).join(' · '));
}
