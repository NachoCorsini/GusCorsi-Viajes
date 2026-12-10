/* =====================================================================
   GUSCORSI VIAJES — lógica principal
   ===================================================================== */
(function () {
  const C = window.CONTACTO;
  const D = window.DESTINOS;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const isMobile = () => window.innerWidth < 860;
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof window.gsap !== 'undefined';

  const ARROW = '<svg class="ico" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  /* ---------------- WhatsApp ---------------- */
  const waLink = (msg) => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(msg)}`;
  const MSG_GENERAL = '¡Hola Gustavo! Vi tu web y quiero consultarte por un viaje de estudio para nuestra escuela.';
  const msgDestino = (d) =>
    `¡Hola Gustavo! Vi en tu web el viaje de estudio a *${d.nombre}* (${d.lugar}) y quiero consultarte para un grupo de nuestra escuela. ¡Gracias!`;

  $$('.js-wa').forEach((a) => (a.href = waLink(MSG_GENERAL)));
  $$('.js-wa-num').forEach((el) => (el.textContent = C.whatsappVisible));
  $$('.js-year').forEach((el) => (el.textContent = new Date().getFullYear()));
  $$('.js-origen').forEach((el) => (el.textContent = C.origen.nombre));

  // Foto de Gustavo (si no hay, quedan las iniciales)
  const photo = $('.js-about-photo');
  if (photo && C.foto) {
    const img = new Image();
    img.src = C.foto;
    img.alt = C.nombre;
    img.loading = 'lazy';
    photo.appendChild(img);
    photo.classList.add('has-photo');
  }

  /* ---------------- Helpers de render ---------------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const duracion = (d) => `${d.dias} días / ${d.noches} noches`;

  /* ---------------- Créditos de las fotos (licencias Creative Commons) ---------------- */
  const creditsEl = $('.js-credits');
  const conCredito = D.filter((d) => d.imagen && d.credito);
  if (creditsEl && conCredito.length) {
    creditsEl.innerHTML = conCredito
      .map((d) => `<li>${esc(d.nombre)}: <a href="${esc(d.credito.url)}" target="_blank" rel="noopener">foto de ${esc(d.credito.autor)}</a>, ${esc(d.credito.licencia)}, vía Wikimedia Commons</li>`)
      .join('');
  } else if (creditsEl) {
    creditsEl.closest('details').remove();
  }

  /* ---------------- Marquee ---------------- */
  const track = $('.js-marquee');
  const words = D.map((d) => d.nombre);
  track.innerHTML = [...words, ...words].map((w) => `<span class="marquee__item">${esc(w)}</span>`).join('');

  /* ---------------- Globo ---------------- */
  let globe = null;
  const canvas = $('#globe');
  function initGlobe() {
    if (!window.Globe) return Promise.resolve(noGlobe());
    return window.Globe.init({ canvas, destinos: D, origen: C.origen })
      .then((g) => {
        globe = g;
        if (!g) return noGlobe();
        g.setOnFrame(onGlobeFrame);
        return g;
      })
      .catch((err) => {
        console.warn('No se pudo iniciar el globo 3D:', err);
        return noGlobe();
      });
  }
  // Sin 3D: los destinos quedan como botones debajo del texto
  function noGlobe() {
    document.documentElement.classList.add('no-webgl');
    $('.journey__intro').appendChild(hotspotsEl);
    hotspotsEl.classList.add('hotspots--list');
    return null;
  }

  /* ---------------- Recorrido: puntos del globo + card ---------------- */
  const hotspotsEl = $('.js-hotspots');
  hotspotsEl.innerHTML =
    `<div class="hotspot hotspot--origin" data-id="__origen" aria-hidden="true"><span class="hotspot__dot"></span><span class="hotspot__name">${esc(C.origen.nombre.split(',')[0])}</span></div>` +
    D.map(
      (d) => `<button class="hotspot" data-id="${d.id}" aria-label="Ver ${esc(d.nombre)}"><span class="hotspot__dot"></span><span class="hotspot__name">${esc(d.nombre)}</span></button>`
    ).join('');
  const hotspots = {};
  $$('.hotspot', hotspotsEl).forEach((el) => (hotspots[el.dataset.id] = el));

  const cityCard = $('.js-city-card');
  const cityPos = { x: 0, y: 0, init: false };
  let cityId = null;

  function fillCityCard(d) {
    $('.js-city-art', cityCard).innerHTML = Posters.poster(d);
    $('.js-city-place', cityCard).textContent = d.lugar;
    $('#cityCardTitle').textContent = d.nombre;
    $('.js-city-text', cityCard).textContent = d.resumen;
    $('.js-city-meta', cityCard).innerHTML = [duracion(d), d.transporte, d.nivel].map((t) => `<span class="pill">${esc(t)}</span>`).join('');
    $('.js-city-open', cityCard).dataset.id = d.id;
    $('.js-city-wa', cityCard).href = waLink(msgDestino(d));
  }

  function openCity(id) {
    const d = D.find((x) => x.id === id);
    if (!d) return;
    const wasOpen = !!cityId;
    cityId = id;
    Object.values(hotspots).forEach((h) => h.classList.toggle('is-active', h.dataset.id === id));
    if (globe) globe.focus(id);

    const sheet = isMobile() || !globe;
    cityCard.classList.toggle('is-sheet', sheet);
    if (!wasOpen) cityPos.init = false;

    const show = () => {
      fillCityCard(d);
      placeCityCard();
      cityCard.classList.add('is-open');
      cityCard.setAttribute('aria-hidden', 'false');
      document.body.classList.add('city-open');
    };
    if (window.gsap) {
      if (wasOpen) {
        gsap.to(cityCard, {
          opacity: 0, scale: 0.96, duration: 0.18, ease: 'power2.in', overwrite: true,
          onComplete: () => { show(); gsap.to(cityCard, { opacity: 1, scale: 1, duration: 0.45, ease: 'expo.out' }); },
        });
      } else {
        show();
        gsap.fromTo(cityCard, { opacity: 0, scale: 0.9, y: sheet ? 40 : 0 }, { opacity: 1, scale: 1, y: 0, duration: 0.6, ease: 'expo.out', overwrite: true });
      }
      if (globe) {
        gsap.to(globe.state, { zoom: 1.18, shiftY: sheet ? 0.32 : 0, duration: 1.4, ease: 'expo.out', overwrite: 'auto' });
      }
    } else {
      show();
      cityCard.style.opacity = 1;
    }
  }

  function closeCity() {
    if (!cityId) return;
    cityId = null;
    Object.values(hotspots).forEach((h) => h.classList.remove('is-active'));
    if (globe) globe.unfocus();
    document.body.classList.remove('city-open');
    cityCard.setAttribute('aria-hidden', 'true');
    const done = () => cityCard.classList.remove('is-open');
    if (window.gsap) {
      gsap.to(cityCard, { opacity: 0, scale: 0.94, duration: 0.25, ease: 'power2.in', overwrite: true, onComplete: () => { if (!cityId) done(); } });
      if (globe) gsap.to(globe.state, { zoom: 1, shiftY: 0, duration: 1.2, ease: 'expo.out', overwrite: 'auto' });
    } else done();
  }

  hotspotsEl.addEventListener('click', (e) => {
    const h = e.target.closest('button.hotspot');
    if (!h) return;
    if (h.dataset.id === cityId) closeCity();
    else openCity(h.dataset.id);
  });
  hotspotsEl.addEventListener('pointerover', (e) => {
    const h = e.target.closest('button.hotspot');
    if (globe) globe.highlight(h ? h.dataset.id : null);
  });
  hotspotsEl.addEventListener('pointerout', () => globe && globe.highlight(null));
  $('.js-city-close', cityCard).addEventListener('click', closeCity);
  $('.js-city-open', cityCard).addEventListener('click', (e) => openModal(e.currentTarget.dataset.id));

  // Posiciona los puntos y la card en cada cuadro del globo
  let lastPoints = [];
  function onGlobeFrame(points) {
    if (!document.body.classList.contains('globe-interactive')) return;
    lastPoints = points;
    const W = window.innerWidth;
    points.forEach((p) => {
      const el = hotspots[p.id];
      if (!el) return;
      el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
      el.classList.toggle('is-back', p.facing < 0.18);
      el.classList.toggle('is-flip', p.x > W - 200);
    });
    placeCityCard();
  }

  // card pegada a la ciudad (en escritorio; en celular es una hoja abajo)
  function placeCityCard() {
    const anchor = cityId && lastPoints.find((p) => p.id === cityId);
    if (anchor && !cityCard.classList.contains('is-sheet')) {
      const W = window.innerWidth, H = window.innerHeight;
      const cw = cityCard.offsetWidth, ch = cityCard.offsetHeight;
      const gap = 34, m = 16, top = 80;
      let x = anchor.x + gap;
      let side = 'right';
      if (x + cw > W - m) { x = anchor.x - gap - cw; side = 'left'; }
      x = Math.max(m, Math.min(W - cw - m, x));
      let y = anchor.y - ch * 0.4;
      y = Math.max(top, Math.min(H - ch - m, y));
      if (!cityPos.init) { cityPos.x = x; cityPos.y = y; cityPos.init = true; }
      cityPos.x += (x - cityPos.x) * 0.2;
      cityPos.y += (y - cityPos.y) * 0.2;
      cityCard.style.left = cityPos.x.toFixed(1) + 'px';
      cityCard.style.top = cityPos.y.toFixed(1) + 'px';
      cityCard.dataset.side = side;
      // la flechita apunta a la ciudad
      const ay = Math.max(24, Math.min(ch - 24, anchor.y - cityPos.y));
      cityCard.style.setProperty('--ay', ay.toFixed(1) + 'px');
    }
  }

  // Arrastrar el globo
  const journeyStage = $('.js-journey-stage');
  let gDrag = null;
  function dragTarget(e) {
    return document.body.classList.contains('globe-interactive') && globe && !e.target.closest('.city-card, .hotspot, .journey__intro, a, button');
  }
  journeyStage.addEventListener('pointerdown', (e) => {
    if (!dragTarget(e)) return;
    gDrag = { x: e.clientX, y: e.clientY, last: e.clientX, lastY: e.clientY, moved: 0 };
  });
  window.addEventListener('pointermove', (e) => {
    if (!gDrag) return;
    const dx = e.clientX - gDrag.last;
    const dy = e.clientY - gDrag.lastY;
    gDrag.last = e.clientX;
    gDrag.lastY = e.clientY;
    gDrag.moved = Math.max(gDrag.moved, Math.hypot(e.clientX - gDrag.x, e.clientY - gDrag.y));
    if (gDrag.moved > 6) {
      if (!gDrag.started) {
        gDrag.started = true;
        closeCity();
        globe.dragStart();
        document.body.classList.add('globe-dragging');
      }
      globe.dragBy(dx, dy);
    }
  });
  window.addEventListener('pointerup', (e) => {
    if (!gDrag) return;
    if (gDrag.started) globe.dragEnd();
    else if (dragTarget(e)) closeCity(); // click en el vacío: cierra la card
    document.body.classList.remove('globe-dragging');
    gDrag = null;
  });
  window.addEventListener('pointercancel', () => {
    if (gDrag && gDrag.started) globe.dragEnd();
    document.body.classList.remove('globe-dragging');
    gDrag = null;
  });
  window.addEventListener('resize', () => {
    if (cityId) cityCard.classList.toggle('is-sheet', isMobile());
  });

  /* ---------------- Catálogo ---------------- */
  const cardsEl = $('.js-cards');
  cardsEl.innerHTML = D.map(
    (d) => `
    <article class="card" data-id="${d.id}" data-cat="${esc(d.categoria)}" tabindex="0" aria-label="Ver viaje a ${esc(d.nombre)}">
      <div class="card__inner">
        <div class="card__art">${Posters.poster(d)}</div>
        <div class="card__shine"></div>
        <div class="card__top"><span class="tag">${esc(d.categoria)}</span></div>
        <div class="card__content">
          <p class="card__place">${esc(d.lugar)}</p>
          <h3 class="card__title">${esc(d.nombre)}</h3>
          <div class="card__meta"><span>${d.dias} días</span><span>${esc(d.transporte)}</span><span>${esc(d.nivel)}</span></div>
          <div class="card__cta">Ver el viaje ${ARROW}</div>
        </div>
      </div>
    </article>`
  ).join('');

  // Filtros (se arman solos con las categorías de los destinos)
  const cats = ['Todos', ...new Set(D.map((d) => d.categoria))];
  const filtersEl = $('.js-filters');
  filtersEl.innerHTML =
    '<span class="filter__pill" aria-hidden="true"></span>' +
    cats.map((c, i) => `<button class="filter${i === 0 ? ' is-active' : ''}" data-cat="${esc(c)}" aria-pressed="${i === 0}">${esc(c)}</button>`).join('');
  const pill = $('.filter__pill', filtersEl);
  function movePill() {
    const a = $('.filter.is-active', filtersEl);
    if (!a) return;
    pill.style.width = a.offsetWidth + 'px';
    pill.style.height = a.offsetHeight + 'px';
    pill.style.top = a.offsetTop + 'px';
    pill.style.transform = `translateX(${a.offsetLeft}px)`;
  }
  window.addEventListener('resize', movePill);
  filtersEl.addEventListener('click', (e) => {
    const b = e.target.closest('.filter');
    if (!b || b.classList.contains('is-active')) return;
    $$('.filter', filtersEl).forEach((f) => {
      f.classList.toggle('is-active', f === b);
      f.setAttribute('aria-pressed', String(f === b));
    });
    movePill();
    const cat = b.dataset.cat;
    const cards = $$('.card', cardsEl);
    const apply = () => {
      cards.forEach((c) => c.classList.toggle('is-hidden', cat !== 'Todos' && c.dataset.cat !== cat));
      if (hasGsap) {
        gsap.fromTo(
          cards.filter((c) => !c.classList.contains('is-hidden')),
          { y: 60, opacity: 0, rotateX: -12 },
          { y: 0, opacity: 1, rotateX: 0, duration: 0.8, stagger: 0.07, ease: 'power3.out', clearProps: 'transform' }
        );
        ScrollTrigger.refresh();
      }
    };
    if (hasGsap) gsap.to(cards, { opacity: 0, y: -20, duration: 0.25, stagger: 0.02, onComplete: apply });
    else apply();
  });

  /* ---------------- Galería 360 ---------------- */
  const ring = $('.js-ring');
  ring.innerHTML = D.map(
    (d) => `<div class="ring__item" data-open="${d.id}">${Posters.poster(d)}<div class="ring__label"><small>${esc(d.categoria)}</small>${esc(d.nombre)}</div></div>`
  ).join('');
  const ringItems = $$('.ring__item', ring);
  const stage = $('.ring-stage');
  stage.insertAdjacentHTML('beforeend', '<div class="ring-floor"></div>');
  const ringState = { idx: 0, current: 0, radius: 400 };
  const STEP_ANG = 360 / ringItems.length;
  const ringName = $('.js-ring-name');
  function layoutRing() {
    const w = ring.offsetWidth;
    ringState.radius = Math.round(w / 2 / Math.tan(Math.PI / ringItems.length) + w * 0.28);
    ringItems.forEach((el, i) => {
      el.style.transform = `rotateY(${i * STEP_ANG}deg) translateZ(${ringState.radius}px)`;
    });
  }
  layoutRing();
  window.addEventListener('resize', layoutRing);
  function renderRing() {
    const target = -ringState.idx * STEP_ANG;
    ringState.current += (target - ringState.current) * 0.07;
    ring.style.transform = `translateZ(${-ringState.radius}px) rotateX(-6deg) rotateY(${ringState.current}deg)`;
    ringItems.forEach((el, i) => {
      const a = (((i * STEP_ANG + ringState.current) % 360) + 360) % 360;
      const f = (Math.cos((a * Math.PI) / 180) + 1) / 2; // 1 = de frente
      el.style.filter = `brightness(${0.35 + f * 0.75}) saturate(${0.6 + f * 0.5})`;
    });
  }
  // Flechas + giro automático (una postal cada pocos segundos)
  const AUTO_MS = 3500;
  let ringVisible = false, ringPaused = false, ringTimer = null, ringRaf = null;
  function showRingName() {
    const n = ringItems.length;
    const d = D[((ringState.idx % n) + n) % n];
    if (ringName && d) ringName.textContent = d.nombre;
  }
  function goRing(step) {
    ringState.idx += step;
    showRingName();
    restartAuto();
  }
  function restartAuto() {
    clearInterval(ringTimer);
    if (reduceMotion || !ringVisible) return;
    ringTimer = setInterval(() => {
      if (!ringPaused && !modal.classList.contains('is-open')) { ringState.idx += 1; showRingName(); }
    }, AUTO_MS);
  }
  function ringLoop() {
    renderRing();
    ringRaf = ringVisible ? requestAnimationFrame(ringLoop) : null;
  }
  $('.js-ring-prev').addEventListener('click', () => goRing(-1));
  $('.js-ring-next').addEventListener('click', () => goRing(1));
  // en pausa mientras se apunta a una postal, para poder tocarla tranquilo
  ring.addEventListener('pointerover', (e) => (ringPaused = !!e.target.closest('.ring__item')));
  ring.addEventListener('pointerleave', () => (ringPaused = false));
  ring.addEventListener('click', (e) => {
    const it = e.target.closest('[data-open]');
    if (it) openModal(it.dataset.open);
  });
  // solo anima mientras la galería está en pantalla
  new IntersectionObserver(([entry]) => {
    ringVisible = entry.isIntersecting;
    if (ringVisible && !ringRaf) ringLoop();
    restartAuto();
  }).observe(stage);
  showRingName();
  renderRing();

  const globeReady = initGlobe();

  /* ---------------- Modal ---------------- */
  const modal = $('#modal');
  let lenis = null;
  let lastFocus = null;
  function openModal(id) {
    const d = D.find((x) => x.id === id);
    if (!d) return;
    lastFocus = document.activeElement;
    $('.js-modal-art', modal).innerHTML = Posters.poster(d);
    $('.js-modal-lugar', modal).textContent = d.lugar;
    $('#modalTitle').textContent = d.nombre;
    $('.js-modal-meta', modal).innerHTML = [duracion(d), d.transporte, d.categoria].map((t) => `<span class="pill">${esc(t)}</span>`).join('');
    $('.js-modal-resumen', modal).textContent = d.resumen;
    $('.js-modal-aprenden', modal).innerHTML = d.aprenden.map((t) => `<li>${esc(t)}</li>`).join('');
    $('.js-modal-recorrido', modal).innerHTML = d.recorrido.map((t) => `<li>${esc(t)}</li>`).join('');
    $('.js-modal-nivel', modal).textContent = d.nivel;
    $('.js-modal-wa', modal).href = waLink(msgDestino(d));
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    if (lenis) lenis.stop();
    document.body.style.overflow = 'hidden';
    if (hasGsap) {
      gsap.fromTo($('.modal__backdrop', modal), { opacity: 0 }, { opacity: 1, duration: 0.4 });
      gsap.fromTo($('.modal__panel', modal), { y: 80, opacity: 0, rotateX: 8, scale: 0.96 }, { y: 0, opacity: 1, rotateX: 0, scale: 1, duration: 0.7, ease: 'expo.out' });
      gsap.fromTo($$('.modal__body > *', modal), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.05, delay: 0.15, ease: 'power3.out' });
      gsap.fromTo($('.js-modal-art .poster', modal), { scale: 1.25 }, { scale: 1, duration: 1.4, ease: 'expo.out' });
    } else {
      $('.modal__backdrop', modal).style.opacity = 1;
    }
    setTimeout(() => $('.modal__close', modal).focus(), 50);
  }
  function closeModal() {
    if (!modal.classList.contains('is-open')) return;
    const done = () => {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lenis) lenis.start();
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    };
    if (hasGsap) {
      gsap.to($('.modal__backdrop', modal), { opacity: 0, duration: 0.35 });
      gsap.to($('.modal__panel', modal), { y: 60, opacity: 0, duration: 0.35, ease: 'power2.in', onComplete: done });
    } else done();
  }
  modal.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeModal(); });
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (modal.classList.contains('is-open')) closeModal();
    else closeCity();
  });
  document.addEventListener('click', (e) => {
    const t = e.target.closest('.link-arrow[data-open], .card');
    if (t) openModal(t.dataset.open || t.dataset.id);
  });
  cardsEl.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('card')) {
      e.preventDefault();
      openModal(e.target.dataset.id);
    }
  });

  /* ---------------- Menú móvil ---------------- */
  const burger = $('.nav__burger');
  const mobileMenu = $('.mobile-menu');
  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    mobileMenu.setAttribute('aria-hidden', String(!open));
    mobileMenu.inert = !open;
  }
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('.mobile-menu a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

  /* ---------------- Tilt 3D en tarjetas ---------------- */
  if (canHover) {
    $$('.card').forEach((card) => {
      const inner = $('.card__inner', card);
      const layers = $$('.layer', card);
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        inner.style.transform = `rotateX(${-y * 14}deg) rotateY(${x * 16}deg) scale(1.02)`;
        inner.style.setProperty('--sx', `${(x + 0.5) * 100}%`);
        inner.style.setProperty('--sy', `${(y + 0.5) * 100}%`);
        layers.forEach((l) => {
          const dep = parseFloat(l.dataset.depth || 0);
          l.style.transform = `translate(${-x * dep * 28}px, ${-y * dep * 18}px)`;
        });
      });
      card.addEventListener('pointerleave', () => {
        inner.style.transform = '';
        layers.forEach((l) => (l.style.transform = ''));
      });
    });
    $$('[data-tilt]').forEach((el) => {
      el.addEventListener('pointerenter', () => el.classList.add('is-tilting'));
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${-y * 7}deg) rotateY(${x * 7}deg)`;
      });
      el.addEventListener('pointerleave', () => (el.style.transform = ''));
    });
  }

  /* ---------------- Sin GSAP: mostrar todo y salir ---------------- */
  if (!hasGsap) {
    $('#loader').remove();
    document.body.classList.remove('is-loading');
    $('.wa-float').classList.add('is-in');
    $$('.js-count-destinos').forEach((el) => (el.textContent = D.length));
    document.body.classList.add('globe-interactive');
    globeReady.then((g) => g && (canvas.style.opacity = 1));
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------------- Scroll suave (Lenis) ---------------- */
  if (typeof window.Lenis !== 'undefined' && !reduceMotion) {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const t = $(id);
      if (!t) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(t, { duration: 1.6 });
      else t.scrollIntoView({ behavior: 'smooth' });
    });
  });

  /* ---------------- Nav ---------------- */
  const nav = $('.nav');
  let lastY = 0;
  function onScroll(y) {
    nav.classList.toggle('is-scrolled', y > 40);
    nav.classList.toggle('is-hidden', y > lastY && y > 400 && !document.body.classList.contains('menu-open'));
    lastY = y;
  }
  if (lenis) lenis.on('scroll', (l) => onScroll(l.scroll));
  else window.addEventListener('scroll', () => onScroll(window.scrollY));

  /* ---------------- Cursor ---------------- */
  if (canHover) {
    const cur = $('.cursor');
    const dot = $('.cursor__dot'), ringC = $('.cursor__ring');
    const dx = gsap.quickTo(dot, 'x', { duration: 0.08 }), dy = gsap.quickTo(dot, 'y', { duration: 0.08 });
    const rx = gsap.quickTo(ringC, 'x', { duration: 0.45, ease: 'power3' }), ry = gsap.quickTo(ringC, 'y', { duration: 0.45, ease: 'power3' });
    window.addEventListener('pointermove', (e) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); });
    document.addEventListener('pointerover', (e) => {
      const view = e.target.closest('.card, .ring__item');
      const hov = e.target.closest('a, button');
      cur.classList.toggle('is-view', !!view);
      cur.classList.toggle('is-hover', !view && !!hov);
    });
  }

  /* ---------------- Botones magnéticos ---------------- */
  if (canHover) {
    // Se mide la posición SIN el desplazamiento actual (si no, el botón "persigue" al mouse
    // y se va de su lugar) y el movimiento queda limitado a unos pocos píxeles.
    $$('[data-magnetic]').forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
      const clamp = (v, m) => Math.max(-m, Math.min(m, v));
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const left = r.left - (gsap.getProperty(el, 'x') || 0);
        const top = r.top - (gsap.getProperty(el, 'y') || 0);
        const x = e.clientX - left, y = e.clientY - top;
        el.style.setProperty('--mx', x + 'px');
        el.style.setProperty('--my', y + 'px');
        xTo(clamp((x - r.width / 2) * 0.25, 12));
        yTo(clamp((y - r.height / 2) * 0.3, 8));
      });
      el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
  }

  /* ---------------- Split de textos ---------------- */
  function splitChars(el) {
    const walk = (node) => {
      const frag = document.createDocumentFragment();
      node.childNodes.forEach((n) => {
        if (n.nodeType === 3) {
          [...n.textContent].forEach((ch) => {
            const s = document.createElement('span');
            s.className = 'char';
            s.innerHTML = ch === ' ' ? '&nbsp;' : ch;
            frag.appendChild(s);
          });
        } else if (n.nodeType === 1) {
          const clone = n.cloneNode(false);
          clone.appendChild(walk(n));
          frag.appendChild(clone);
        }
      });
      return frag;
    };
    const f = walk(el);
    el.innerHTML = '';
    el.appendChild(f);
  }
  function splitWords(el) {
    const out = [];
    el.childNodes.forEach((n) => {
      const isEm = n.nodeType === 1;
      const text = n.textContent;
      text.split(/(\s+)/).forEach((w) => {
        if (!w) return;
        if (/^\s+$/.test(w)) { out.push(' '); return; }
        const inner = isEm ? `<${n.tagName.toLowerCase()}>${esc(w)}</${n.tagName.toLowerCase()}>` : esc(w);
        out.push(`<span class="word"><span>${inner}</span></span>`);
      });
    });
    el.innerHTML = out.join('');
  }
  $$('.hero__title .split').forEach(splitChars);
  $$('.reveal-words').forEach(splitWords);


  /* ---------------- Loader ---------------- */
  const loaderPath = $('#loaderPath');
  const plane = $('.loader__plane');
  const len = loaderPath.getTotalLength();
  const trail = $('.loader__trail');
  trail.style.strokeDasharray = len;
  const prog = { v: 0 };
  const timeout = new Promise((r) => setTimeout(r, 5000));
  const minTime = new Promise((r) => setTimeout(r, 1700));

  gsap.to(prog, {
    v: 0.85, duration: 1.6, ease: 'power2.inOut',
    onUpdate: updateLoader,
  });
  function updateLoader() {
    const p = loaderPath.getPointAtLength(prog.v * len);
    const p2 = loaderPath.getPointAtLength(Math.min(len, prog.v * len + 1));
    const ang = (Math.atan2(p2.y - p.y, p2.x - p.x) * 180) / Math.PI;
    plane.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${ang})`);
    trail.style.strokeDashoffset = len - len * prog.v;
    $('#loaderNum').textContent = Math.round(prog.v * 100);
  }
  updateLoader();

  Promise.all([Promise.race([globeReady, timeout]), minTime]).then(() => {
    gsap.to(prog, {
      v: 1, duration: 0.5, ease: 'power2.out', onUpdate: updateLoader,
      onComplete: () => {
        gsap.to('#loader', {
          clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut',
          onComplete: () => { $('#loader').remove(); },
        });
        intro();
      },
    });
  });

  /* ---------------- Intro ---------------- */
  function intro() {
    document.body.classList.remove('is-loading');
    if (lenis) lenis.start();
    window.scrollTo(0, 0);

    const tl = gsap.timeline({ delay: 0.35, onComplete: setupScroll });
    tl.from('.hero__title .char', { yPercent: 115, rotate: 8, duration: 1.1, stagger: 0.025, ease: 'expo.out' })
      .from('.hero__eyebrow', { y: 20, opacity: 0, duration: 0.8 }, 0.1)
      .from('.hero__lead', { y: 30, opacity: 0, duration: 0.9, ease: 'power3.out' }, 0.5)
      .from('.hero__ctas .btn', { y: 30, opacity: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out' }, 0.6)
      .from('.nav > *', { y: -30, opacity: 0, duration: 0.8, stagger: 0.06, ease: 'power3.out', clearProps: 'transform,opacity' }, 0.4)
      .from('.chip', { scale: 0.6, opacity: 0, y: 40, duration: 1, stagger: 0.12, ease: 'back.out(1.7)' }, 0.9)
      .from('.scroll-hint', { opacity: 0, duration: 0.8 }, 1.2)
      .add(() => $('.wa-float').classList.add('is-in'), 1.4)
      .add(() => {
        const w = $('.wa-float');
        w.classList.add('show-tip');
        setTimeout(() => w.classList.remove('show-tip'), 3500);
      }, 2.6);

    $$('.js-count-destinos').forEach((el) => {
      const o = { n: 0 };
      tl.to(o, { n: D.length, duration: 1.6, ease: 'power2.out', onUpdate: () => (el.textContent = Math.round(o.n)) }, 1);
    });

    if (globe) {
      const s = globe.state;
      s.offsetX = isMobile() ? 0 : 0.42;
      s.offsetY = isMobile() ? 0.42 : 0;
      s.scale = 0.55;
      tl.to(canvas, { opacity: 1, duration: 1.4, ease: 'power2.out' }, 0)
        .to(s, { scale: isMobile() ? 0.82 : 1, duration: 2.2, ease: 'expo.out' }, 0)
        .to(s, { draw: 1, duration: 2.4, ease: 'power2.inOut' }, 0.6);
    }

    // chips flotando (después de su entrada)
    tl.add(() => {
      $$('[data-float]').forEach((el, i) => {
        gsap.to(el, { y: i % 2 ? 14 : -14, rotate: i % 2 ? 2 : -2, duration: 3 + i, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      });
    }, 2.3);
  }

  /* ---------------- Animaciones con scroll ---------------- */
  function setupScroll() {
    // Marquee infinita que acelera con el scroll
    const mq = gsap.to(track, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
    mq.totalTime(28 * 200); // margen para poder ir "hacia atrás" al subir
    ScrollTrigger.create({
      onUpdate: (self) => {
        const v = Math.min(Math.abs(self.getVelocity()) / 300, 6);
        gsap.to(mq, { timeScale: (self.direction === -1 ? -1 : 1) * (1 + v), duration: 0.2, overwrite: true });
        gsap.to(mq, { timeScale: self.direction === -1 ? -1 : 1, duration: 1, delay: 0.25 });
      },
    });

    // Hero: parallax de salida
    gsap.to('.hero__content', {
      yPercent: -30, opacity: 0, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
    });
    gsap.to('.hero__chips', {
      yPercent: -60, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
    });

    // Títulos palabra por palabra
    $$('.reveal-words').forEach((el) => {
      gsap.from($$('.word > span', el), {
        yPercent: 110, rotate: 4, duration: 1.1, stagger: 0.06, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 85%' },
      });
    });
    $$('.reveal').forEach((el) => {
      gsap.from(el, { y: 40, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
    });

    // Tarjetas del catálogo: entrada 3D
    ScrollTrigger.batch('.card', {
      start: 'top 90%',
      once: true,
      onEnter: (batch) =>
        gsap.fromTo(batch, { y: 120, opacity: 0, rotateX: -25, transformOrigin: '50% 100%' },
          { y: 0, opacity: 1, rotateX: 0, duration: 1.2, stagger: 0.1, ease: 'expo.out', clearProps: 'transform' }),
    });
    gsap.set('.card', { opacity: 0 });
    ScrollTrigger.refresh();

    // Filtros
    movePill();
    gsap.from('.filters', { y: 30, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.filters', start: 'top 90%' } });

    // Galería 360: entrada
    gsap.from('.ring-stage', {
      scale: 0.7, opacity: 0, y: 120, duration: 1.4, ease: 'expo.out',
      scrollTrigger: { trigger: '.gallery', start: 'top 60%' },
    });

    // Quién soy
    gsap.from('.about__photo', {
      y: 80, opacity: 0, rotate: -4, duration: 1.3, ease: 'expo.out',
      scrollTrigger: { trigger: '.about', start: 'top 70%' },
    });
    gsap.from('.about__facts li', {
      y: 20, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out',
      scrollTrigger: { trigger: '.about__facts', start: 'top 90%' },
    });

    // Features y pasos
    gsap.from('.feature', {
      y: 60, opacity: 0, duration: 1, stagger: 0.12, ease: 'expo.out', clearProps: 'transform,opacity',
      scrollTrigger: { trigger: '.features', start: 'top 85%' },
    });
    const sp = $('.js-steps-path');
    if (sp) {
      const L = sp.getTotalLength();
      gsap.set(sp, { strokeDasharray: L, strokeDashoffset: L, opacity: 0.8 });
      gsap.to(sp, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.steps', start: 'top 80%', end: 'bottom 60%', scrub: 1 } });
    }
    gsap.from('.step', {
      y: 50, opacity: 0, duration: 0.9, stagger: 0.15, ease: 'power3.out',
      scrollTrigger: { trigger: '.steps', start: 'top 80%' },
    });
    gsap.from('.step__n', {
      scale: 0, rotate: -90, duration: 0.9, stagger: 0.15, ease: 'back.out(2)',
      scrollTrigger: { trigger: '.steps', start: 'top 80%' },
    });

    // Contacto
    gsap.from('.contact .btn--xl', {
      scale: 0.7, opacity: 0, duration: 1.2, ease: 'elastic.out(1, 0.6)',
      scrollTrigger: { trigger: '.contact', start: 'top 60%' },
    });

    // Recorrido: el globo se puede tocar mientras la sección está en pantalla
    ScrollTrigger.create({
      trigger: '.journey', start: 'top 35%', end: 'bottom 65%',
      onToggle: (self) => {
        document.body.classList.toggle('globe-interactive', self.isActive);
        if (!self.isActive) closeCity();
      },
    });

    // Globo según el scroll
    if (globe) {
      const s = globe.state;
      gsap.to(s, {
        // se acerca hasta que Argentina ocupa buena parte de la pantalla
        offsetX: () => (isMobile() ? 0 : 0.2),
        offsetY: () => (isMobile() ? -0.15 : 0),
        scale: () => (isMobile() ? 2.6 : 1.5),
        ease: 'none',
        scrollTrigger: { trigger: '#recorrido', start: 'top bottom', end: 'top top', scrub: 1, invalidateOnRefresh: true },
      });
      gsap.to(canvas, {
        opacity: 0, ease: 'none',
        scrollTrigger: { trigger: '#destinos', start: 'top 75%', end: 'top 15%', scrub: true },
      });
      ScrollTrigger.create({
        trigger: '#destinos', start: 'top top',
        onEnter: () => globe.setRunning(false),
        onLeaveBack: () => globe.setRunning(true),
      });
    }

    ScrollTrigger.refresh();
  }
})();
