import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initHero, initSectionReveal } from './hero';
import { initGallery } from './gallery';
import './style.css';

gsap.registerPlugin(ScrollTrigger);

const isDesktop = window.innerWidth >= 1024;

if (isDesktop) {
  init();
} else {
  initMobileNav();
  initMobileGallery();
}

function initMobileNav() {
  const hamburger = document.getElementById('heroHamburger');
  const overlay = document.getElementById('heroMobileNav');
  const closeBtn = document.getElementById('heroMobileClose');
  const links = document.querySelectorAll('.hero-mobile-link');
  if (!hamburger || !overlay || !closeBtn) return;

  hamburger.addEventListener('click', function () { overlay.classList.add('is-open'); });
  closeBtn.addEventListener('click', function () { overlay.classList.remove('is-open'); });
  links.forEach(function (link) {
    link.addEventListener('click', function () { overlay.classList.remove('is-open'); });
  });
}

function initMobileGallery() {
  const track = document.getElementById('galleryTrack');
  const slides = document.querySelectorAll('.gallery-slide');
  const prev = document.querySelector('.gallery-prev');
  const next = document.querySelector('.gallery-next');
  const currentEl = document.getElementById('galleryCurrent');
  const total = slides.length;
  let index = 0;

  if (!track || !slides.length || !prev || !next) return;

  currentEl.textContent = '01';

  function goTo(i) {
    if (i < 0 || i >= total) return;
    index = i;
    track.style.transform = 'translateX(-' + (index * 100) + '%)';
    currentEl.textContent = String(index + 1).padStart(2, '0');
  }

  prev.addEventListener('click', function () { goTo(index - 1); });
  next.addEventListener('click', function () { goTo(index + 1); });
}

function init() {
  const lenis = new Lenis({
    duration: 1.5,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    smoothWheel: true,
    wheelMultiplier: 0.5,
    touchMultiplier: 1.5,
  });

  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });

  initHero();

  const deferred = () => {
    initGallery();
    initSectionReveal();
  };

  if ('requestIdleCallback' in window) {
    requestIdleCallback(deferred, { timeout: 1500 });
  } else {
    setTimeout(deferred, 500);
  }

  ScrollTrigger.batch('[data-section]', {
    onEnter: (batch) =>
      batch.forEach((section) => section.classList.add('is-visible')),
  });

  window.addEventListener('beforeunload', () => {
    lenis.destroy();
  });
}
