/* ============================================================
   Portfolio · Educazione Civica — Matteo Ardoino
   Rendering + interazioni (vanilla JS, zero dipendenze)
   ============================================================ */
(function () {
  'use strict';
  const D = window.PORTFOLIO;
  if (!D) { console.error('PORTFOLIO data mancante'); return; }

  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- mappe stile ---------- */
  const DISC = {
    'diritto': 'var(--d-diritto)', 'storia': 'var(--d-storia)', 'italiano': 'var(--d-italiano)',
    'informatica': 'var(--d-informatica)', 'inglese': 'var(--d-inglese)', 'scienze': 'var(--d-scienze)',
    'filosofia': 'var(--d-filosofia)', 'sistemi e reti': 'var(--d-sistemi)',
  };
  const discColor = (n) => DISC[(n || '').toLowerCase()] || 'var(--gray2)';
  const TIPO_ICO = { 'Project Work': '⚙', 'Tema': '◆', 'Incontro': '◎', 'Lettura': '✦' };
  const tipoIco = (t) => TIPO_ICO[t] || '◆';
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const tag = (name) => `<span class="tag" style="color:${discColor(name)};border-color:${discColor(name)}33">${esc(name)}</span>`;
  const langPill = (l) => l === 'EN-CLIL'
    ? `<span class="card__lang en">EN · CLIL</span>`
    : `<span class="card__lang it">ITA</span>`;
  const hasTech = (t) => t.techDetail && Array.isArray(t.techDetail.stack) && t.techDetail.stack.length > 0;

  /* ---------- STATS ---------- */
  function renderStats() {
    const disc = new Set();
    D.topics.forEach(t => t.discipline.forEach(d => disc.add(d.toLowerCase())));
    const pw = D.topics.filter(t => t.tipo === 'Project Work').length;
    const data = [
      { n: 2,  s: '',  l: 'Periodi didattici' },
      { n: D.topics.length, s: '', l: 'Argomenti' },
      { n: disc.size, s: '', l: 'Discipline coinvolte' },
      { n: pw, s: '', l: 'Project work' },
    ];
    $('#stats').innerHTML = data.map(d =>
      `<div class="cell"><div class="num" data-to="${d.n}">0</div><div class="lbl">${d.l}</div></div>`
    ).join('');
  }

  /* ---------- FILO ---------- */
  function renderFilo() {
    const f = D.filo;
    const steps = f.percorso.map((p, i) => {
      const txt = p.replace(/^\s*\d+\.\s*/, ''); // tolgo la numerazione iniziale
      return `<div class="filo__step" data-n="${i + 1}"><p>${esc(txt)}</p></div>`;
    }).join('');
    $('#filoCard').innerHTML = `
      <div class="filo__tag">Filo conduttore</div>
      <div class="filo__title">${esc(f.titoloFilo)}</div>
      <p class="filo__tesi">${esc(f.tesi)}</p>
      <div class="filo__steps">${steps}</div>`;
  }

  /* ---------- CARD ---------- */
  function cardHTML(t, idx) {
    const accent = discColor(t.discipline[0]);
    const tags = t.discipline.map(tag).join('');
    return `
      <article class="card reveal" data-id="${t.id}" data-h data-d="${(idx % 3) + 1}"
        style="--accent-line:${accent}55">
        <div class="card__top">
          <span class="card__type"><span class="ico" style="color:${accent}">${tipoIco(t.tipo)}</span>${esc(t.tipo)}</span>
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

  const PERIODS = ['Primo Periodo Didattico', 'Secondo Periodo Didattico'];

  function renderPeriods(pred) {
    const host = $('#periods');
    let html = '';
    PERIODS.forEach((per, pi) => {
      const items = D.topics.filter(t => t.periodo === per && pred(t));
      if (!items.length) return;
      const cards = items.map((t, i) => cardHTML(t, i)).join('');
      html += `
        <div class="period">
          <div class="period__head">
            <span class="period__bar"></span>
            <h3>${pi === 0 ? 'Primo' : 'Secondo'} Periodo Didattico</h3>
            <div class="period__line"></div>
            <span class="meta">${items.length} argoment${items.length === 1 ? 'o' : 'i'}</span>
          </div>
          <div class="grid">${cards}</div>
        </div>`;
    });
    host.innerHTML = html || `<p style="color:var(--gray3);text-align:center;padding:40px 0">Nessun argomento per questo filtro.</p>`;
    wireCards();
    observeReveals();
  }

  /* ---------- FILTRI ---------- */
  const FILTERS = [
    { id: 'all',   label: 'Tutti',            pred: () => true },
    { id: 'primo', label: 'Primo Periodo',    pred: (t) => t.periodo === PERIODS[0] },
    { id: 'sec',   label: 'Secondo Periodo',  pred: (t) => t.periodo === PERIODS[1] },
    { id: 'pw',    label: 'Project Work',     pred: (t) => t.tipo === 'Project Work' },
    { id: 'clil',  label: 'Inglese · CLIL',   pred: (t) => t.lingua === 'EN-CLIL' },
  ];
  function renderFilters() {
    $('#filters').innerHTML = FILTERS.map((f, i) => {
      const c = D.topics.filter(f.pred).length;
      return `<button data-f="${f.id}" class="${i === 0 ? 'active' : ''}" data-h>${f.label}<span class="c">${c}</span></button>`;
    }).join('');
    $$('#filters button').forEach(b => b.addEventListener('click', () => {
      $$('#filters button').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      const f = FILTERS.find(x => x.id === b.dataset.f);
      renderPeriods(f.pred);
    }));
  }

  /* ---------- SHOWCASE (project work) ---------- */
  function renderShowcase() {
    const pw = D.topics.filter(t => t.tipo === 'Project Work');
    $('#showcase').innerHTML = pw.map(t => {
      const chips = (t.techDetail ? t.techDetail.stack : []).map(s => `<span class="chip">${esc(s)}</span>`).join('');
      return `
        <article class="pw reveal" data-id="${t.id}" data-h>
          <div class="pw__badge">⚙ Project Work · ${esc(t.discipline[0])}</div>
          <h4>${esc(t.titolo)}</h4>
          <p>${esc(t.sommario)}</p>
          <div class="chips">${chips}</div>
          <span class="pw__cta">Apri il dettaglio tecnico →</span>
        </article>`;
    }).join('');
    $$('#showcase .pw').forEach(c => c.addEventListener('click', () => openModal(c.dataset.id)));
  }

  /* ---------- ABOUT ---------- */
  function renderAbout() {
    const p = D.profile;
    $('#aboutBio').innerHTML = p.bio.map(b => `<p>${b}</p>`).join('');
    $('#aboutCard').innerHTML = p.fatti.map(f => `
      <div class="about__row">
        <span class="ico">${f.ico}</span>
        <div><div class="k">${esc(f.k)}</div><div class="v">${esc(f.v)}</div></div>
      </div>`).join('');
  }

  /* ---------- FOOTER ---------- */
  function renderFooter() {
    const p = D.profile;
    $('#footerLinks').innerHTML = `
      <a href="mailto:${p.email}" data-h><span class="ico">✉</span> ${esc(p.email)}</a>
      <a href="${p.github}" target="_blank" rel="noopener" data-h><span class="ico">⌥</span> GitHub</a>
      <a href="#percorso" data-h><span class="ico">↗</span> Vai al percorso</a>`;
    $('#footerThread').textContent = D.filo.titoloFilo.split(':')[0];
  }

  /* ---------- MODAL ---------- */
  const root = $('#modalRoot');
  function openModal(id) {
    const t = D.topics.find(x => x.id === id);
    if (!t) return;
    const body = t.corpo.map(p => `<p>${esc(p)}</p>`).join('');
    const punti = t.puntiChiave.map(k => `<li>${esc(k)}</li>`).join('');
    const coll = t.collegamenti.map(c => `<div class="li">${esc(c)}</div>`).join('');
    const tags = t.discipline.map(tag).join('') + langPill(t.lingua).replace('card__lang', 'card__lang');
    let tech = '';
    if (hasTech(t)) {
      const chips = t.techDetail.stack.map(s => `<span class="chip">${esc(s)}</span>`).join('');
      const feats = (t.techDetail.funzionalita || []).map(f => `<li>${esc(f)}</li>`).join('');
      tech = `
        <div class="tech">
          <div class="tech__head">⚙ Dettaglio tecnico</div>
          <div class="chips">${chips}</div>
          <ul class="tech__feats">${feats}</ul>
          ${t.techDetail.nota ? `<div class="tech__note">${esc(t.techDetail.nota)}</div>` : ''}
        </div>`;
    }
    $('#modalInner').innerHTML = `
      <button class="modal__close" id="modalClose" aria-label="Chiudi" data-h>✕</button>
      <div class="modal__eyebrow"><span style="color:var(--accent2)">${tipoIco(t.tipo)} ${esc(t.tipo)}</span> · ${esc(t.periodo)}</div>
      <h3>${esc(t.titolo)}</h3>
      <div class="modal__sub">${esc(t.sottotitolo)}</div>
      <div class="modal__tags">${tags}</div>
      <div class="modal__body">${body}</div>
      <div class="block">
        <div class="block__label">Punti chiave</div>
        <ul class="keylist">${punti}</ul>
      </div>
      <div class="block">
        <div class="block__label">Collegamenti interdisciplinari</div>
        <div class="linklist">${coll}</div>
      </div>
      ${tech}
      <div class="spunto">
        <div class="lab">★ Spunto per l'orale</div>
        <p>${esc(t.spuntoOrale)}</p>
      </div>`;
    $('#modalClose').addEventListener('click', closeModal);
    root.classList.add('open');
    root.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    $('.modal').scrollTop = 0;
  }
  function closeModal() {
    root.classList.remove('open');
    root.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  $('#modalBackdrop').addEventListener('click', closeModal);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  function wireCards() {
    $$('#periods .card').forEach(c => {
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
    if (!revObs) {
      revObs = new IntersectionObserver((entries) => {
        entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); revObs.unobserve(en.target); } });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    }
    $$('.reveal:not(.in)').forEach(el => revObs.observe(el));
  }

  /* ---------- COUNTERS ---------- */
  function animateCounters() {
    $$('.num[data-to]').forEach(n => {
      const to = parseInt(n.dataset.to, 10);
      if (reduce) { n.textContent = to; return; }
      let cur = 0;
      const step = Math.max(1, Math.round(to / 28));
      const tick = () => { cur = Math.min(to, cur + step); n.textContent = cur; if (cur < to) requestAnimationFrame(tick); };
      tick();
    });
  }

  /* ---------- CURSOR ---------- */
  function initCursor() {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const dot = $('.cursor-dot'), ring = $('.cursor-ring');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, running = false;
    function loop() {
      rx += (mx - rx) * 0.2; ry += (my - ry) * 0.2;
      ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
      if (Math.abs(mx - rx) > 0.4 || Math.abs(my - ry) > 0.4) { requestAnimationFrame(loop); }
      else { running = false; }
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
      nav.classList.toggle('scrolled', y > 24);
      const h = document.documentElement.scrollHeight - innerHeight;
      prog.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // active link
    const links = $$('#navLinks a');
    const map = {};
    links.forEach(a => map[a.getAttribute('href').slice(1)] = a);
    const secObs = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          links.forEach(l => l.classList.remove('active'));
          if (map[en.target.id]) map[en.target.id].classList.add('active');
        }
      });
    }, { threshold: 0.2, rootMargin: '-40% 0px -55% 0px' });
    ['home', 'filo', 'percorso', 'progetti', 'profilo'].forEach(id => { const s = document.getElementById(id); if (s) secObs.observe(s); });
  }

  /* ---------- MOBILE MENU ---------- */
  function initMobile() {
    const burger = $('#burger'), menu = $('#mobileMenu');
    if (!burger) return;
    burger.addEventListener('click', () => menu.classList.toggle('open'));
    $$('#mobileMenu a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open')));
  }

  /* ---------- MAGNETIC ---------- */
  function initMagnetic() {
    if (reduce || window.matchMedia('(pointer: coarse)').matches) return;
    $$('.btn, .nav__cta').forEach(b => {
      b.addEventListener('mousemove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
      });
      b.addEventListener('mouseleave', () => b.style.transform = '');
    });
  }

  /* ---------- BOOT ---------- */
  renderStats();
  renderFilo();
  renderFilters();
  renderPeriods(() => true);
  renderShowcase();
  renderAbout();
  renderFooter();
  observeReveals();
  initCursor();
  initScroll();
  initMobile();
  initMagnetic();

  // counters quando la hero entra in vista
  const statEl = $('#stats');
  if (statEl) {
    const co = new IntersectionObserver((e) => {
      e.forEach(en => { if (en.isIntersecting) { animateCounters(); co.disconnect(); } });
    }, { threshold: 0.4 });
    co.observe(statEl);
  }
})();
