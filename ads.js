/* Mediavine ads: where they go and how they sit in the game.
   Live since 30 December 2026: the bar at the bottom, and the ads in Career Mode.
   To pause ads, take the wrapper tag out of index.html and career.html, and set LIVE to false here.
   On localhost you always get Mediavine's placeholder ads, never real advertisers.
   What we learned from Mediavine's script (Journey, Dec 2026):
   - It never puts an in-content ad on the address "/", so result screens in index.html would have to borrow another address.
     That could break Journey's rules, so RESULT_ADS stays false unless Mediavine says it is fine.
   - A slot needs 100px of content above it, something below it, and must start below the first screenful.
   - A parent with a CSS min-height is refused, so don't reserve space on [data-adspot]. */
(function () {
  var LIVE = true, RESULT_ADS = false;
  if (!LIVE) return;
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var q = new URLSearchParams(location.search);

  // Mediavine reads its test flag from the address, so keep it there on every page.
  if (local && q.get('test') !== 'placeholders') {
    q.set('test', 'placeholders');
    window.history.replaceState(window.history.state, '', location.pathname + '?' + q + location.hash);
  }

  var root = document.documentElement, RESULTS = RESULT_ADS ? ['s-over', 's-test-end', 's-wc-end'] : [];
  root.classList.add('has-ads');

  var css = document.createElement('style');
  css.textContent = [
    // The bar at the bottom: everything the player taps sits above it.
    'html.has-ads{--adh:0px;scroll-padding-bottom:calc(var(--adh) + 12px)}',
    'html.has-ads body.adhesion.adhesion.adhesion{padding-bottom:calc(var(--adh) + 12px)!important}',
    'html.has-ads #fixed_container_bottom .adhesion_wrapper{background:#0a0a0f!important;border-top:1px solid #252535}',
    'html.has-ads .dock{bottom:var(--adh)}',
    'html.has-ads .gala,html.has-ads .news,html.has-ads #cookie-banner,html.has-ads #signup-nudge-modal,html.has-ads #coffee-modal,html.has-ads #auth-modal,html.has-ads #share-modal,html.has-ads #oddballs-modal,html.has-ads #oddballs-tc-modal{bottom:var(--adh)!important}',
    // The ad inside a results page: a quiet panel, centred, clearly labelled.
    'html.has-ads [data-adspot] .mv-ad-box{position:relative;width:calc(100% - 2px)!important;max-width:none!important;margin:28px 0!important;padding-top:26px!important;box-sizing:content-box!important;background:#0a0a0f!important;border:1px solid #252535;border-radius:14px;overflow:hidden}',
    'html.has-ads [data-adspot] .mv-ad-box::before{content:"Advert"!important;display:block!important;visibility:visible!important;opacity:1!important;transform:none!important;animation:none!important;letter-spacing:0!important;width:auto!important;height:16px!important;background:none!important;z-index:1;position:absolute!important;inset:6px 0 auto!important;margin:0!important;text-align:center;font:600 12px/16px system-ui,-apple-system,sans-serif;color:#9a9ab4}',
    // Mediavine's privacy button: in the page at the very bottom, not a white tab over the game.
    'html.has-ads #consumer-privacy-footer-wrapper{display:block!important;position:static!important;width:auto!important;height:auto!important;padding:4px 16px 16px}',
    'html.has-ads .consumer-privacy-btn{display:block!important;position:static!important;transform:none!important;writing-mode:horizontal-tb!important;width:auto!important;height:auto!important;min-height:44px!important;margin:0 auto!important;padding:0 14px!important;background:transparent!important;border:1px solid #252535!important;border-radius:10px!important;box-shadow:none!important;color:#c0c0d8!important;font:600 14px/1.2 system-ui,-apple-system,sans-serif!important}',
    'html.has-ads .consumer-privacy-btn *{position:static!important;transform:none!important;writing-mode:horizontal-tb!important;color:inherit!important;font:inherit!important}',
    // One cookie question at a time: ours waits until Mediavine's has been answered.
    'html.has-ads:not(.ads-consented) #cookie-banner{visibility:hidden}'
  ].join('\n');
  document.head.appendChild(css);

  // No floating video: it would sit on top of the buttons.
  function settings() {
    if (document.getElementById('mediavine-settings')) return;
    var d = document.createElement('div');
    d.id = 'mediavine-settings';
    d.hidden = true;
    d.setAttribute('data-blocklist-universal-player-mobile', '1');
    d.setAttribute('data-blocklist-universal-player-desktop', '1');
    (document.body || root).appendChild(d);
    // Keeps Mediavine's floating Grow widget off the page.
    var g = document.createElement('div');
    g.id = 'hide-grow-widget';
    g.hidden = true;
    (document.body || root).appendChild(g);
  }
  settings();

  // Keep --adh equal to the bar's real height, including when it closes.
  function measure() {
    var bar = document.querySelector('.adhesion_wrapper'), h = 0;
    if (bar && bar.getClientRects().length) h = Math.max(0, Math.round(innerHeight - bar.getBoundingClientRect().top));
    if (h > innerHeight / 3) h = 0;
    root.style.setProperty('--adh', h + 'px');
    var box = document.querySelector('#cmpwrapper'), r = box && box.shadowRoot, open = r && r.querySelector('#cmpbox');
    if (open && open.classList.contains('cmpboxclosed')) root.classList.add('ads-consented');
    else if (window.__tcfapi && !root.classList.contains('ads-consented')) window.__tcfapi('addEventListener', 2, function (d, ok) {
      if (ok && (d.eventStatus === 'tcloaded' || d.eventStatus === 'useractioncomplete')) root.classList.add('ads-consented');
      if (ok && d.listenerId) window.__tcfapi('removeEventListener', 2, function () {}, d.listenerId);
    });
  }

  function clear(el) {
    el.querySelectorAll('.mv-ad-box').forEach(function (b) { b.remove(); });
    el.querySelectorAll('[data-slot-rendered-content]').forEach(function (b) { b.removeAttribute('data-slot-rendered-content'); });
    el.removeAttribute('data-content-ads-inserted');
  }
  // On phones Mediavine expects its first slot at page load and never loads one added later, so swap that one for the next.
  function insert(web, el, first) {
    el.removeAttribute('data-content-ads-inserted');
    Promise.resolve(web.insertContentAds(el)).then(function () {
      if (first && el.querySelector('.mv-ad-box[data-slotid="content_mobile"]')) { clear(el); insert(web, el, false); }
    }).catch(function () {});
  }

  // Fill the slot on the screen being shown, once.
  function fill() {
    var web = window.$adManagementConfig && window.$adManagementConfig.web;
    if (!web || !web.initialized || typeof web.insertContentAds !== 'function' || location.pathname === '/') return;
    document.querySelectorAll('[data-adspot]:not([data-adspot-done])').forEach(function (el) {
      if (!el.getClientRects().length || el.offsetHeight < 100) return;
      el.setAttribute('data-adspot-done', '1');
      insert(web, el, true);
    });
  }

  // index.html is one page at "/". With RESULT_ADS on, result screens take another address so an ad is allowed, and lose it when you leave.
  function wire() {
    settings();
    if (typeof window.go === 'function' && !window.go.ads) {
      var go = window.go;
      window.go = function (id) {
        var out = go.apply(this, arguments), el = document.getElementById(id), result = RESULTS.indexOf(id) > -1;
        var path = result ? '/index.html' : '/';
        if (location.pathname !== path && /^\/(index\.html)?$/.test(location.pathname)) window.history.replaceState(window.history.state, '', path + location.search);
        // A second season reuses the same screen, so clear the last ad and let a new one in.
        if (result) el.querySelectorAll('[data-adspot]').forEach(function (spot) {
          clear(spot);
          spot.removeAttribute('data-adspot-done');
        });
        return out;
      };
      window.go.ads = true;
    }
    setInterval(function () { measure(); fill(); }, 400);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
})();
