/*
 * themes.js: the single source of truth for the colour themes.
 *
 * Loaded synchronously in <head> on every page, BEFORE first paint, so the saved theme is applied
 * without a flash. It (1) defines the 12 presets, (2) derives every design token from a few seed
 * colours (guaranteeing readable contrast), (3) injects one <style> block with all themes as CSS
 * custom properties, and (4) sets <html data-theme="...">.
 *
 * To add a curated theme: add one entry to THEMES. Nothing else needs to change.
 * A generated COLLECTION of 1,152 further themes (24 colour families x 12 background tones x 4 accent schemes)
 * is built on demand from compact recipes (see "Collection" below); it is never pre-injected into the page.
 * Seed fields: bg, text, accent are required. Optional: surface, link, highlight.
 * `colors` are the printed palette swatches shown in the picker (two or three, as in the source palette).
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'portfolio-theme';
  var DEFAULT_ID = 'ink-teal';

  var THEMES = [
    { id: 'aubergine-marigold', name: 'Aubergine & Marigold', mode: 'light', colors: ['#DDE3E8', '#3A0F34', '#EAAA00'], bg: '#DDE3E8', text: '#3A0F34', accent: '#EAAA00' },
    { id: 'creative-pop',       name: 'Creative Pop',         mode: 'light', colors: ['#CBB3E8', '#D4FF3F', '#E34234'], bg: '#CBB3E8', text: '#1E1236', accent: '#E34234', highlight: '#D4FF3F' },
    { id: 'emerald-vermilion',  name: 'Emerald & Vermilion',  mode: 'light', colors: ['#F9EBD7', '#046A38', '#E34222'], bg: '#F9EBD7', text: '#046A38', accent: '#E34222' },
    { id: 'cobalt-red',         name: 'Cobalt & Red',         mode: 'dark',  colors: ['#021861', '#255DCE', '#DE1110'], bg: '#021861', text: '#F3F5FF', accent: '#DE1110', surface: '#0B2A7E', link: '#9DB8FF' },
    { id: 'earth-amber',        name: 'Earth & Amber',        mode: 'dark',  colors: ['#090907', '#6C5636', '#B99D73'], bg: '#090907', text: '#EFE6D6', accent: '#B99D73', surface: '#1C1710' },
    { id: 'ink-teal',           name: 'Ink & Teal',           mode: 'dark',  colors: ['#031211', '#E8E4D3', '#00AEBB'], bg: '#031211', text: '#E8E4D3', accent: '#00AEBB' },
    { id: 'royal-blue',         name: 'Royal Blue',           mode: 'dark',  colors: ['#20309A', '#FFFFFF', '#BB232B'], bg: '#20309A', text: '#FFFFFF', accent: '#BB232B', link: '#FFFFFF' },
    { id: 'porcelain-lemon',    name: 'Porcelain & Lemon',    mode: 'light', colors: ['#F3E6D7', '#9B7ED6', '#E4FF3B'], bg: '#F3E6D7', text: '#2B1D52', accent: '#E4FF3B', link: '#9B7ED6', highlight: '#E4FF3B' },
    { id: 'forest-crimson',     name: 'Forest & Crimson',     mode: 'dark',  colors: ['#171717', '#06110C', '#A31C1B'], bg: '#06110C', text: '#EDEFEA', accent: '#A31C1B', surface: '#171717' },
    { id: 'pink-lemon',         name: 'Pink & Lemon',         mode: 'light', colors: ['#F43F91', '#FFFFFF', '#FFE51A'], bg: '#FFFFFF', text: '#2B0A1B', accent: '#F43F91', highlight: '#FFE51A' },
    { id: 'orchid-orange',      name: 'Orchid & Orange',      mode: 'light', colors: ['#E7B0DE', '#400849', '#FF5A0A'], bg: '#E7B0DE', text: '#400849', accent: '#FF5A0A' },
    { id: 'midnight-lime',      name: 'Midnight & Lime',      mode: 'dark',  colors: ['#030407', '#1558C9', '#D4FF24'], bg: '#030407', text: '#F2F4FA', accent: '#D4FF24', surface: '#0A1230' },
    { id: 'fiery-sunshine',     name: 'Fiery & Sunshine',     mode: 'light', colors: ['#F04400', '#FFD91A'],            bg: '#FFD91A', text: '#2A1000', accent: '#F04400' },
    { id: 'mint-red',           name: 'Mint & Vivid Red',     mode: 'light', colors: ['#39F0AE', '#000000', '#FF0000'], bg: '#39F0AE', text: '#000000', accent: '#FF0000' },
    { id: 'moss-neon',          name: 'Moss & Neon Emerald',  mode: 'dark',  colors: ['#000000', '#6D8F63', '#39FF88'], bg: '#000000', text: '#E7F1E4', accent: '#39FF88', surface: '#141A12', highlight: '#6D8F63' },
    { id: 'graphite-sunshine',  name: 'Graphite & Sunshine',  mode: 'dark',  colors: ['#1C1D20', '#F2F4F1', '#FFC928'], bg: '#1C1D20', text: '#F2F4F1', accent: '#FFC928' },
    { id: 'powder-peach',       name: 'Powder & Peach',       mode: 'light', colors: ['#8DB9F0', '#E9E8F8', '#F5B69E'], bg: '#E9E8F8', text: '#1B2748', accent: '#F5B69E', surface: '#CFDCF5', link: '#8DB9F0', highlight: '#8DB9F0' },
    { id: 'teal-lime',          name: 'Teal & Neon Lime',     mode: 'dark',  colors: ['#0B3048', '#F2F0E9', '#B9F12F'], bg: '#0B3048', text: '#F2F0E9', accent: '#B9F12F' },
    { id: 'black-neon-lime',    name: 'Black & Neon Lime',    mode: 'dark',  colors: ['#050606', '#F5F3EF', '#C8FF00'], bg: '#050606', text: '#F5F3EF', accent: '#C8FF00' },
    { id: 'burgundy-cream',     name: 'Burgundy & Cream',     mode: 'dark',  colors: ['#790B13', '#FFF0DC'],            bg: '#790B13', text: '#FFF0DC', accent: '#FFF0DC' },
    { id: 'yellow-cobalt',      name: 'Neon Yellow & Cobalt', mode: 'light', colors: ['#F5FF00', '#0864E8'],            bg: '#F5FF00', text: '#0757C9', accent: '#0864E8' },
    { id: 'sage-ivory',         name: 'Sage & Ivory',         mode: 'light', colors: ['#E5E8CE', '#789575'],            bg: '#E5E8CE', text: '#22382A', accent: '#789575', highlight: '#789575' },
    { id: 'emerald-tangerine',  name: 'Emerald & Tangerine',  mode: 'dark',  colors: ['#0F5C45', '#FFFFFF', '#F28C28'], bg: '#0F5C45', text: '#FFFFFF', accent: '#F28C28' },
    { id: 'cerulean-rose',      name: 'Cerulean & Neon Rose', mode: 'dark',  colors: ['#0A0A0A', '#007BA7', '#FF2D95'], bg: '#0A0A0A', text: '#F4F4F4', accent: '#FF2D95', surface: '#0B1E27', link: '#007BA7', highlight: '#007BA7' },
    { id: 'teal-coral',         name: 'Teal & Coral',         mode: 'light', colors: ['#F3EEE8', '#17645F', '#FF6845'], bg: '#F3EEE8', text: '#17645F', accent: '#FF6845' },
    { id: 'black-gold',         name: 'Black & Golden Yellow', mode: 'dark', colors: ['#08090B', '#F5F3EF', '#FFC900'], bg: '#08090B', text: '#F5F3EF', accent: '#FFC900' },
    { id: 'ivory-lime',         name: 'Ivory & Neon Lime',    mode: 'light', colors: ['#FAF8F3', '#08090B', '#CDF22B'], bg: '#FAF8F3', text: '#08090B', accent: '#CDF22B', highlight: '#CDF22B' }
  ];

  /* ---------- colour helpers ---------- */
  function rgb(h) { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
  function hex(c) { return '#' + c.map(function (v) { return ('0' + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2); }).join('').toUpperCase(); }
  function mix(a, b, t) { var x = rgb(a), y = rgb(b); return hex([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]); }
  function lum(h) { return rgb(h).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce(function (s, v, i) { return s + v * [0.2126, 0.7152, 0.0722][i]; }, 0); }
  function contrast(a, b) { var l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); }
  /* Nudge `fg` away from `bg` (towards white on dark, black on light) until it reaches `min` contrast. */
  function ensure(fg, bg, min) {
    var target = contrast('#FFFFFF', bg) >= contrast('#000000', bg) ? '#FFFFFF' : '#000000', i = 0;
    while (contrast(fg, bg) < min && i++ < 30) fg = mix(fg, target, 0.08);
    return fg;
  }
  /* Tint `bg` towards `tint` as strongly as possible (<= max) while `fg` text stays readable on it. */
  function tint(bg, tintColor, fg, max, min) {
    var t = max;
    while (t > 0 && contrast(fg, mix(bg, tintColor, t)) < min) t -= 0.04;
    return mix(bg, tintColor, Math.max(t, 0));
  }
  function best(bg, candidates, min) {
    for (var i = 0; i < candidates.length; i++) if (contrast(candidates[i], bg) >= min) return candidates[i];
    return contrast('#000000', bg) > contrast('#FFFFFF', bg) ? '#000000' : '#FFFFFF';
  }

  /* ---------- token derivation ---------- */
  function derive(t) {
    var dark = t.mode === 'dark';
    var bg = t.bg, text = t.text, accent = t.accent;
    var surface = t.surface || mix(bg, text, dark ? 0.06 : 0.05);
    var surface2 = mix(surface, text, dark ? 0.07 : 0.06);
    var text2 = ensure(mix(text, bg, 0.3), surface2, 4.6);
    var band = dark ? surface2 : text;
    var onBand = dark ? text : bg;
    var tokens = {
      'color-scheme': dark ? 'dark' : 'light',
      '--bg': bg,
      '--surface': surface,
      '--surface-2': surface2,
      '--text': text,
      '--text-2': text2,
      '--line': mix(bg, text, 0.2),
      '--line-strong': ensure(mix(bg, text, 0.5), surface, 3),
      '--accent': accent,
      '--on-accent': best(accent, [bg, text, '#000000', '#FFFFFF'], 4.5),
      '--accent-edge': contrast(accent, bg) >= 3 ? accent : text,
      '--accent-soft': tint(bg, accent, text, dark ? 0.18 : 0.2, 4.5),
      '--link': ensure(t.link || accent, surface2, 4.5),
      '--focus': ensure(t.link || accent, surface, 3),
      '--highlight': tint(bg, t.highlight || accent, text, 0.55, 4.5),
      '--band': band,
      '--on-band': onBand,
      '--band-2': ensure(mix(onBand, band, 0.3), band, 4.6),
      '--band-line': ensure(mix(band, onBand, 0.5), band, 3),
      '--band-accent': ensure(accent, band, 4.5),
      '--shadow': dark ? 'rgba(0,0,0,.5)' : 'rgba(0,0,0,.14)'
    };
    return tokens;
  }


  /* ---------- Collection: 1,152 generated themes ----------
     Each theme is a pure function of (colour family, background tone, accent scheme), so ids are stable
     ("g<family>-<style>", for example g12-30) and nothing needs to be stored or shipped per theme.
     The recipes only choose seed colours; every token is still produced by derive() above, which enforces
     the contrast thresholds. Themes are created lazily and cached. */
  var HUES = [['Scarlet', 0], ['Vermilion', 15], ['Tangerine', 30], ['Amber', 45], ['Citrine', 60], ['Chartreuse', 75], ['Fern', 90], ['Moss', 105],
              ['Emerald', 120], ['Jade', 135], ['Mint', 150], ['Seafoam', 165], ['Teal', 180], ['Lagoon', 195], ['Cerulean', 210], ['Azure', 225],
              ['Cobalt', 240], ['Indigo', 255], ['Violet', 270], ['Orchid', 285], ['Magenta', 300], ['Fuchsia', 315], ['Rose', 330], ['Raspberry', 345]];
  // background tone: [name, mode, saturation %, lightness %]
  var TONES = [['Ink', 'dark', 45, 7], ['Midnight', 'dark', 55, 11], ['Slate', 'dark', 22, 13], ['Graphite', 'dark', 8, 15], ['Deep', 'dark', 48, 18], ['Abyss', 'dark', 60, 5],
               ['Paper', 'light', 30, 97], ['Linen', 'light', 36, 93], ['Mist', 'light', 20, 91], ['Chalk', 'light', 7, 98], ['Tint', 'light', 48, 89], ['Pastel', 'light', 58, 85]];
  // accent scheme: [name, hue offset, dark-mode saturation/lightness, light-mode saturation/lightness]
  var SCHEMES = [['Tonal', 0, 85, 62, 78, 40], ['Contrast', 180, 85, 62, 80, 42], ['Harmony', 30, 82, 64, 76, 40], ['Triad', 120, 78, 62, 72, 38]];

  function hsl(h, s, l) {
    h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
    var a = s * Math.min(l, 1 - l);
    function f(n) { var k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, Math.min(9 - k, 1))); }
    return hex([f(0) * 255, f(8) * 255, f(4) * 255]);
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  var STYLES = TONES.length * SCHEMES.length;   // styles per colour family
  var generated = {}, allList = null;

  function make(h, st) {
    var id = 'g' + pad(h) + '-' + pad(st);
    if (generated[id]) return generated[id];
    var tone = TONES[Math.floor(st / SCHEMES.length)], sch = SCHEMES[st % SCHEMES.length], deg = HUES[h][1], dark = tone[1] === 'dark';
    var bg = hsl(deg, tone[2], tone[3]);
    var text = dark ? hsl(deg, 18, 94) : hsl(deg, 42, 12);
    var accent = hsl(deg + sch[1], dark ? sch[2] : sch[4], dark ? sch[3] : sch[5]);
    return (generated[id] = {
      id: id, name: HUES[h][0] + ' ' + tone[0] + ' ' + sch[0], mode: tone[1], generated: true,
      family: HUES[h][0], familyIndex: h, tone: tone[0], scheme: sch[0],
      colors: [bg, text, accent], bg: bg, text: text, accent: accent
    });
  }
  function all() {
    if (allList) return allList;
    allList = [];
    for (var h = 0; h < HUES.length; h++) for (var s = 0; s < STYLES; s++) allList.push(make(h, s));
    return allList;
  }
  function byId(id) {
    var m = /^g(\d\d)-(\d\d)$/.exec(id || '');
    if (!m) return null;
    var h = parseInt(m[1], 10), st = parseInt(m[2], 10);
    return h < HUES.length && st < STYLES ? make(h, st) : null;
  }
  var collection = {
    count: HUES.length * STYLES,
    families: HUES.map(function (h) { return h[0]; }),
    all: all,
    byId: byId,
    /* o = { q: 'text', mode: 'light'|'dark'|'', family: index or '' } */
    filter: function (o) {
      o = o || {};
      var words = String(o.q || '').toLowerCase().split(/\s+/).filter(Boolean);
      var fam = (o.family === undefined || o.family === '' || o.family === null) ? -1 : Number(o.family);
      return all().filter(function (t) {
        if (o.mode && t.mode !== o.mode) return false;
        if (fam >= 0 && t.familyIndex !== fam) return false;
        var n = t.name.toLowerCase();
        return words.every(function (w) { return n.indexOf(w) > -1; });
      });
    }
  };

  function css1(t) {
    var d = derive(t), body = Object.keys(d).map(function (k) { return k + ':' + d[k]; }).join(';');
    return 'html[data-theme="' + t.id + '"]{' + body + '}';
  }
  function css() { return THEMES.map(css1).join('\n'); }

  function find(id) { for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i]; return byId(id); }
  function read() { try { return window.localStorage.getItem(STORAGE_KEY); } catch (e) { return null; } }
  function write(id) { try { window.localStorage.setItem(STORAGE_KEY, id); } catch (e) { /* storage unavailable: the choice just won't persist */ } }

  document.documentElement.classList.add('js');   // enables JS-only layout (mobile menu, theme picker)
  var genStyle = document.createElement('style');
  genStyle.id = 'theme-generated';
  document.head.appendChild(genStyle);
  var current = (find(read()) || find(DEFAULT_ID)).id;
  var listeners = [];

  function apply(id) {
    var t = find(id) || find(DEFAULT_ID);
    current = t.id;
    var root = document.documentElement;
    root.classList.add('no-tx');                       // a theme change must be instant: suppress colour transitions for a moment
    genStyle.textContent = t.generated ? css1(t) : '';   // only the active generated theme is ever in the page
    root.setAttribute('data-theme', t.id);
    setTimeout(function () { root.classList.remove('no-tx'); }, 120);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', derive(t)['--bg']);
  }

  var style = document.createElement('style');
  style.id = 'theme-tokens';
  style.textContent = css();
  document.head.appendChild(style);
  apply(current);

  window.PortfolioTheme = {
    themes: THEMES,                 // the curated set, in display order
    collection: collection,         // the generated set (lazy)
    find: find,
    defaultId: DEFAULT_ID,
    get: function () { return current; },
    set: function (id) {
      if (!find(id)) return;
      apply(id); write(id);
      listeners.forEach(function (fn) { fn(current); });
    },
    onChange: function (fn) { listeners.push(fn); },
    derive: derive,
    contrast: contrast
  };

  // Keep several open tabs in sync.
  window.addEventListener('storage', function (e) {
    if (e.key === STORAGE_KEY && find(e.newValue)) { apply(e.newValue); listeners.forEach(function (fn) { fn(current); }); }
  });
})();
