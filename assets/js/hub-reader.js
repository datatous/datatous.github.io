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

// Mark the section being read in the table of contents.
const tocLinks = new Map();
for (const link of toc?.querySelectorAll('a[href^="#"]') ?? []) {
  const heading = document.getElementById(decodeURIComponent(link.hash.slice(1)));
  if (heading) tocLinks.set(heading, link);
}
if (tocLinks.size) {
  const headings = [...tocLinks.keys()];
  let queued = false;
  const markSection = () => {
    queued = false;
    const current = headings.filter(heading => heading.getBoundingClientRect().top < innerHeight * .3).pop();
    for (const [heading, link] of tocLinks) {
      if (heading === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  };
  addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(markSection);
  }, { passive: true });
  markSection();
}

// Code that scrolls sideways must be reachable without a mouse.
for (const code of document.querySelectorAll('.reading-body pre')) {
  if (code.scrollWidth > code.clientWidth) code.tabIndex = 0;
}

if (navigator.clipboard?.writeText) {
  document.querySelectorAll('.reading-body div.highlighter-rouge:not(.language-mermaid)').forEach((block, i) => {
    const code = block.querySelector('pre code') || block.querySelector('pre');
    if (!code) return;
    code.id ||= 'code-' + (i + 1);
    const bar = document.createElement('div');
    bar.className = 'code-actions';
    bar.dataset.noEdit = '';
    bar.innerHTML = '<span role="status" data-copy-status></span><button type="button">복사</button>';
    bar.lastChild.dataset.copy = code.id;
    block.prepend(bar);
  });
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
        status.textContent = source ? '선택한 내용을 직접 복사해 주세요.' : '주소창에서 글 주소를 복사해 주세요.';
      }
    });
  }
}
