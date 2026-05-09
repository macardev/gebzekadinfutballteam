import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function splitToLetters(element) {
  const text = element.textContent;
  element.textContent = '';
  const chars = [];

  for (const char of text) {
    const span = document.createElement('span');
    span.textContent = char === ' ' ? '\u00A0' : char;
    chars.push(span);
    element.appendChild(span);
  }

  return chars;
}

function setInitialState(elements, config) {
  elements.forEach((el) => {
    Object.assign(el.style, config);
  });
}

const SPRITE_COLS = 2;
const SPRITE_ROWS = 71;
const TOTAL_FRAMES = 141;
const SPRITE_W = 2732;
const SPRITE_H = 54528;
const FRAME_W = 1366;
const FRAME_H = 768;

function initVideoScrub() {
  const sprite = document.getElementById('heroSprite');
  const hero = document.getElementById('hero');
  if (!sprite || !hero) return;

  let currentIndex = -1;
  let dims = null;

  function calcDims() {
    const rect = hero.getBoundingClientRect();
    const scale = Math.max(rect.width / FRAME_W, rect.height / FRAME_H);
    dims = {
      bgW: SPRITE_W * scale,
      bgH: SPRITE_H * scale,
      fW: FRAME_W * scale,
      fH: FRAME_H * scale,
    };
  }

  function updateFrame(progress) {
    const frameIndex = Math.min(
      Math.floor(progress * TOTAL_FRAMES),
      TOTAL_FRAMES - 1
    );
    if (frameIndex === currentIndex && dims) return;
    currentIndex = frameIndex;

    calcDims();
    const col = frameIndex % SPRITE_COLS;
    const row = Math.floor(frameIndex / SPRITE_COLS);

    sprite.style.backgroundSize = `${dims.bgW}px ${dims.bgH}px`;
    sprite.style.backgroundPosition = `${-col * dims.fW}px ${-row * dims.fH}px`;
  }

  ScrollTrigger.create({
    trigger: hero,
    start: 'top top',
    end: '+=1200vh',
    scrub: 1.8,
    onUpdate: (self) => {
      updateFrame(self.progress);
    },
  });

  updateFrame(0);

  window.addEventListener('resize', () => {
    dims = null;
    currentIndex = -1;
  });
}

export function initHero() {
  const titleLines = document.querySelectorAll('.hero-title-line');
  const desc = document.getElementById('heroDesc');
  const navLinks = document.querySelectorAll('.hero-nav-link');
  const logo = document.getElementById('heroLogo');
  const scrollIndicator = document.querySelector('.scroll-indicator');
  const hero = document.getElementById('hero');

  if (!titleLines.length || !desc || !navLinks.length || !logo || !hero) return null;

  initVideoScrub();

  const titleLetters = [];
  titleLines.forEach((line) => {
    const chars = splitToLetters(line);
    setInitialState(chars, {
      opacity: '0',
      transform: 'translateY(70px) rotateX(60deg)',
    });
    titleLetters.push(...chars);
  });

  const descLetters = splitToLetters(desc);
  setInitialState(descLetters, {
    opacity: '0',
    transform: 'translateY(50px) rotateX(40deg)',
  });

  const navLetters = [];
  navLinks.forEach((link) => {
    const chars = splitToLetters(link);
    setInitialState(chars, {
      opacity: '0',
      transform: 'translateY(35px)',
    });
    navLetters.push(...chars);
  });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: hero,
      pin: true,
      start: 'top top',
      end: '+=1200vh',
      scrub: 1.8,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });

  tl.fromTo(
    logo,
    { opacity: 0, y: -80, scale: 0.6 },
    {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 0.08,
      ease: 'back.out(1.7)',
    }
  );

  tl.to(
    titleLetters,
    {
      opacity: 1,
      y: 0,
      rotateX: 0,
      duration: 0.28,
      stagger: 0.018,
      ease: 'power2.out',
    },
    0.08
  );

  tl.to(
    descLetters,
    {
      opacity: 1,
      y: 0,
      rotateX: 0,
      duration: 0.22,
      stagger: 0.008,
      ease: 'power2.out',
    },
    0.36
  );

  tl.to(
    navLetters,
    {
      opacity: 1,
      y: 0,
      duration: 0.2,
      stagger: 0.02,
      ease: 'power2.out',
    },
    0.58
  );

  gsap.to(scrollIndicator, {
    opacity: 1,
    duration: 0.06,
    ease: 'none',
    scrollTrigger: {
      trigger: hero,
      start: 'top top',
      end: '+=100vh',
      scrub: 1,
    },
  });

  gsap.to(scrollIndicator, {
    opacity: 0,
    duration: 0.06,
    ease: 'none',
    scrollTrigger: {
      trigger: hero,
      start: '+=900vh',
      end: '+=1050vh',
      scrub: 1,
    },
  });

  gsap.to('.hero-bg', {
    scale: 1.2,
    ease: 'none',
    scrollTrigger: {
      trigger: hero,
      start: 'top top',
      end: 'bottom top',
      scrub: 1,
    },
  });

  return tl;
}

export function initSectionReveal() {
  const sections = document.querySelectorAll('[data-section]');

  sections.forEach((section) => {
    const title = section.querySelector('.section-title');
    const text = section.querySelector('.section-text');
    const number = section.querySelector('.section-number');
    const bar = section.querySelector('.section-bar');
    const elements = [number, title, text].filter(Boolean);

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top 75%',
        end: 'top 25%',
        scrub: 1,
      },
    });

    if (bar) {
      tl.to(bar, { height: '100%', ease: 'power2.out' }, 0);
    }

    if (elements.length) {
      tl.fromTo(elements, { opacity: 0, y: 40 }, { opacity: 1, y: 0, ease: 'power2.out' }, 0);
    }
  });
}
