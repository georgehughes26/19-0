// Sends finished careers to the leaderboard. Used by career.html and index.html.
// Only for signed-in players: careers finished before signing in wait in this browser until they do.
// The table is in sql/quick_careers.sql. If it cannot be reached, the scores stay here and are tried again next visit.
const CareerScores = (() => {
  const API = 'https://uxlhzgigjwnsvjucwmrg.supabase.co/rest/v1/quick_careers';
  // The public key, the same one index.html uses
  const KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV4bGh6Z2lnanduc3ZqdWN3bXJnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODEyMjA5ODMsImV4cCI6MjA5Njc5Njk4M30.YrKFhau7BszHi4J62Ywv5HEVhA7k0KtUoQmpR9CYOUg';
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const all = () => (read('c190-scores') || []).filter(x => x && x.endingId);
  const mark = (seed, how) => { try { localStorage.setItem('c190-scores', JSON.stringify((read('c190-scores') || []).map(x => x.seed === seed ? { ...x, sent: how } : x))); } catch (e) {} };
  // A saved score as a database row
  const row = e => ({ v: e.v, seed: e.seed, path: e.path, daily: e.daily, name: e.name, type: e.type, role: e.role, league: e.league, score: e.score, ending_id: e.endingId, ending: e.ending, seasons: e.seasons, level: e.level, franchises: e.franchises, peak: e.peak, runs: e.runs, wickets: e.wickets, hs: e.hs, hundreds: e.hundreds, bb: e.bb, bbr: e.bbr, fifers: e.fifers, tests: e.tests, t20s: e.t20s, trophies: e.trophies, awards: e.awards, ballons: e.ballons });
  let busy = null;
  async function run() {
    const u = read('19_0_user'); if (!u || !u.id) return;
    for (const e of all().filter(x => !x.sent)) {
      let r; try { r = await fetch(API, { method: 'POST', keepalive: true, headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ ...row(e), user_id: u.id }) }); } catch (err) { return; }
      if (r.ok) mark(e.seed, 'yes'); else if (r.status === 409) mark(e.seed, 'already'); else if (r.status === 400) mark(e.seed, 'refused'); else return;
    }
  }
  return {
    row, all, signedIn: () => { const u = read('19_0_user'); return !!(u && u.id); },
    send: () => busy = busy || run().finally(() => { busy = null; }),
    state: seed => (all().find(x => x.seed === seed) || {}).sent,
  };
})();
