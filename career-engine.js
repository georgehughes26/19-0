// Career Mode (quick version): rules and simulation. No DOM in here, so it can be
// run thousands of times in node (see scripts/sim-career.js) to check balance.
//
// A season is played month by month. Each innings (or bowling innings) is a real entry in
// s.sea.log, the season stops once or twice for a decision, and in a match that decision
// adds its own score to the log.
//
// Every dice roll is keyed to seed + season + purpose, so two people on the same daily
// career face the same dice and only their decisions differ.
const CareerEngine = (() => {
  const VERSION = 10, START_YEAR = 2027, START_AGE = 16, MAX_AGE = 33, RETIRE_FROM = 29;
  const MONTHS = ['April', 'May', 'June', 'July', 'August', 'September'];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function hash(str) { let h = 1779033703 ^ str.length; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; } h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return (h ^ h >>> 16) >>> 0; }
  function rng(seed) { let a = seed >>> 0; const f = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f(); return f; }
  const dice = (s, key) => rng(hash(`${s.seed}|${s.season}|${key}`));
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const between = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const gauss = r => r() + r() + r() + r() - 2;
  const shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // Three attributes, the same ones the original career mode uses.
  //   a  four-day cricket · p  T20 · n  pressure, and a share of everything
  const ATTR = { bat: { a: 'Technique', p: 'Power', n: 'Temperament' }, bowl: { a: 'Control', p: 'Variation', n: 'Threat' } };
  const TYPES = {
    opener: { role: 'bat', name: 'Opener', line: 'Strong technique. Best in four-day cricket.', a: 5, p: -5, n: 0 },
    middle: { role: 'bat', name: 'Middle order', line: 'Good at a bit of everything.', a: 0, p: 0, n: 1 },
    finisher: { role: 'bat', name: 'Finisher', line: 'Power hitter. Best in T20.', a: -5, p: 5, n: 1 },
    seamer: { role: 'bowl', name: 'Seamer', line: 'Accurate all day. Best in four-day cricket.', a: 5, p: -4, n: 0 },
    quick: { role: 'bowl', name: 'Fast bowler', line: 'Quick and dangerous. Takes wickets under pressure.', a: -3, p: 0, n: 4 },
    spinner: { role: 'bowl', name: 'Spinner', line: 'Hard to read. Best in T20.', a: 0, p: 4, n: -3 },
  };
  const FAMILY = ['nan', 'grandad', 'mum', 'dad', 'auntie'];
  const FIRST = ['Terry', 'Clive', 'Graham', 'Nigel', 'Keith', 'Barry', 'Roger', 'Malcolm', 'Dermot', 'Alan', 'Desmond', 'Trevor', 'Neville', 'Colin', 'Winston', 'Imran', 'Harish', 'Errol'];
  const YOUNG = ['Callum', 'Ollie', 'Jake', 'Zain', 'Tyler', 'Archie', 'Dev', 'Freddie', 'Kieran', 'Hamza', 'Louis', 'Toby', 'Reece', 'Arjun', 'Miles', 'Rory'];
  const LAST = ['Ackroyd', 'Pettigrew', 'Bagshaw', 'Marsden', 'Thistlewood', 'Oakes', 'Hargreave', 'Whitlock', 'Tunnicliffe', 'Wetherall', 'Gumbley', 'Rowbottom', 'Dhaliwal', 'Sprake', 'Butterfield', 'Naylor', 'Qureshi', 'Fenwick'];
  const AGENTS = ['Denise', 'Sheila', 'Bev', 'Paula', 'Gail'];
  // Franchise leagues: the real ones, as of the end of 2026. Teams go by place name only, each with a colour.
  // IPL, BBL, SA20 and PSL cost you other cricket (miss). The rest fit around the season for less money
  // and a lower standard. fx: games in April to September · pre: games over the winter · up: how much your T20 game gains.
  const FR = {
    ipl: { name: 'IPL', line: 'The richest league and the best players in the world.', fx: [6, 6, 0, 0, 0, 0], pay: 1, par: 82, up: 1.7, miss: 1, when: 'April and May', teams: { 'Chennai': '#b8860b', 'Delhi': '#1f4fa8', 'Gujarat': '#2b3f63', 'Kolkata': '#4b2a7b', 'Lucknow': '#1f7fb0', 'Mumbai': '#0b5aa8', 'Punjab': '#b3202c', 'Rajasthan': '#c2387f', 'Bengaluru': '#a5161f', 'Hyderabad': '#c4561a' } },
    bbl: { name: 'BBL', line: 'Big grounds, big crowds, high standard.', fx: [0, 0, 0, 0, 0, 0], pre: 8, pay: .62, par: 79, up: 1.4, miss: 1, when: 'December and January', teams: { 'Adelaide': '#1c7fc0', 'Brisbane': '#158a80', 'Hobart': '#5b2d8a', 'Melbourne West': '#b3202c', 'Melbourne East': '#1f8a3f', 'Perth': '#c4601a', 'Sydney East': '#c02a80', 'Sydney West': '#5f8a14' } },
    sa20: { name: 'SA20', line: 'Full grounds, quick pitches, and summer in January.', fx: [0, 0, 0, 0, 0, 0], pre: 8, pay: .55, par: 78, up: 1.3, miss: 1, when: 'January and February', teams: { 'Durban': '#1f6fb0', 'Johannesburg': '#b8860b', 'Cape Town': '#0b5aa8', 'Paarl': '#c2387f', 'Pretoria': '#2a4fb0', 'Eastern Cape': '#c4561a' } },
    psl: { name: 'PSL', line: 'The fastest bowling anywhere.', fx: [8, 0, 0, 0, 0, 0], pay: .5, par: 79, up: 1.4, miss: 1, when: 'April', teams: { 'Hyderabad (Pak)': '#7a2140', 'Islamabad': '#b8331f', 'Karachi': '#1f4fa8', 'Lahore': '#2f8a3a', 'Multan': '#158a80', 'Peshawar': '#a8851a', 'Quetta': '#5b2d8a', 'Rawalpindi': '#1f6fb0' } },
    hun: { name: 'Hundred', line: 'Short games, full grounds, close to home.', fx: [0, 0, 0, 1, 6, 0], pay: .34, par: 76, up: 1, when: 'July and August', teams: { 'Birmingham': '#c4601a', 'London North': '#2b3f63', 'Manchester': '#1f6fb0', 'London South': '#0b5aa8', 'Southampton': '#2f8a3a', 'Leeds': '#c4561a', 'Nottingham': '#a8851a', 'Wales': '#b3202c' } },
    mlc: { name: 'MLC', line: 'New grounds, new crowds, good money for the standard.', fx: [0, 0, 2, 3, 0, 0], pay: .4, par: 75, up: .9, when: 'June and July', teams: { 'Los Angeles': '#4b2a7b', 'New York': '#0b5aa8', 'San Francisco': '#c4561a', 'Seattle': '#1f8a5a', 'Texas': '#b8860b', 'Washington': '#b3202c' } },
    cpl: { name: 'CPL', line: 'A lower wage and the best month of the year.', fx: [0, 0, 0, 0, 3, 3], pay: .24, par: 73, up: .8, when: 'August and September', teams: { 'Antigua': '#b3202c', 'Barbados': '#c2387f', 'Guyana': '#2f8a3a', 'Jamaica': '#a8851a', 'St Lucia': '#1c7fc0', 'St Kitts': '#7a2140', 'Trinidad': '#4b2a7b' } },
    etpl: { name: 'ETPL', line: 'Small crowds and small money, but you will play.', fx: [0, 0, 0, 0, 0, 5], pay: .12, par: 66, up: .5, when: 'September', teams: { 'Amsterdam': '#c4561a', 'Belfast': '#2b3f63', 'Dublin': '#1f8a5a', 'Edinburgh': '#5b2d8a', 'Glasgow': '#1c7fc0', 'Rotterdam': '#7a2140' } },
  };
  const ABROAD = { Australia: ['Doyle', 'Mackay', 'Hanlon'], India: ['Rao', 'Menon', 'Desai'], 'South Africa': ['Botha', 'Venter', 'Nkosi'], 'New Zealand': ['Fraser', 'Tait', 'Walker'], Pakistan: ['Malik', 'Siddiqui', 'Aslam'], 'West Indies': ['Baptiste', 'Charles', 'Francis'] };
  // Four kinds of contract. play: share of games · coach: how fast you improve · pay: against the going rate
  const DEALS = {
    star: { risk: .2, role: 'Star player', play: .97, coach: .88, pay: .9, years: [3, 4] },
    regular: { risk: .27, role: 'Regular', play: .84, coach: 1, pay: 1.05, years: [2, 3] },
    short: { risk: .3, role: 'Regular', play: .82, coach: 1, pay: 1.4, years: [1, 1] },
    rotation: { risk: .42, role: 'Rotation', play: .58, coach: 1.35, pay: 1.65, years: [2, 3] },
  };
  const COUNTY_LOOK = { Yorkshire: '#1f4fa8', Lancashire: '#b3202c', Surrey: '#7a4a2a', Middlesex: '#c2387f', Essex: '#a51d2d', Kent: '#7d1f3d', Sussex: '#1c5fb0', Hampshire: '#27468f', Somerset: '#9c2336', Gloucestershire: '#3b6e9e', Glamorgan: '#1d4e89', Worcestershire: '#2e6b45', Warwickshire: '#2b5aa0', Nottinghamshire: '#1f6b3a', Derbyshire: '#5a3b22', Leicestershire: '#2f7a45', Northamptonshire: '#7a2140', Durham: '#5a2d82' };
  const CLUB_LOOK = ['#2e6b45', '#1f4fa8', '#8c2635', '#5a2d82', '#1f6d74', '#7d4a1f', '#7a2140', '#3f5b2e'];


  const LEAGUES = CAREER_LEAGUES, C3 = CAREER_COUNTY3_PLAYERS, C2 = CAREER_COUNTY2_RATINGS, COUNTIES = Object.keys(C3);
  const countyRating = {}; COUNTIES.forEach(c => countyRating[c] = C3[c].reduce((a, p) => a + p.rating, 0) / C3[c].length);
  const PAR = { 1: 45, 2: 56, 3: 72, 4: 84 };

  // par: what an average player at this level gets per innings (runs, or wickets and runs conceded)
  const COMPS = {
    lg: { name: 'League', bat: 27, bowl: 1.9, conc: 34, w: [.34, .33, .33], inns: 1 },
    cc: { name: 'Championship', bat: 33, bowl: 2.05, conc: 60, w: [.65, 0, .35], inns: 1.7 },
    od: { name: 'One-Day Cup', bat: 33, bowl: 1.5, conc: 43, w: [.35, .35, .3], inns: 1 },
    t20: { name: 'T20 Blast', bat: 22, bowl: 1.15, conc: 27, w: [0, .7, .3], inns: 1 },
    test: { name: 'Tests', bat: 35, bowl: 2, conc: 62, w: [.6, 0, .4], inns: 1.8, eng: 1, par: 84 },
    t20i: { name: 'England T20', bat: 22, bowl: 1.15, conc: 27, w: [0, .65, .35], inns: 1, eng: 1, par: 84 },
    odi: { name: 'England one-day', bat: 32, bowl: 1.5, conc: 45, w: [.35, .35, .3], inns: 1, eng: 1, par: 84 },
    fr: { name: 'Franchise', bat: 22, bowl: 1.15, conc: 27, w: [0, .7, .3], inns: 1, par: 77 },
  };
  const FIXTURES = {
    1: { lg: [3, 4, 4, 4, 4, 3] },
    2: { cc: [2, 2, 1, 1, 0, 2], t20: [0, 0, 4, 4, 0, 0], od: [0, 0, 0, 0, 5, 0] },
    3: { cc: [3, 3, 2, 2, 0, 3], t20: [0, 0, 6, 6, 0, 0], od: [0, 0, 0, 0, 6, 0] },
  };
  const parOf = (s, k) => k === 'fr' ? FR[s.fr.key].par : COMPS[k].par || PAR[s.team.tier];
  const compName = (s, k) => k === 'fr' ? s.sea.frTeam : s.intl && k === 'cc' ? 'County games' : s.team.tier === 2 ? { cc: '2nd XI four-day', t20: '2nd XI T20', od: '2nd XI one-day' }[k] || COMPS[k].name : COMPS[k].name;
  const skill = (s, k) => { const w = COMPS[k].w; return s.a * w[0] + s.p * w[1] + s.n * w[2]; };
  const ovr = s => Math.round((s.a + s.p + s.n) / 3);

  const surname = n => n.split(' ').slice(-1)[0];
  const teamLook = (tier, name) => name === 'England' ? '#1c2c7c' : tier >= 2 ? COUNTY_LOOK[name] : CLUB_LOOK[hash(name) % CLUB_LOOK.length];
  const frLook = name => { for (const k in FR) if (FR[k].teams[name]) return FR[k].teams[name]; };
  const teamLabel = t => t.tier === 2 ? `${t.name} 2nds` : t.name;
  const side = s => s.intl ? 'England' : teamLabel(s.team); // who you are, on screen
  const tierLabel = (s, t = s.team) => s.intl ? (s.fr ? `Also ${s.fr.team}` : 'International cricket') : t.tier === 1 ? LEAGUES[s.league].name : t.tier === 2 ? 'County 2nd XI' : `County, Division ${s.div[t.name] === 1 ? 'One' : 'Two'}`;

  // ── Creation ────────────────────────────────────────────────────────
  function create(o) {
    const t = TYPES[o.type];
    const s = { v: VERSION, seed: String(o.seed), daily: o.daily || null, name: (o.name || '').trim().slice(0, 18) || 'Sam Carter', type: o.type, role: t.role, league: o.league, home: LEAGUES[o.league].county,
      season: 0, year: START_YEAR, age: START_AGE, form: 50, trust: 50, body: 90, money: 0, path: [], peak: 0, flags: {}, used: {}, tries: {}, hist: [], honours: [], moments: [], clubs: [], franchises: [], intl: false, fr: null, frYears: 0, skips: 0, focus: 'all', focusSet: false, help: {}, own: {}, nextHelp: {}, awards: [], dealt: {}, fame: 2, social: 1, newsN: 0, earned: 0, mood: null, settle: null, caps: { test: 0, t20: 0 },
      tot: { apps: 0, runs: 0, outs: 0, wkts: 0, conc: 0, tons: 0, fifties: 0, fifers: 0, hs: 0, bb: 0, bbr: 0 }, phase: 'offers', taps: 0 };
    const r = dice(s, 'create'), base = 44 + r() * 2;
    s.a = base + t.a; s.p = base + t.p; s.n = base + t.n;
    s.pot = clamp(65.5 + gauss(r) * 14, 46, 87);
    s.famword = pick(r, FAMILY); s.fam = 'your ' + s.famword; s.Fam = 'Your ' + s.famword;
    s.agent = pick(r, AGENTS); 
    s.div = {}; CAREER_COUNTY2_DIVISIONS_INITIAL.division1.forEach(c => s.div[c] = 1); CAREER_COUNTY2_DIVISIONS_INITIAL.division2.forEach(c => s.div[c] = 2);
    const cl = LEAGUES[o.league].clubs, n = cl.length, th = Math.floor(n / 3), worn = [];
    s.offers = [[0, th], [th, 2 * th], [2 * th, n]].map(([x, y], i) => {
      const third = cl.slice(x, y), fresh = third.filter(c => !worn.includes(teamLook(1, c.name))), c = pick(r, fresh.length ? fresh : third); worn.push(teamLook(1, c.name));
      return { tier: 1, name: c.name, rating: c.rating, start: [-4, 0, 4][i], wage: [0, 1, 3][i], ...deal(['rotation', 'regular', 'star'][i]), years: 1, pitch: ['Title contenders with the best coaching. You will be in and out of the side.', 'A mid-table side. You should play most weeks.', 'Short of players and near the bottom. You play every week.'][i] };
    });
    return s;
  }

  // The best players in the world, for the Ballon B'all vote. All invented.
  const world = s => { const r = rng(hash(s.seed + 'world')), f = { India: ['Arnav', 'Kabir', 'Rohan'], Australia: ['Jack', 'Cooper', 'Lachie'], 'South Africa': ['Pieter', 'Sipho', 'Dewan'], 'New Zealand': ['Finn', 'Tane', 'Hugo'], Pakistan: ['Bilal', 'Usman', 'Saad'], 'West Indies': ['Jermaine', 'Andre', 'Kemar'] }; return Object.keys(f).flatMap(c => shuffle(r, f[c]).slice(0, 2).map((n, i) => ({ n: `${n} ${shuffle(r, ABROAD[c])[i]}`, c }))); };

  // ── Text ────────────────────────────────────────────────────────────
  function say(s, t) {
    const c = s.ctx || {};
    return String(t).replace(/\{(\w+)\}/g, (m, k) => ({ club: s.intl ? 'England' : s.team && s.team.name, coach: s.coach, agent: s.agent, fam: s.fam, Fam: s.Fam, famword: s.famword, pro: s.pro, mate: c.mate, opp: c.opp, opps: c.opps, home: s.home, franchise: s.fr && s.fr.team, name: surname(s.name) }[k] ?? m));
  }
  // Real county players are only used while they would plausibly still be playing.
  function realPlayer(r, county, roles, year) { const l = C3[county].filter(p => roles.includes(p.role) && p.age + (year - 2026) <= 37); return l.length ? pick(r, l).name : null; }
  const opponents = s => s.team.tier === 1 ? LEAGUES[s.league].clubs.map(c => c.name).filter(n => n !== s.team.name) : COUNTIES.filter(c => c !== s.team.name && (s.team.tier === 2 || s.div[c] === s.div[s.team.name]));
  function context(s, r, ev) {
    const bats = ['opener', 'batter', 'keeper', 'allrounder'], bowls = ['bowler', 'allrounder'], k = eventComp(s), spare = () => `${pick(r, YOUNG)} ${pick(r, LAST)}`; let opps, opp, mate;
    if (k && COMPS[k].eng) { opps = ev.slot === 'ashes' ? 'Australia' : pick(r, Object.keys(ABROAD).filter(c => c !== 'Australia')); opp = pick(r, ABROAD[opps]); }
    else if (k === 'fr') { opps = pick(r, Object.keys(FR[s.fr.key].teams).filter(t => t !== s.fr.team)); opp = pick(r, Object.values(ABROAD).flat()); }
    else { opps = pick(r, opponents(s)); if (s.team.tier === 3 && !s.intl) { opp = realPlayer(r, opps, s.role === 'bat' ? bowls : bats, s.year); mate = realPlayer(r, s.team.name, s.role === 'bat' ? bats : bowls, s.year); } }
    const me = surname(s.name), fresh = (n, no) => { let x = surname(n || spare()); for (let i = 0; no.includes(x) && i < 20; i++) x = surname(spare()); return x; }; opp = fresh(opp, [me]); return { opps, opp, mate: fresh(mate, [me, opp]) };
  }

  // ── Starting a season ───────────────────────────────────────────────
  function staff(s) { const r = dice(s, 'staff' + s.intl); s.coach = `${pick(r, FIRST)} ${pick(r, LAST)}`; s.pro = `${pick(r, FIRST)} ${pick(r, LAST)}`; }
  // Moving is a gamble. Some players settle at once, some never look comfortable in year one.
  const riskOf = (s, o) => o.stay ? 0 : clamp((o.risk || .25) - (s.n - PAR[s.team ? s.team.tier : 1]) * .008, .1, .55);
  function settling(s, r, o, team) { const x = r(), k = riskOf(s, o); return x < k ? { k: 'bad', team, q: .76 } : x < k + .3 ? { k: 'slow', team, q: .92 } : { k: 'well', team, q: 1.05 }; }
  function join(s, o) {
    s.settle = s.season && (!s.team || s.team.name !== o.name || s.team.tier !== o.tier) ? settling(s, dice(s, 'settle'), o, teamLabel(o)) : null;
    const moved = !s.team || s.team.name !== o.name || s.team.tier !== o.tier;
    s.team = { tier: o.tier, name: o.name, rating: o.rating }; s.contract = o.years; s.wage = o.wage || 0; s.deal = { role: o.role, play: o.play, coach: o.coach };
    if (o.tier < 3) s.fr = s.frOffers = null;
    if (!moved) return;
    staff(s);
    s.trust = s.season ? clamp(s.trust * .4 + 30, 25, 70) : 50 + (o.start || 0) * 2;
    const l = teamLabel(s.team); if (s.clubs[s.clubs.length - 1] !== l) s.clubs.push(l);
  }
  function chooseOffer(s, i) { s.taps++; s.path.push(i); join(s, s.offers[i]); s.offers = null; if (s.season) { if (s.frOffers) s.phase = 'franchise'; else toDeals(s); } else startSeason(s); }
  // England players can give up a format to get better at the other.
  function chooseFocus(s, k) { s.taps++; s.path.push('f' + k); s.focus = k; s.focusSet = true; if (s.phase === 'focus') { if (s.frOffers) s.phase = 'franchise'; else toDeals(s); } }

  function standing(s) { // how often you are picked: your contract first, then form with the coach
    const p = s.intl ? .92 : clamp(s.deal.play + (s.trust - 50) * .003 + (ovr(s) - PAR[s.team.tier]) * .006, .35, .98); return { k: s.intl ? 'England player' : s.deal.role, p };
  }
  function startSeason(s) {
    s.season++; const r = dice(s, 'season'), was = s.eng || {}, last = s.hist[s.hist.length - 1];
    const bar = 81.5 - (was.test || was.t20 ? 2.5 : 0) + Math.min(3, s.skips) * .6 + gauss(r), ok = s.team.tier === 3 && s.body > 25 && last && last.tier === 3 && last.rating >= (s.intl ? 5.7 : 6.6);
    const only = s.intl ? s.focus : 'all', edge = only === 'all' ? 0 : 2.5; // selectors like a specialist
    s.eng = { test: !!ok && only !== 'white' && skill(s, 'test') >= bar - edge, t20: !!ok && only !== 'red' && skill(s, 't20i') >= bar - edge }; s.wasEng = !!(was.test || was.t20);
    const inn = s.eng.test || s.eng.t20, before = s.intl; s.intl = inn && s.caps.test + s.caps.t20 > 0; // your debut season still belongs to your county
    if (before !== s.intl) { staff(s); s.trust = 55; if (!s.intl) { s.contract = 1; s.focus = 'all'; s.focusSet = false; } }
    const st = standing(s), fx = JSON.parse(JSON.stringify(FIXTURES[s.team.tier]));
    if (s.intl) { delete fx.t20; delete fx.od; fx.cc = s.eng.test ? [2, 2, 0, 0, 0, 1] : [3, 3, 2, 0, 0, 1]; if (s.eng.test) fx.test = [0, 0, 2, 2, 2, 0]; if (s.eng.t20) fx.t20i = [0, 2, 0, 2, 0, 4]; if (only === 'white') { fx.cc = [2, 0, 0, 0, 0, 0]; fx.t20i = [0, 3, 0, 3, 0, 4]; fx.odi = [0, 0, 3, 0, 3, 0]; } if (only === 'red') fx.cc = [3, 3, 0, 0, 0, 2]; }
    else { if (s.eng.test) { fx.test = [0, 0, 2, 2, 1, 0]; fx.cc[2] = 0; fx.cc[3] = 1; } if (s.eng.t20) fx.t20i = [0, 0, 0, 2, 0, 3]; }
    if (s.fr) { const L = FR[s.fr.key], f = L.fx; let gone = L.pre && s.intl ? 1 : 0; if (L.miss) f.forEach((n, m) => { if (n) for (const k in fx) { if (COMPS[k].eng) gone += fx[k][m]; fx[k][m] = 0; } }); fx.fr = f.slice(); if (gone) s.skips++; }
    const field = opponents(s).map(n => (s.team.tier === 1 ? LEAGUES[s.league].clubs.find(c => c.name === n).rating * .6 : s.team.tier === 2 ? C2[n] * .6 : countyRating[n]) + gauss(r) * 3.2);
    const mine = (s.team.tier === 3 ? countyRating[s.team.name] : (s.team.tier === 2 ? C2[s.team.name] : s.team.rating) * .6) + gauss(r) * 2.8 - (s.team.tier === 3 && s.div[s.team.name] === 1 ? .8 : 0);
    s.sea = { fx, st, field, mine, month: -1, log: [], stops: plan(s, r, fx), at: 0, wins: 0, done: [], out: 0, res: {}, frTeam: s.fr && s.fr.team };
    if (s.fr) for (let g = 0; g < (FR[s.fr.key].pre || 0); g++) if (r() < s.fr.play) s.sea.log.push({ m: -1, first: true, ...innings(s, r, 'fr') }); // played over the winter
    s.phase = 'live'; advance(s);
  }
  function quality(s, k, form = s.form) { return clamp(1 + (skill(s, k) - parOf(s, k)) * .028, .42, 1.7) * (1 + (form - 50) * .005) * head(s, k); }
  // Off the field: news and scandals last a few months, a bad move lasts half a season, staying put is worth a little.
  function head(s, k) {
    let q = s.mood ? (s.mood.k < 0 ? .82 : 1.12) : 1; const early = s.sea && s.sea.month < 3;
    if (k === 'fr') { if (s.fr.settle) q *= s.fr.settle.q; } else if (!s.intl && early) q *= s.settle ? s.settle.q : s.season > 1 ? 1.03 : 1; return q;
  }

  function innings(s, r, k) { // one innings, one bar on the chart
    const c = COMPS[k], q = quality(s, k);
    if (s.role === 'bat') { const x = Math.floor(-Math.log(1 - r() * .996) * c.bat * q); return { k, r: Math.min(x, k === 't20' || k === 't20i' || k === 'fr' ? 118 : k === 'cc' || k === 'test' ? 244 : 158), no: r() < .1 }; }
    const n = k === 'cc' || k === 'test' ? 10 : 7; let w = 0; for (let i = 0; i < n; i++) if (r() < Math.min(.6, c.bowl * q / n * (i > 4 ? .85 : 1.06))) w++;
    return { k, w, c: Math.round(c.conc * (.55 + r() * .9) / Math.sqrt(q)) };
  }
  // Plays months until the next decision, or the end of the season.
  function advance(s) {
    const S = s.sea;
    while (S.month < 5) {
      const stop = S.stops[S.at]; if (stop && S.month === stop.m) return prepare(s);
      S.month++; const m = S.month, r = dice(s, 'month' + m);
      for (const k in S.fx) for (let g = 0; g < S.fx[k][m]; g++) {
        const plays = COMPS[k].eng || r() < (k === 'fr' ? s.fr.play : S.st.p); if (S.out > 0 || !plays) { r(); continue; }
        const c = COMPS[k].inns, n = c > 1 && r() < c - 1 ? 2 : 1; for (let i = 0; i < n; i++) S.log.push({ m, first: i === 0, ...innings(s, r, k) });
      }
      if (S.out > 0) S.out--; if (s.mood && --s.mood.m <= 0) s.mood = null;
      if (s.body < 46 && !S.hurt && r() < (50 - s.body) / 75 * (s.help.physio ? .4 : 1)) { S.hurt = MONTHS[m]; S.out = 2; }
    }
    const stop = S.stops[S.at]; if (stop) return prepare(s);
    endSeason(s);
  }
  function place(s, m) { const S = s.sea, r = dice(s, 'table' + m), me = S.mine + (index(s) - 1) * 1.6 + S.wins * 1 + gauss(r) * (5 - m) * .7; return 1 + S.field.filter(x => x > me).length; }
  function index(s, log = s.sea.log) { let got = 0, par = 0; log.forEach(e => { const c = COMPS[e.k]; got += s.role === 'bat' ? e.r / c.bat : e.w / c.bowl; par++; }); return par ? got / par : 0; }

  // ── Decisions ───────────────────────────────────────────────────────
  // Where a match decision can go: every [competition, month] that suits it and has a game.
  function spots(s, e, fx) {
    if (e.kind === 'life') return [1, 2, 3, 4].filter(m => !e.during || (fx[e.during] || [])[m]).map(m => [null, m]);
    const ks = s.team.tier === 1 ? ['lg'] : e.fmt === 'cc' ? (s.eng.test && s.intl ? ['test'] : ['cc']) : e.fmt === 't20' ? (s.intl ? ['t20i', 'fr'] : ['t20']) : e.fmt ? [e.fmt] : s.intl ? ['test', 't20i', 'odi', 'fr'] : ['cc', 't20', 'od'], out = [];
    ks.forEach(k => fx[k] && fx[k].forEach((n, m) => { if (n && !(e.id === 'final' && m !== 3) && !(e.slot === 'ashes' && m !== 4) && !(e.slot === 'worldcup' && m !== 5) && !(e.id === 'fr-final' && fx.fr[m + 1])) out.push([k, m]); }));
    return out;
  }
  function plan(s, r, fx) {
    const have = k => { const m = CAREER_MOMENTS.find(m => m.slot === k); return spots(s, m, fx).length ? m : null; }; let slot = null;
    if (s.eng.test && !s.caps.test) slot = have('test');
    if (!slot && s.eng.t20 && !s.caps.t20) slot = have('t20');
    if (!slot && s.eng.test && s.year % 4 === 3 && !s.flags.ashes && (s.tries.ashes || 0) < 2) slot = have('ashes');
    if (!slot && s.eng.t20 && s.year % 4 === 0 && !s.flags.worldcup && (s.tries.worldcup || 0) < 2) slot = have('worldcup');
    if (!slot && s.wasEng && !s.eng.test && !s.eng.t20 && !s.used.dropped) slot = have('dropped');
    const ids = slot ? [slot] : [], used = [], out = [];
    const draw = (kinds, news) => {
      let l = CAREER_MOMENTS.filter(m => !m.slot && kinds.includes(m.kind) && s.team.tier >= m.tier[0] && s.team.tier <= m.tier[1] && !(m.home && s.intl) && (!m.when || m.when(s)) && !(m.once && s.used[m.id]) && spots(s, m, fx).length);
      const nl = l.filter(m => m.news); if (news && nl.length) l = nl; else if (kinds[0] === 'life') l = l.filter(m => !m.news);
      const fresh = l.filter(m => !s.used[m.id]); if (fresh.length) l = fresh; else { const old = Math.min(...l.map(m => s.used[m.id])); l = l.filter(m => s.used[m.id] <= old + 2); }
      const pri = l.filter(m => m.id === 'fr-debut' || (['scan', 'dry-run', 'child', 'hot-streak', 'n-taxbill', 'n-restaurant'].includes(m.id) && (s.season - (s.used[m.id] || -9)) > 4)); if (l.length) ids.push(pick(r, pri.length ? pri : l));
    };
    if (!slot || slot.kind === 'life') draw([s.role, s.role, 'any']);
    if (ids.length < 2 && (!slot || slot.kind !== 'life') && (s.season < 3 || r() < .62)) draw(['life'], r() < [.45, .58, .72][s.social]); // the more you share, the more they write
    ids.forEach(e => { let l = spots(s, e, fx); const free = l.filter(x => !used.some(u => Math.abs(u - x[1]) < 2)); if (free.length) l = free; else if (used.length && l.some(x => x[1] !== used[0])) l = l.filter(x => x[1] !== used[0]); const [k, m] = pick(r, l); used.push(m); out.push({ id: e.id, m, k }); });
    return out.sort((x, y) => x.m - y.m);
  }
  const current = s => { const x = s.sea && s.sea.stops[s.sea.at]; return x && CAREER_MOMENTS.find(m => m.id === x.id); };
  const OUTLETS = ['tab', 'tv', 'broad', 'cable', 'web', 'pay'];
  function prepare(s) {
    const ev = current(s); s.phase = 'live'; s.ctx = context(s, dice(s, 'ctx' + s.sea.at), ev);
    if (ev.news) { s.ctx.outlet = OUTLETS[(hash(s.seed) + s.newsN++) % OUTLETS.length]; const v = NEWS_VOICE[ev.id], i = { tab: 0, broad: 1 }[s.ctx.outlet]; s.ctx.head = say(s, v && i !== undefined ? v[i] : ev.title); if (i === 0) s.ctx.head = s.ctx.head.toUpperCase(); }
  }

  // How much improvement is left in you. Talent is the ceiling; work gets you to it.
  const room = s => clamp((s.pot + 3 - ovr(s)) / 12, .06, 1);
  // Fame rises more slowly the more of it you have.
  function addFame(s, v) { s.fame = clamp(s.fame + (v > 0 ? v * (1 - s.fame / 115) : v), 0, 100); }
  const followers = s => Math.round(200 * Math.pow(10, s.fame * .047));
  function apply(s, str) {
    const out = [];
    (str || '').split(' ').filter(Boolean).forEach(x => { const k = x[0], v = +x.slice(1), bar = { F: ['form', 'Form'], C: ['trust', 'Coach'], B: ['body', 'Fitness'] }[k];
      if (bar) { const was = s[bar[0]]; s[bar[0]] = clamp(was + (k === 'F' && v < 0 && s.help.mind ? v * .5 : v), 0, 100); const d = Math.round(s[bar[0]] - was); if (d) out.push([bar[1], d]); }
      else if ('apn'.includes(k)) { s.pot = clamp(s.pot + v * .14, 46, 97); const g = v > 0 ? v * (.1 + .9 * room(s)) * .75 : v * .8; s[k] = clamp(s[k] + g, 20, 99); out.push([ATTR[s.role][k], v]); }
      else if (k === '£' || k === '%') { const yr = s.hist.length ? s.hist[s.hist.length - 1].earned : 2, n = k === '£' ? v : Math.sign(v) * Math.max(1, Math.round(Math.abs(v) / 100 * yr)), d = Math.max(n, -s.money); s.money += d; if (d > 0) s.earned += d; if (d) out.push(['£', d]); }
      else if (k === 'D' || k === 'Z') { const m = k === 'D' ? Math.max(1, (s.help.mind ? Math.ceil(v / 2) : v) - (s.own.home ? 1 : 0)) : v; s.mood = { k: k === 'D' ? -1 : 1, m }; out.push([k, m]); }
      else if (k === 'X') { addFame(s, v * .55); if (Math.abs(v) >= 3) out.push(['Fame', v]); } });
    return out;
  }
  const eventComp = s => s.sea.stops[s.sea.at].k;
  function odds(s, ev, o) {
    let p = { 1: .7, 2: .5, 3: .33 }[o[1]] || 1;
    if (ev.kind === 'life') p += (s.n - PAR[s.team.tier]) * .003;
    else { const k = eventComp(s), par = parOf(s, k); p += clamp((skill(s, k) * .6 + s.n * .4 - par) * .012, -.14, .16) + (s.form - 50) * .002; }
    return clamp(p, .1, .92);
  }
  function result(s, r, ev, o, ok) {
    const k = eventComp(s), short = k === 't20' || k === 't20i' || k === 'fr', x = o[6] || {}, set = ok ? x.good : x.bad;
    if (s.role === 'bat') { const g = set || (ok ? (short ? { 0: [22, 48], 1: [34, 58], 2: [48, 84], 3: [58, 104] } : { 0: [28, 70], 1: [54, 98], 2: [82, 148], 3: [100, 186] })[o[1]] : [0, 16]); return { k, r: between(r, g[0], g[1]), no: ok && (r() < .4 || !!x.no) }; }
    const g = set && set[1] < 11 ? set : ok ? (short ? { 0: [1, 2], 1: [2, 3], 2: [3, 4], 3: [4, 5] } : { 0: [2, 4], 1: [3, 5], 2: [5, 7], 3: [5, 8] })[o[1]] : [0, 1], w = between(r, g[0], g[1]);
    return { k, w, c: Math.round((short ? 22 : 48) * (ok ? .7 : 1.4) * (.8 + r() * .5)) };
  }
  function choose(s, i) {
    const ev = current(s), o = ev.opts[i], x = o[6] || {}, S = s.sea, m = S.stops[S.at].m; s.taps++; s.path.push(i);
    const ok = o[1] === 0 || dice(s, 'roll' + S.at)() < odds(s, ev, o);
    if (o[1]) s.pot = clamp(s.pot + (ok ? .95 : -.95) * (.6 + o[1] * .4), 46, 97); // careers are made of moments
    const text = say(s, ok ? o[2] : o[4]), fx = apply(s, ok ? o[3] : o[5]); let score = null;
    if (x.flag && ok) s.flags[x.flag] = s.year; if (ev.flag) s.flags[ev.flag] = s.year;
    if (ev.flagWin) { s.tries[ev.flagWin] = (s.tries[ev.flagWin] || 0) + 1; if (ok) { s.flags[ev.flagWin] = s.year; s.honours.push({ y: s.year, t: ev.flagWin === 'ashes' ? 'The Ashes' : 'World Cup', p: 800 }); S.won = [ev.flagWin === 'ashes' ? 'The Ashes' : 'World Cup']; } }
    if (ev.kind !== 'life') { S.wins += ok && o[1] ? 1 : ok ? 0 : -1; if (!x.skip) { score = result(s, dice(s, 'score' + S.at), ev, o, ok); S.log.push({ m, first: true, star: 1, ...score }); } if (ev.id === 'niggle' && !ok) S.out = 1; if (ev.id === 'final' || ev.id === 'fr-final' || ev.id === 't20i-decider' || ev.slot === 'ashes' || ev.slot === 'worldcup') S.res[S.stops[S.at].k] = [ev.id, ok]; }
    if (ev.newcoach) { const c = s.coach; s.coach = `${pick(dice(s, 'newcoach'), FIRST)} ${pick(dice(s, 'newcoach2'), LAST)}`; if (s.coach === c) s.coach = 'Ted Marsden'; }
    s.used[ev.id] = s.season;
    if (o[1]) s.moments.push({ id: ev.id, y: s.year, ok, title: say(s, ev.title), text, score: score && scoreText(s, score), w: o[1] + (ev.slot ? 3 : 0) + (ev.kind === 'life' ? 0 : 1), risk: o[1] });
    S.done.push({ m, title: say(s, ev.title), label: say(s, o[0]), text, ok, sure: o[1] === 0, fx, score: score && scoreText(s, score), good: score && (s.role === 'bat' ? score.r >= 50 : score.w >= 3) });
    S.at++; s.ctx = null; advance(s);
  }
  const scoreText = (s, e) => s.role === 'bat' ? `${e.r}${e.no ? '*' : ''}` : `${e.w}-${e.c}`;

  // ── Adding up ───────────────────────────────────────────────────────
  function sum(role, log) {
    const t = { inns: log.length, apps: log.filter(e => e.first).length, runs: 0, outs: 0, wkts: 0, conc: 0, tons: 0, fifties: 0, fifers: 0, hs: 0, hsno: false, bb: 0, bbr: 999 };
    log.forEach(e => { if (role === 'bat') { t.runs += e.r; if (!e.no) t.outs++; if (e.r >= 100) t.tons++; else if (e.r >= 50) t.fifties++; if (e.r > t.hs) { t.hs = e.r; t.hsno = e.no; } } else { t.wkts += e.w; t.conc += e.c; if (e.w >= 5) t.fifers++; if (e.w > t.bb || (e.w === t.bb && e.c < t.bbr)) { t.bb = e.w; t.bbr = e.c; } } });
    t.main = role === 'bat' ? t.runs : t.wkts; t.avg = role === 'bat' ? t.runs / Math.max(1, t.outs) : t.wkts ? t.conc / t.wkts : 0; if (t.bbr === 999) t.bbr = 0; return t;
  }
  // Career figures split by team, with each team split by format, or by format alone.
  const FORMATS = { lg: 'Club league', cc: 'Four-day', od: 'One-day', t20: 'T20', test: 'Tests', odi: 'England one-day', t20i: 'England T20', fr: 'Franchise T20' };
  function breakdown(s, by) {
    const blank = name => ({ name, apps: 0, runs: 0, outs: 0, wkts: 0, conc: 0, tons: 0, fifers: 0, hs: 0, hsno: false, bb: 0, bbr: 0, main: 0 }), out = [];
    const add = (t, c) => { ['apps', 'runs', 'outs', 'wkts', 'conc', 'tons', 'fifers', 'main'].forEach(k => t[k] += c[k]); if (c.hs > t.hs || (c.hs === t.hs && c.hsno)) { t.hs = c.hs; t.hsno = c.hsno; } if (c.bb > t.bb || (c.bb === t.bb && c.bb && c.bbr < t.bbr)) { t.bb = c.bb; t.bbr = c.bbr; } t.avg = s.role === 'bat' ? t.runs / Math.max(1, t.outs) : t.wkts ? t.conc / t.wkts : 0; };
    const get = (l, name) => { let t = l.find(x => x.name === name); if (!t) l.push(t = blank(name)); return t; };
    s.hist.forEach(h => h.comps.forEach(c => { const t = get(out, by === 'team' ? c.team : FORMATS[c.k]); add(t, c); if (by === 'team') add(get(t.parts = t.parts || [], FORMATS[c.k]), c); }));
    if (by !== 'team') out.sort((a, b) => Object.values(FORMATS).indexOf(a.name) - Object.values(FORMATS).indexOf(b.name)); return out;
  }
  const rate = (s, log = s.sea.log) => log.length ? Math.round(clamp(4.3 + 2.5 * index(s, log), 3, 9.8) * 10) / 10 : 0;

  function endSeason(s) {
    const r = dice(s, 'end'), t = s.team, S = s.sea, a = s.age, all = sum(s.role, S.log), idx = index(s), pos = place(s, 5), prev = s.hist[s.hist.length - 1];
    const rep = { year: s.year, age: a, team: side(s), county: t.name, tier: t.tier, t: all, won: (S.won || []).slice(), notes: [], hurt: S.hurt, st: S.st.k };
    rep.rating = rate(s);
    rep.comps = Object.keys(S.fx).map(k => ({ name: compName(s, k), k, team: COMPS[k].eng ? 'England' : k === 'fr' ? s.fr.team : teamLabel(t), ...sum(s.role, S.log.filter(e => e.k === k)) })).filter(c => c.inns);
    rep.months = MONTHS.map((n, m) => ({ n, v: sum(s.role, S.log.filter(e => e.m === m)).main }));
    rep.best = rep.months.slice().sort((x, y) => y.v - x.v)[0]; delete rep.months;
    const win = (t, p) => { rep.won.push(t); s.honours.push({ y: s.year, t, p }); };
    // One line on how each competition went.
    const of = S.field.length + 1, table = pos === 1 ? 'Champions' : pos <= 3 ? 'Title challengers' : pos <= Math.ceil(of * .65) ? 'Mid-table' : 'Bottom half', lift = clamp((idx - 1) * .06, -.03, .06) + Math.max(0, S.wins) * .03;
    const cup = k => { const f = S.res[k]; if (f && f[0] === 'fr-final') return f[1] ? 'Champions' : 'Beaten finalists'; if (f && !f[1]) return 'Quarter-finalists'; const x = (f ? r() * .25 : r()) - lift; return x < .05 ? 'Champions' : x < .11 ? 'Beaten finalists' : x < .23 ? 'Semi-finalists' : x < .45 ? 'Quarter-finalists' : 'Out in the group stage'; };
    const series = () => { const x = r() - lift; return x < .42 ? 'Won the series' : x < .55 ? 'Series drawn' : 'Lost the series'; };
    rep.comps.forEach(c => {
      const k = c.k, f = S.res[k];
      if (k === 'lg') { c.res = table; if (pos === 1) win(LEAGUES[s.league].name, 50); }
      else if (k === 'cc' && s.intl) c.res = pos === 1 ? 'Title challengers' : table;
      else if (k === 'cc' && t.tier === 2) { c.res = table; if (pos === 1) win('2nd XI Championship', 75); }
      else if (k === 'test') c.res = f ? (f[1] ? 'Won the Ashes 3-2' : 'Lost the Ashes 3-2') : series();
      else if (k === 't20i') c.res = f && f[0] === 't20i-decider' ? (f[1] ? 'Won the series' : 'Lost the series') : f ? (f[1] ? 'World champions' : 'Beaten World Cup finalists') : s.year % 4 === 0 ? pick(r, ['World Cup semi-finalists', 'Out in the World Cup group stage']) : series();
      else if (k === 'odi') c.res = series();
      else if (k !== 'cc') { c.res = cup(k); if (c.res === 'Champions') { if (k === 'fr') win(FR[s.fr.key].name + ' title', FR[s.fr.key].miss ? 250 : 150); else if (t.tier === 3) win(k === 't20' ? 'T20 Blast' : 'One-Day Cup', k === 't20' ? 300 : 200); else win(compName(s, k), 50); } }
    });
    if (t.tier === 3 && !s.intl) {
      const d1 = s.div[t.name] === 1, cc = rep.comps.find(c => c.k === 'cc'), swap = (from, to) => { const c = pick(r, COUNTIES.filter(c => s.div[c] === to && c !== t.name)); s.div[t.name] = to; s.div[c] = from; };
      if (cc) cc.res = pos === 1 ? (d1 ? 'Champions' : 'Champions, promoted') : !d1 && pos === 2 ? 'Promoted' : d1 && pos >= 9 ? 'Relegated' : table;
      if (cc && pos === 1) win(d1 ? 'County Championship' : 'Division Two', d1 ? 400 : 150);
      if (!d1 && pos <= 2) swap(2, 1); else if (d1 && pos >= 9) swap(1, 2);
    }
    ['test', 't20i', 'odi'].forEach(k => { const n = S.log.filter(e => e.k === k && e.first).length, c = k === 'test' ? 'test' : 't20'; if (n) { if (!s.caps[c]) rep.notes.push(k === 'test' ? 'You won your first Test cap.' : 'You played your first white-ball match for England.'); s.caps[c] += n; rep[c] = (rep[c] || 0) + n; } });
    if (s.fr) s.frYears++;
    if (!s.intl && (rep.test || rep.t20)) rep.notes.push('England want you full time. From now on they come before your county.');
    awards(s, r, rep, idx);
    [s.intl ? null : s.settle, s.fr && s.fr.settle].forEach(x => { if (x) rep.notes.push({ bad: `You never settled at ${x.team}, and it cost you early on.`, slow: `It took you time to settle at ${x.team}.`, well: `You settled in at ${x.team} straight away.` }[x.k]); }); s.settle = null; if (s.fr) s.fr.settle = null; s.mood = null;
    if (S.hurt) rep.notes.push(`Injured in ${S.hurt}. You missed two months.`);
    const T = s.tot; ['apps', 'runs', 'outs', 'wkts', 'conc', 'tons', 'fifties', 'fifers'].forEach(k => T[k] += all[k]); T.hs = Math.max(T.hs, all.hs); if (all.bb > T.bb || (all.bb === T.bb && all.bbr < T.bbr)) { T.bb = all.bb; T.bbr = all.bbr; }
    s.trust = clamp(s.trust + (rep.rating >= 7 ? 7 : rep.rating >= 6 ? -3 : -9), 0, 100);

    // Growth, with the reasons kept so the report can explain them.
    const was = { a: s.a, p: s.p, n: s.n, o: ovr(s) }, play = clamp(all.apps / Object.keys(S.fx).reduce((x, k) => x + S.fx[k].reduce((c, d) => c + d, 0), 0), 0, 1), why = [];
    const base = a <= 18 ? 5.4 : a <= 21 ? 4.7 : a <= 24 ? 3.2 : a <= 27 ? 1.8 : a <= 29 ? .5 : a <= 31 ? -1.3 : a <= 33 ? -2.6 : -4;
    let g;
    if (base > 0) { g = base * clamp((s.pot + 3 - was.o) / 12, .04, 1.25) * (.6 + play * .45) * (.7 + clamp(rep.rating, 4, 9) * .045) * (s.body < 40 ? .65 : 1) * (s.intl ? 1.1 : s.deal.coach) * (s.help.coach ? 1.22 : 1); why.push(a <= 21 ? 'You are young and improving quickly.' : a <= 27 ? 'You are coming into your best years.' : 'You are at your peak.'); }
    else { g = base * (s.body > 60 ? .7 : 1.15); why.push('Age is starting to slow you down.'); }
    if (base > 0) why.push(play < .6 ? 'Not enough cricket held you back.' : rep.rating >= 7.4 ? 'A strong season pushed you on.' : rep.rating < 6 ? 'A poor season held you back.' : 'Regular cricket helped.'); else why.push(s.body > 60 ? 'Staying fit is limiting the damage.' : 'Your fitness is making it worse.');
    if (base > 0 && !s.intl && s.deal.coach > 1.2) why.push('The coaching here is helping you.'); if (s.fr) { s.p = clamp(s.p + FR[s.fr.key].up * room(s), 20, 99); s.body = clamp(s.body - 4, 0, 100); }
    if (base > 0 && s.pot + 3 - was.o < 4) why.push('There is not much more to come.');
    const lean = { red: { a: 1, p: -1.2, n: 0 }, white: { a: -1.2, p: 1, n: 0 } }[s.intl && s.focus] || { a: 0, p: 0, n: 0 };
    if (s.help.coach && base > 0) why.push('Your private coach is worth the money.');
    ['a', 'p', 'n'].forEach(k => s[k] = clamp(s[k] + g + lean[k] * (lean[k] > 0 ? room(s) + .3 : 1) + gauss(r) * .7 + (k === 'n' && base <= 0 ? 1 : 0), 20, 99));
    rep.attr = ['a', 'p', 'n'].map(k => [ATTR[s.role][k], Math.round(s[k]), Math.round(s[k]) - Math.round(was[k])]); rep.from = was.o; rep.to = ovr(s); if (base > 0 && rep.to < rep.from) { why.length = 0; why.push(play < .6 ? 'You did not play enough to stay sharp.' : rep.rating < 6.7 ? 'It was a flat season and your game slipped slightly.' : 'Your results held up, but your game slipped slightly.', 'Winter training can win it back.'); } rep.why = why; s.peak = Math.max(s.peak, was.o, rep.to);

    rep.earned = s.intl ? 220 + Math.max(0, was.o - 78) * 22 : s.wage; if (s.fr) rep.earned += s.fr.wage;
    const social = [-1, 1.5, 4][s.social]; addFame(s, social + (s.help.media ? 6 : 0) + (rep.rating - 6.5) * 2 + (s.intl ? 5 : t.tier === 3 ? 1.5 : 0) + (s.fr ? 2 * FR[s.fr.key].pay + 1 : 0) - s.fame * .13);
    rep.sponsor = Math.round(Math.pow(s.fame, 1.65) * .12 * [.5, 1, 1.4][s.social] * (s.help.media ? 1.3 : 1)); rep.rent = (s.own.rental ? 28 : 0) + (s.own.stake ? 190 : 0); rep.earned += rep.sponsor + rep.rent; rep.followers = followers(s); s.money += rep.earned; s.earned += rep.earned;
    rep.top = prev && s.hist.every(h => h.t.main < all.main);
    s.body = clamp(s.body - (a < 24 ? 5 : a < 30 ? 9 : 14) * (s.role === 'bowl' ? 1.25 : 1) * (.5 + play * .5) * (s.help.physio ? .55 : 1) - (s.intl && s.focus === 'all' ? 4 : 0) + (s.own.home ? { flat: 3, town: 3, cottage: 5, pent: 5, farm: 6, manor: 9 }[s.own.home.k] : 0), 0, 100); if (s.social === 2) s.form -= 2;
    s.form = clamp(50 + (s.form - 50) * .35 + (rep.rating - 6.8) * 4, s.help.mind ? 45 : 15, 85) + (s.own.famhome ? 5 : 0); s.contract--;
    rep.prev = prev ? { main: prev.t.main, avg: prev.t.avg, rating: prev.rating, apps: prev.t.apps, big: s.role === 'bat' ? prev.t.tons : prev.t.fifers, same: prev.team === rep.team } : null;
    rep.verdict = rep.rating >= 8.4 ? 'Outstanding season' : rep.rating >= 7.5 ? 'Very good season' : rep.rating >= 6.7 ? 'Solid season' : rep.rating >= 5.8 ? 'Below par' : 'Poor season';
    s.hist.push(rep); s.report = rep; if (!s.intl && (rep.test || rep.t20)) { s.intl = true; staff(s); s.trust = 55; }
    if (s.fr && --s.fr.years <= 0) { rep.frDone = s.fr; s.fr = null; }
    s.offers = s.intl ? null : market(s, r, rep); s.frOffers = rep.released ? null : auction(s, dice(s, 'auction'), rep);
    if (s.age >= MAX_AGE || (s.body <= 4 && s.age >= 30)) { s.forced = s.body <= 4 ? 'body' : 'age'; rep.notes.push(s.forced === 'body' ? 'The doctors say your body cannot take another season.' : `You are ${s.age}, and this was always going to be your last season.`); }
    s.phase = 'report';
  }
  // ── Awards ──────────────────────────────────────────────────────────
  function awards(s, r, rep, idx) {
    const out = [], bat = s.role === 'bat', got = (t, by, kind, x) => { out.push({ t, by, kind }); s.awards.push({ y: s.year, t, p: x * 15 }); addFame(s, x * .7); }, tier = rep.tier;
    let avgDone = 0;
    rep.comps.forEach(c => {
      if (c.k === 'cc' && s.intl) return; const C = COMPS[c.k], fx = c.k === 'fr' && FR[s.fr.key].pre ? FR[s.fr.key].pre : s.sea.fx[c.k].reduce((a, b) => a + b, 0), par = fx * C.inns * C[s.role], where = c.k === 'fr' ? FR[s.fr.key].name : c.k === 'lg' ? LEAGUES[s.league].name : c.name;
      const q = c.main / Math.max(1, par), x = { 1: 2, 2: 2, 3: 5 }[tier] + (C.eng ? 4 : 0);
      if (fx >= 5 && q >= 1.78 + gauss(r) * .1) got(bat ? 'Top run scorer' : 'Top wicket taker', where, 'top', x);
      else if (c.k === 'fr' && q >= 1.3) got('Player of the tournament', where, 'star', 6);
      const good = bat ? c.outs >= 6 && c.avg >= C.bat * 2.05 : c.wkts >= 10 && c.avg <= C.conc / C.bowl * .5; if (good && !avgDone++) got(bat ? 'Best batting average' : 'Best bowling average', where, 'avg', x);
    });
    if (s.intl) { if (rep.rating >= 7.3 && r() < .6) got('England Player of the Year', 'Voted for by the team', 'star', 14); }
    else if (rep.rating >= 7.6 && r() < .65) got('Player of the Year', rep.team, 'star', tier === 3 ? 6 : 2);
    if (tier === 3 && s.age <= 23 && rep.rating >= 7.1 && !s.awards.some(a => a.t === 'Young Player of the Year') && r() < .55) got('Young Player of the Year', 'All of English cricket', 'young', 10);
    if (tier === 3 && !s.intl && rep.rating >= 8.1) got('County Player of the Year', 'Voted for by every county', 'star', 12);
    // The Ballon B'all: the world's cricket writers vote for the best player alive.
    if (s.intl || (tier === 3 && rep.rating >= 8.3)) {
      const won = t => rep.won.some(w => w.includes(t)), pts = (ovr(s) - 80) * 1 + (rep.rating - 6.5) * 6.5 + (won('Ashes') ? 7 : 0) + (won('World Cup') ? 8 : 0) + (won('title') ? 3 : 0) + s.fame * .05 + out.length * 1.2 + gauss(r) * 2, capped = s.intl || rep.test || rep.t20, rank = clamp(Math.round(1 + (28 - pts) * 1.1), capped ? 1 : 11, 99); // the world only votes for internationals
      if (rank <= 30) {
        const others = shuffle(r, world(s)); let i = 0; const list = Array.from({ length: 10 }, (_, p) => p + 1 === rank ? { n: s.name, c: 'England', me: 1 } : others[i++]);
        rep.ballon = { rank, list }; const best = s.ballon; if (!best || rank < best) s.ballon = rank;
        if (rank === 1) { s.awards.push({ y: s.year, t: "Ballon B'all", p: 1000 }); addFame(s, 25); } else if (rank <= 10) addFame(s, 6);
      }
    }
    rep.awards = out;
  }

  // ── Contracts ───────────────────────────────────────────────────────
  function deal(kind, r) { const d = DEALS[kind]; return { risk: d.risk, role: d.role, play: d.play, coach: d.coach, years: r ? between(r, d.years[0], d.years[1]) : d.years[0] }; }
  function market(s, r, rep) {
    const o = ovr(s) + (rep.rating >= 7.5 ? 2 : 0), t = s.team, out = [], others = COUNTIES.filter(c => c !== t.name); // a big season gets you noticed early
    // Strong counties can only promise a share of the games. Weaker ones build the side around you.
    const power = c => countyRating[c] - (s.div[c] === 1 ? 0 : 3), ranked = others.slice().sort((x, y) => power(y) - power(x)), taken = [];
    const club = kind => { const n = ranked.length, l = (kind === 'rotation' ? ranked.slice(0, 6) : kind === 'star' ? ranked.slice(n - 6) : ranked.slice(4, n - 4)).filter(c => !taken.includes(c)), c = pick(r, l); taken.push(c); return c; };
    const PITCH = {
      2: { star: ['A young side. You would play every match.', 'They are short of players like you, so you will play.'], regular: ['A settled side with a clear job for you.', 'A good place to learn, with plenty of cricket.'], short: ['A one-year trial, for better money.', 'They want a look at you before they promise anything.'], rotation: ['The best coaches in 2nd XI cricket, and a lot of competition for places.', 'They bring on good young players. You will share your place.'] },
      3: { star: ['A small squad, built around you.', 'They need a leader and they think it is you.'], regular: ['A settled side with a clear job for you.', 'A solid club with no surprises.'], short: ['Good money for one summer. Then you are on the market again.', 'They want you now and promise nothing after that.'], rotation: ['A big club with a strong squad. You will share your place.', 'They pay well and they expect trophies. You will not play every week.'] } };
    const offer = (tier, name, kind, e) => { const base = tier === 2 ? 11 : 26 + Math.pow(Math.max(0, o - 62), 1.7) * 1.05; return { tier, name, rating: countyRating[name], ...deal(kind, r), wage: Math.max(4, Math.round(base * DEALS[kind].pay * (.9 + r() * .2))), pitch: pick(r, PITCH[tier][kind]), ...e }; };
    const mix = (tier, kinds) => kinds.forEach(k => out.push(offer(tier, club(k), k)));
    const back = () => { const l = LEAGUES[s.league].clubs, c = l.find(x => x.name === s.clubs[0]) || pick(r, l); return { tier: 1, name: c.name, rating: c.rating, ...deal('star'), years: 1, wage: 3, pitch: 'Your first club. There is always a place for you here.' }; };
    if (t.tier === 1) {
      if (o >= (s.season >= 2 ? 48 : 50) && s.age < 27) { const k = pick(r, ['regular', 'star']); taken.push(s.home); out.push(offer(2, s.home, k, { pitch: 'Your home county. They have watched you all summer.' })); mix(2, [k === 'star' ? 'short' : 'star', 'rotation']); rep.up = 1; }
      else if (o >= 67) { mix(3, ['short']); out.push({ ...back(), stay: true }); rep.up = 1; }
    } else if (t.tier === 2) {
      if (o >= 66) { out.push(offer(3, t.name, 'regular', { pitch: 'The county that brought you through has a first-team place for you.' })); mix(3, ['rotation', pick(r, ['star', 'short'])]); rep.up = 1; }
      else if (s.contract <= 0) { if (s.age >= 25) { rep.released = true; out.push(back()); } else { out.push(offer(2, t.name, s.trust > 60 ? 'star' : 'regular', { stay: true, pitch: 'They want to give you more time.' })); mix(2, ['rotation', 'short']); } }
    } else if (s.contract <= 0) {
      if (o < 63) { rep.released = true; out.push(back()); if (o >= 56) out.push(offer(3, club('star'), 'short', { pitch: 'One year, for your experience.' })); }
      else { const k = s.trust > 64 ? 'star' : s.trust > 36 ? 'regular' : 'rotation'; if (s.trust >= 18) out.push(offer(3, t.name, k, { stay: true, pitch: k === 'star' ? 'They want to build the side around you.' : k === 'regular' ? 'They would like to keep you.' : 'They will keep you, but your place is not safe.' })); mix(3, ['rotation', 'star', 'short', 'regular'].filter(x => x !== k).slice(0, 3 - (r() < .4 ? 1 : 0))); }
    }
    return out.length ? out : null;
  }
  // Franchise offers. Each league costs you different matches. If you are under contract, another team
  // can try to buy you out; if your deal has ended, your old team usually offers you a new one.
  function auction(s, r, rep) {
    const t20 = skill(s, 't20i'), old = rep.frDone, now = s.fr, rate = key => (45 + Math.pow(Math.max(0, t20 - 68), 1.6) * 5) * FR[key].pay * (1 + s.fame / 250) * (s.intl ? { all: 1, white: 1.3, red: .6 }[s.focus] : 1);
    const open = shuffle(r, Object.keys(FR)).filter(k => t20 >= FR[k].par - 10), big = open.filter(k => FR[k].miss), fits = open.filter(k => !FR[k].miss);
    if (s.team.tier < 3) return null;
    if (now) { if (s.season - (s.frAsk || -9) < 2 || r() > .3 + (rep.rating - 6.5) * .3) return null; } // a good season brings bids
    else if (!old && (!open.length || s.season - (s.frAsk || -9) < (s.intl ? 1 : 2))) return null;
    s.frAsk = s.season; const own = now || old;
    const cost = k => !FR[k].miss ? 'Nothing' : { ipl: s.intl ? (s.focus === 'red' ? 'April and May matches' : 'May with England') : 'April and May with your county', psl: 'April matches' }[k] || (s.intl ? 'England\'s winter tour and training' : 'Most winter training');
    const make = (key, kind, bump = 1, e) => { const d = deal(kind, r), L = FR[key]; return { key, team: pick(r, Object.keys(L.teams).filter(t => !own || t !== own.team)), league: L.name, when: L.when, line: L.line, misses: cost(key), ...d, years: Math.min(3, d.years), wage: Math.max(5, Math.round(rate(key) * DEALS[kind].pay * bump * (.9 + r() * .2) / 5) * 5), ...e }; };
    const keys = (own ? [fits[0], big[0]] : [fits[0], big[0], r() < .5 ? fits[1] || big[1] : big[1] || fits[1]]).filter(Boolean), kinds = shuffle(r, ['star', 'rotation', pick(r, ['short', 'regular'])]);
    if (now) { const fee = Math.max(5, Math.round(now.wage * .25 * now.years / 5) * 5), L = FR[now.key]; return [{ ...now, stay: true, keep: true, league: L.name, when: L.when, line: L.line, misses: cost(now.key) }, ...keys.slice(0, 2).map((k, i) => make(k, kinds[i], 1.25, { fee }))]; }
    if (old) return [make(old.key, rep.rating >= 7 ? 'star' : 'regular', 1, { team: old.team, stay: true }), ...keys.slice(0, 2).map((k, i) => make(k, kinds[i], 1.1))];
    return keys.map((k, i) => make(k, kinds[i]));
  }
  function chooseFranchise(s, i) { // -1 turns them all down
    s.taps++; s.path.push(i); const o = i >= 0 ? s.frOffers[i] : null;
    if (o && !o.keep) { if (o.fee) s.money = Math.max(0, s.money - o.fee); s.fr = { key: o.key, team: o.team, wage: o.wage, years: o.years, play: o.play, role: o.role, settle: o.stay ? null : settling(s, dice(s, 'frsettle'), o, o.team) }; if (!s.franchises.includes(o.team)) s.franchises.push(o.team); }
    else if (!o && !s.fr) { s.body = clamp(s.body + 8, 0, 100); s.trust = clamp(s.trust + 5, 0, 100); }
    s.frOffers = null; toDeals(s);
  }

  // ── Winter ──────────────────────────────────────────────────────────
  const WINTERS = { a: 1, p: 1, n: 1, rest: 1 };
  function leaveReport(s) { if (s.offers) s.phase = 'offers'; else if (s.intl && !s.focusSet) s.phase = 'focus'; else if (s.frOffers) s.phase = 'franchise'; else toDeals(s); }
  const earn = s => s.hist.length ? s.hist[s.hist.length - 1].earned : 0;
  const costOf = (s, o) => Math.max(0, (Array.isArray(o.c) ? Math.max(o.c[1], Math.round(earn(s) * o.c[0])) : o.c) - (o.set && o.set.home && s.own.home ? homeValue(s) : 0));
  const homeValue = s => Math.round(s.own.home.cost * (1 + .05 * (s.year - s.own.home.y)));
  // Pick the choices for this winter. Each shows a random few of its options, plus the free one.
  function toDeals(s) {
    const r = dice(s, 'deals'), ok = CAREER_OFFSEASON.filter(d => d.when(s) && s.season - (s.dealt[d.id] ?? -9) >= d.every), out = [];
    const l = [...shuffle(r, ok.filter(d => d.pri)), ...shuffle(r, ok.filter(d => !d.pri))], want = 1;
    for (const d of l) { if (out.length >= want) break; const paid = d.o.map((_, i) => i).slice(0, -1).filter(i => !(d.o[i].not && s.own[d.o[i].not])), can = paid.filter(i => costOf(s, d.o[i]) <= s.money); if (!can.length) continue; const must = pick(r, can), rest = shuffle(r, paid.filter(i => i !== must)).slice(0, d.o.length > 4 ? 2 : 1 + (r() < .6)); out.push({ id: d.id, o: [...[must, ...rest].sort((a, b) => a - b), d.o.length - 1] }); s.dealt[d.id] = s.season; }
    s.deals = out; s.phase = out.length ? 'deal' : 'winter';
  }
  const deal0 = s => { const x = s.deals[0], d = CAREER_OFFSEASON.find(d => d.id === x.id); return { id: d.id, q: say(s, d.q), text: say(s, d.x), opts: x.o.map(i => ({ ...d.o[i], cost: costOf(s, d.o[i]) })) }; };
  function chooseDeal(s, i) {
    const d = deal0(s), o = d.opts[i], ok = !o.roll || dice(s, 'deal' + d.id)() < o.roll[0]; if (o.cost > s.money) return null; s.taps++; s.path.push(i);
    s.money -= o.cost; const x = o.set || {};
    if (x.home) s.own.home = { k: x.home, y: s.year, cost: (Array.isArray(o.c) ? o.cost : o.c) }; ['nets', 'car', 'rental', 'stake', 'famhome', 'charity'].forEach(k => { if (x[k]) s.own[k] = 1; });
    if (x.help) s.nextHelp[x.help] = 1; if (x.social !== undefined) s.social = x.social;
    const fx = apply(s, ok ? o.fx : o.roll[2]); if (o.cost) fx.unshift(['£', -o.cost]);
    s.deals.shift(); if (!s.deals.length) s.phase = 'winter'; return { ok, name: o.n, art: o.art, text: say(s, ok ? o.t : o.roll[1]), fx };
  }
  function chooseWinter(s, k) {
    s.taps++; s.path.push(k); s.help = s.nextHelp; s.nextHelp = {}; if (s.help.coach) s.pot = clamp(s.pot + .25, 46, 97); s.year++; s.age++;
    if (k === 'rest') s.body = clamp(s.body + 26, 0, 100);
    else { const g = (s.help.coach ? 1.6 : 1) * (s.own.nets ? 1.33 : 1) * (s.fr && FR[s.fr.key].pre ? .4 : 1) * (s.age > 29 ? 1.6 : 3.4) * (.08 + .92 * room(s)); s[k] = clamp(s[k] + g, 20, 99); s.pot = clamp(s.pot + .12, 46, 97); s.body = clamp(s.body + 6, 0, 100); }
    startSeason(s);
  }
  const canRetire = s => s.age >= RETIRE_FROM || !!s.forced;

  // ── The end ─────────────────────────────────────────────────────────
  const T3 = s => s.hist.filter(h => h.tier === 3), teams3 = s => new Set(T3(s).map(h => h.team)).size;
  const VERDICTS = [
    ['best-alive', 'Best in the world', 'For one year at least, nobody on earth was better at this than you.', s => s.ballon === 1 && s.awards.filter(a => a.t === "Ballon B'all").length >= 1 && !(s.caps.test >= 40 && s.flags.ashes && s.peak >= 88)],
    ['national-treasure', 'All-time great', 'One of the best England has ever had.', s => s.caps.test >= 40 && s.flags.ashes && s.peak >= 88],
    ['ashes-hero', 'Ashes hero', 'Whatever else you did, you won the Ashes.', s => s.flags.ashes],
    ['world-champion', 'World champion', 'You won it all on the biggest night there is.', s => s.flags.worldcup],
    ['mercenary', 'Gun for hire', 'You followed the money, and there was plenty of it.', s => s.frYears >= 5 && s.skips >= 3],
    ['england-regular', 'England regular', 'Good enough, for long enough, to call the shirt yours.', s => s.caps.test + s.caps.t20 >= 25],
    ['one-cap', 'So nearly an England regular', 'You played for England, which most never do. The place was never quite yours.', s => s.caps.test > 0],
    ['white-ball', 'White-ball specialist', 'Twenty overs was always your game.', s => s.caps.t20 > 0],
    ['should-have', 'The best never capped', 'Ask anyone on the circuit. You should have played for England.', s => s.peak >= 79],
    ['glass', 'What might have been', 'All that talent, and a body that would not let you use it.', s => s.hist.some(h => h.hurt) && s.peak >= 70 && T3(s).length > 0],
    ['silverware', 'Serial winner', 'Wherever you went, trophies followed.', s => s.honours.length >= 7],
    ['cult-hero', 'Big-moment player', 'When it mattered, everyone in the ground wanted it to be you.', s => s.moments.filter(m => m.ok && m.w >= 3).length >= 8],
    ['one-county', 'One-club legend', 'One county, start to finish. They have named a stand after you.', s => teams3(s) === 1 && T3(s).length >= 8],
    ['journeyman', 'Journeyman', 'A lot of dressing rooms, and a friend in every one.', s => teams3(s) >= 6],
    ['late', 'Late bloomer', 'Your best years came when others were finishing.', s => { const b = s.hist.slice().sort((x, y) => y.rating - x.rating)[0]; return T3(s).length >= 4 && b.age >= 29 && b.tier === 3; }],
    ['record', 'Record breaker', 'Your numbers will be in the county yearbook for a long time.', s => s.tot.runs >= 17000 || s.tot.wkts >= 900],
    ['bottler', 'Never quite delivered', 'The ability was there. The big days never quite went your way.', s => T3(s).length >= 4 && s.moments.length >= 8 && s.moments.filter(m => m.ok).length / s.moments.length < .42],
    ['county-pro', 'Respected county pro', 'A long career in a hard game. Not many can say that.', s => T3(s).length >= 7],
    ['nearly', 'A taste of it', 'You played first-team county cricket, and you will always have that.', s => T3(s).length > 0],
    ['club-king', 'King of the club game', 'You never made it as a pro, but at your club they still talk about you.', s => s.honours.length >= 2 || s.tot.runs >= 9000 || s.tot.wkts >= 480],
    ['tea', 'One of the many', 'You gave it a proper go. It did not happen.', () => true],
  ];
  // ── Career score ────────────────────────────────────────────────────
  // One number for the leaderboard. Cricket only: money and fame do not count, and neither does what you
  // were offered. Runs and wickets are worth more at a higher level, and a wicket is worth WICKET runs.
  const WORTH = { 1: .08, 2: .12, 3: .25, fr: .25, eng: .6 }, WICKET = 18;
  function score(s) {
    const sum = (a, f) => Math.round(a.reduce((x, y) => x + f(y), 0)), comps = s.hist.flatMap(h => h.comps.map(c => ({ ...c, w: COMPS[c.k].eng ? WORTH.eng : c.k === 'fr' ? WORTH.fr : WORTH[h.tier] })));
    const parts = [
      [s.role === 'bat' ? 'Runs' : 'Wickets', sum(comps, c => c.main * (s.role === 'bat' ? 1 : WICKET) * c.w)],
      ['England caps', s.caps.test * 15 + s.caps.t20 * 6],
      ['Trophies', sum(s.honours, h => h.p)],
      ['Awards', sum(s.awards, a => a.p) + sum(s.hist, h => h.ballon && h.ballon.rank > 1 && h.ballon.rank <= 10 ? 150 : 0)],
      ['Big moments', sum(s.moments, m => m.ok ? m.risk * 15 : 0)],
      ['Best Overall', Math.max(0, s.peak - 45) * 10],
    ];
    return { total: parts.reduce((a, p) => a + p[1], 0), parts };
  }
  // Plays a career again from its seed and choices. Same choices, same career, so a server can check a
  // score before it goes on a leaderboard. Returns null if the choices could not have happened.
  function replay(o, path) {
    const s = create(o), valid = (i, n, low = 0) => Number.isInteger(i) && i >= low && i < n;
    for (const x of path) {
      if (s.phase === 'end') return null;
      if (x === 'x') { if (!canRetire(s) || !(s.phase === 'winter' || (s.phase === 'report' && s.forced))) return null; finish(s); continue; }
      if (s.phase === 'report') { if (s.forced) return null; leaveReport(s); }
      if (typeof x === 'string' && x[0] === 'f') { if (!['all', 'red', 'white'].includes(x.slice(1)) || !(s.phase === 'focus' || (s.phase === 'winter' && s.intl))) return null; chooseFocus(s, x.slice(1)); }
      else if (s.phase === 'offers' && valid(x, s.offers.length)) chooseOffer(s, x);
      else if (s.phase === 'live' && valid(x, current(s).opts.length)) choose(s, x);
      else if (s.phase === 'franchise' && valid(x, s.frOffers.length, s.fr ? 0 : -1)) chooseFranchise(s, x);
      else if (s.phase === 'deal' && valid(x, deal0(s).opts.length)) { if (!chooseDeal(s, x)) return null; }
      else if (s.phase === 'winter' && WINTERS[x]) chooseWinter(s, x);
      else return null;
    }
    return s.phase === 'end' ? s : null;
  }
  // Everything a leaderboard row needs. { seed, type, league, name, daily } and path are what replay() takes.
  const entry = s => ({ v: s.v, mode: s.daily ? 'daily' : 'career', daily: s.daily, seed: s.seed, name: s.name, type: s.type, league: s.league, path: s.path, score: s.end.score, ending: s.end.title, seasons: s.hist.length, runs: s.tot.runs, wickets: s.tot.wkts, tests: s.caps.test, peak: s.peak,
    // The rest is for the stats page. level: 1 club, 2 county 2nds, 3 county, 4 England
    role: s.role, endingId: s.end.id, level: s.caps.test + s.caps.t20 ? 4 : Math.max(...s.hist.map(h => h.tier)), franchises: s.franchises.length, hs: s.tot.hs, hundreds: s.tot.tons, bb: s.tot.bb, bbr: s.tot.bbr, fifers: s.tot.fifers, t20s: s.caps.t20, trophies: s.honours.length, awards: s.awards.length, ballons: s.awards.filter(a => a.t === "Ballon B'all").length });
  function finish(s) {
    s.taps++; s.path.push('x'); const v = VERDICTS.find(x => x[3](s)), m = s.moments, f = s.flags; s.phase = 'end';
    const by = ok => m.filter(x => x.ok === ok).sort((a, b) => b.w - a.w)[0], season = s.hist.filter(h => h.tier === Math.max(...s.hist.map(x => x.tier))).sort((a, b) => b.rating - a.rating)[0];
    s.end = { id: v[0], title: v[1], line: v[2], score: score(s).total, best: by(true), worst: by(false), season,
      after: f.mentor ? 'You went into coaching. The youngster you helped was your first signing.' : s.caps.test >= 20 ? 'You moved into the commentary box.' : s.earned > 1500 ? 'You retired without needing to work again.' : f.pro ? 'You went into coaching, and you stay behind with the young ones every week.' : 'You still play on Saturdays, back where you started.' };
    return s.end;
  }
  return { VERSION, MONTHS, ATTR, TYPES, COMPS, VERDICTS, LEAGUES, create, chooseOffer, chooseFranchise, chooseFocus, deal0, chooseDeal, followers, breakdown, riskOf, rate, side, choose, chooseWinter, leaveReport, finish, score, replay, entry, canRetire, current, odds, say, ovr, sum, teamLook, teamLabel, tierLabel, compName, FR, frLook, eventComp, hash, rng, pick, surname };
})();
if (typeof module !== 'undefined') module.exports = { CareerEngine };
