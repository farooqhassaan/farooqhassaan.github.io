/* Renders window.SITE (data.js) into the page and wires up the interactions. */
(function () {
  'use strict';

  var site = window.SITE;
  var $ = function (id) { return document.getElementById(id); };

  // h('div', {class: 'x'}, child, 'text', ...) -> element. Strings become text nodes.
  function h(tag, attrs) {
    var el = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (attrs[k] != null && attrs[k] !== false) el.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
    });
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null) continue;
      (Array.isArray(c) ? c : [c]).forEach(function (n) {
        if (n != null) el.appendChild(typeof n === 'string' ? document.createTextNode(n) : n);
      });
    }
    return el;
  }

  function extLink(link, cls) {
    return h('a', { class: cls, href: link.url, target: '_blank', rel: 'noopener' }, link.label);
  }

  function tags(items) {
    return (items || []).map(function (t) { return h('span', { class: 'skill-tag' }, t); });
  }

  function ytThumb(id) { return 'https://i.ytimg.com/vi/' + id + '/maxresdefault.jpg'; }

  /* ---------- theme ---------- */
  var toggle = $('themeToggle');
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    toggle.textContent = t === 'dark' ? '☀' : '☾';
    try { localStorage.setItem('site-theme', t); } catch (e) {}
  }
  applyTheme(document.documentElement.getAttribute('data-theme') || 'dark');
  toggle.addEventListener('click', function () {
    applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  /* ---------- hero ---------- */
  var p = site.profile;
  $('heroEyebrow').textContent = p.eyebrow;
  $('heroName').textContent = p.name;
  $('heroTagline').textContent = p.tagline;
  $('heroPhoto').src = p.photo;
  $('heroPhoto').alt = p.name;
  var mail = { label: 'Email', url: 'mailto:' + p.email };
  [mail].concat(p.links).forEach(function (l) {
    $('heroLinks').appendChild(l === mail ? h('a', { class: 'pill', href: l.url }, l.label) : extLink(l, 'pill'));
  });
  Visuals.mount($('heroCanvas'), 'hero');

  /* ---------- experience / education ---------- */
  function badge(e) {
    return h('div', { class: 'badge' },
      e.logo ? h('img', { src: e.logo, alt: '' }) : h('span', null, e.badge || ''));
  }
  function entry(e) {
    return h('div', { class: 'entry reveal' },
      badge(e),
      h('div', null,
        h('div', { class: 'entry-role' }, e.role),
        h('div', { class: 'entry-org' }, e.org, e.orgNote ? h('span', { class: 'entry-org-note' }, ' · ' + e.orgNote) : null),
        h('div', { class: 'entry-date' }, e.date),
        e.bullets ? h('ul', { class: 'entry-desc' }, e.bullets.map(function (b) { return h('li', null, b); })) : null,
        e.desc ? h('div', { class: 'entry-desc' }, e.desc) : null,
        e.tools ? h('div', { class: 'skill-tags small' }, tags(e.tools)) : null));
  }
  site.experience.forEach(function (e, i) {
    (i < site.experienceVisible ? $('expList') : $('expMore')).appendChild(entry(e));
  });
  if (site.experience.length > site.experienceVisible) {
    var expBtn = $('expToggle');
    expBtn.hidden = false;
    expBtn.addEventListener('click', function () {
      var open = $('expMore').hidden;
      $('expMore').hidden = !open;
      expBtn.setAttribute('aria-expanded', String(open));
      $('expToggleLabel').textContent = open ? 'Hide earlier roles' : 'Show earlier roles';
    });
  }
  site.education.forEach(function (e) { $('eduList').appendChild(entry(e)); });
  site.languages.forEach(function (l) {
    $('langList').appendChild(h('div', { class: 'lang' }, h('strong', null, l.name), h('span', null, l.level)));
  });

  /* ---------- publications ---------- */
  site.publications.forEach(function (pub) {
    var authors = h('div', { class: 'pub-authors' });
    pub.authors.forEach(function (a, i) {
      authors.appendChild(a === p.name ? h('strong', null, a) : document.createTextNode(a));
      if (i < pub.authors.length - 1) authors.appendChild(document.createTextNode(', '));
    });
    var links = h('div', { class: 'pill-links' }, pub.links.map(function (l) { return extLink(l, 'pill'); }));
    if (pub.bibtex) {
      var bib = h('button', { class: 'pill', type: 'button' }, 'Copy BibTeX');
      bib.addEventListener('click', function () {
        navigator.clipboard.writeText(pub.bibtex).then(function () {
          bib.textContent = 'Copied';
          setTimeout(function () { bib.textContent = 'Copy BibTeX'; }, 1600);
        }, function () { bib.textContent = 'Copy failed'; });
      });
      links.appendChild(bib);
    }
    // title and thumbnail link to the publication's own page when it has one
    function linked(node, label) {
      return pub.url ? h('a', { href: pub.url, target: '_blank', rel: 'noopener', 'aria-label': label }, node) : node;
    }
    $('pubList').appendChild(h('article', { class: 'pub reveal' },
      pub.thumb ? linked(h('img', { class: 'pub-thumb', src: pub.thumb, alt: '', loading: 'lazy' }), pub.title) : null,
      h('div', null,
        h('h3', { class: 'pub-title' }, linked(pub.title)),
        authors,
        h('div', { class: 'pub-venue' }, pub.venue),
        pub.summary ? h('p', { class: 'pub-summary' }, pub.summary) : null,
        links)));
  });

  /* ---------- projects ---------- */
  var stops = [];   // stop functions for canvases inside the viewer

  // Builds the element for one media entry. `tile` = compact, non-interactive version.
  function mediaEl(m, tile) {
    if (m.type === 'image') {
      return h('img', { src: m.src, alt: m.alt || '', loading: 'lazy' });
    }
    if (m.type === 'video') {
      var v = h('video', { src: m.src, poster: m.poster, playsinline: true, preload: tile ? 'none' : 'metadata' });
      v.muted = true; v.loop = true;
      if (!tile) { v.controls = true; v.autoplay = true; }
      return v;
    }
    if (m.type === 'youtube') {
      if (tile) return h('img', { src: ytThumb(m.id), alt: '', loading: 'lazy' });
      return h('iframe', {
        src: 'https://www.youtube-nocookie.com/embed/' + m.id + '?rel=0',
        title: 'YouTube video', loading: 'lazy', allowfullscreen: true,
        allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'
      });
    }
    if (m.type === 'generated') {
      var c = tile ? h('canvas', { 'aria-hidden': 'true' }) : h('canvas', { role: 'img', 'aria-label': m.caption || 'Animated illustration' });
      var stop = Visuals.mount(c, m.scene, { detailed: !tile });
      if (!tile) stops.push(stop);
      return c;
    }
    return h('div');
  }

  var viewer = $('viewer');

  function clearViewer() {
    stops.forEach(function (s) { s(); });
    stops = [];
    $('viewerMedia').replaceChildren();   // also stops any playing video or embed
  }

  function openProject(proj) {
    clearViewer();
    $('viewerTag').textContent = proj.tag;
    $('viewerTitle').textContent = proj.title;
    $('viewerText').replaceChildren.apply($('viewerText'),
      (proj.description || [proj.summary]).map(function (t) { return h('p', null, t); }));
    $('viewerTools').replaceChildren.apply($('viewerTools'), tags(proj.tools));
    $('viewerLinks').replaceChildren.apply($('viewerLinks'),
      (proj.links || []).map(function (l) { return extLink(l, 'pill'); }));
    $('viewerMedia').replaceChildren.apply($('viewerMedia'), (proj.media || [proj.cover]).map(function (m) {
      return h('figure', { class: 'media media-' + m.type }, mediaEl(m, false),
        m.caption ? h('figcaption', null, m.caption) : null);
    }));
    viewer.showModal();
    viewer.scrollTop = 0;
  }

  viewer.addEventListener('close', function () { if (!viewer.open) clearViewer(); });
  $('viewerClose').addEventListener('click', function () { viewer.close(); });
  viewer.addEventListener('click', function (e) { if (e.target === viewer) viewer.close(); });

  var tileVideos = [];
  // Rows of three; leftover tiles go first as larger tiles, two per row.
  var nProj = site.projects.length, nWide = nProj % 3 === 0 ? 0 : nProj % 3 === 2 ? 2 : Math.min(4, nProj);
  site.projects.forEach(function (proj, i) {
    var cover = proj.cover || (proj.media || [])[0] || { type: 'none' };
    var media = mediaEl(cover, true);
    if (cover.type === 'video') tileVideos.push(media);
    if (cover.zoom) media.style.transform = 'scale(' + cover.zoom + ')';
    if (cover.position) media.style.objectPosition = cover.position;
    var tile = h('button', { class: 'proj-tile reveal' + (i < nWide ? ' wide' : ''), type: 'button' },
      h('div', { class: 'tile-media' }, media),
      cover.type === 'youtube' ? h('span', { class: 'play', 'aria-hidden': 'true' }, '▶') : null,
      h('div', { class: 'overlay' },
        h('span', { class: 'p-tag' }, proj.tag),
        h('span', { class: 'p-title' }, proj.title),
        h('span', { class: 'p-summary' }, proj.summary)));
    tile.addEventListener('click', function () { openProject(proj); });
    $('projGrid').appendChild(tile);
  });

  /* ---------- skills / contact / footer ---------- */
  site.skills.forEach(function (g) {
    $('skillGroups').appendChild(h('div', { class: 'reveal' },
      h('div', { class: 'skill-group-title' }, g.title),
      h('div', { class: 'skill-tags' }, tags(g.items))));
  });

  $('contactIntro').textContent = 'Based in ' + p.location + '. The quickest way to reach me is by email.';
  $('contactLinks').appendChild(h('a', { class: 'pill primary', href: 'mailto:' + p.email }, p.email));
  p.links.forEach(function (l) { $('contactLinks').appendChild(extLink(l, 'pill')); });
  $('footerText').textContent = '© ' + new Date().getFullYear() + ' ' + p.name;

  /* ---------- scroll behaviour ---------- */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Tile videos play only while on screen.
  var vio = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting && !reduce) en.target.play().catch(function () {});
      else en.target.pause();
    });
  }, { threshold: 0.25 });
  tileVideos.forEach(function (v) { vio.observe(v); });

  var reveals = document.querySelectorAll('.reveal');
  if (reduce) {
    reveals.forEach(function (el) { el.classList.add('in'); });
  } else {
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); rio.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { rio.observe(el); });
  }
})();
