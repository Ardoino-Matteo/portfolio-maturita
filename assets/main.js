/* ============================================================
   Portfolio · Matteo Ardoino — rendering multi-pagina
   (vanilla JS, zero dipendenze)
   ============================================================ */
(function () {
  'use strict';
  const D = window.PORTFOLIO;
  if (!D) { console.error('PORTFOLIO data mancante'); return; }

  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const PAGE = document.body.dataset.page;

  /* ---------- stile ---------- */
  const DISC = {
    'diritto': 'var(--d-diritto)', 'storia': 'var(--d-storia)', 'italiano': 'var(--d-italiano)',
    'informatica': 'var(--d-informatica)', 'inglese': 'var(--d-inglese)', 'scienze': 'var(--d-scienze)',
    'filosofia': 'var(--d-filosofia)', 'sistemi e reti': 'var(--d-sistemi)',
  };
  const discColor = (n) => DISC[(n || '').toLowerCase()] || 'var(--gray2)';
  const TIPO_ICO = { 'Project Work': '⚙', 'Tema': '◆', 'Incontro': '◎', 'Lettura': '✦', 'Progetto': '⌗' };
  const tipoIco = (t) => TIPO_ICO[t] || '◆';
  const YEAR = {
    3: { label: '3° Anno', short: '3ª', color: '#818cf8', cls: 'y3' },
    4: { label: '4° Anno', short: '4ª', color: '#34d399', cls: 'y4' },
    5: { label: '5° Anno', short: '5ª', color: '#f472b6', cls: 'y5' },
  };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const tag = (name) => `<span class="tag" style="color:${discColor(name)};border-color:${discColor(name)}33">${esc(name)}</span>`;
  const langPill = (l) => l === 'EN-CLIL' ? `<span class="card__lang en">EN · CLIL</span>` : `<span class="card__lang it">ITA</span>`;
  const hasTech = (t) => t.techDetail && Array.isArray(t.techDetail.stack) && t.techDetail.stack.length > 0;

  /* ---------- STATS (home) ---------- */
  function renderStats() {
    const host = $('#stats'); if (!host) return;
    const disc = new Set();
    D.topics.forEach(t => t.discipline.forEach(d => disc.add(d.toLowerCase())));
    const pw = D.topics.filter(t => t.tipo === 'Project Work').length;
    const data = [
      { n: 5, l: 'Anni di superiori' },
      { n: D.topics.length, l: 'Progetti' },
      { n: disc.size, l: 'Materie coinvolte' },
      { n: pw, l: 'Project work' },
    ];
    host.innerHTML = data.map(d => `<div class="cell"><div class="num" data-to="${d.n}">0</div><div class="lbl">${d.l}</div></div>`).join('');
  }

  /* ---------- CARD ---------- */
  function cardHTML(t) {
    const accent = discColor(t.discipline[0]);
    const y = YEAR[t.year] || YEAR[5];
    const yearChip = `<span style="font-family:var(--mono);font-size:10px;font-weight:600;padding:4px 8px;border-radius:6px;color:${y.color};background:${y.color}14;border:1px solid ${y.color}33">${y.short}</span>`;
    const tags = t.discipline.map(tag).join('');
    return `
      <article class="card reveal" data-id="${t.id}" data-h style="--accent-line:${accent}55">
        <div class="card__top">
          <div style="display:flex;gap:8px;align-items:center">
            ${yearChip}
            <span class="card__type"><span class="ico" style="color:${accent}">${tipoIco(t.tipo)}</span>${esc(t.tipo)}</span>
          </div>
          ${langPill(t.lingua)}
        </div>
        <h4>${esc(t.titolo)}</h4>
        <div class="card__sub">${esc(t.sottotitolo)}</div>
        <p class="card__summary">${esc(t.sommario)}</p>
        <div class="card__foot">
          <div class="tags">${tags}</div>
          <span class="card__open">Approfondisci →</span>
        </div>
      </article>`;
  }

  /* ---------- YEARS (gruppi 3/4/5) ---------- */
  function renderYears(hostSel, pred) {
    const host = $(hostSel); if (!host) return;
    let html = '';
    [3, 4, 5].forEach(yr => {
      const items = D.topics.filter(t => t.year === yr && pred(t));
      if (!items.length) return;
      const y = YEAR[yr];
      const cards = items.map(cardHTML).join('');
      html += `
        <div class="period">
          <div class="period__head">
            <span class="period__bar ${y.cls}"></span>
            <h3>${y.label}</h3>
            <div class="period__line"></div>
            <span class="meta">${items.length} progett${items.length === 1 ? 'o' : 'i'}</span>
          </div>
          <div class="grid">${cards}</div>
        </div>`;
    });
    host.innerHTML = html || `<p style="color:var(--gray3);text-align:center;padding:40px 0">Nessun progetto per questo filtro.</p>`;
    wireCards(host);
    observeReveals();
  }

  /* ---------- FILTRI (ed-civica) ---------- */
  const FILTERS = [
    { id: 'all', label: 'Tutti',          pred: () => true },
    { id: 'y3',  label: '3° Anno',        pred: (t) => t.year === 3 },
    { id: 'y4',  label: '4° Anno',        pred: (t) => t.year === 4 },
    { id: 'y5',  label: '5° Anno',        pred: (t) => t.year === 5 },
    { id: 'pw',  label: 'Project Work',   pred: (t) => t.tipo === 'Project Work' },
    { id: 'clil',label: 'Inglese · CLIL', pred: (t) => t.lingua === 'EN-CLIL' },
  ];
  function renderFilters() {
    const host = $('#filters'); if (!host) return;
    host.innerHTML = FILTERS.map((f, i) => {
      const c = D.topics.filter(f.pred).length;
      return `<button data-f="${f.id}" class="${i === 0 ? 'active' : ''}" data-h>${f.label}<span class="c">${c}</span></button>`;
    }).join('');
    $$('#filters button').forEach(b => b.addEventListener('click', () => {
      $$('#filters button').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      renderYears('#years', FILTERS.find(x => x.id === b.dataset.f).pred);
    }));
  }

  /* ---------- FILO ---------- */
  function renderFilo() {
    const host = $('#filoCard'); if (!host || !D.filo) return;
    const steps = D.filo.percorso.map((p, i) => {
      const txt = p.replace(/^\s*\d+\.\s*/, '');
      return `<div class="filo__step" data-n="${i + 1}"><p>${esc(txt)}</p></div>`;
    }).join('');
    host.innerHTML = `
      <div class="filo__tag">Filo conduttore</div>
      <div class="filo__title">${esc(D.filo.titoloFilo)}</div>
      <p class="filo__tesi">${esc(D.filo.tesi)}</p>
      <div class="filo__steps">${steps}</div>`;
  }

  /* ---------- ABOUT (chi sono) ---------- */
  function renderAbout() {
    const p = D.profile;
    const bio = $('#aboutBio');
    if (bio) bio.innerHTML = p.bio.map(b => b.trim().startsWith('[')
      ? `<p class="placeholder">${esc(b)}</p>` : `<p>${esc(b)}</p>`).join('');
    const card = $('#aboutCard');
    if (card) card.innerHTML = p.fatti.map(f => `
      <div class="about__row">
        <span class="ico">${f.ico}</span>
        <div><div class="k">${esc(f.k)}</div><div class="v">${esc(f.v)}</div></div>
      </div>`).join('');
    const sk = $('#skills');
    if (sk && p.competenze) sk.innerHTML = p.competenze.map(s => `<span class="skill">${esc(s)}</span>`).join('');
  }

  /* ---------- FOOTER ---------- */
  function renderFooter() {
    const host = $('#footerLinks'); if (!host) return;
    const p = D.profile;
    const third = PAGE === 'home'
      ? `<a href="ed-civica.html" data-h><span class="ico">↗</span> Vai ai progetti</a>`
      : `<a href="index.html" data-h><span class="ico">↗</span> Torna alla home</a>`;
    host.innerHTML = `
      <a href="mailto:${p.email}" data-h><span class="ico">✉</span> ${esc(p.email)}</a>
      <a href="${p.github}" target="_blank" rel="noopener" data-h><span class="ico">⌥</span> GitHub</a>
      ${third}`;
    const th = $('#footerThread');
    if (th && D.filo) th.textContent = D.filo.titoloFilo.split(':')[0];
  }

  /* ---------- MODAL ---------- */
  const root = $('#modalRoot');
  function openModal(id) {
    const t = D.topics.find(x => x.id === id); if (!t) return;
    const body = t.corpo.map(p => `<p>${esc(p)}</p>`).join('');
    const punti = t.puntiChiave.map(k => `<li>${esc(k)}</li>`).join('');
    const coll = t.collegamenti.map(c => `<div class="li">${esc(c)}</div>`).join('');
    const tags = t.discipline.map(tag).join('') + langPill(t.lingua);
    const y = YEAR[t.year] || YEAR[5];
    let tech = '';
    if (hasTech(t)) {
      const chips = t.techDetail.stack.map(s => `<span class="chip">${esc(s)}</span>`).join('');
      const feats = (t.techDetail.funzionalita || []).map(f => `<li>${esc(f)}</li>`).join('');
      tech = `<div class="tech"><div class="tech__head">⚙ Dettaglio tecnico</div><div class="chips">${chips}</div>
        <ul class="tech__feats">${feats}</ul>${t.techDetail.nota ? `<div class="tech__note">${esc(t.techDetail.nota)}</div>` : ''}</div>`;
    }
    const periodo = t.periodo ? ` · ${esc(t.periodo)}` : '';
    $('#modalInner').innerHTML = `
      <button class="modal__close" id="modalClose" aria-label="Chiudi" data-h>✕</button>
      <div class="modal__eyebrow"><span style="color:${y.color}">${y.label}</span> · <span style="color:var(--accent2)">${tipoIco(t.tipo)} ${esc(t.tipo)}</span>${periodo}</div>
      <h3>${esc(t.titolo)}</h3>
      <div class="modal__sub">${esc(t.sottotitolo)}</div>
      <div class="modal__tags">${tags}</div>
      <div class="modal__body">${body}</div>
      <div class="block"><div class="block__label">Punti chiave</div><ul class="keylist">${punti}</ul></div>
      <div class="block"><div class="block__label">Collegamenti interdisciplinari</div><div class="linklist">${coll}</div></div>
      ${tech}
      <div class="spunto"><div class="lab">★ Spunto per l'orale</div><p>${esc(t.spuntoOrale)}</p></div>`;
    $('#modalClose').addEventListener('click', closeModal);
    root.classList.add('open'); root.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; $('.modal').scrollTop = 0;
  }
  function closeModal() {
    if (!root) return;
    root.classList.remove('open'); root.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  if (root) {
    $('#modalBackdrop').addEventListener('click', closeModal);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
  }
  function wireCards(host) {
    $$('.card', host).forEach(c => {
      c.addEventListener('click', () => openModal(c.dataset.id));
      c.addEventListener('mousemove', e => {
        const r = c.getBoundingClientRect();
        c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        c.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------- REVEAL ---------- */
  let revObs;
  function observeReveals() {
    if (reduce) { $$('.reveal').forEach(el => el.classList.add('in')); return; }
    if (!revObs) revObs = new IntersectionObserver((es) => {
      es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); revObs.unobserve(en.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal:not(.in)').forEach(el => revObs.observe(el));
  }

  /* ---------- COUNTERS ---------- */
  function animateCounters() {
    $$('.num[data-to]').forEach(n => {
      const to = parseInt(n.dataset.to, 10);
      if (reduce) { n.textContent = to; return; }
      let cur = 0; const step = Math.max(1, Math.round(to / 26));
      (function tick() { cur = Math.min(to, cur + step); n.textContent = cur; if (cur < to) requestAnimationFrame(tick); })();
    });
  }

  /* ---------- CURSOR ---------- */
  function initCursor() {
    if (coarse) return;
    const dot = $('.cursor-dot'), ring = $('.cursor-ring'); if (!dot || !ring) return;
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, running = false;
    function loop() {
      rx += (mx - rx) * 0.2; ry += (my - ry) * 0.2;
      ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
      if (Math.abs(mx - rx) > 0.4 || Math.abs(my - ry) > 0.4) requestAnimationFrame(loop); else running = false;
    }
    addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
      if (!running) { running = true; requestAnimationFrame(loop); }
    });
    document.addEventListener('mouseover', e => { if (e.target.closest('[data-h]')) ring.classList.add('is-hover'); });
    document.addEventListener('mouseout', e => { if (e.target.closest('[data-h]')) ring.classList.remove('is-hover'); });
  }

  /* ---------- NAV + SCROLL ---------- */
  function initScroll() {
    const nav = $('#nav'), prog = $('.scroll-progress');
    const onScroll = () => {
      const y = scrollY;
      if (nav) nav.classList.toggle('scrolled', y > 24);
      if (prog) { const h = document.documentElement.scrollHeight - innerHeight; prog.style.width = (h > 0 ? (y / h) * 100 : 0) + '%'; }
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* ---------- MOBILE MENU ---------- */
  function initMobile() {
    const burger = $('#burger'), menu = $('#mobileMenu'); if (!burger || !menu) return;
    burger.addEventListener('click', () => menu.classList.toggle('open'));
    $$('#mobileMenu a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open')));
  }

  /* ---------- MAGNETIC ---------- */
  function initMagnetic() {
    if (reduce || coarse) return;
    $$('.btn, .nav__cta').forEach(b => {
      b.addEventListener('mousemove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
      });
      b.addEventListener('mouseleave', () => b.style.transform = '');
    });
  }

  /* ---------- BOOT ---------- */
  renderFooter(); initCursor(); initScroll(); initMobile(); initMagnetic();

  if (PAGE === 'home') {
    renderStats();
    renderYears('#gallery', () => true);
    const statEl = $('#stats');
    if (statEl) {
      const co = new IntersectionObserver((e) => { e.forEach(en => { if (en.isIntersecting) { animateCounters(); co.disconnect(); } }); }, { threshold: 0.4 });
      co.observe(statEl);
    }
  } else if (PAGE === 'about') {
    renderAbout();
  } else if (PAGE === 'edcivica') {
    renderFilo();
    renderFilters();
    renderYears('#years', () => true);
  }
  observeReveals();
})();
