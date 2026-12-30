// Where this visit came from: a tag on the link (?utm_source=x-bio) or the site that sent them.
// Only a short name is kept, never the full address, and only until the tab closes.
// Every page loads this, so arriving on the guide and then starting a game still counts properly.
// index.html and career.html add it to their game counts as came_from.
const CameFrom = (() => {
  const KEY = '190-from', SITES = [
    [/^mail\.|(^|\.)outlook\.|android\.gm$/, 'email'], [/(^|\.)google\.|googlequicksearchbox/, 'google'], [/(^|\.)bing\.com$/, 'bing'], [/(^|\.)duckduckgo\./, 'duckduckgo'], [/(^|\.)yahoo\./, 'yahoo'],
    [/^t\.co$|(^|\.)(x|twitter)\.com$|twitter\.android/, 'x'], [/(^|\.)reddit\./, 'reddit'], [/(^|\.)(facebook|messenger)\.com$|^fb\.me$/, 'facebook'], [/(^|\.)instagram\.com$/, 'instagram'], [/(^|\.)threads\.(net|com)$/, 'threads'],
    [/(^|\.)tiktok\.com$/, 'tiktok'], [/(^|\.)(youtube\.com|youtu\.be)$/, 'youtube'], [/(^|\.)whatsapp\./, 'whatsapp'], [/(^|\.)linkedin\.|^lnkd\.in$/, 'linkedin'], [/(^|\.)discord(app)?\.com$/, 'discord'], [/(^|\.)(chatgpt|openai)\.com$/, 'chatgpt'],
  ];
  const own = h => h === location.hostname || /(^|\.)19-0\.co\.uk$/.test(h);
  function work() {
    const tag = (new URLSearchParams(location.search).get('utm_source') || '').toLowerCase();
    if (/^[a-z0-9_.-]{1,30}$/.test(tag)) return tag === 'twitter' || tag === 't.co' ? 'x' : tag;
    let host = ''; try { host = new URL(document.referrer).hostname.toLowerCase(); } catch (e) {}
    if (!host || own(host)) return '';
    const hit = SITES.find(([r]) => r.test(host)); if (hit) return hit[1];
    return /[a-z]/.test(host) && host.includes('.') ? host.replace(/^www\./, '').slice(0, 60) : 'other';
  }
  let from = ''; try { from = work(); } catch (e) {}
  try { if (from) sessionStorage.setItem(KEY, from); else from = sessionStorage.getItem(KEY) || ''; if (!from) sessionStorage.setItem(KEY, from = 'direct'); } catch (e) {}
  return from || 'direct';
})();
