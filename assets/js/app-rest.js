// "20초 쉬어 보기": the name fades and the still sea starts to move, right where it stands.
(() => {
  const hero = document.querySelector('.app-hero');
  const button = hero.querySelector('button.app-rest');
  const video = hero.querySelector('video');
  const copy = hero.querySelector('.app-hero-copy');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const LENGTH = 20000;
  let timer = 0;

  function end() {
    if (!timer) return;
    clearTimeout(timer);
    timer = 0;
    hero.classList.remove('is-resting', 'is-playing');
    copy.inert = false;
    button.setAttribute('aria-label', button.dataset.label);
    // Pause after the fade back to the still picture.
    setTimeout(() => { if (!timer) video.pause(); }, 900);
  }
  function start() {
    timer = setTimeout(end, LENGTH);
    hero.classList.add('is-resting');
    copy.inert = true;
    button.setAttribute('aria-label', '휴식 끝내기');
    if (still.matches) return;
    if (!video.src) video.src = video.dataset.srcVideo;
    video.currentTime = 0;
    // If the video cannot play, the still sea stays and the break goes on.
    video.play().catch(() => {});
  }
  video.addEventListener('playing', () => { if (timer) hero.classList.add('is-playing'); });
  button.addEventListener('click', () => timer ? end() : start());
  addEventListener('keydown', e => { if (e.key === 'Escape') end(); });
  new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) end(); }).observe(hero);
  button.hidden = false;
})();

// Other clips show one quiet play button first; the browser's controls come back once it plays.
document.querySelectorAll('.app-shot video').forEach(video => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'app-play';
  button.setAttribute('aria-label', video.getAttribute('aria-label') + ' 재생');
  button.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28"/><path d="M27 23.5L41 32L27 40.5Z"/></svg>';
  button.addEventListener('click', () => { button.remove(); video.controls = true; video.focus(); video.play(); });
  video.controls = false;
  video.after(button);
});
