/* AuroraOSP — site behaviour: theme, nav, reveal, scrollspy, downloads. */
(function () {
  'use strict';

  /* ---------------------------------------------------------------- theme */
  var STORE_KEY = 'aurora-theme';
  var root = document.documentElement;

  /* Scroll-reveal styles only apply when scripting is available, so a
     no-JS visitor gets the full page instead of blank sections. */
  root.classList.add('js');

  function readStored() {
    try { return localStorage.getItem(STORE_KEY); } catch (e) { return null; }
  }
  function writeStored(v) {
    try { localStorage.setItem(STORE_KEY, v); } catch (e) { /* private mode */ }
  }

  var stored = readStored();
  if (stored === 'light' || stored === 'dark') root.setAttribute('data-theme', stored);

  function currentTheme() {
    var explicit = root.getAttribute('data-theme');
    if (explicit) return explicit;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  /* SVGElement does not implement the `hidden` IDL property, so el.hidden = x
     silently does nothing on an <svg>. Toggle the content attribute instead. */
  function setHidden(el, hide) {
    if (!el) return;
    if (hide) el.setAttribute('hidden', '');
    else el.removeAttribute('hidden');
  }

  function syncThemeButton(btn) {
    if (!btn) return;
    var dark = currentTheme() === 'dark';
    btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    setHidden(btn.querySelector('[data-icon="sun"]'), !dark);
    setHidden(btn.querySelector('[data-icon="moon"]'), dark);
  }

  var themeBtn = document.querySelector('[data-theme-toggle]');
  syncThemeButton(themeBtn);
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      writeStored(next);
      syncThemeButton(themeBtn);
    });
  }

  /* ------------------------------------------------------------ app bar */
  var appbar = document.querySelector('.appbar');
  if (appbar) {
    var onScroll = function () {
      appbar.setAttribute('data-scrolled', window.scrollY > 8 ? 'true' : 'false');
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* --------------------------------------------------------- mobile nav */
  var navToggle = document.querySelector('[data-nav-toggle]');
  var nav = document.getElementById('primary-nav');
  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      var open = nav.getAttribute('data-open') === 'true';
      nav.setAttribute('data-open', String(!open));
      navToggle.setAttribute('aria-expanded', String(!open));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.setAttribute('data-open', 'false');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ------------------------------------------------------ scroll reveal */
  var revealables = document.querySelectorAll('[data-reveal]');
  if (revealables.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var delay = entry.target.getAttribute('data-reveal-delay') || 0;
          entry.target.style.transitionDelay = delay + 'ms';
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
      revealables.forEach(function (el) { io.observe(el); });
    } else {
      revealables.forEach(function (el) { el.classList.add('is-visible'); });
    }
  }

  /* ---------------------------------------------------------- scrollspy */
  var subnavLinks = document.querySelectorAll('.subnav a[href^="#"]');
  if (subnavLinks.length && 'IntersectionObserver' in window) {
    var sections = [];
    subnavLinks.forEach(function (link) {
      var target = document.querySelector(link.getAttribute('href'));
      if (target) sections.push({ link: link, target: target });
    });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        sections.forEach(function (s) {
          s.link.classList.toggle('is-active', s.target === entry.target);
        });
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    sections.forEach(function (s) { spy.observe(s.target); });
  }

  /* -------------------------------------------------- phone mock pulse */
  var pulse = document.querySelector('.phone__pulse');
  if (pulse) {
    for (var i = 0; i < 14; i++) {
      var bar = document.createElement('span');
      bar.style.animationDelay = (i * 65 % 700) + 'ms';
      bar.style.animationDuration = (900 + (i % 5) * 130) + 'ms';
      pulse.appendChild(bar);
    }
  }

  /* ------------------------------------------------------ current year */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* -------------------------------------------------------- downloads */
  var dlGrid = document.getElementById('device-grid');
  if (!dlGrid) return;

  var state = { query: '', filter: 'all', data: [] };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function fmtDate(iso) {
    if (!iso) return 'Not yet built';
    var d = new Date(iso + 'T00:00:00Z');
    if (isNaN(d)) return esc(iso);
    return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  }

  var STATUS = {
    official: { label: 'Official', cls: 'chip--accent' },
    beta: { label: 'Beta', cls: 'chip--tertiary' },
    community: { label: 'Community', cls: 'chip--secondary' },
    pending: { label: 'Build pending', cls: '' }
  };

  function fastbootRow(d) {
    var fb = d.fastboot;
    if (!fb || !fb.url || fb.url === '#') return '';
    return '<a class="fastboot-row" href="' + esc(fb.url) + '" rel="noopener">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M12 3v10m0 0 3.5-3.5M12 13 8.5 9.5"/><rect x="4" y="15" width="16" height="6" rx="2"/>' +
      '</svg>' +
      '<span><b>Fastboot &amp; recovery</b>' +
      '<em>Needed for a clean install &middot; ' + esc(fb.size) + '</em></span></a>';
  }

  function variantButtons(d, list) {
    return (list || []).map(function (v) {
      var pending = !v.url || v.url === '#';
      var style = pending ? 'btn--outlined is-pending' : (v.type === 'GMS' ? 'btn--filled' : 'btn--tonal');
      var trail = pending ? 'Soon' : esc(v.size);
      return '<a class="btn btn--sm ' + style + '"' +
        ' href="' + esc(v.url || '#') + '"' +
        (pending ? ' aria-disabled="true" title="Build not published yet"' : ' rel="noopener"') +
        '>' + esc(v.type) + '<span class="visually-hidden"> build for ' + esc(d.name) + '</span>' +
        ' <span style="opacity:.65;font-weight:500">' + trail + '</span></a>';
    }).join('');
  }

  /* The last build of the older Android base, with its own fastboot package. */
  function previousRow(d) {
    var p = d.previous;
    if (!p || !hasBuild(p)) return '';
    return '<details class="previous">' +
      '<summary><span><b>Previous version</b><em>' + esc(p.label) + '</em></span></summary>' +
      '<div class="previous__body">' +
        '<dl class="device-card__rows">' +
          '<div><dt>Version</dt><dd>' + esc(p.version) + '</dd></div>' +
          '<div><dt>Build</dt><dd>' + fmtDate(p.date) + '</dd></div>' +
          (p.patch ? '<div><dt>Security patch</dt><dd>' + fmtDate(p.patch) + '</dd></div>' : '') +
        '</dl>' +
        '<p class="body-sm">Going back from the current version needs a clean install, which wipes your data. ' +
          'Use the fastboot package below, not the current one.</p>' +
        '<div class="device-card__actions">' +
          variantButtons({ name: d.name + ', previous version' }, p.variants) + '</div>' +
        fastbootRow(p) +
      '</div></details>';
  }

  function deviceCard(d) {
    var badge = hasBuild(d) ? (STATUS[d.status] || STATUS.community) : STATUS.pending;
    var variants = variantButtons(d, d.variants);

    return '' +
      '<article class="card card--interactive device-card" data-reveal>' +
        '<div class="device-card__top">' +
          '<div class="device-card__glyph" aria-hidden="true"></div>' +
          '<div style="flex:1">' +
            '<h3 class="title-lg">' + esc(d.name) + '</h3>' +
            '<div class="codename">' + esc(d.oem) + ' &middot; ' + esc(d.codename) + '</div>' +
          '</div>' +
          '<span class="chip ' + badge.cls + '">' + badge.label + '</span>' +
        '</div>' +
        '<dl class="device-card__rows">' +
          '<div><dt>Version</dt><dd>' + esc(d.version) + '</dd></div>' +
          '<div><dt>Build</dt><dd>' + fmtDate(d.date) + '</dd></div>' +
          (d.patch ? '<div><dt>Security patch</dt><dd>' + fmtDate(d.patch) + '</dd></div>' : '') +
          '<div><dt>Maintainer</dt><dd>' + esc(d.maintainer) + '</dd></div>' +
        '</dl>' +
        (d.notes ? '<p class="body-sm" style="margin-bottom:1.25rem">' + esc(d.notes) + '</p>' : '') +
        '<div class="device-card__actions">' + variants + '</div>' +
        fastbootRow(d) +
        previousRow(d) +
      '</article>';
  }

  function hasBuild(d) {
    return (d.variants || []).some(function (v) { return v.url && v.url !== '#'; });
  }

  function render() {
    var q = state.query.trim().toLowerCase();
    var list = state.data.filter(function (d) {
      var matchesFilter =
        state.filter === 'all' ||
        (state.filter === 'available' && hasBuild(d)) ||
        (state.filter === 'soon' && !hasBuild(d));
      var haystack = (d.name + ' ' + d.codename + ' ' + d.oem).toLowerCase();
      return matchesFilter && (!q || haystack.indexOf(q) !== -1);
    });

    if (!list.length) {
      dlGrid.innerHTML = '<div class="dl-empty" style="grid-column:1/-1">' +
        '<p class="title-md">No devices match that search.</p>' +
        '<p class="body-md" style="margin-top:.5rem">Try a codename like <code>caiman</code>, or clear the filters.</p></div>';
    } else {
      dlGrid.innerHTML = list.map(deviceCard).join('');
    }

    var counter = document.getElementById('device-count');
    if (counter) {
      counter.textContent = list.length + ' of ' + state.data.length + ' device' + (state.data.length === 1 ? '' : 's');
    }
    dlGrid.querySelectorAll('[data-reveal]').forEach(function (el) { el.classList.add('is-visible'); });
  }

  var searchInput = document.getElementById('device-search');
  if (searchInput) {
    searchInput.addEventListener('input', function () { state.query = this.value; render(); });
  }

  /* Preload the device filter from the query string, e.g. downloads.html?device=caiman. */
  (function () {
    var preset = '';
    try {
      preset = new URLSearchParams(window.location.search).get('device') || '';
    } catch (e) {
      preset = '';
    }
    if (!preset) return;
    state.query = preset;
    if (searchInput) searchInput.value = preset;
  })();
  document.querySelectorAll('[data-filter]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.filter = btn.getAttribute('data-filter');
      document.querySelectorAll('[data-filter]').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      render();
    });
  });

  var OTA_TIMEOUT = 8000;

  function fetchJson(url) {
    var opts = {};
    var timer = null;
    if (typeof AbortController === 'function') {
      var ctrl = new AbortController();
      opts.signal = ctrl.signal;
      timer = setTimeout(function () { ctrl.abort(); }, OTA_TIMEOUT);
    }
    function done() { if (timer) clearTimeout(timer); }
    return fetch(url, opts).then(function (r) {
      done();
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }, function (err) {
      done();
      throw err;
    });
  }

  function usableUrl(u) {
    if (typeof u !== 'string' || !/^https?:\/\//i.test(u)) return false;
    var path = u.split(/[?#]/)[0].replace(/^https?:\/\/[^/]+/i, '');
    return path !== '' && path !== '/' && path.slice(-1) !== '/';
  }

  function isoDay(seconds) {
    var t = Number(seconds);
    if (!isFinite(t) || t <= 0) return '';
    return new Date(t * 1000).toISOString().slice(0, 10);
  }

  function fmtSize(bytes) {
    var n = Number(bytes);
    if (!isFinite(n) || n <= 0) return '';
    if (n >= 1e9) return (n / 1e9).toFixed(2) + ' GB';
    if (n >= 1e6) return (n / 1e6).toFixed(1) + ' MB';
    return Math.round(n / 1e3) + ' KB';
  }

  function otaReleases(json) {
    var entries = Array.isArray(json) ? json
      : (json && Array.isArray(json.response) ? json.response : []);
    var out = [];

    entries.forEach(function (entry) {
      if (!entry || typeof entry !== 'object') return;
      var files = Array.isArray(entry.files) && entry.files.length ? entry.files : [entry];

      files.forEach(function (f) {
        if (f.type && f.type !== 'package') return;
        var url = f.url || f.download || entry.url || entry.download;
        if (!usableUrl(url)) return;

        var when = Number(f.datetime || f.timestamp || entry.datetime || entry.timestamp) || 0;
        out.push({
          url: url,
          incremental: entry.is_incremental === true || f.is_incremental === true ||
            !!(entry.source_incremental || f.source_incremental),
          when: when,
          date: f.date || entry.date || isoDay(when),
          size: fmtSize(f.size || entry.size),
          patch: f.os_patch_level || entry.os_patch_level || '',
          version: entry.version || f.version || ''
        });
      });
    });

    return out;
  }

  function newestFull(releases) {
    return releases.filter(function (r) { return !r.incremental; })
      .sort(function (a, b) { return b.when - a.when; })[0] || null;
  }

  function applyRelease(device, type, rel) {
    var variant = null;
    (device.variants || []).forEach(function (v) { if (v.type === type) variant = v; });
    if (!variant) return false;

    var pinned = variant.url && variant.url !== '#' ? variant.url : '';
    if (pinned && rel.date && device.date && rel.date < device.date) return false;

    var changed = false;
    function set(obj, key, value) {
      if (!value || obj[key] === value) return;
      obj[key] = value;
      changed = true;
    }

    set(variant, 'url', rel.url);
    set(variant, 'size', rel.size);

    /* Card-level rows track the newest build across the device's variants. */
    if (rel.date && (!device.date || rel.date >= device.date)) {
      set(device, 'date', rel.date);
      set(device, 'patch', rel.patch);
      set(device, 'version', rel.version);
    }
    return changed;
  }

  function refreshFromOta(cfg) {
    if (!cfg || cfg.enabled === false || !cfg.base) return Promise.resolve(false);
    var base = String(cfg.base).replace(/\/+$/, '');
    var types = Array.isArray(cfg.variants) && cfg.variants.length ? cfg.variants : ['GMS'];
    var jobs = [];

    state.data.forEach(function (d) {
      if (!d.codename || d.ota === false) return;
      types.forEach(function (type) {
        var listed = (d.variants || []).some(function (v) { return v.type === type; });
        if (!listed) return;
        jobs.push(
          fetchJson(base + '/' + encodeURIComponent(type) + '/' + encodeURIComponent(d.codename) + '.json')
            .then(function (json) {
              var rel = newestFull(otaReleases(json));
              return rel ? applyRelease(d, type, rel) : false;
            })
            .catch(function () { return false; })
        );
      });
    });

    return Promise.all(jobs).then(function (results) {
      return results.some(Boolean);
    });
  }

  fetch('data/devices.json')
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then(function (json) {
      state.data = json.devices || [];
      render();
      return json;
    })
    .catch(function () {
      dlGrid.innerHTML = '<div class="dl-empty" style="grid-column:1/-1">' +
        '<p class="title-md">Couldn\'t load the device list.</p>' +
        '<p class="body-md" style="margin-top:.5rem">If you opened this page from the filesystem, serve it over HTTP instead ' +
        '(<code>python3 -m http.server</code>) &mdash; browsers block <code>fetch</code> on <code>file://</code>.</p></div>';
      return null;
    })
    .then(function (json) { return json ? refreshFromOta(json.ota) : false; })
    .then(function (changed) { if (changed) render(); })
    .catch(function () {});
})();
