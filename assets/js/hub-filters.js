(function () {
  'use strict';
  var buttons = Array.from(document.querySelectorAll('[data-cat]'));
  var cards = Array.from(document.querySelectorAll('#post-list [data-category]'));
  function filterPosts(cat, write) {
    if (!['ax', 'research'].includes(cat)) cat = 'all';
    cards.forEach(function (card) { card.hidden = cat !== 'all' && card.dataset.category !== cat; });
    buttons.forEach(function (button) { button.setAttribute('aria-pressed', String(button.dataset.cat === cat)); });
    var count = document.getElementById('post-count');
    if (count) count.textContent = cards.filter(function (c) { return !c.hidden; }).length + '편의 글';
    if (write) {
      var url = new URL(location.href);
      if (cat === 'all') url.searchParams.delete('cat'); else url.searchParams.set('cat', cat);
      history.pushState({}, '', url);
    }
  }
  if (buttons.length) {
    buttons[0].closest('.hub-filter').hidden = false;
    filterPosts(new URLSearchParams(location.search).get('cat'));
    buttons.forEach(function (b) { b.addEventListener('click', function () { filterPosts(b.dataset.cat, true); }); });
    addEventListener('popstate', function () { filterPosts(new URLSearchParams(location.search).get('cat')); });
  }
  var kinds = Array.from(document.querySelectorAll('[data-kind-filter]'));
  var items = Array.from(document.querySelectorAll('.kp-item[data-kind]'));
  var search = document.getElementById('research-search');
  var kind = 'all';
  function filterResearch() {
    var query = (search.value || '').trim().normalize('NFKC').toLocaleLowerCase('ko');
    items.forEach(function (item) {
      item.hidden = (kind !== 'all' && item.dataset.kind !== kind) || !item.textContent.normalize('NFKC').toLocaleLowerCase('ko').includes(query);
    });
    document.querySelectorAll('.kp-kind').forEach(function (section) {
      section.hidden = !Array.from(section.querySelectorAll('.kp-item')).some(function (item) { return !item.hidden; });
    });
    var count = items.filter(function (item) { return !item.hidden; }).length;
    document.getElementById('research-count').textContent = count ? count + '건의 자료' : '검색 결과가 없어요. 검색어를 줄이거나 전체 종류로 바꿔 보세요.';
    kinds.forEach(function (button) { button.setAttribute('aria-pressed', String(button.dataset.kindFilter === kind)); });
  }
  if (search) {
    search.closest('.catalogue-tools').hidden = false;
    kinds.forEach(function (b) { b.addEventListener('click', function () { kind = b.dataset.kindFilter; filterResearch(); }); });
    search.addEventListener('input', filterResearch);
    filterResearch();
  }
})();
