/* ============================================================
   BonBon NSK — интерактив лендинга (ванильный JS, без зависимостей)
   ============================================================ */
(function () {
  'use strict';

  /* ---------- Шапка: тень при скролле ---------- */
  const header = document.getElementById('header');
  const toTop = document.getElementById('toTop');

  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 10);
    toTop.classList.toggle('is-visible', y > 700);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- Мобильное меню ---------- */
  const burger = document.getElementById('burger');
  const mobileMenu = document.getElementById('mobileMenu');

  function closeMenu() {
    burger.classList.remove('is-open');
    mobileMenu.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
  }

  burger.addEventListener('click', () => {
    const open = !mobileMenu.classList.contains('is-open');
    burger.classList.toggle('is-open', open);
    mobileMenu.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    mobileMenu.setAttribute('aria-hidden', String(!open));
  });

  mobileMenu.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));

  /* ---------- Выбор города ---------- */
  const city = document.getElementById('citySelect');
  if (city) {
    const btn = city.querySelector('.city__btn');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = city.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', () => {
      city.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
    });
  }

  /* ---------- Слайдер акций ---------- */
  function initSlider(root) {
    const track = root.querySelector('.slider__track');
    const cards = Array.from(track.children);
    const dotsBox = root.querySelector('.slider__dots');
    const prev = root.querySelector('.slider__arrow--prev');
    const next = root.querySelector('.slider__arrow--next');
    let index = 0;
    let timer = null;

    const perView = () =>
      window.innerWidth <= 620 ? 1 : window.innerWidth <= 1080 ? 2 : 3;

    const pages = () => Math.max(1, cards.length - perView() + 1);

    function renderDots() {
      dotsBox.innerHTML = '';
      for (let i = 0; i < pages(); i++) {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', 'Слайд ' + (i + 1));
        b.addEventListener('click', () => go(i));
        dotsBox.appendChild(b);
      }
    }

    function go(i) {
      index = (i + pages()) % pages();
      track.style.transform = 'translateX(-' + (index * 100) / perView() + '%)';
      dotsBox.querySelectorAll('button').forEach((d, n) =>
        d.classList.toggle('is-active', n === index)
      );
    }

    function restartAutoplay() {
      clearInterval(timer);
      timer = setInterval(() => go(index + 1), 5000);
    }

    prev.addEventListener('click', () => { go(index - 1); restartAutoplay(); });
    next.addEventListener('click', () => { go(index + 1); restartAutoplay(); });

    /* свайп на мобильных */
    let startX = null;
    track.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 45) { go(index + (dx < 0 ? 1 : -1)); restartAutoplay(); }
      startX = null;
    }, { passive: true });

    root.addEventListener('mouseenter', () => clearInterval(timer));
    root.addEventListener('mouseleave', restartAutoplay);

    window.addEventListener('resize', () => { renderDots(); go(Math.min(index, pages() - 1)); });

    renderDots();
    go(0);
    restartAutoplay();
  }

  const promoSlider = document.getElementById('promoSlider');
  if (promoSlider) initSlider(promoSlider);

  /* ---------- Табы прайса ---------- */
  const tabs = document.getElementById('serviceTabs');
  if (tabs) {
    const buttons = tabs.querySelectorAll('.tabs__btn');
    const panels = tabs.querySelectorAll('.tabs__panel');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => {
          b.classList.toggle('is-active', b === btn);
          b.setAttribute('aria-selected', String(b === btn));
        });
        panels.forEach((p) => {
          const active = p.dataset.panel === btn.dataset.tab;
          p.classList.toggle('is-active', active);
          p.hidden = !active;
        });
      });
    });
  }

  /* ---------- Появление при скролле ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = parseInt(el.dataset.delay || '0', 10);
        setTimeout(() => el.classList.add('is-visible'), delay);
        io.unobserve(el);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Маркиза: дублируем ленту для бесшовности ---------- */
  document.querySelectorAll('.marquee__track').forEach((track) => {
    track.innerHTML += track.innerHTML;
  });

  /* ---------- Cookie-уведомление ---------- */
  const cookiebar = document.getElementById('cookiebar');
  const cookieAccept = document.getElementById('cookieAccept');
  try {
    if (!localStorage.getItem('bonbon-cookies-ok')) cookiebar.hidden = false;
    cookieAccept.addEventListener('click', () => {
      localStorage.setItem('bonbon-cookies-ok', '1');
      cookiebar.hidden = true;
    });
  } catch (e) {
    cookiebar.hidden = false;
    cookieAccept.addEventListener('click', () => { cookiebar.hidden = true; });
  }
})();
