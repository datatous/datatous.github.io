const toc = document.querySelector('[data-reading-toc]');
if (toc && matchMedia('(min-width: 1050px)').matches) toc.open = true;

function revealSection() {
  if (!location.hash) return;
  let section;
  try {
    section = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  } catch {
    return;
  }
  if (!section) return;
  const disclosure = section.closest('details');
  if (disclosure && !disclosure.open) {
    disclosure.open = true;
    section.scrollIntoView();
  }
}
addEventListener('hashchange', revealSection);
revealSection();

if (navigator.clipboard?.writeText) {
  for (const button of document.querySelectorAll('[data-copy]')) {
    button.hidden = false;
    button.addEventListener('click', async () => {
      const source = document.getElementById(button.dataset.copy);
      const text = source?.textContent || document.querySelector('link[rel="canonical"]')?.href || location.href;
      const status = button.parentElement.querySelector('[data-copy-status]');
      try {
        await navigator.clipboard.writeText(text.trim());
        status.textContent = '복사했어요.';
      } catch {
        if (source) {
          const selection = getSelection();
          const range = document.createRange();
          range.selectNodeContents(source);
          selection.removeAllRanges();
          selection.addRange(range);
        }
        status.textContent = source ? '선택한 규칙을 직접 복사해 주세요.' : '주소창에서 글 주소를 복사해 주세요.';
      }
    });
  }
}
