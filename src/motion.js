import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

function formatSMPTE(progress) {
  const totalFrames = Math.round(Math.max(0, Math.min(1, progress)) * 1440); // 60s @ 24fps
  const frames = totalFrames % 24;
  const totalSec = Math.floor(totalFrames / 24);
  const secs = totalSec % 60;
  const mins = Math.floor(totalSec / 60);
  const pad = (n) => String(n).padStart(2, '0');
  return `00:${pad(mins)}:${pad(secs)}:${pad(frames)}`;
}

function initPreloader(reducedMotion) {
  const preloader = document.getElementById('studio-preloader');
  const pctEl = document.getElementById('preloader-pct');
  if (!preloader) return false;

  const alreadyLoaded = (() => {
    try {
      return sessionStorage.getItem('ajith_studio_loaded') === '1';
    } catch {
      return false;
    }
  })();

  if (reducedMotion || alreadyLoaded) {
    preloader.remove();
    return false;
  }

  try {
    sessionStorage.setItem('ajith_studio_loaded', '1');
  } catch {
    // Ignore storage quota / privacy mode errors
  }

  const counter = { val: 0 };
  gsap.to(counter, {
    val: 100,
    duration: 0.65,
    ease: 'power2.out',
    onUpdate: () => {
      if (pctEl) pctEl.textContent = `${Math.round(counter.val)}%`;
    },
    onComplete: () => {
      gsap.to(preloader, {
        yPercent: -100,
        duration: 0.55,
        ease: 'power4.inOut',
        onComplete: () => preloader.remove(),
      });
    },
  });
  return true;
}

function initTimecodeHUD() {
  const tcText = document.getElementById('timecode-readout');
  const tcBar = document.getElementById('timecode-progress');
  if (!tcText || !tcBar) return;

  const update = () => {
    const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    const p = Math.max(0, Math.min(1, window.scrollY / max));
    tcText.textContent = formatSMPTE(p);
    tcBar.style.width = `${(p * 100).toFixed(1)}%`;
  };

  window.addEventListener('scroll', update, { passive: true });
  update();
}

function initCustomStudioCursor(reducedMotion) {
  const cursor = document.getElementById('studio-cursor');
  const cursorLabel = document.getElementById('studio-cursor-label');
  if (!cursor || !cursorLabel) return;
  if (reducedMotion || !window.matchMedia('(pointer: fine)').matches) {
    cursor.remove();
    return;
  }

  const xTo = gsap.quickTo(cursor, 'x', { duration: 0.22, ease: 'power3.out' });
  const yTo = gsap.quickTo(cursor, 'y', { duration: 0.22, ease: 'power3.out' });

  window.addEventListener('pointermove', (e) => {
    cursor.classList.remove('opacity-0');
    xTo(e.clientX);
    yTo(e.clientY);

    const target = e.target.closest('[data-cursor]');
    const label = target?.getAttribute('data-cursor') || '';
    if (label) {
      cursorLabel.textContent = label;
      cursor.classList.add('is-active');
    } else {
      cursorLabel.textContent = '';
      cursor.classList.remove('is-active');
    }
  }, { passive: true });

  document.addEventListener('pointerleave', () => {
    cursor.classList.add('opacity-0');
  });
}

export function initCosmosMotion() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const preloaderRan = initPreloader(reducedMotion);
  initTimecodeHUD();
  initCustomStudioCursor(reducedMotion);

  // 1. Lenis Smooth Scroll synced with GSAP ticker
  let lenis = null;
  if (!reducedMotion) {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }

  // Smooth anchor scrolling via Lenis
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: -72 });
      } else {
        target.scrollIntoView();
      }
    });
  });

  // 2. Full-Screen Cosmos Menu Overlay
  const menuBtn = document.getElementById('cosmos-menu-btn');
  const menuOverlay = document.getElementById('cosmos-menu-overlay');
  const menuLinks = document.querySelectorAll('.cosmos-menu-link');
  let menuOpen = false;

  const setMenuState = (open) => {
    if (!menuOverlay || !menuBtn) return;
    menuOpen = open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'CLOSE' : 'MENU';

    if (open) {
      menuOverlay.classList.remove('pointer-events-none', 'opacity-0');
      menuOverlay.classList.add('pointer-events-auto', 'opacity-100');
      if (!reducedMotion) {
        gsap.fromTo(
          menuLinks,
          { yPercent: 40, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.55, stagger: 0.06, ease: 'power3.out' }
        );
      }
      if (lenis) lenis.stop();
    } else {
      menuOverlay.classList.add('pointer-events-none', 'opacity-0');
      menuOverlay.classList.remove('pointer-events-auto', 'opacity-100');
      if (lenis) lenis.start();
    }
  };

  if (menuBtn && menuOverlay) {
    menuBtn.addEventListener('click', () => setMenuState(!menuOpen));
    menuLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuOpen) setMenuState(false);
    });
  }

  // 3. Hero masked headline reveal + ScrollTrigger reveals
  if (!reducedMotion) {
    gsap.from('.hero-reveal', {
      yPercent: 100,
      opacity: 0,
      duration: 0.85,
      stagger: 0.1,
      delay: preloaderRan ? 0.55 : 0.05,
      ease: 'power4.out',
      clearProps: 'transform,opacity',
    });

    gsap.utils.toArray('.gsap-fade-up').forEach((el) => {
      gsap.from(el, {
        y: 36,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true,
        },
      });
    });

    const marqueeTrack = document.getElementById('cosmos-marquee-track');
    if (marqueeTrack) {
      gsap.to(marqueeTrack, {
        xPercent: -50,
        repeat: -1,
        duration: 24,
        ease: 'none',
      });
    }
  }

  return { lenis };
}
