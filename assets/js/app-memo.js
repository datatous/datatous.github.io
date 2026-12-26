// Click anywhere on the first screen to leave a memo. Memos live in this page only: no storage, no requests.
(() => {
  const scene = document.querySelector('.memo-scene');
  const foot = scene.querySelector('.memo-foot');
  const add = scene.querySelector('.memo-add');
  const status = scene.querySelector('[role=status]');
  const MAX = 5;
  const SPOTS = [[.62, .3], [.8, .52], [.56, .74], [.86, .24]];

  const memos = () => [...scene.querySelectorAll('.memo')];
  function number() {
    memos().forEach((memo, i) => {
      memo.querySelector('.memo-pin').textContent = i + 1;
      memo.querySelector('input')?.setAttribute('aria-label', i + 1 + '번 메모');
    });
    add.disabled = memos().length >= MAX;
  }
  function place(x, y) {
    if (memos().length >= MAX) { status.textContent = '메모는 다섯 개까지 찍어 볼 수 있어요.'; return; }
    const memo = document.createElement('div');
    memo.className = 'memo';
    memo.style.left = x * 100 + '%';
    memo.style.top = y * 100 + '%';
    memo.classList.toggle('memo--left', scene.clientWidth * (1 - x) < 260);
    memo.innerHTML = '<button type="button" class="memo-pin" aria-label="메모 고치기"></button><input class="memo-text" type="text" maxlength="40" placeholder="어떻게 고칠까요?" autocomplete="off">';
    const input = memo.querySelector('input');
    input.addEventListener('keydown', e => {
      if (e.isComposing) return;
      if (e.key === 'Enter') { e.preventDefault(); input.blur(); // without this the same Enter presses the button focused next
        add.focus({ preventScroll: true }); }
      if (e.key === 'Escape') { input.value = ''; input.blur(); }
    });
    // An empty memo leaves nothing behind.
    input.addEventListener('blur', () => { if (!input.value.trim()) { memo.remove(); number(); } });
    memo.querySelector('button').addEventListener('click', () => input.focus());
    foot.before(memo);
    number();
    input.focus({ preventScroll: true });
  }
  let writing = false;
  scene.addEventListener('pointerdown', () => { writing = document.activeElement?.matches?.('.memo input') ?? false; });
  scene.addEventListener('click', e => {
    if (e.target.closest('a, button, input, .memo, .memo-foot')) return;
    if (String(getSelection())) return;
    if (writing) { writing = false; return; } // this click only finished the memo being written
    const box = scene.getBoundingClientRect();
    place((e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height);
  });
  add.addEventListener('click', () => { const [x, y] = SPOTS[memos().length - 1]; place(x, y); });
  foot.hidden = false;
  scene.classList.add('is-ready');
})();
