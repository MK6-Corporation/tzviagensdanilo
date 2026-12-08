/* TZ Viagens · Danilo Azevedo — interações, animações e formulários de pré-reserva */

// ===== CONFIGURAÇÃO =====
const WHATSAPP = '5511978485168';           // número do Danilo (55 + DDD + número)
const APPS_SCRIPT_URL = '';                  // opcional: URL do App da Web do Google Apps Script (ver LEIA-ME)
// O ID do Meta Pixel fica em assets/js/pixel.js

(function () {
  'use strict';
  const doc = document.documentElement;
  const body = document.body;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const track = window.track || function () {};

  // ---------- Loader / entrada do hero ----------
  let loadedOnce = false;
  function ready() {
    if (loadedOnce) return; loadedOnce = true;
    body.classList.remove('is-loading'); body.classList.add('loaded');
  }
  if (reduce) ready();
  else { window.addEventListener('load', () => setTimeout(ready, 250)); setTimeout(ready, 1400); }

  // ---------- Split de títulos em palavras ----------
  function splitNode(node, counter) {
    [...node.childNodes].forEach(child => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'w';
          const s = document.createElement('span'); s.textContent = part;
          s.style.transitionDelay = (counter.i++ * 0.045) + 's';
          w.appendChild(s); frag.appendChild(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1) splitNode(child, counter);
    });
  }
  document.querySelectorAll('.split').forEach(el => splitNode(el, { i: 0 }));

  // ---------- Reveal ao rolar ----------
  const revealEls = document.querySelectorAll('.reveal, .reveal-clip, .split');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(el => io.observe(el));
  } else revealEls.forEach(el => el.classList.add('in'));

  // ---------- Scroll: progresso, nav, parallax ----------
  const nav = document.querySelector('.nav');
  const progress = document.querySelector('.progress');
  const heroBg = document.querySelector('.hero-bg');
  const heroIn = document.querySelector('.hero-in');
  const parallaxEls = [...document.querySelectorAll('[data-parallax]')];
  let lastY = window.scrollY, ticking = false;

  function onScroll() {
    const y = window.scrollY, vh = window.innerHeight;
    const max = doc.scrollHeight - vh;
    progress.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    nav.classList.toggle('scrolled', y > 40);
    nav.classList.toggle('hide', y > lastY && y > vh * 0.8);
    lastY = y;
    if (!reduce) {
      if (y < vh * 1.2) {
        heroBg.style.transform = `translate3d(0,${y * 0.35}px,0)`;
        heroIn.style.transform = `translate3d(0,${y * 0.15}px,0)`;
        heroIn.style.opacity = Math.max(0, 1 - y / (vh * 0.75));
      }
      parallaxEls.forEach(el => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        const f = parseFloat(el.dataset.parallax) || 0.1;
        const center = r.top + r.height / 2 - vh / 2;
        el.style.transform = `translate3d(0,${(-center * f).toFixed(1)}px,0)`;
      });
    }
    ticking = false;
  }
  window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  // ---------- Contadores ----------
  const fmt = n => n.toLocaleString('pt-BR');
  document.querySelectorAll('.count').forEach(el => {
    const to = parseInt(el.dataset.to, 10);
    if (reduce) { el.textContent = fmt(to); return; }
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return; io.disconnect();
      const t0 = performance.now(), dur = 1800;
      (function step(t) {
        const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
        el.textContent = fmt(Math.round(to * e));
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    });
    io.observe(el);
  });

  // ---------- Efeitos de ponteiro (desktop) ----------
  if (finePointer && !reduce) {
    // Botões magnéticos
    document.querySelectorAll('.btn-magnetic').forEach(btn => {
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.22}px,${y * 0.35}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
    // Tilt 3D
    document.querySelectorAll('.tilt').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${px * 8}deg) rotateX(${-py * 8}deg) translateY(-6px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });
    // Cursor
    const cur = document.querySelector('.cursor');
    let cx = 0, cy = 0, tx = 0, ty = 0;
    window.addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; cur.classList.add('on'); }, { passive: true });
    (function loop() { cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18; cur.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`; requestAnimationFrame(loop); })();
    document.addEventListener('pointerover', e => { cur.classList.toggle('big', !!e.target.closest('a,button,.pill,summary,input')); });
    document.addEventListener('pointerleave', () => cur.classList.remove('on'));
  }

  // ---------- Vídeos: carregam perto da tela e só tocam quando visíveis ----------
  const heroVideos = document.querySelectorAll('.hero video[autoplay]');
  if (reduce) heroVideos.forEach(v => { v.removeAttribute('autoplay'); v.pause(); });
  const lazyVideos = [...document.querySelectorAll('[data-lazy-video]')];
  const playSafe = v => { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); };
  if (!reduce && 'IntersectionObserver' in window) {
    const loadObs = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const v = en.target; loadObs.unobserve(v);
        v.querySelectorAll('source[data-src]').forEach(s => { s.src = s.dataset.src; s.removeAttribute('data-src'); });
        v.load();
      });
    }, { rootMargin: '400px 0px' });
    const playObs = new IntersectionObserver(entries => {
      entries.forEach(en => { en.isIntersecting ? playSafe(en.target) : en.target.pause(); });
    }, { threshold: 0.15 });
    lazyVideos.forEach(v => { loadObs.observe(v); playObs.observe(v); });
    // vídeo do hero pausa fora da tela (economia de bateria/dados)
    const heroObs = new IntersectionObserver(entries => {
      entries.forEach(en => { en.isIntersecting ? playSafe(en.target) : en.target.pause(); });
    });
    heroVideos.forEach(v => heroObs.observe(v));
  }

  // ---------- Pixel: ViewContent (oferta visível) e Contact (WhatsApp) ----------
  const seen = new Set();
  const vcObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const sec = en.target.closest('[data-pkg-section]');
      const name = sec.dataset.pkgSection;
      if (seen.has(name)) return; seen.add(name);
      track('ViewContent', { content_name: name, content_category: 'Pacote de viagem', value: parseFloat(sec.dataset.value), currency: 'BRL' });
    });
  }, { threshold: 0.35 });
  document.querySelectorAll('[data-offer]').forEach(el => vcObs.observe(el));

  document.addEventListener('click', e => {
    const a = e.target.closest('.js-wa');
    if (a) track('Contact', { content_name: 'WhatsApp direto' });
  });

  // ---------- Barra fixa mobile com o pacote em leitura ----------
  const mbar = document.querySelector('.mbar');
  if (mbar) {
    const mName = mbar.querySelector('.mbar-name'), mPrice = mbar.querySelector('.mbar-price'), mBtn = mbar.querySelector('.mbar-btn');
    let activePkg = null; const offerVisible = new Set();
    const setBar = () => {
      const show = !!activePkg && !offerVisible.has(activePkg.id);
      mbar.classList.toggle('show', show); body.classList.toggle('mbar-on', show);
      mbar.setAttribute('aria-hidden', show ? 'false' : 'true'); mBtn.tabIndex = show ? 0 : -1;
    };
    const secObs = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          activePkg = en.target;
          mName.textContent = en.target.dataset.pkgSection + ' · 2 adultos';
          mPrice.textContent = en.target.dataset.price;
          mBtn.href = '#reservar-' + en.target.id;
        } else if (activePkg === en.target) activePkg = null;
      });
      setBar();
    }, { rootMargin: '-45% 0px -45% 0px' });
    document.querySelectorAll('[data-pkg-section]').forEach(s => secObs.observe(s));
    const offObs = new IntersectionObserver(entries => {
      entries.forEach(en => {
        const id = en.target.closest('[data-pkg-section]').id;
        en.isIntersecting ? offerVisible.add(id) : offerVisible.delete(id);
      });
      setBar();
    }, { threshold: 0.05 });
    document.querySelectorAll('[data-offer]').forEach(o => offObs.observe(o));
  }

  // ---------- Stories do Instagram dentro do celular ----------
  document.querySelectorAll('[data-stories]').forEach(phone => {
    const slides = [...phone.querySelectorAll('.story')];
    const bars = [...phone.querySelectorAll('.story-bars span')];
    const section = phone.closest('section');
    const quotes = [...section.querySelectorAll('.sq')];
    const thumbs = [...section.querySelectorAll('.st-thumb')];
    const pauseBtn = phone.querySelector('.sh-pause');
    const dur = parseInt(phone.dataset.duration, 10) || 6000;
    let i = 0, elapsed = 0, last = 0, playing = false, inView = false, userPaused = false, holding = false, raf = 0;

    function show(n) {
      i = (n + slides.length) % slides.length; elapsed = 0;
      slides.forEach((s, k) => s.classList.toggle('is-active', k === i));
      quotes.forEach((q, k) => q.classList.toggle('is-active', k === i));
      thumbs.forEach((t, k) => t.classList.toggle('is-active', k === i));
      bars.forEach((b, k) => { b.classList.toggle('done', k < i); b.firstChild.style.transform = k < i ? 'scaleX(1)' : 'scaleX(0)'; });
      // reinicia o zoom do slide ativo
      const img = slides[i].querySelector('.story-img'); img.style.animation = 'none'; void img.offsetWidth; img.style.animation = '';
    }
    function frame(t) {
      if (!playing) return;
      elapsed += t - last; last = t;
      bars[i].firstChild.style.transform = `scaleX(${Math.min(1, elapsed / dur)})`;
      if (elapsed >= dur) show(i + 1);
      raf = requestAnimationFrame(frame);
    }
    function update() {
      const should = inView && !document.hidden && !userPaused && !holding && !reduce;
      phone.classList.toggle('paused', userPaused);
      slides[i].querySelector('.story-img').style.animationPlayState = should ? 'running' : 'paused';
      if (should && !playing) { playing = true; last = performance.now(); raf = requestAnimationFrame(frame); }
      else if (!should && playing) { playing = false; cancelAnimationFrame(raf); }
    }
    phone.querySelector('.story-tap.next').addEventListener('click', () => { show(i + 1); update(); });
    phone.querySelector('.story-tap.prev').addEventListener('click', () => { show(elapsed < 800 ? i - 1 : i); update(); });
    thumbs.forEach(t => t.addEventListener('click', () => { show(+t.dataset.go); update(); }));
    pauseBtn.addEventListener('click', () => { userPaused = !userPaused; pauseBtn.setAttribute('aria-label', userPaused ? 'Continuar stories' : 'Pausar stories'); update(); });
    // segurar para pausar, como no Instagram
    const screen = phone.querySelector('.phone-screen');
    let holdTimer;
    screen.addEventListener('pointerdown', e => { if (e.target.closest('a,.sh-pause')) return; holdTimer = setTimeout(() => { holding = true; update(); }, 220); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => screen.addEventListener(ev, () => { clearTimeout(holdTimer); if (holding) { holding = false; update(); } }));
    screen.addEventListener('click', e => { if (holding) e.stopPropagation(); }, true);
    // teclado
    phone.tabIndex = 0;
    phone.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { show(i + 1); update(); } if (e.key === 'ArrowLeft') { show(i - 1); update(); } });
    new IntersectionObserver(([en]) => { inView = en.isIntersecting; update(); }, { threshold: 0.4 }).observe(phone);
    document.addEventListener('visibilitychange', update);
    show(0);
  });

  // ---------- UTMs ----------
  const qs = new URLSearchParams(location.search);
  const utm = {};
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'].forEach(k => {
    const v = qs.get(k) || sessionStorage.getItem('tz_' + k) || '';
    if (v) sessionStorage.setItem('tz_' + k, v);
    utm[k] = v;
  });

  // ---------- Formulários de pré-reserva ----------
  const phoneMask = v => {
    const d = v.replace(/\D/g, '').slice(0, 11);
    if (d.length <= 2) return d.length ? '(' + d : '';
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  };

  // ---------- Pop-up de confirmação (substitui a página de obrigado) ----------
  const ty = document.querySelector('.ty-modal');
  let tyTimer = null, lastFocus = null;
  const esc = t => t.replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  function closeThanks() {
    clearInterval(tyTimer); ty.classList.remove('open'); ty.setAttribute('aria-hidden', 'true');
    body.classList.remove('modal-open'); if (lastFocus) lastFocus.focus();
  }
  function openThanks(nome, pkg, waUrl) {
    lastFocus = document.activeElement;
    ty.querySelector('.ty-title').innerHTML = `Perfeito, ${esc(nome)}! <em>${esc(pkg)}</em> está a um passo.`;
    const btn = ty.querySelector('.ty-wa'); btn.href = waUrl;
    const count = ty.querySelector('.ty-count');
    ty.classList.add('open'); ty.setAttribute('aria-hidden', 'false'); body.classList.add('modal-open');
    btn.focus({ preventScroll: true });
    const mobile = window.matchMedia('(pointer: coarse)').matches;
    if (!mobile) {
      // Desktop: abre na hora em nova aba (ainda dentro do clique, então o navegador não bloqueia)
      const w = window.open(waUrl, '_blank'); if (w) w.opener = null;
      count.textContent = w === null ? 'Clique no botão acima para abrir o WhatsApp.' : 'Abrimos o WhatsApp numa nova aba. É só tocar em enviar.';
      return;
    }
    // Celular: dá tempo do evento do Pixel sair e então abre o app do WhatsApp
    let n = 2; count.textContent = 'Abrindo o WhatsApp em 2 segundos…';
    clearInterval(tyTimer);
    tyTimer = setInterval(() => {
      n--;
      if (n > 0) { count.textContent = `Abrindo o WhatsApp em ${n} segundo…`; return; }
      clearInterval(tyTimer); count.textContent = 'Se o WhatsApp não abriu, toque no botão acima.';
      location.href = waUrl;
    }, 1000);
  }
  if (ty) {
    ty.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', closeThanks));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && ty.classList.contains('open')) closeThanks(); });
    ty.querySelector('.ty-wa').addEventListener('click', () => clearInterval(tyTimer));
  }

  document.querySelectorAll('.lead-form').forEach(form => {
    const steps = [...form.querySelectorAll('.lf-step')];
    const bars = [...form.querySelectorAll('.lf-steps span')];
    const err = form.querySelector('.lf-error');
    let current = 0, started = false;

    Object.entries(utm).forEach(([k, v]) => { if (form.elements[k]) form.elements[k].value = v; });
    form.elements.pagina.value = location.href.split('?')[0];

    const start = () => {
      if (started) return; started = true;
      track('InitiateCheckout', { content_name: form.dataset.pkg, value: parseFloat(form.dataset.value), currency: 'BRL' });
    };
    form.addEventListener('change', start);
    form.addEventListener('focusin', start);

    const tel = form.elements.whatsapp;
    tel.addEventListener('input', () => { tel.value = phoneMask(tel.value); });

    // Limpa o aviso de erro ao responder
    form.addEventListener('change', e => {
      if (e.target.type !== 'radio') return;
      err.hidden = true;
    });

    function showError(msg) {
      err.textContent = msg; err.hidden = false;
      form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
    }

    function validStep(i) {
      const step = steps[i];
      const groups = [...new Set([...step.querySelectorAll('input[type=radio]')].map(r => r.name))];
      for (const g of groups) if (!form.querySelector(`input[name="${g}"]:checked`)) { showError('Escolha uma opção em cada pergunta para continuar.'); return false; }
      if (i === steps.length - 1) {
        const nome = form.elements.nome, d = tel.value.replace(/\D/g, ''), email = form.elements.email;
        nome.classList.toggle('invalid', nome.value.trim().length < 2);
        tel.classList.toggle('invalid', d.length < 10);
        const badEmail = email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value);
        email.classList.toggle('invalid', !!badEmail);
        if (nome.value.trim().length < 2) { showError('Informe seu nome.'); nome.focus(); return false; }
        if (d.length < 10) { showError('Informe um WhatsApp válido com DDD.'); tel.focus(); return false; }
        if (badEmail) { showError('Confira o e-mail ou deixe em branco.'); email.focus(); return false; }
        if (!form.elements.lgpd.checked) { showError('Para continuar, autorize o contato pelo WhatsApp.'); return false; }
      }
      err.hidden = true; return true;
    }

    function go(i, back) {
      steps[current].classList.remove('is-active', 'back');
      current = i;
      steps[i].classList.toggle('back', !!back);
      steps[i].classList.add('is-active');
      bars.forEach((b, k) => b.classList.toggle('on', k <= i));
      const r = form.getBoundingClientRect();
      if (r.top < 70) window.scrollTo({ top: window.scrollY + r.top - 90, behavior: reduce ? 'auto' : 'smooth' });
    }

    form.querySelectorAll('.lf-next').forEach(b => b.addEventListener('click', () => { if (validStep(current)) go(current + 1); }));
    form.querySelectorAll('.lf-prev').forEach(b => b.addEventListener('click', () => go(current - 1, true)));

    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (!validStep(current)) return;
      const f = form.elements;
      const val = n => (form.querySelector(`input[name="${n}"]:checked`) || {}).value || '';
      let score = 0; form.querySelectorAll('input[type=radio]:checked').forEach(r => { score += +r.dataset.score || 0; });
      const temp = score >= 13 ? 'QUENTE' : score >= 9 ? 'MORNO' : 'FRIO';
      f.score.value = score; f.temperatura.value = temp;

      const msg = [
        `Olá, Danilo! Vim pelo site da TZ Viagens e quero reservar o pacote *${form.dataset.pkg}* (${form.dataset.dates} · ${form.dataset.price} p/ 2 adultos).`,
        '',
        `• Nome: ${f.nome.value.trim()}`,
        `• Viajantes: ${val('viajantes')}`,
        `• Saída: ${val('saida')}`,
        `• Datas: ${val('datas')}`,
        `• Investimento: ${val('investimento')}`,
        `• Quero reservar: ${val('prazo')}`,
        `• Pagamento: ${val('pagamento')}`,
        '',
        'Pode verificar a disponibilidade pra mim?'
      ].join('\n');
      const waUrl = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;

      const btn = form.querySelector('[type=submit]');
      btn.disabled = true; btn.style.opacity = '.7';
      setTimeout(() => { btn.disabled = false; btn.style.opacity = ''; }, 4000);

      // 1) Planilha (opcional): envio urlencoded, que o Apps Script lê em e.parameter.
      //    sendBeacon sobrevive mesmo se a pessoa sair da página para o WhatsApp.
      if (APPS_SCRIPT_URL) {
        const data = new URLSearchParams(new FormData(form));
        const sent = navigator.sendBeacon && navigator.sendBeacon(APPS_SCRIPT_URL, data);
        if (!sent) fetch(APPS_SCRIPT_URL, { method: 'POST', mode: 'no-cors', body: data, keepalive: true }).catch(() => {});
      }

      // 2) Pixel: Lead no envio (uma vez por envio)
      track('Lead', { content_name: form.dataset.pkg, content_category: 'Pacote de viagem', value: parseFloat(form.dataset.value), currency: 'BRL', lead_temperature: temp });

      // 3) Pop-up de confirmação + WhatsApp
      openThanks(f.nome.value.trim().split(' ')[0], form.dataset.pkg, waUrl);
    });
  });
})();
