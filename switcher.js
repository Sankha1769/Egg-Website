/*
 * switcher.js: the theme picker UI. Used on every page (index.html, 404.html).
 * Reads and writes the theme only through window.PortfolioTheme (themes.js), so there is one source of truth.
 *
 * Two views inside one panel:
 *   Featured: the curated themes (always in the DOM).
 *   Browse:   the generated collection (1,152 themes). Rendered lazily, 48 at a time, with search,
 *             light/dark and colour-family filters, "Show more" and "Random".
 * Desktop: a compact popover under the button. Small screens: a bottom sheet that scrolls internally.
 * Options are native radios, so arrow keys, Tab and screen readers work without custom key handling.
 */
(function () {
  'use strict';
  var PT = window.PortfolioTheme;
  var slot = document.getElementById('theme-slot');
  if (!PT || !slot) return;

  var C = PT.collection, PAGE = 48;
  var mobile = window.matchMedia('(max-width: 47.99em)');
  var fmt = function (n) { return n.toLocaleString('en'); };
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function dots(t) { return '<span class="swatches" aria-hidden="true">' + t.colors.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '</span>'; }
  function opt(t) {
    return '<label class="theme-opt" data-mode="' + t.mode + '"><input type="radio" name="theme" value="' + t.id + '">' + dots(t) +
           '<span class="theme-name">' + esc(t.name) + '</span><span class="theme-check" aria-hidden="true">&#10003;</span></label>';
  }

  slot.innerHTML =
    '<button type="button" class="theme-btn" id="theme-btn" aria-haspopup="dialog" aria-expanded="false" aria-controls="theme-panel">' +
      '<span id="theme-btn-dots"></span><span class="theme-btn-label">Theme</span></button>';

  var panel = document.createElement('div');
  panel.id = 'theme-panel'; panel.className = 'theme-panel'; panel.hidden = true;
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-labelledby', 'theme-title');
  panel.innerHTML =
    '<div class="theme-head"><h2 id="theme-title">Colour theme</h2><button type="button" class="theme-close" id="theme-close" aria-label="Close theme menu">Close</button></div>' +
    '<div class="theme-tools">' +
      '<div class="theme-tabs" role="tablist" aria-label="Theme collections">' +
        '<button type="button" role="tab" id="tab-featured" aria-selected="true" aria-controls="view-featured">Featured <span>' + PT.themes.length + '</span></button>' +
        '<button type="button" role="tab" id="tab-browse" aria-selected="false" aria-controls="view-browse" tabindex="-1">Browse <span>' + fmt(C.count) + '</span></button>' +
      '</div>' +
      '<p class="theme-current" id="theme-current" aria-live="polite"></p>' +
    '</div>' +
    '<div class="theme-view" id="view-featured" role="tabpanel" aria-labelledby="tab-featured">' +
      '<fieldset class="theme-list"><legend class="sr">Featured colour themes. Changes apply instantly.</legend>' + PT.themes.map(opt).join('') + '</fieldset>' +
    '</div>' +
    '<div class="theme-view theme-view-browse" id="view-browse" role="tabpanel" aria-labelledby="tab-browse" hidden>' +
      '<div class="theme-filters">' +
        '<label class="sr" for="tf-q">Search themes by name</label><input id="tf-q" class="tf-q" type="search" placeholder="Search ' + fmt(C.count) + ' themes" autocomplete="off">' +
        '<label class="sr" for="tf-mode">Light or dark</label><select id="tf-mode"><option value="">All modes</option><option value="light">Light</option><option value="dark">Dark</option></select>' +
        '<label class="sr" for="tf-family">Colour family</label><select id="tf-family"><option value="">Any hue</option>' +
          C.families.map(function (f, i) { return '<option value="' + i + '">' + f + '</option>'; }).join('') + '</select>' +
        '<button type="button" id="tf-random">Random</button>' +
      '</div>' +
      '<p class="theme-count" id="tf-count" role="status" aria-live="polite"></p>' +
      '<fieldset class="theme-list theme-list-browse" id="browse-list"><legend class="sr">Browse colour themes. Changes apply instantly.</legend>' +
        '<button type="button" class="theme-more" id="tf-more" hidden></button></fieldset>' +
    '</div>';
  var backdrop = document.createElement('div');
  backdrop.className = 'theme-backdrop'; backdrop.hidden = true; backdrop.setAttribute('aria-hidden', 'true');
  document.body.appendChild(backdrop);
  document.body.appendChild(panel);

  var $ = function (id) { return document.getElementById(id); };
  var btn = $('theme-btn'), btnDots = $('theme-btn-dots'), cur = $('theme-current'),
      tabF = $('tab-featured'), tabB = $('tab-browse'), viewF = $('view-featured'), viewB = $('view-browse'),
      list = $('browse-list'), more = $('tf-more'), count = $('tf-count'),
      fQ = $('tf-q'), fMode = $('tf-mode'), fFam = $('tf-family');
  var filtered = [], shown = 0, builtBrowse = false;

  /* ---------- state shown to the user ---------- */
  function sync() {
    var id = PT.get(), t = PT.find(id);
    btnDots.innerHTML = dots(t);
    btn.setAttribute('aria-label', 'Colour theme: ' + t.name + '. Open theme menu');
    cur.innerHTML = 'Current: <strong>' + esc(t.name) + '</strong> (' + t.mode + ')';
    Array.prototype.forEach.call(panel.querySelectorAll('input[name="theme"]'), function (i) { i.checked = i.value === id; });
  }
  PT.onChange(sync); sync();

  /* ---------- browse view ---------- */
  function updateCount() {
    count.textContent = filtered.length
      ? 'Showing ' + fmt(Math.min(shown, filtered.length)) + ' of ' + fmt(filtered.length) + ' themes.'
      : 'No themes match. Try another word, mode or colour family.';
    var rest = filtered.length - shown;
    more.hidden = rest <= 0;
    if (rest > 0) more.textContent = 'Show ' + Math.min(PAGE, rest) + ' more (' + fmt(rest) + ' left)';
  }
  function renderBrowse(ensureIndex) {
    filtered = C.filter({ q: fQ.value, mode: fMode.value, family: fFam.value });
    shown = Math.min(filtered.length, ensureIndex >= 0 ? Math.ceil((ensureIndex + 1) / PAGE) * PAGE : PAGE);
    Array.prototype.slice.call(list.querySelectorAll('.theme-opt')).forEach(function (n) { n.remove(); });
    more.insertAdjacentHTML('beforebegin', filtered.slice(0, shown).map(opt).join(''));
    builtBrowse = true; updateCount(); sync();
  }
  function showMore() {
    var next = Math.min(filtered.length, shown + PAGE);
    more.insertAdjacentHTML('beforebegin', filtered.slice(shown, next).map(opt).join(''));
    shown = next; updateCount(); sync();
  }
  function resetFilters() { fQ.value = ''; fMode.value = ''; fFam.value = ''; }

  /* ---------- tabs ---------- */
  function showView(name, focusTab) {
    var browse = name === 'browse';
    tabF.setAttribute('aria-selected', String(!browse)); tabB.setAttribute('aria-selected', String(browse));
    tabF.tabIndex = browse ? -1 : 0; tabB.tabIndex = browse ? 0 : -1;
    viewF.hidden = browse; viewB.hidden = !browse;
    if (browse && !builtBrowse) renderBrowse(-1);
    if (focusTab) (browse ? tabB : tabF).focus();
  }
  tabF.addEventListener('click', function () { showView('featured'); });
  tabB.addEventListener('click', function () { showView('browse'); });
  panel.querySelector('.theme-tabs').addEventListener('keydown', function (e) {
    var k = e.key;
    if (k === 'ArrowRight' || k === 'ArrowLeft' || k === 'Home' || k === 'End') {
      e.preventDefault();
      showView((k === 'ArrowLeft' || k === 'Home') ? 'featured' : 'browse', true);
    }
  });

  /* ---------- filters, show more, random ---------- */
  var scrollTop = function () { list.scrollTop = 0; };
  fQ.addEventListener('input', function () { renderBrowse(-1); scrollTop(); });
  fMode.addEventListener('change', function () { renderBrowse(-1); scrollTop(); });
  fFam.addEventListener('change', function () { renderBrowse(-1); scrollTop(); });
  more.addEventListener('click', showMore);
  $('tf-random').addEventListener('click', function () {
    var pool = filtered.length ? filtered : C.all();
    var t = pool[Math.floor(Math.random() * pool.length)];
    PT.set(t.id);
    var idx = filtered.indexOf(t);
    if (idx >= shown) renderBrowse(idx);
  });

  /* ---------- open / close ---------- */
  function place() {
    if (mobile.matches) { panel.style.removeProperty('--tp-top'); panel.style.removeProperty('--tp-right'); return; }
    var r = btn.getBoundingClientRect();
    panel.style.setProperty('--tp-top', Math.round(r.bottom + 8) + 'px');
    panel.style.setProperty('--tp-right', Math.max(8, Math.round(window.innerWidth - r.right)) + 'px');
  }
  function open() {
    place();
    var t = PT.find(PT.get());
    if (t.generated) {                              // reveal the current generated theme in the Browse list
      showView('browse');
      renderBrowse(-1);
      var idx = filtered.indexOf(t);
      if (idx < 0) { resetFilters(); renderBrowse(-1); idx = filtered.indexOf(t); }
      if (idx >= shown) renderBrowse(idx);
    } else showView('featured');
    panel.hidden = false; backdrop.hidden = !mobile.matches;
    btn.setAttribute('aria-expanded', 'true');
    if (mobile.matches) document.body.classList.add('sheet-open');
    var checked = panel.querySelector('input:checked');
    if (checked) { checked.focus({ preventScroll: true }); var row = checked.closest('.theme-opt'); if (row && row.scrollIntoView) row.scrollIntoView({ block: 'nearest' }); }
    else (viewB.hidden ? tabF : tabB).focus();
  }
  function close(returnFocus) {
    if (panel.hidden) return;
    panel.hidden = true; backdrop.hidden = true; btn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('sheet-open');
    if (returnFocus) btn.focus();
  }

  btn.addEventListener('click', function () { panel.hidden ? open() : close(true); });
  $('theme-close').addEventListener('click', function () { close(true); });
  backdrop.addEventListener('click', function () { close(true); });
  panel.addEventListener('change', function (e) { if (e.target.name === 'theme') PT.set(e.target.value); });

  /* Tab order inside the panel: visible controls only; a radio group counts as ONE stop (its checked radio, or its first). */
  function tabbables() {
    var out = [], radios = [];
    Array.prototype.forEach.call(panel.querySelectorAll('button, input, select'), function (el) {
      if (el.disabled || el.hidden) return;
      var view = el.closest('.theme-view');
      if (view && view.hidden) return;
      if (el.type === 'radio') { radios.push(el); return; }
      if (el.tabIndex < 0) return;                   // inactive tab (roving tabindex)
      out.push(el);
    });
    if (radios.length) out.push(radios.filter(function (r) { return r.checked; })[0] || radios[0]);
    return out.sort(function (a, b) { return a.compareDocumentPosition(b) & 4 ? -1 : 1; });
  }
  document.addEventListener('keydown', function (e) {
    if (panel.hidden) return;
    if (e.key === 'Escape') {
      if (e.target === fQ && fQ.value) { e.preventDefault(); fQ.value = ''; renderBrowse(-1); return; }   // first Escape clears the search
      e.preventDefault(); close(true); return;
    }
    if (e.key === 'Tab') {                          // keep focus inside the open panel
      var items = tabbables(); if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  document.addEventListener('pointerdown', function (e) {
    if (!panel.hidden && !mobile.matches && !panel.contains(e.target) && !btn.contains(e.target)) close(false);
  });
  window.addEventListener('resize', function () { if (!panel.hidden) { place(); backdrop.hidden = !mobile.matches; document.body.classList.toggle('sheet-open', mobile.matches); } });
})();
