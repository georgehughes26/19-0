// Checks that Career Mode makes sense: right words at each level, stories that match the scorecard,
// totals that add up, and scores that can be replayed. Run: node scripts/test-career.js [careers]
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const { E, M, C3, POOL, OFF, VOICE } = vm.runInNewContext(['career-clubs.js', 'career-county2.js', 'career-county3-players.js', 'career-england-pool.js', 'career-events.js', 'career-engine.js'].map(read).join('\n') + '\n;({ E: CareerEngine, M: CAREER_MOMENTS, C3: CAREER_COUNTY3_PLAYERS, POOL: CAREER_ENGLAND_POOL, OFF: CAREER_OFFSEASON, VOICE: NEWS_VOICE })', { console });
const LG = { IPL: 10, BBL: 8, SA20: 6, PSL: 8, Hundred: 8, MLC: 6, CPL: 7, ETPL: 6 }, offered = new Set(), frTeams = new Set();
const N = +process.argv[2] || 1500, bad = {}, seen = new Set(), ends = new Set(), offs = new Set();
const check = (ok, what) => { if (!ok) bad[what] = (bad[what] || 0) + 1; };
const real = new Set(Object.values(C3).flat().map(p => p.name)), pool = new Set(POOL.map(p => p.name));
const TOO_HIGH = { 1: /England|Blast|\bTests?\b|Division|[Ff]irst.team|[Ff]ranchise|national paper|[Ss]elector/, 2: /England|Blast|\bTests?\b|[Ff]ranchise|national paper|[Ss]elector/, 3: /$^/ };
const moment = m => [m.title, m.text, ...(VOICE[m.id] || []), ...m.opts.flatMap(o => [o[0], o[2], o[4] || ''])].join(' ');

// ── Data ────────────────────────────────────────────────────────────────
pool.forEach(n => check(!real.has(n), `England player ${n} is in a county squad`));
M.forEach(m => { const t = moment(m); [1, 2].forEach(l => { if (l >= m.tier[0] && l <= m.tier[1]) check(!TOO_HIGH[l].test(t), `${m.id} mentions something above level ${l}`); }); if (m.news && !['n-hero', 'n-viral'].includes(m.id)) check(m.tier[0] === 3, `${m.id} is national news below county level`); if (m.news) check(VOICE[m.id], `${m.id} has no headlines`); });
[...M.map(moment), ...OFF.flatMap(d => [d.q, d.x, ...d.o.flatMap(o => [o.n, o.l, o.t, o.roll ? o.roll[1] : ''])]), ...E.VERDICTS.flatMap(v => [v[1], v[2]])].forEach(t => { check(!/—|–/.test(t), 'dash in text: ' + t.slice(0, 40)); check(!/\b(delve|testament to|tapestry|elevate|unleash|game-changer|rollercoaster|embark)\b/i.test(t), 'cliche: ' + t.slice(0, 60)); });

