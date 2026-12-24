const searchForm = document.querySelector('#hub-search-form');
const searchInput = searchForm.elements.q;
const scopeInput = searchForm.elements.in;
const searchStatus = document.querySelector('#hub-search-status');
const searchResults = document.querySelector('#hub-search-results');
let indexRequest;
let searchVersion = 0;

function normalizeSearch(text) {
  return text.normalize('NFKC').toLocaleLowerCase('ko');
}

// Short excerpt around the first hit, built from text nodes so page content is never parsed as HTML.
function snippet(doc, words) {
  const text = doc.text;
  const lower = text.toLocaleLowerCase('ko');
  const hits = words.map(word => lower.indexOf(word)).filter(at => at >= 0);
  const start = Math.max(0, (hits.length ? Math.min(...hits) : 0) - 30);
  const cut = text.slice(start, start + 120);
  const line = document.createElement('p');
  line.dataset.src = doc.path;
  if (start) line.append('…');
  const lowerCut = cut.toLocaleLowerCase('ko');
  let at = 0;
  while (at < cut.length) {
    const next = words.map(word => ({ word, i: lowerCut.indexOf(word, at) })).filter(hit => hit.i >= 0).sort((a, b) => a.i - b.i)[0];
    if (!next) break;
    const mark = document.createElement('mark');
    mark.textContent = cut.slice(next.i, next.i + next.word.length);
    line.append(cut.slice(at, next.i), mark);
    at = next.i + next.word.length;
  }
  line.append(cut.slice(at), start + 120 < text.length ? '…' : '');
  return line;
}

async function renderSearch() {
  const version = ++searchVersion;
  const params = new URLSearchParams(location.search);
  const query = (params.get('q') || '').trim();
  const scope = ['posts', 'wiki', 'apps'].includes(params.get('in')) ? params.get('in') : '';
  searchInput.value = query;
  scopeInput.value = scope;
  searchResults.replaceChildren();
  searchStatus.textContent = '';
  if (!query) return;

  searchStatus.textContent = '검색 중…';
  try {
    indexRequest ||= fetch(searchForm.dataset.index).then(response => {
      if (!response.ok) throw new Error('Search index unavailable');
      return response.json();
    });
    const documents = await indexRequest;
    if (version !== searchVersion) return;

    const words = normalizeSearch(query).split(/\s+/);
    const matches = documents.filter(doc => {
      if (scope && doc.collection !== scope) return false;
      const text = normalizeSearch([doc.title, doc.text, doc.tags].join(' '));
      return words.every(word => text.includes(word));
    });

    searchStatus.textContent = matches.length
      ? matches.length + '건을 찾았어요.'
      : '검색 결과가 없어요. 검색어를 줄이거나 검색 범위를 바꿔 보세요.';
    for (const doc of matches) {
      const row = document.createElement('li');
      const link = document.createElement('a');
      const type = document.createElement('span');
      link.href = doc.url;
      link.dataset.src = doc.path;
      link.textContent = doc.title;
      type.textContent = { wiki: '위키', apps: '앱' }[doc.collection] || '글';
      type.dataset.noEdit = '';
      row.append(link, type, snippet(doc, words));
      searchResults.append(row);
    }
  } catch {
    indexRequest = undefined;
    if (version === searchVersion) searchStatus.textContent = '검색을 불러오지 못했어요. 잠시 뒤 다시 검색해 주세요.';
  }
}

searchForm.addEventListener('submit', event => {
  event.preventDefault();
  const url = new URL(location.href);
  url.search = new URLSearchParams(new FormData(searchForm));
  if (!scopeInput.value) url.searchParams.delete('in');
  if (url.href !== location.href) history.pushState(null, '', url);
  renderSearch();
});
addEventListener('popstate', renderSearch);
renderSearch();
