const stage = document.querySelector('[data-home-stage]');
const spotlight = stage.querySelector('.home-spotlight');
const pointerMotion = matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)');
let frame = 0;
let pointer;

stage.addEventListener('pointermove', event => {
  if (!pointerMotion.matches || event.pointerType === 'touch') return;
  pointer = event;
  if (frame) return;

  frame = requestAnimationFrame(() => {
    const bounds = stage.getBoundingClientRect();
    spotlight.style.left = (pointer.clientX - bounds.left) + 'px';
    spotlight.style.top = (pointer.clientY - bounds.top) + 'px';
    frame = 0;
  });
}, { passive: true });

function resetSpotlight() {
  cancelAnimationFrame(frame);
  frame = 0;
  spotlight.style.removeProperty('left');
  spotlight.style.removeProperty('top');
}

stage.addEventListener('pointerleave', resetSpotlight);
pointerMotion.addEventListener('change', resetSpotlight);
