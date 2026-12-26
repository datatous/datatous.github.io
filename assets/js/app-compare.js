// Drag to compare. The first time it comes into view the line sweeps across once, so both results are seen without touching it.
document.querySelectorAll('.compare').forEach(box => {
  const range = box.querySelector('input');
  const home = matchMedia('(max-width: 640px)').matches ? 53 : 50;
  let frame = 0, touched = false;
  const set = value => { range.value = value; box.style.setProperty('--cut', value + '%'); };
  const stop = () => { touched = true; cancelAnimationFrame(frame); };
  set(home);
  range.addEventListener('input', () => { stop(); box.style.setProperty('--cut', range.value + '%'); });
  range.addEventListener('pointerdown', stop);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ease = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
  new IntersectionObserver(([entry], watch) => {
    if (!entry.isIntersecting) return;
    watch.disconnect();
    if (touched) return;
    const start = performance.now(), LENGTH = 2200;
    frame = requestAnimationFrame(function step(now) {
      const t = Math.min(1, Math.max(0, (now - start) / LENGTH));
      set(t < .55 ? 100 - 96 * ease(t / .55) : 4 + (home - 4) * ease((t - .55) / .45));
      if (t < 1) frame = requestAnimationFrame(step);
    });
  }, { threshold: .6 }).observe(box);
});
