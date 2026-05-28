(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Navbar scroll state ----------
  const navbar = document.getElementById('navbar');
  let lastScrollY = -1;
  function onScroll() {
    const y = window.scrollY;
    if (Math.abs(y - lastScrollY) < 4) return;
    lastScrollY = y;
    if (y > 80) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');

    // hero laptop parallax
    if (laptop && y < 1000 && !reduceMotion) {
      laptop.style.transform = `translateY(${y * -0.06}px)`;
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  // ---------- Mobile menu ----------
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileToggle = document.querySelector('.bo-mobile-toggle');
  const mobileClose = document.querySelector('.bo-mobile-close');
  const openMenu = () => mobileMenu.classList.add('open');
  const closeMenu = () => mobileMenu.classList.remove('open');
  mobileToggle && mobileToggle.addEventListener('click', openMenu);
  mobileClose && mobileClose.addEventListener('click', closeMenu);
  mobileMenu && mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });

  // ---------- Hero laptop ref ----------
  const laptop = document.getElementById('heroLaptop');

  // ---------- Animated counters ----------
  const counters = document.querySelectorAll('[data-counter]');
  if (counters.length && 'IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseFloat(el.dataset.counter);
        const suffix = el.dataset.suffix || '';
        const prefix = el.dataset.prefix || '';
        const duration = reduceMotion ? 0 : 1500;
        const start = performance.now();

        function step(now) {
          const t = duration === 0 ? 1 : Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          const value = target * eased;
          const display = Number.isInteger(target)
            ? Math.round(value).toLocaleString()
            : value.toFixed(1);
          el.textContent = prefix + display + suffix;
          if (t < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        obs.unobserve(el);
      });
    }, { threshold: 0.4 });
    counters.forEach(c => obs.observe(c));
  }

  // ---------- Testimonial carousel ----------
  const slides = document.querySelectorAll('.bo-testimonial-slide');
  const dots = document.querySelectorAll('.bo-carousel-dots button');
  let current = 0;
  let timer = null;

  function show(i) {
    slides.forEach((s, idx) => s.classList.toggle('active', idx === i));
    dots.forEach((d, idx) => d.classList.toggle('active', idx === i));
    current = i;
  }
  function start() {
    if (reduceMotion) return;
    stop();
    timer = setInterval(() => show((current + 1) % slides.length), 7000);
  }
  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  dots.forEach((d, i) => d.addEventListener('click', () => { show(i); start(); }));
  const carouselWrap = document.querySelector('.bo-testimonial-wrap');
  if (carouselWrap) {
    carouselWrap.addEventListener('mouseenter', stop);
    carouselWrap.addEventListener('mouseleave', start);
  }
  if (slides.length) start();

  // ---------- Pricing toggle ----------
  const toggleButtons = document.querySelectorAll('.bo-pricing-toggle button');
  const slider = document.querySelector('.bo-pricing-toggle-slider');

  function positionSlider(btn) {
    if (!slider || !btn) return;
    const rect = btn.getBoundingClientRect();
    const parentRect = btn.parentElement.getBoundingClientRect();
    slider.style.width = rect.width + 'px';
    slider.style.transform = `translateX(${rect.left - parentRect.left - 4}px)`;
  }

  toggleButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      toggleButtons.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      positionSlider(btn);

      const mode = btn.dataset.mode;
      document.querySelectorAll('[data-price-monthly]').forEach((el) => {
        const monthly = el.textContent.trim();
        if (!el.dataset.priceMonthlyStored) el.dataset.priceMonthlyStored = monthly;
        el.textContent = mode === 'yearly'
          ? el.dataset.priceYearly
          : el.dataset.priceMonthlyStored;
      });
      document.querySelectorAll('[data-period]').forEach((el) => {
        el.textContent = mode === 'yearly' ? '/yr' : '/mo';
      });
    });
  });

  function initSlider() {
    const active = document.querySelector('.bo-pricing-toggle button.active');
    if (active) positionSlider(active);
  }
  window.addEventListener('load', initSlider);
  window.addEventListener('resize', initSlider);

  // ---------- FAQ accordion ----------
  document.querySelectorAll('.bo-faq-item').forEach((item) => {
    const btn = item.querySelector('.bo-faq-q');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const wasOpen = item.classList.contains('open');
      document.querySelectorAll('.bo-faq-item').forEach((i) => {
        i.classList.remove('open');
        const b = i.querySelector('.bo-faq-q');
        if (b) b.setAttribute('aria-expanded', 'false');
      });
      if (!wasOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // ---------- AOS init ----------
  if (window.AOS) {
    window.AOS.init({
      duration: 800,
      once: true,
      offset: 80,
      easing: 'cubic-bezier(0.16,1,0.3,1)',
      disable: () => reduceMotion,
    });
  }
})();
