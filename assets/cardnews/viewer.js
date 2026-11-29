(function () {
  'use strict';
  var deck = document.getElementById('deck');
  var cards = Array.from(deck.children), total = cards.length;
  var prev = document.getElementById('prev'), next = document.getElementById('next');
  var dots = document.getElementById('dots'), index = 0, lockUntil = 0, timer = null;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function render(i) {
    index = Math.max(0, Math.min(total - 1, i));
    document.getElementById('counter').textContent = (index + 1) + ' / ' + total;
    prev.disabled = index === 0;
    next.disabled = index === total - 1;
    Array.from(dots.children).forEach(function (b, k) { b.setAttribute('aria-current', String(k === index)); });
    cards.forEach(function (card, k) {
      card.querySelectorAll('video').forEach(function (v) {
        if (k !== index || reduced.matches) v.pause(); else v.play().catch(function () {});
      });
    });
  }
  function go(i) {
    var target = Math.max(0, Math.min(total - 1, i));
    var dist = Math.abs(target - index);
    lockUntil = Date.now() + 650;
    render(target);
    deck.scrollTo({ left: target * deck.clientWidth, behavior: (reduced.matches || dist > 2) ? 'instant' : 'smooth' });
  }
  cards.forEach(function (card, i) {
    card.setAttribute('role', 'group'); card.setAttribute('aria-label', (i + 1) + ' / ' + total);
    var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', (i + 1) + '번 카드 보기');
    b.addEventListener('click', function () { go(i); }); dots.appendChild(b);
  });
  prev.addEventListener('click', function () { go(index - 1); });
  next.addEventListener('click', function () { go(index + 1); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(index + (e.key === 'ArrowRight' ? 1 : -1)); }
  });
  deck.addEventListener('scroll', function () {
    if (Date.now() < lockUntil) return;
    clearTimeout(timer);
    timer = setTimeout(function () {
      render(Math.round(deck.scrollLeft / (deck.clientWidth || 1)));
    }, 80);
  }, { passive: true });
  addEventListener('resize', function () {
    lockUntil = Date.now() + 200;
    deck.scrollTo({ left: index * deck.clientWidth, behavior: 'auto' });
  });
  render(0);
})();
