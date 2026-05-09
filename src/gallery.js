import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const SLIDE_COUNT = 15;
const DUR = 1 / SLIDE_COUNT;
const SCROLL_PER_SLIDE = 150;

export function initGallery() {
  const section = document.getElementById('gallery');
  const cards = document.querySelectorAll('.gallery-card');
  const overline = document.querySelector('.gallery-overline');
  const title = document.querySelector('.gallery-title');
  const counter = document.querySelector('.gallery-counter');
  const currentEl = document.getElementById('galleryCurrent');
  if (!section || !cards.length) return;

  gsap.set(cards[0], { y: 0 });
  for (let i = 1; i < SLIDE_COUNT; i++) {
    gsap.set(cards[i], { y: '100vh' });
  }

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      pin: true,
      start: 'top top',
      end: `+=${SLIDE_COUNT * SCROLL_PER_SLIDE}vh`,
      scrub: 1.5,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const idx = Math.min(Math.floor(self.progress * SLIDE_COUNT), SLIDE_COUNT - 1);
        currentEl.textContent = String(idx + 1).padStart(2, '0');
      },
    },
  });

  for (let i = 0; i < SLIDE_COUNT - 1; i++) {
    tl.to(cards[i],   { y: '-100vh', duration: DUR, ease: 'power2.inOut' }, i * DUR);
    tl.to(cards[i+1], { y: 0,        duration: DUR, ease: 'power2.inOut' }, i * DUR);
  }

  ScrollTrigger.create({
    trigger: section,
    start: 'top bottom-=100',
    end: 'top top',
    onEnter: () => {
      gsap.to([overline, title, counter], {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power2.out',
      });
    },
  });
}
