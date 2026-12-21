/* Portfolio rendering. All content comes from site-data.js. */
(() => {
  'use strict';
  const D = window.SITE;
  if (!D) { console.error('site-data.js is missing'); return; }
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bySlug = slug => D.projects.find(p => p.slug === slug);
  const arrow = '<svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5"/></svg>';
  const img = (src, alt = '', loading = 'lazy') => `<img src="${esc(src)}" alt="${esc(alt)}" loading="${loading}" decoding="async">`;
  const head = (label, t, desc = '') => `<header class="section-head"><p class="label">${esc(label)}</p><h2>${esc(t)}</h2>${desc ? `<p class="lede">${esc(desc)}</p>` : ''}</header>`;
  const ext = (label, url, cls = '') => `<a class="button ${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}${arrow}</a>`;
  const chips = arr => `<ul class="chips">${arr.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
  const readout = arr => arr && arr.length ? `<ul class="readout">${arr.map(k => `<li>${esc(k)}</li>`).join('')}</ul>` : '';
  const shortTitle = p => p.short || p.title;
  const coverOf = p => p.gallery[p.cover] && !p.gallery[p.cover].hold ? p.gallery[p.cover] : null;
  const works = D.projects.filter(p => p.slug !== 'yolo-review');

  // Hero
  const pr = D.profile, ed = D.education;
  $('#hero-content').innerHTML = `<div class="hero-grid">
    <div class="hero-copy">
      <p class="status"><span class="dot" aria-hidden="true"></span>${esc(pr.availability)}</p>
      <h1>${esc(pr.name)}</h1>
      <p class="hero-lead">${esc(pr.headline)}</p>
      <p class="hero-text">${esc(pr.intro)}</p>
      <div class="actions"><a class="button primary" href="#projects">View projects</a><a class="button" href="#contact">Contact</a></div>
      <dl class="hero-facts"><div><dt>Projects</dt><dd>${works.length}</dd></div><div><dt>Awards</dt><dd>${D.achievements.length}</dd></div><div><dt>Certifications</dt><dd>${D.creds.linked.length + D.creds.filed.length}</dd></div></dl>
    </div>
    <figure class="portrait">${img(pr.portrait, pr.portraitAlt, 'eager')}</figure>
  </div>`;

  // About: story, education and skills in one place
  $('#about-content').innerHTML = `${head('About', 'Hardware, data and the work between them')}
    <div class="about-grid">
      <div class="about-copy">${D.about.map(p => `<p>${esc(p)}</p>`).join('')}</div>
      <aside class="edu-card" aria-label="Education">
        <p class="label">Education</p>
        <h3>${esc(ed.school)}</h3>
        <p>${esc(ed.program)}</p>
        <p class="muted">${esc(ed.campus)}</p>
        <dl class="edu-meta"><div><dt>GPA</dt><dd>${esc(ed.gpa)}</dd></div><div><dt>Expected graduation</dt><dd>${esc(ed.grad)}</dd></div></dl>
      </aside>
    </div>
    <div class="skills">${D.skills.map(s => `<article class="skill"><h3>${esc(s.g)}</h3>${chips(s.items)}<p class="muted small">${esc(s.where)}</p></article>`).join('')}</div>`;

  // Projects: two featured case studies, then a filterable list
  const featured = works.filter(p => p.feature);
  const rest = works.filter(p => !p.feature);
  let filter = 'All';
  const feat = p => { const c = coverOf(p); return `<article class="feature">
      <a class="feature-media" href="#project-${esc(p.slug)}" tabindex="-1" aria-hidden="true">${c ? img(c.src, c.alt || c.cap) : ''}</a>
      <div class="feature-body">
        <p class="meta"><span>${esc(p.badge)}</span><span>${esc(p.year)}</span></p>
        <h3><a href="#project-${esc(p.slug)}">${esc(shortTitle(p))}</a></h3>
        <p>${esc(p.summary)}</p>
        ${readout(p.keys)}
        <a class="text-link" href="#project-${esc(p.slug)}">Read case study${arrow}</a>
      </div></article>`; };
  const card = p => { const c = coverOf(p); return `<li><article class="card">
      <a class="card-media ${p.phone ? 'is-phone' : ''}" href="#project-${esc(p.slug)}" tabindex="-1" aria-hidden="true">${c ? img(c.src, c.alt || c.cap) : ''}</a>
      <div class="card-body">
        <p class="meta"><span>${esc(p.badge)}</span><span>${esc(p.year)}</span></p>
        <h3><a href="#project-${esc(p.slug)}">${esc(shortTitle(p))}</a></h3>
        <p>${esc(p.summary)}</p>
        ${readout(p.keys)}
      </div></article></li>`; };
  const filters = D.filters.filter(f => f === 'All' || rest.some(p => p.cats.includes(f)));
  $('#projects-content').innerHTML = `${head('Projects', 'Selected work', 'Each project opens a case study with my role, the process, results and what the project does not claim.')}
    <div class="features">${featured.map(feat).join('')}</div>
    <div class="more-head"><h3>More projects</h3><div class="filters" role="group" aria-label="Filter projects">${filters.map(f => `<button type="button" data-filter="${esc(f)}" aria-pressed="${f === filter}">${esc(f)}</button>`).join('')}</div></div>
    <ul class="cards" id="project-grid"></ul>`;
  function renderProjects() {
    const list = rest.filter(p => filter === 'All' || p.cats.includes(filter));
    $('#project-grid').innerHTML = list.map(card).join('');
    $$('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
  }
  $('.filters').addEventListener('click', ev => { const b = ev.target.closest('[data-filter]'); if (!b) return; filter = b.dataset.filter; renderProjects(); });
  renderProjects();

  // Research
  const r = bySlug('yolo-review');
  $('#research-content').innerHTML = `${head('Research', 'Academic writing')}
    <article class="research">
      <div>
        <p class="meta"><span>${esc(r.role.replace(/\.$/, ''))}</span><span>${esc(r.year)}</span></p>
        <h3>${esc(r.title)}</h3>
      </div>
      <div>
        <p>${esc(r.summary)}</p>
        <p class="muted">The manuscript was returned for format corrections and is being revised for resubmission. It has not been accepted or published.</p>
        <a class="text-link" href="#project-yolo-review">Research overview${arrow}</a>
      </div>
    </article>`;

  // Recognition: awards and certifications
  const creds = [...D.creds.linked.map(c => ({ ...c, kind: 'link' })), ...D.creds.filed.map(c => ({ ...c, kind: 'file' }))];
  $('#recognition-content').innerHTML = `${head('Recognition', 'Awards and certifications')}
    <div class="awards">${D.achievements.map(a => `<article class="award">
      <button class="award-media" type="button" data-image="${esc(a.photo)}" data-caption="${esc(a.t)}" aria-label="Enlarge: ${esc(a.t)}">${img(a.photo, a.photoAlt || a.t)}</button>
      <div class="award-body"><h3>${esc(a.t)}</h3><p>${esc(a.d)}</p><p class="muted small">${esc(a.n)}</p></div></article>`).join('')}</div>
    <h3 class="sub-head">Certifications</h3>
    <ul class="creds">${creds.map(c => `<li class="cred">
      <div class="cred-text"><p class="cred-title">${esc(c.t)}</p><p class="muted small">${esc(c.by)} · ${esc(c.d)}</p></div>
      ${c.url ? `<a class="text-link" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">Verify${arrow}</a>` : c.img ? `<button type="button" class="text-link" data-image="${esc(c.img)}" data-caption="${esc(c.t)} · ${esc(c.by)}">View</button>` : '<span class="muted small">On file</span>'}
    </li>`).join('')}</ul>
    <p class="muted small note">${esc(D.creds.note)}</p>`;

  // Contact
  $('#contact-content').innerHTML = `<div class="contact">
    <div><p class="label">Contact</p><h2>Open to internships from January 2027</h2><p class="lede">For internship opportunities, collaboration or questions about a project.</p></div>
    <div class="actions">${pr.email ? `<a class="button primary" href="mailto:${esc(pr.email)}">${esc(pr.email)}</a>` : ''}${ext('LinkedIn', pr.linkedin)}${ext('GitHub', pr.github)}</div>
  </div>`;
  $('#year').textContent = String(new Date().getFullYear());

  // Navigation
  const menu = $('.menu-toggle'), nav = $('.primary-nav');
  const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $$('.primary-nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape') setMenu(false); });
  const links = $$('.primary-nav a[href^="#"]');
  const spy = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => spy.observe(s));

  // Image viewer
  const viewer = $('#image-dialog'), detail = $('#project-dialog');
  let gallery = [], gi = 0;
  function drawViewer() {
    const c = gallery[gi]; if (!c) return;
    const nav2 = gallery.length > 1 ? `<div class="viewer-nav"><button type="button" data-prev>Previous</button><span>${gi + 1} / ${gallery.length}</span><button type="button" data-next>Next</button></div>` : '';
    viewer.innerHTML = `<div class="viewer-bar"><p>${esc(c.cap)}</p><button type="button" class="close" data-viewer-close aria-label="Close image">×</button></div><div class="viewer-img">${img(c.src, c.alt || c.cap, 'eager')}</div>${nav2}`;
  }
  function openGallery(items, index = 0) { gallery = items.filter(x => x && !x.hold && x.src); if (!gallery.length) return; gi = Math.max(0, Math.min(index, gallery.length - 1)); drawViewer(); if (!viewer.open) viewer.showModal(); }
  const step = d => { gi = (gi + d + gallery.length) % gallery.length; drawViewer(); };
  viewer.addEventListener('click', ev => {
    if (ev.target.closest('[data-viewer-close]') || ev.target === viewer) { viewer.close(); return; }
    if (ev.target.closest('[data-prev]')) step(-1);
    if (ev.target.closest('[data-next]')) step(1);
  });
  viewer.addEventListener('keydown', ev => { if (gallery.length > 1 && (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight')) step(ev.key === 'ArrowRight' ? 1 : -1); });

  // Case study
  const block = (h, items) => Array.isArray(items) && items.length ? `<section class="d-block"><h3>${esc(h)}</h3><ul>${items.map(s => `<li>${esc(s)}</li>`).join('')}</ul></section>` : items ? `<section class="d-block"><h3>${esc(h)}</h3><p>${esc(items)}</p></section>` : '';
  const hold = item => `<div class="hold"><p>${esc(item && item.cap || 'Research figure')}</p><p class="muted small">${esc(item && item.note || 'Shared after publication')}</p></div>`;
  const table = p => p.table ? `<section class="d-block"><h3>Segment breakdown</h3><p class="muted small">${esc(p.table.cap)}</p><div class="table-wrap"><table><thead><tr>${p.table.head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${p.table.rows.map(row => `<tr>${row.map((v, i) => i ? `<td>${esc(v)}</td>` : `<th scope="row">${esc(v)}</th>`).join('')}</tr>`).join('')}</tbody></table></div></section>` : '';
  const side = p => `<aside class="d-side"><h3>Tools and methods</h3>${chips(p.tools)}<h3>Links</h3>${p.links.length ? `<div class="d-links">${p.links.map(l => ext(l.label, l.url)).join('')}</div>` : '<p class="muted small">No public link for this project</p>'}</aside>`;
  const galleryHTML = (a, slug, set = 'gallery') => `<ul class="d-gallery">${a.map((it, i) => `<li>${it.hold ? hold(it) : `<button class="d-thumb" type="button" data-project-gallery="${esc(slug)}" data-set="${set}" data-index="${i}" aria-label="Enlarge: ${esc(it.cap)}">${img(it.src, it.alt || it.cap)}</button>`}<p class="caption">${esc(it.cap)}</p></li>`).join('')}</ul>`;
  const phoneHTML = p => `<div class="phone-col"><div class="phone"><div id="phone-scroller" class="phone-scroller" tabindex="0" role="region" aria-label="Scrollable mobile screens">${p.gallery.map((g, i) => `<figure class="phone-screen">${img(g.src, g.alt || g.cap, i === 0 ? 'eager' : 'lazy')}</figure>`).join('')}</div></div>
    <div class="phone-controls"><button type="button" data-phone-prev aria-label="Previous screen">↑</button><span id="phone-current" aria-live="polite">1 / ${p.gallery.length}</span><button type="button" data-phone-next aria-label="Next screen">↓</button></div>
    <p class="caption" id="phone-caption">${esc(p.gallery[0].cap)}</p>
    <div class="phone-thumbs">${p.gallery.map((g, i) => `<button type="button" data-phone-index="${i}" aria-label="Show ${esc(g.cap)}" aria-current="${i === 0}">${img(g.src, '')}</button>`).join('')}</div>
    <button class="button" type="button" data-phone-zoom>Enlarge screen</button></div>`;
  let pi = 0;
  function initPhone(p) {
    const sc = $('#phone-scroller', detail), cur = $('#phone-current', detail), cap = $('#phone-caption', detail); if (!sc) return;
    const set = (i, move = true) => { pi = Math.max(0, Math.min(p.gallery.length - 1, i)); cur.textContent = `${pi + 1} / ${p.gallery.length}`; cap.textContent = p.gallery[pi].cap; $$('[data-phone-index]', detail).forEach(b => b.setAttribute('aria-current', String(+b.dataset.phoneIndex === pi))); if (move) sc.scrollTo({ top: pi * sc.clientHeight, behavior: reduced ? 'auto' : 'smooth' }); };
    $$('[data-phone-index]', detail).forEach(b => b.addEventListener('click', () => set(Number(b.dataset.phoneIndex))));
    $('[data-phone-prev]', detail).addEventListener('click', () => set(pi - 1));
    $('[data-phone-next]', detail).addEventListener('click', () => set(pi + 1));
    $('[data-phone-zoom]', detail).addEventListener('click', () => openGallery(p.gallery, pi));
    sc.addEventListener('scroll', () => { const n = Math.round(sc.scrollTop / sc.clientHeight); if (n !== pi) set(n, false); }, { passive: true });
    sc.addEventListener('keydown', ev => { if (ev.key === 'ArrowDown') { ev.preventDefault(); set(pi + 1); } else if (ev.key === 'ArrowUp') { ev.preventDefault(); set(pi - 1); } });
    set(0, false);
  }
  function caseStudy(p) {
    const top = `<div class="d-bar"><div class="shell d-bar-inner"><a class="text-link back" href="#projects">← Back to projects</a><button type="button" class="close" data-detail-close aria-label="Close case study">×</button></div></div>
      <div class="shell d-page"><header class="d-head"><p class="meta"><span>${esc(p.badge)}</span><span>${esc(p.year)}</span></p><h2 id="detail-title">${esc(p.title)}</h2><p class="lede">${esc(p.summary)}</p></header>
      <dl class="d-stats"><div><dt>My role</dt><dd>${esc(p.role)}</dd></div><div><dt>Timeline</dt><dd>${esc(p.year)}</dd></div><div><dt>Status</dt><dd>${esc(p.status)}</dd></div></dl>`;
    const body = [block('Overview', p.problem), block('My contribution', p.process), block('Results and evidence', p.outcome), table(p), block('Scope and limitations', p.limits)].join('');
    if (p.phone) return top + `<div class="d-phone-grid"><div>${body}${side(p)}</div>${phoneHTML(p)}</div><h3 class="d-gallery-head">Design process</h3>${galleryHTML(p.extra || [], p.slug, 'extra')}</div>`;
    const c = p.gallery[p.cover];
    return top + `<div class="d-hero">${c && !c.hold ? img(c.src, c.alt || c.cap, 'eager') : hold(c)}</div><div class="d-grid"><div>${body}</div>${side(p)}</div><h3 class="d-gallery-head">${p.slug === 'yolo-review' ? 'Research materials' : 'Gallery'}</h3>${galleryHTML(p.gallery, p.slug)}</div>`;
  }
  let current = null;
  function showProject(p) { current = p; detail.innerHTML = caseStudy(p); detail.scrollTop = 0; if (!detail.open) detail.showModal(); document.body.classList.add('is-dialog-open'); if (p.phone) initPhone(p); }
  function syncHash() {
    const m = location.hash.match(/^#project-([\w-]+)$/), p = m && bySlug(m[1]);
    if (p) { if (!detail.open || !current || current.slug !== p.slug) showProject(p); }
    else if (detail.open) { detail.close(); }
  }
  window.addEventListener('hashchange', syncHash);
  detail.addEventListener('click', ev => { if (ev.target.closest('[data-detail-close]') || ev.target === detail) { location.hash = current && current.slug === 'yolo-review' ? 'research' : 'projects'; syncHash(); } });
  detail.addEventListener('close', () => { document.body.classList.remove('is-dialog-open'); if (location.hash.startsWith('#project-')) history.replaceState(null, '', '#projects'); current = null; });
  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-project-gallery]');
    if (b) { const p = bySlug(b.dataset.projectGallery); if (!p) return; const shots = p[b.dataset.set] || p.gallery; const vis = shots.filter(x => !x.hold); openGallery(vis, vis.indexOf(shots[Number(b.dataset.index)])); return; }
    const c = ev.target.closest('[data-image]'); if (c) openGallery([{ src: c.dataset.image, cap: c.dataset.caption, alt: c.dataset.caption }], 0);
  });
  syncHash();
})();
