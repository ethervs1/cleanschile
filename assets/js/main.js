/* ==========================================================================
   Cleanschile — lógica del sitio (sin dependencias)
   - Carga data/contenido.json y data/reviews.json y arma las secciones.
   - Maneja navegación, animaciones, tabs, sliders, galería y formulario.
   ========================================================================== */
(function () {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  async function loadJSON(path) {
    try {
      const res = await fetch(path, { cache: 'no-cache' });
      if (!res.ok) throw new Error(res.status);
      return await res.json();
    } catch (err) {
      console.warn(`No se pudo cargar ${path}. ¿Estás abriendo el archivo directo? Usa un servidor local (ver README).`, err);
      return null;
    }
  }

  /* ---------- Íconos ---------- */
  function hydrateIcons(root = document) {
    $$('i[data-icon]:not([data-done])', root).forEach((el) => {
      el.innerHTML = icon(el.dataset.icon, Number(el.dataset.size) || 16);
      el.dataset.done = '1';
    });
  }

  /* ---------- Enlaces de contacto ---------- */
  const waLink = (num, text) => `https://wa.me/${num}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
  const telLink = (tel) => `tel:${tel.replace(/\s/g, '')}`;
  const mapsLink = (dir) => `https://maps.google.com/?q=${encodeURIComponent(dir)}`;

  function applyContact(data) {
    const c = data.contacto;
    $$('[data-c]').forEach((el) => {
      if (c[el.dataset.c]) el.textContent = c[el.dataset.c];
    });
    const hrefs = {
      tel: telLink(c.telefono),
      mail: `mailto:${c.email}`,
      maps: mapsLink(c.direccion),
      wa: waLink(c.whatsapp),
      'wa-msg': waLink(c.whatsapp, c.mensajeWhatsapp),
      'wa-sellado': waLink(c.whatsapp, data.sellado?.mensajeWhatsapp),
    };
    $$('[data-href]').forEach((el) => {
      if (hrefs[el.dataset.href]) el.href = hrefs[el.dataset.href];
    });
  }

  /* ---------- Navegación, progreso de scroll, botón flotante ---------- */
  function initChrome() {
    const header = $('.site-header');
    const progress = $('.scroll-progress');
    const waFloat = $('.wa-float');
    const heroContent = $('#hero-content');
    let ticking = false;

    function onScroll() {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      header?.classList.toggle('scrolled', y > 40);
      if (progress) progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      waFloat?.classList.toggle('show', y > 300);
      if (heroContent && !reduceMotion && y < 1200) {
        heroContent.style.transform = `translateY(${Math.min(y / 900, 1) * -120}px)`;
        heroContent.style.opacity = String(1 - Math.min(Math.max((y - 400) / 700, 0), 1));
      }
      ticking = false;
    }
    window.addEventListener('scroll', () => {
      if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
    }, { passive: true });
    onScroll();

    const toggle = $('.nav-toggle');
    toggle?.addEventListener('click', () => {
      const open = header.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      toggle.innerHTML = `<i data-icon="${open ? 'x' : 'menu'}" data-size="22"></i>`;
      hydrateIcons(toggle);
    });
    $$('.mobile-menu a').forEach((a) => a.addEventListener('click', () => {
      header.classList.remove('open');
      toggle?.setAttribute('aria-expanded', 'false');
      if (toggle) { toggle.innerHTML = '<i data-icon="menu" data-size="22"></i>'; hydrateIcons(toggle); }
    }));

    const year = $('#year');
    if (year) year.textContent = new Date().getFullYear();
  }

  /* ---------- Aparición al hacer scroll ---------- */
  const revealObserver = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); revealObserver.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -60px 0px' })
    : null;

  function observeReveals(root = document) {
    $$('.reveal:not(.in)', root).forEach((el) => {
      if (revealObserver) revealObserver.observe(el); else el.classList.add('in');
    });
  }

  /* ---------- Efecto 3D en tarjetas ---------- */
  function initTilt() {
    if (reduceMotion || !window.matchMedia('(hover: hover)').matches) return;
    $$('.tilt').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const rx = -(((e.clientY - r.top) / r.height - 0.5) * 12);
        const ry = ((e.clientX - r.left) / r.width - 0.5) * 12;
        el.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(8px)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- Comparador antes / después ---------- */
  function beforeAfterHTML(item, { violet = false, delay = 0, subtitle = true } = {}) {
    return `
      <div class="ba reveal${violet ? ' violet' : ''}" style="--d:${delay}s">
        <div class="ba-frame" role="slider" aria-label="Comparar antes y después: ${esc(item.titulo)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" tabindex="0">
          <img src="${esc(item.despues)}" alt="Después" loading="lazy">
          <img class="before" src="${esc(item.antes)}" alt="Antes" loading="lazy">
          <div class="ba-handle"><span><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7H1M1 7L3 5M1 7L3 9"/><path d="M10 7H13M13 7L11 5M13 7L11 9"/></svg></span></div>
          <div class="ba-label l">ANTES</div>
          <div class="ba-label r">DESPUÉS</div>
        </div>
        <div${subtitle ? '' : ' class="center"'}>
          <p class="ba-title"${subtitle ? '' : ' style="color:rgba(203,213,225,.6)"'}>${esc(item.titulo)}</p>
          ${subtitle && item.servicio ? `<p class="ba-sub">${esc(item.servicio)}</p>` : ''}
        </div>
      </div>`;
  }

  function initBeforeAfter(root = document) {
    $$('.ba-frame', root).forEach((frame) => {
      const labelL = $('.ba-label.l', frame);
      const labelR = $('.ba-label.r', frame);
      let dragging = false;
      const set = (pct) => {
        pct = Math.max(2, Math.min(98, pct));
        frame.style.setProperty('--pos', `${pct}%`);
        frame.setAttribute('aria-valuenow', String(Math.round(pct)));
        labelL.style.opacity = pct > 15 ? 1 : 0;
        labelR.style.opacity = pct < 85 ? 1 : 0;
      };
      const fromEvent = (e) => {
        const r = frame.getBoundingClientRect();
        set(((e.clientX - r.left) / r.width) * 100);
      };
      frame.addEventListener('pointerdown', (e) => { dragging = true; frame.setPointerCapture(e.pointerId); fromEvent(e); });
      frame.addEventListener('pointermove', (e) => { if (dragging) fromEvent(e); });
      frame.addEventListener('pointerup', () => { dragging = false; });
      frame.addEventListener('pointercancel', () => { dragging = false; });
      frame.addEventListener('keydown', (e) => {
        const now = Number(frame.getAttribute('aria-valuenow'));
        if (e.key === 'ArrowLeft') { set(now - 5); e.preventDefault(); }
        if (e.key === 'ArrowRight') { set(now + 5); e.preventDefault(); }
      });
    });
  }

  /* ---------- Galería y lightbox ---------- */
  function galleryHTML(photos) {
    return photos.map((src, i) => {
      const ratio = i % 5 === 0 ? '4/5' : i % 3 === 0 ? '16/9' : '4/3';
      return `<button class="g-item reveal" style="aspect-ratio:${ratio};--d:${(i % 4) * 0.08}s" data-full="${esc(src)}" aria-label="Ver trabajo ${i + 1}">
        <img src="${esc(src)}" alt="Trabajo ${i + 1}" loading="lazy">
        <span class="ov"><span>${icon('zoom-in', 20)}</span></span>
      </button>`;
    }).join('');
  }

  function initLightbox() {
    const box = $('#lightbox');
    if (!box) return;
    const img = $('img', box);
    let lastFocus = null;
    const close = () => { box.classList.remove('open'); lastFocus?.focus(); };
    document.addEventListener('click', (e) => {
      const item = e.target.closest('.g-item');
      if (item) {
        lastFocus = item;
        img.src = item.dataset.full;
        box.classList.add('open');
        $('.icon-btn', box).focus();
      }
    });
    box.addEventListener('click', (e) => { if (!e.target.closest('img')) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && box.classList.contains('open')) close(); });
  }

  /* ==========================================================================
     Página de inicio
     ========================================================================== */
  function renderHero(data) {
    if (data.hero?.bajada) $('#hero-lead').textContent = data.hero.bajada;
    if (data.hero?.stats) {
      $('#hero-stats').innerHTML = data.hero.stats.map((s) =>
        `<div class="center"><p class="num">${esc(s.num)}</p><p class="lbl">${esc(s.label)}</p></div>`).join('');
    }
  }

  function renderServices(data) {
    const list = $('#svc-list');
    const right = $('#svc-right');
    const info = $('#svc-info');
    const num = $('#svc-num');
    const bar = $('#svc-progress');
    const items = data.servicios;
    let current = -1;

    list.innerHTML = items.map((s, i) => `
      <button class="svc-btn" role="tab" aria-selected="false" data-i="${i}">
        <span class="dot"></span>
        <span class="name">${esc(s.titulo)}</span>
        <span class="price" style="color:${esc(s.color)}">${esc(s.precio)}</span>
      </button>`).join('');

    function select(i, animate = true) {
      if (i === current) return;
      current = i;
      const s = items[i];
      $$('.svc-btn', list).forEach((b, j) => {
        const on = j === i;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', String(on));
        $('.dot', b).style.background = on ? s.color : '';
      });
      num.textContent = String(i + 1).padStart(2, '0');
      num.style.color = s.color;
      num.style.filter = `drop-shadow(0 0 32px ${s.color}50)`;
      bar.style.height = `${((i + 1) / items.length) * 100}%`;
      bar.style.background = `linear-gradient(180deg, #06B6D4, ${s.color})`;

      // Foto: se crea una capa nueva y se desvanece la anterior
      const old = $$('.svc-photo', right);
      const layer = document.createElement('div');
      layer.className = 'svc-photo' + (animate ? ' out' : '');
      layer.innerHTML = `
        ${s.foto ? `<img src="${esc(s.foto)}" alt="${esc(s.titulo)}">` : `<div style="position:absolute;inset:0;background:radial-gradient(ellipse at 70% 40%, ${s.color}30 0%, transparent 60%), #070718"></div>`}
        <div class="s1"></div><div class="s2"></div>
        <div class="bar" style="background:linear-gradient(90deg, ${s.color}, transparent)"></div>`;
      right.insertBefore(layer, info);
      requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.remove('out')));
      old.forEach((o) => { o.classList.add('out'); setTimeout(() => o.remove(), 700); });

      const cta = s.pagina
        ? `<a class="svc-link violet" href="${esc(s.pagina)}.html">Ver Detalle →</a>`
        : `<a class="svc-link" href="#contacto">Cotizar →</a>`;
      info.innerHTML = `<div>
        <span class="tag" style="color:${esc(s.color)}">${esc(s.tag)}</span>
        <h2>${esc(s.titulo)}</h2>
        <p>${esc(s.descripcion)}</p>
        <div class="svc-actions">
          <span class="svc-price" style="color:${esc(s.color)};background:${esc(s.color)}15;border:1px solid ${esc(s.color)}35">${esc(s.precio)}</span>
          ${cta}
        </div></div>`;
      if (animate) {
        info.classList.remove('anim'); num.classList.remove('anim');
        void info.offsetWidth;
        info.classList.add('anim'); num.classList.add('anim');
      }
    }

    list.addEventListener('click', (e) => {
      const b = e.target.closest('.svc-btn');
      if (b) select(Number(b.dataset.i));
    });

    // Soporta enlaces del tipo ?s=3#servicios (como el sitio original)
    const fromURL = () => {
      const s = parseInt(new URLSearchParams(location.search).get('s'), 10);
      return Number.isInteger(s) && s >= 0 && s < items.length ? s : 0;
    };
    select(fromURL(), false);
    window.addEventListener('popstate', () => select(fromURL()));

    return select;
  }

  function renderFooterServices(data, selectService) {
    const ul = $('#footer-services');
    if (!ul) return;
    const onHome = !!$('#svc-list');
    ul.innerHTML = data.servicios.map((s, i) => {
      const href = s.pagina ? `${s.pagina}.html` : `${onHome ? '' : './'}?s=${i}#servicios`;
      return `<li><a href="${esc(href)}"${s.pagina ? ' class="violet"' : ''} data-s="${s.pagina ? '' : i}">${esc(s.titulo)}${s.pagina ? ' ✦' : ''}</a></li>`;
    }).join('');
    if (onHome && selectService) {
      ul.addEventListener('click', (e) => {
        const a = e.target.closest('a[data-s]');
        if (!a || a.dataset.s === '') return;
        e.preventDefault();
        history.pushState(null, '', `?s=${a.dataset.s}#servicios`);
        selectService(Number(a.dataset.s));
        $('#servicios').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    }
  }

  function renderBeforeAfter(data) {
    const grid = $('#ba-grid');
    grid.innerHTML = data.antesDespues.map((p, i) => beforeAfterHTML(p, { delay: i * 0.12 })).join('');
    initBeforeAfter(grid);
  }

  function renderGallery(data) {
    const photos = data.galeria;
    const btn = $('#gallery-toggle');
    const panel = $('#gallery-panel');
    const grid = $('#gallery');
    const label = $('.label', btn);
    const closedText = `Ver ${photos.length} trabajos realizados`;
    label.textContent = closedText;
    let rendered = false;
    btn.addEventListener('click', () => {
      if (!rendered) { grid.innerHTML = galleryHTML(photos); observeReveals(grid); rendered = true; }
      const open = panel.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
      label.textContent = open ? 'Ocultar galería' : closedText;
    });
  }

  function renderReviews(reviewsData, data) {
    const summary = $('#rv-summary');
    const wrap = $('#rv-wrap');
    const fromGoogle = !!reviewsData?.reviews?.length;
    const list = (fromGoogle ? reviewsData.reviews : data.resenaRespaldo || []).filter((r) => r.text?.trim());

    if (!list.length) {
      wrap.innerHTML = '<p class="center muted" style="padding:4rem 0">Las reseñas de nuestros clientes aparecerán aquí pronto.</p>';
      return;
    }

    const rating = fromGoogle ? Number(reviewsData.rating) : list.reduce((a, r) => a + r.rating, 0) / list.length;
    const total = fromGoogle ? reviewsData.total : list.length;
    const starsHTML = (n, size) => Array.from({ length: 5 }, (_, i) =>
      icon('star', size, i < n ? '' : 'class="off"')).join('');

    summary.innerHTML = `
      <span class="stars">${starsHTML(5, 13)}</span>
      <span class="bebas" style="font-size:1.1rem;color:var(--gold)">${rating.toFixed(1)}</span>
      <span style="font-size:12px;color:rgba(203,213,225,.3)">· ${total} reseña${total !== 1 ? 's' : ''}</span>
      ${fromGoogle ? '<span style="font-size:11px;color:rgba(66,133,244,.6)">en Google</span>' : ''}`;

    const googleBadge = `<span class="rv-badge"><svg width="10" height="10" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>GOOGLE</span>`;
    const verifiedBadge = '<span class="rv-badge" style="background:rgba(34,197,94,.07);border-color:rgba(34,197,94,.15);color:rgba(74,222,128,.8)"><i style="width:5px;height:5px;border-radius:50%;background:#4ADE80"></i>VERIFICADO</span>';

    const multi = list.length > 1;
    wrap.innerHTML = `
      ${multi ? `<button class="rv-arrow prev" aria-label="Reseña anterior">${icon('chevron-left', 18)}</button>
                 <button class="rv-arrow next" aria-label="Reseña siguiente">${icon('chevron-right', 18)}</button>` : ''}
      <div class="rv-card" aria-live="polite"></div>
      ${multi ? `<div class="rv-dots">${list.map((_, i) => `<button aria-label="Ver reseña ${i + 1}"></button>`).join('')}</div>` : ''}
      ${fromGoogle ? `<div class="center"><a class="rv-more" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Cleanschile Detailing Car La Cisterna')}" target="_blank" rel="noopener">Ver todas las reseñas en Google →</a></div>` : ''}`;

    const card = $('.rv-card', wrap);
    const dots = $$('.rv-dots button', wrap);
    let idx = 0;
    let timer = null;
    let paused = false;

    function paint() {
      const r = list[idx];
      const initials = r.author.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
      const avatar = r.photo
        ? `<span class="avatar"><img src="${esc(r.photo)}" alt="" referrerpolicy="no-referrer" onerror="this.parentNode.textContent='${esc(initials)}'"></span>`
        : `<span class="avatar">${esc(initials)}</span>`;
      card.innerHTML = `
        <div class="q" aria-hidden="true">"</div>
        <div class="stars">${starsHTML(r.rating, 14)}</div>
        <p class="rv-text">${esc(r.text)}</p>
        <div class="rv-author">${avatar}
          <div><p class="rv-name">${esc(r.author)}</p>${r.time ? `<p class="rv-sub">${esc(r.time)}</p>` : ''}</div>
          ${fromGoogle ? googleBadge : verifiedBadge}
        </div>`;
      dots.forEach((d, i) => d.classList.toggle('on', i === idx));
    }
    function go(n) {
      idx = (n % list.length + list.length) % list.length;
      card.classList.add('out');
      setTimeout(() => { paint(); card.classList.remove('out'); }, reduceMotion ? 0 : 250);
      schedule();
    }
    function schedule() {
      clearTimeout(timer);
      if (multi && !paused) timer = setTimeout(() => go(idx + 1), 6000);
    }
    paint();
    schedule();
    if (multi) {
      $('.rv-arrow.prev', wrap).addEventListener('click', () => go(idx - 1));
      $('.rv-arrow.next', wrap).addEventListener('click', () => go(idx + 1));
      dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
      wrap.addEventListener('mouseenter', () => { paused = true; clearTimeout(timer); });
      wrap.addEventListener('mouseleave', () => { paused = false; schedule(); });
    }
  }

  function renderMarquee() {
    const el = $('#marquee');
    if (!el) return;
    const words = ['DETAILING EXTERIOR', 'CERÁMICA', 'INTERIOR', 'FAROS', 'PRE-VENTA', 'MANTENCIÓN'];
    el.innerHTML = Array(4).fill(words).flat().map((w) => `<span>${w}</span><i>✦</i>`).join('');
  }

  function renderContact(data) {
    const c = data.contacto;
    const r = data.redes;

    $('#hours').innerHTML = data.horario.map((h) =>
      `<div class="hours-row"><span>${esc(h.dias)}</span><span${h.destacado ? ' class="hl"' : ''}>${esc(h.horas)}</span></div>`).join('');

    const channels = [
      { ic: 'phone', label: c.telefono, href: telLink(c.telefono), color: '#3B82F6' },
      { ic: 'mail', label: c.email, href: `mailto:${c.email}`, color: '#8B5CF6' },
      { ic: 'map-pin', label: c.direccion, href: mapsLink(c.direccion), color: '#EAB308', ext: true },
      { ic: 'instagram', label: r.instagram.texto, href: r.instagram.url, color: '#EC4899', ext: true },
      { ic: 'facebook', label: r.facebook.texto, href: r.facebook.url, color: '#3B82F6', ext: true },
      { ic: 'tiktok', label: r.tiktok.texto, href: r.tiktok.url, color: '#06B6D4', ext: true },
    ];
    $('#channels').innerHTML = channels.map((ch) => `
      <a class="channel" href="${esc(ch.href)}"${ch.ext ? ' target="_blank" rel="noopener"' : ''}>
        <span class="ic" style="background:${ch.color}10;border:1px solid ${ch.color}22;color:${ch.color}">${icon(ch.ic, 16)}</span>
        <span>${esc(ch.label)}</span>
      </a>`).join('');

    const select = $('#f-service');
    select.insertAdjacentHTML('beforeend', data.formularioServicios.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join(''));

    const iframe = $('#map-iframe');
    if (iframe) iframe.src = c.mapaEmbed || iframe.dataset.src;

    initContactForm(c);
  }

  function initContactForm(c) {
    const form = $('#contact-form');
    const card = $('#form-card');
    const error = $('#form-error');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(form));
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email || '');
      if (!f.name?.trim() || !f.message?.trim() || !emailOk) {
        error.textContent = !emailOk && f.email ? 'Revisa el email ingresado.' : 'Por favor completa los campos requeridos.';
        return;
      }
      error.textContent = '';
      const text = [
        `Hola Cleanschile, soy ${f.name.trim()}.`,
        f.phone ? `Teléfono: ${f.phone}` : '',
        `Email: ${f.email}`,
        f.service ? `Servicio: ${f.service}` : '',
        '',
        f.message.trim(),
      ].filter((l, i) => l !== '' || i === 4).join('\n');
      window.open(waLink(c.whatsapp, text), '_blank', 'noopener');
      card.classList.add('done');
      form.reset();
    });
    $('#form-reset').addEventListener('click', () => card.classList.remove('done'));
  }

  function renderSocials(data) {
    const el = $('#socials');
    if (!el) return;
    const c = data.contacto;
    const r = data.redes;
    const items = [
      { ic: 'instagram', href: r.instagram.url, label: 'Instagram' },
      { ic: 'facebook', href: r.facebook.url, label: 'Facebook' },
      { ic: 'tiktok', href: r.tiktok.url, label: 'TikTok' },
      { ic: 'phone', href: telLink(c.telefono), label: 'Llamar' },
      { ic: 'mail', href: `mailto:${c.email}`, label: 'Email' },
    ];
    el.innerHTML = items.map((s) => `<a href="${esc(s.href)}" aria-label="${s.label}"${s.href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${icon(s.ic, 15)}</a>`).join('');
  }

  /* ==========================================================================
     Página Sellado Cerámico
     ========================================================================== */
  function renderSellado(data) {
    const s = data.sellado;
    const num = data.contacto.whatsapp;

    $('#sc-stats').innerHTML = s.stats.map((st) => `<div><p class="num">${esc(st.num)}</p><p class="lbl">${esc(st.label)}</p></div>`).join('');

    $('#packs-grid').innerHTML = s.packs.map((p, i) => `
      <div class="reveal" style="--d:${i * 0.15}s">
        <div class="pack${p.recomendado ? ' hl' : ''}">
          ${p.recomendado ? '<div class="rec">RECOMENDADO</div>' : ''}
          <div class="bar" style="background:linear-gradient(90deg, transparent, ${esc(p.color)}, transparent)"></div>
          <span class="name" style="color:${esc(p.color)}">${esc(p.nombre)}</span>
          <p class="tagline">${esc(p.bajada)}</p>
          <ul>${p.incluye.map((it) => `<li><span style="color:${esc(p.color)}">${icon('check', 14)}</span>${esc(it)}</li>`).join('')}</ul>
          <div class="prices" style="border-top:1px solid ${esc(p.color)}20">
            ${p.precios.map((pr) => `<div class="row"><span>${esc(pr.tipo)}</span><span style="color:${esc(p.color)}">${esc(pr.precio)}</span></div>`).join('')}
          </div>
          <a class="cta" target="_blank" rel="noopener"
             href="${esc(waLink(num, `Hola Cleanschile, me interesa cotizar el ${p.whatsappServicio} para mi vehículo`))}"
             style="${p.recomendado ? 'color:#000;background:linear-gradient(135deg,#EAB308,#FDE047)' : `color:${esc(p.color)};background:${esc(p.color)}12;border:1px solid ${esc(p.color)}35`}">
            ${icon('message-circle', 14)}${esc(p.boton)}
          </a>
        </div>
      </div>`).join('');

    const ba = $('#sc-ba');
    ba.innerHTML = beforeAfterHTML(s.antesDespues, { violet: true, subtitle: false });
    initBeforeAfter(ba);

    $('#sc-gallery').innerHTML = galleryHTML(s.galeria);

    const faq = $('#faq');
    faq.innerHTML = s.faq.map((q, i) => `
      <div class="faq-item reveal" style="--d:${i * 0.08}s">
        <button class="faq-q" aria-expanded="false" aria-controls="faq-${i}">${esc(q.pregunta)}${icon('chevron-down', 18)}</button>
        <div class="collapse faq-a" id="faq-${i}"><div><p>${esc(q.respuesta)}</p></div></div>
      </div>`).join('');
    faq.addEventListener('click', (e) => {
      const btn = e.target.closest('.faq-q');
      if (!btn) return;
      const item = btn.parentElement;
      const willOpen = !item.classList.contains('open');
      $$('.faq-item', faq).forEach((it) => {
        it.classList.remove('open');
        $('.collapse', it).classList.remove('open');
        $('.faq-q', it).setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        item.classList.add('open');
        $('.collapse', item).classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  }

  /* ==========================================================================
     Arranque
     ========================================================================== */
  async function main() {
    hydrateIcons();
    initChrome();
    initTilt();
    initLightbox();
    renderMarquee();
    observeReveals();

    const isHome = !!$('#svc-list');
    const [data, reviews] = await Promise.all([
      loadJSON('data/contenido.json'),
      isHome ? loadJSON('data/reviews.json') : Promise.resolve(null),
    ]);
    if (!data) return;

    applyContact(data);
    renderSocials(data);

    let selectService = null;
    if (isHome) {
      renderHero(data);
      selectService = renderServices(data);
      renderBeforeAfter(data);
      renderGallery(data);
      renderReviews(reviews, data);
      renderContact(data);
    }
    if ($('#packs-grid')) renderSellado(data);
    renderFooterServices(data, selectService);

    hydrateIcons();
    observeReveals();

    // Si se llegó con #ancla, reubicar tras renderizar el contenido dinámico
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) requestAnimationFrame(() => target.scrollIntoView());
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', main);
  else main();
})();