check(Object.values(E.FR).map(l => l.name).sort().join() === Object.keys(LG).sort().join(), 'wrong list of franchise leagues'); Object.values(E.FR).forEach(l => { const t = Object.keys(l.teams); check(t.length === LG[l.name], `${l.name} has ${t.length} teams`); t.forEach(n => { check(!frTeams.has(n), `${n} is in two leagues`); check(!C3[n] && !Object.values(E.LEAGUES).some(g => g.clubs.some(c => c.name === n)), `${n} is also a club or county`); frTeams.add(n); check(/^#[0-9a-f]{6}$/.test(E.frLook(n)), `${n} has no colour`); }); check(!!l.miss === ['IPL', 'BBL', 'SA20', 'PSL'].includes(l.name), `${l.name} costs the wrong cricket`); });

check(+read('index.html').match(/CAREER_ENDINGS = (\d+)/)[1] === E.VERDICTS.length, 'index.html counts a different number of endings');
check(+read('index.html').match(/CAREER_SAVE_VERSION = (\d+)/)[1] === E.VERSION, 'index.html looks for saves from another engine version');

// ── Whole careers ───────────────────────────────────────────────────────
const types = Object.keys(E.TYPES), leagues = Object.keys(E.LEAGUES), scores = [];
for (let n = 0; n < N; n++) {
  const o = { seed: 't' + n, name: n % 9 ? 'Sam Carter' : 'J Fenwick', type: types[n % 6], league: leagues[n % leagues.length] }, s = E.create(o), r = E.rng(n + 7), ri = k => Math.floor(r() * k), style = n % 3; let g = 0, tier = 1;
  while (s.phase !== 'end' && g++ < 900) {
    check(s.money >= 0, 'money below zero'); check([s.form, s.trust, s.body].every(v => v >= 0 && v <= 100), 'a meter is out of range'); check(!s.intl || s.team.tier === 3, 'England player outside county cricket'); check(!s.fr || s.team.tier === 3, 'franchise player outside county cricket');
    if (s.phase === 'offers') {
      s.offers.forEach(x => { check(!TOO_HIGH[x.tier].test(x.pitch), `level ${x.tier} offer: ${x.pitch}`); check(x.years > 0 && x.wage >= 0, 'offer without pay or years'); }); check(new Set(s.offers.map(x => x.tier + x.name)).size === s.offers.length, 'same team offered twice'); check(!s.intl, 'county offers for an England player');
      E.chooseOffer(s, ri(s.offers.length)); check(s.team.tier - tier <= 2, 'jumped too many levels'); tier = s.team.tier;
    } else if (s.phase === 'franchise') { check(s.frOffers.some(x => x.keep || x.misses === 'Nothing'), 'no franchise offer that fits the season'); s.frOffers.forEach(x => { offered.add(x.team); const l = E.FR[x.key]; check(l.name === x.league && l.teams[x.team], `${x.team} offered in the ${x.league}`); check((x.misses === 'Nothing') === !l.miss, `${x.league} says you miss: ${x.misses}`); }); check(new Set(s.frOffers.map(x => x.team)).size === s.frOffers.length, 'same franchise offered twice'); E.chooseFranchise(s, ri(s.frOffers.length + (s.fr ? 0 : 1)) - (s.fr ? 0 : 1)); }
    else if (s.phase === 'focus') E.chooseFocus(s, ['all', 'red', 'white'][ri(3)]);
    else if (s.phase === 'deal') { const d = E.deal0(s), can = d.opts.map((_, i) => i).filter(i => d.opts[i].cost <= s.money); offs.add(d.id); check(d.opts.length >= 2 && d.opts[d.opts.length - 1].cost === 0, 'no free choice'); check(s.team.tier === 3 || !['media1', 'media2', 'cover', 'kit', 'give'].includes(d.id), `${d.id} below county level`); if (d.opts.length > can.length) check(E.chooseDeal(s, d.opts.findIndex(x => x.cost > s.money)) === null, 'bought something unaffordable'); E.chooseDeal(s, can[ri(can.length)]); }
    else if (s.phase === 'winter') { if (E.canRetire(s) && r() < .12) E.finish(s); else E.chooseWinter(s, s.body < 50 ? 'rest' : ['a', 'p', 'n'][ri(3)]); }
    else if (s.phase === 'report') {
      const R = s.report; check(R.rating >= 3 && R.rating <= 9.8, 'rating out of range'); check(R.comps.every(c => c.res), 'competition without a result'); check(R.comps.reduce((a, c) => a + c.main, 0) === R.t.main, 'competitions do not add up'); check(!R.ballon || R.ballon.rank > 10 || s.intl || R.test || R.t20, 'uncapped player high in the Ballon B\'all'); check(!R.ballon || R.ballon.rank > 10 || R.ballon.list[R.ballon.rank - 1].me, 'missing from the voting list'); check(R.tier === 3 || (R.awards || []).every(a => a.by === E.LEAGUES[s.league].name || !/England|English|County Player/.test(a.t + a.by)), 'national award below county level');
      if (s.forced) E.finish(s); else E.leaveReport(s);
    } else if (s.phase === 'live') {
      const ev = E.current(s), c = s.ctx, S = s.sea, m = S.stops[S.at], all = [ev.title, ev.text, c.head || '', ...ev.opts.flatMap(x => [x[0], x[2], x[4] || ''])].map(t => E.say(s, t)).join(' ');
      seen.add(ev.id); if (s.fr) { [...frTeams].forEach(t => check(!all.replace(`the ${t} squad`, '').includes(`he ${t}`), `${ev.id} says the ${t}`)); if (frTeams.has(c.opps)) check(E.FR[s.fr.key].teams[c.opps] && c.opps !== s.fr.team, 'opponents from another league'); } check(!/[{}]|undefined|NaN/.test(all), `${ev.id} has a hole in its text`); check(!TOO_HIGH[s.team.tier].test(all.replace(/EXCLUSIVE/g, '')), `${ev.id} above level ${s.team.tier}`); check(s.team.tier >= ev.tier[0] && s.team.tier <= ev.tier[1], `${ev.id} at the wrong level`); check(!(ev.home && s.intl), `${ev.id} shown to an England player`); check(c.mate !== c.opp && c.mate !== E.surname(s.name) && c.opp !== E.surname(s.name), 'two people share a name'); check(s.age >= 18 || !['late-night', 'gambling', 'house', 'n-nightclub', 'n-fixer'].includes(ev.id), `${ev.id} for a child`);
      if (s.team.tier < 3 || s.intl) check(![...real].some(p => all.includes(p)), 'real player below county level');
      const i = style ? ri(ev.opts.length) : 0, d = S.done.length; E.choose(s, i); const x = S.done[d], w = x.score && s.role === 'bowl' ? +x.score.split('-')[0] : null, runs = x.score && s.role === 'bat' ? parseInt(x.score) : null;
      if (ev.id === 'hat-trick') check(w >= (x.ok ? 3 : 2), 'hat-trick without the wickets'); if (ev.id === 'nineties') check(x.ok ? runs >= 100 : runs === 96, 'nineties score is wrong'); if (ev.id === 'day-four' && x.ok && i === 1) check(w >= 4, 'four wickets not taken'); if (ev.id === 'declare') check(runs >= 170, 'declaration score is wrong'); if (ev.during) check(S.fx[ev.during][m.m] > 0, 'franchise story out of season');
      if (s.phase === 'report' && ev.id === 't20i-decider') { const q = s.report.comps.find(k => k.k === 't20i'); check(q.res === (x.ok ? 'Won the series' : 'Lost the series'), 'series result contradicts the decider'); }
    }
  }
  check(s.phase === 'end', 'career never ended'); if (s.phase !== 'end') continue; ends.add(s.end.id);
  const T = s.tot, H = s.hist, sum = f => H.reduce((a, h) => a + f(h), 0), sc = E.score(s); scores.push(sc.total);
  check(sum(h => h.t.runs) === T.runs && sum(h => h.t.wkts) === T.wkts, 'career totals do not add up'); check(E.breakdown(s, 'team').reduce((a, t) => a + t.main, 0) === (s.role === 'bat' ? T.runs : T.wkts), 'team breakdown does not add up');
  check(sum(h => h.test || 0) === s.caps.test && sum(h => h.t20 || 0) === s.caps.t20, 'caps do not add up'); check(H.every((h, i) => h.age === 16 + i && h.year === 2027 + i), 'ages or years skip'); check(!s.caps.test || H.some(h => h.tier === 3), 'capped without county cricket');
  check(sc.total === s.end.score && sc.parts.reduce((a, p) => a + p[1], 0) === sc.total && sc.parts.every(p => Number.isInteger(p[1]) && p[1] >= 0), 'score does not add up');
  // A leaderboard row must survive being sent somewhere and replayed there
  const e = JSON.parse(JSON.stringify(E.entry(s))), again = E.replay(e, e.path); check(again && again.end.score === e.score && again.end.title === e.ending, 'replay gives a different score');
  check(E.replay(e, e.path.slice(0, -1)) === null, 'unfinished career accepted'); check(E.replay(e, [...e.path, 0]) === null, 'extra choices accepted'); check(E.replay(e, [99, ...e.path.slice(1)]) === null, 'impossible choice accepted');
}
frTeams.forEach(t => check(offered.has(t), `${t} is never offered`)); M.forEach(m => check(seen.has(m.id), `${m.id} never comes up`)); OFF.forEach(d => check(offs.has(d.id), `${d.id} is never offered`)); E.VERDICTS.forEach(v => { if (!ends.has(v[0]) && N >= 1500) console.log('note: ending not reached this run:', v[0]); });
scores.sort((a, b) => a - b); console.log(`${N} careers, ${seen.size} decisions, ${ends.size} endings. Scores: lowest ${scores[0]}, middle ${scores[N >> 1]}, highest ${scores[scores.length - 1]}`);
if (Object.keys(bad).length) { console.log('PROBLEMS', bad); process.exit(1); } console.log('No problems found');
