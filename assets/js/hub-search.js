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

async function renderSearch() {
  const version = ++searchVersion;
  const params = new URLSearchParams(location.search);
  const query = (params.get('q') || '').trim();
  const scope = ['posts', 'wiki'].includes(params.get('in')) ? params.get('in') : '';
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
      type.textContent = doc.collection === 'wiki' ? '위키' : '글';
      type.dataset.noEdit = '';
      row.append(link, type);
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
