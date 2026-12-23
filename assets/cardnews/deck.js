(function () {
  'use strict';
  var deck = document.getElementById('deck'), cards = Array.from(deck.children), total = cards.length;
  var prev = document.getElementById('prev'), next = document.getElementById('next');
  var counter = document.getElementById('counter'), progress = document.getElementById('progress');
  var reduced = matchMedia('(prefers-reduced-motion: reduce)'), index = -1, timer = 0;
  document.documentElement.classList.add('js');

  function show(i) {
    i = Math.max(0, Math.min(total - 1, i));
    if (i === index) return;
    index = i;
    counter.textContent = (i + 1) + ' / ' + total;
    progress.style.transform = 'scaleX(' + (i + 1) / total + ')';
    prev.disabled = i === 0;
    next.disabled = i === total - 1;
    cards.forEach(function (card, k) {
      card.inert = k !== i;
      card.querySelectorAll('video').forEach(function (v) {
        if (k !== i || reduced.matches) v.pause(); else v.play().catch(function () {});
      });
    });
    cards[i].classList.add('seen');
  }
  function go(i) {
    i = Math.max(0, Math.min(total - 1, i));
    show(i);
    deck.scrollTo({ left: i * deck.clientWidth, behavior: reduced.matches ? 'auto' : 'smooth' });
  }
  prev.addEventListener('click', function () { go(index - 1); });
  next.addEventListener('click', function () { go(index + 1); });
  document.addEventListener('keydown', function (e) {
    var step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (step) { e.preventDefault(); go(index + step); }
  });
  // Settle on the card the reader stopped at; a swipe and a button press end the same way.
  deck.addEventListener('scroll', function () {
    clearTimeout(timer);
    timer = setTimeout(function () { show(Math.round(deck.scrollLeft / (deck.clientWidth || 1))); }, 90);
  }, { passive: true });
  addEventListener('resize', function () { deck.scrollTo({ left: index * deck.clientWidth, behavior: 'auto' }); });
  show(0);
})();
