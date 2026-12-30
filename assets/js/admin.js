/* ============================================================
   datatous — 관리자 인라인 편집 모드 (admin.js)

   무엇을 하나:
   - 로컬 미리보기 또는 인증된 Netlify 미리보기에서만 활성화.
   - Ctrl+Shift+E 또는 상단 배너로 관리자 모드 ON/OFF.
   - ON 이면 화면의 텍스트 요소를 클릭해 그 자리에서 바로 수정.
   - 로컬에서는 파일을 저장하고, 인증된 원격 미리보기에서는 비공개 초안으로 저장한다.

   저장이 되려면 헬퍼 서버가 떠 있어야 한다:
     python tools/admin_edit_server.py
   ============================================================ */
(function () {
  'use strict';

  // ---- 로컬 미리보기 또는 인증된 원격 프록시에서만 활성화 -----------------
  var LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  var REMOTE = window.AXHUB_ADMIN_REMOTE === true;
  var FORCED = /[?&]admin=1\b/.test(location.search);
  if (!LOCAL && !REMOTE) return;
  // Inside the admin console the console owns the save button, change list and mode switch.
  var EMBEDDED = REMOTE && window.parent !== window;

  // Visitors never edit, so only an active editor pays for its stylesheet.
  var sheet = document.createElement('link');
  sheet.rel = 'stylesheet';
  sheet.href = '/assets/css/admin.css';
  document.head.appendChild(sheet);

  var HELPER = LOCAL ? (localStorage.getItem('datatous_admin_helper') || 'http://localhost:4001') : '';
  var STATE_KEY = 'datatous_admin_on';
  var remoteLoadError = '';

  // 아예 건드리지 않을 요소
  var SKIP = {
    SCRIPT:1, STYLE:1, PRE:1, CODE:1, TIME:1, TEXTAREA:1, INPUT:1, SELECT:1, OPTION:1,
    IMG:1, SVG:1, CANVAS:1, VIDEO:1, AUDIO:1, IFRAME:1, NOSCRIPT:1
  };

  var editables = [];   // 편집 대상 요소 목록
  var built = false;
  var saveErrors = new WeakMap();   // 저장에 실패한 요소 → 사유

  // ---- 소스 경로 결정 ------------------------------------------------------
  // 각 요소는 data-src(명시) → 가장 가까운 조상의 data-src → 페이지 meta 순으로
  // 자신이 속한 원본 파일을 안다.
  function pageSource() {
    var m = document.querySelector('meta[name="gh-source"]');
    return m && m.content ? m.content : null;
  }
  function sourceFor(el) {
    var cur = el;
    while (cur && cur.nodeType === 1) {
      if (cur.dataset && cur.dataset.src) return cur.dataset.src;
      cur = cur.parentElement;
    }
    return pageSource();
  }

  // ---- 편집 대상 수집 ------------------------------------------------------
  function normText(s) {
    return (s == null ? '' : String(s)).replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
  }

  function isTextLeaf(el) {
    if (SKIP[el.tagName]) return false;
    if (el.closest && el.closest('#admin-bar, #admin-panel')) return false;
    if (el.closest && el.closest('[data-no-edit], [aria-hidden="true"], .skip-link, [data-reading-toc] nav')) return false;
    if (!normText(el.textContent)) return false;
    // 인라인 서식이 있는 문구는 원본 Markdown과 안전하게 대조할 수 없어 제외한다.
    return el.children.length === 0;
  }

  function collect() {
    var set = [];
    var seen = new Set();

    // 1) 명시적으로 표시된 요소 (홈 레이아웃 등): data-edit 속성
    document.querySelectorAll('[data-edit]').forEach(function (el) {
      if (!seen.has(el) && !el.children.length && normText(el.textContent)) { set.push(el); seen.add(el); }
    });

    // 화면 전체의 텍스트 리프를 찾고, 편집할 수 없는 생성 값은 data-no-edit로 제외한다.
    document.querySelectorAll('body *').forEach(function (el) {
      if (isTextLeaf(el)) pushLeaf(el);
    });

    function pushLeaf(el) {
      if (seen.has(el)) return;
      // 이미 편집 대상으로 잡힌 조상이 있으면 건너뜀 (중첩 방지)
      for (var a = el.parentElement; a; a = a.parentElement) {
        if (seen.has(a)) return;
      }
      set.push(el); seen.add(el);
    }

    // 위키 본문은 외부에서 동기화되어 덮어쓰이므로 편집 대상이 아니다.
    return set.filter(function (el) {
      var src = sourceFor(el);
      return src && src.indexOf('_wiki/') !== 0;
    });
  }

  // ---- 편집 활성/비활성 ----------------------------------------------------
  function enableEl(el) {
    el.setAttribute('data-admin-edit', '');
    el.setAttribute('contenteditable', 'true');
    el.setAttribute('spellcheck', 'false');
    if (el.dataset.orig === undefined) el.dataset.orig = normText(el.textContent);
    markDirty(el);
    el.addEventListener('input', onInput);
    el.addEventListener('keydown', onKeydown);
    el.addEventListener('paste', onPaste);
    el.addEventListener('click', onClick);
  }
  function markDirty(el) {
    el.toggleAttribute('data-admin-dirty', normText(el.textContent) !== el.dataset.orig);
  }
  function disableEl(el) {
    el.removeAttribute('data-admin-edit');
    el.removeAttribute('data-admin-dirty');
    el.removeAttribute('contenteditable');
    el.removeEventListener('input', onInput);
    el.removeEventListener('keydown', onKeydown);
    el.removeEventListener('paste', onPaste);
    el.removeEventListener('click', onClick);
  }

  function onInput(e) {
    var el = e.currentTarget;
    saveErrors.delete(el);
    markDirty(el);
    renderPanel();
    if (remoteLoadError) setStatus(remoteLoadError, 'err');
  }
  function onClick(e) {
    if (e.currentTarget.closest && e.currentTarget.closest('a, button')) e.preventDefault();
    e.stopPropagation();
  }
  function onKeydown(e) {
    // Enter 는 줄바꿈 대신 편집 종료 (텍스트 한 줄 편집 UX)
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.currentTarget.blur(); }
    if (e.key === 'Escape') {
      e.preventDefault();
      var el = e.currentTarget;
      el.textContent = el.dataset.orig;
      el.removeAttribute('data-admin-dirty');
      el.blur(); renderPanel();
    }
  }
  function onPaste(e) {
    // 서식 없는 평문만 붙여넣기
    e.preventDefault();
    var t = (e.clipboardData || window.clipboardData).getData('text/plain');
    document.execCommand('insertText', false, t.replace(/\s*\n\s*/g, ' '));
  }

  // ---- 변경분 모으기 -------------------------------------------------------
  function pendingEdits() {
    var out = [];
    editables.forEach(function (el) {
      var now = normText(el.textContent);
      if (el.dataset.orig !== undefined && now !== el.dataset.orig) {
        var src = sourceFor(el);
        var occurrenceIndex = 0;
        var occurrenceCount = 0;
        var sourceOriginal = REMOTE ? el.dataset.baseOrig : el.dataset.orig;
        for (var i = 0; i < editables.length; i++) {
          var earlier = editables[i];
          var earlierOriginal = REMOTE ? earlier.dataset.baseOrig : earlier.dataset.orig;
          if (sourceFor(earlier) === src && earlierOriginal === sourceOriginal) {
            if (earlier === el) occurrenceIndex = occurrenceCount;
            occurrenceCount++;
          }
        }
        out.push({
          el: el,
          src: src,
          original: REMOTE ? el.dataset.baseOrig : el.dataset.orig,
          updated: now,
          occurrence_index: REMOTE
            ? Number(el.dataset.baseOccurrence)
            : occurrenceIndex,
          occurrence_count: occurrenceCount
        });
      }
    });
    return out;
  }

  // ---- 저장 패널 -----------------------------------------------------------
  var panel;
  function notifyConsole(message) {
    if (EMBEDDED) window.parent.postMessage(message, window.location.origin);
  }
  function notifyPending(edits) {
    notifyConsole({ type: 'axhub-pending', edits: edits.map(function (ed) {
      return { src: ed.src, original: ed.el.dataset.orig, updated: ed.updated, error: saveErrors.get(ed.el) || '' };
    }) });
  }
  function renderPanel() {
    if (!panel) return;
    var edits = pendingEdits();
    notifyPending(edits);
    var body = panel.querySelector('.ap-body');
    var count = panel.querySelector('.ap-count');
    var saveBtn = panel.querySelector('.ap-save');
    count.textContent = edits.length;
    saveBtn.disabled = edits.length === 0;
    if (!edits.length) {
      body.innerHTML = '<div class="ap-empty">수정한 텍스트가 여기 모입니다.<br>클릭해서 고쳐보세요.</div>';
      return;
    }
    body.innerHTML = '';
    edits.forEach(function (ed) {
      var d = document.createElement('div');
      d.className = 'ap-item';
      d.innerHTML =
        '<div class="src">' + esc(ed.src) + '</div>' +
        '<div class="old">' + esc(ed.original) + '</div>' +
        '<div class="new">' + esc(ed.updated) + '</div>';
      body.appendChild(d);
    });
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function setStatus(msg, kind) {
    var s = panel.querySelector('.ap-status');
    s.textContent = msg || '';
    s.className = 'ap-status' + (kind ? ' ' + kind : '');
  }

  function save() {
    var edits = pendingEdits();
    if (!edits.length) return;
    var payload = { edits: edits.map(function (e) {
      return {
        src: e.src,
        original: e.original,
        updated: e.updated,
        occurrence_index: e.occurrence_index,
        occurrence_count: e.occurrence_count
      };
    }) };
    var saveBtn = panel.querySelector('.ap-save');
    saveBtn.disabled = true;
    setStatus('저장 중…');
    var helperUrl;
    if (REMOTE) {
      helperUrl = '/api/save';
    } else {
      try {
        var helper = new URL(HELPER);
        if (helper.protocol !== 'http:' || !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(helper.hostname) ||
            helper.username || helper.password || (helper.pathname !== '/' && helper.pathname !== '')) {
          throw new Error('저장 주소는 로컬 주소만 사용할 수 있어요.');
        }
        helperUrl = helper.origin + '/save';
      } catch (e) {
        setStatus('저장하지 못했어요. ' + e.message, 'err');
        renderPanel();
        return;
      }
    }
    fetch(helperUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: REMOTE ? 'same-origin' : 'omit',
      body: JSON.stringify(payload)
    })
      .then(function (response) {
        return response.json().then(function (body) {
          if (!response.ok) throw Object.assign(new Error(body.error || '저장 요청이 거부됐어요.'), { status: response.status });
          if (!Array.isArray(body.results) || body.results.length !== edits.length) {
            throw new Error('저장 결과를 확인할 수 없어요. 원본 파일을 직접 확인해 주세요.');
          }
          return body;
        });
      })
      .then(function (res) {
        var results = res.results;
        var ok = 0, err = 0;
        results.forEach(function (rr, i) {
          var ed = edits[i];
          if (!ed) return;
          if (rr.ok) {
            ok++;
            ed.el.dataset.orig = ed.updated;
            saveErrors.delete(ed.el);
            markDirty(ed.el);
          } else {
            err++;
            saveErrors.set(ed.el, rr.message || '저장하지 못했어요.');
            ed.el.setAttribute('data-admin-dirty', '');
          }
        });
        renderResults(edits, results);
        notifyPending(pendingEdits());
        notifyConsole({ type: 'axhub-saved', saved: ok, failed: err });
        if (err === 0) setStatus(REMOTE ? '비공개 초안에 ' + ok + '건 저장했어요. 배포 전까지 공개되지 않아요.' : '✅ ' + ok + '건 저장 완료 — git으로 커밋하세요.', 'ok');
        else setStatus('일부 저장 실패: ' + ok + '건 성공 · ' + err + '건 실패 (아래 참고)', 'err');
      })
      .catch(function (e) {
        setStatus('저장하지 못했어요. ' + e.message + (REMOTE ? '' : ' 저장 서버가 켜져 있는지도 확인해 주세요.'), 'err');
        renderPanel();
        notifyConsole({ type: 'axhub-save-failed', error: e.message, status: e.status || 0 });
      });
  }

  function renderResults(edits, results) {
    var body = panel.querySelector('.ap-body');
    body.innerHTML = '';
    edits.forEach(function (ed, i) {
      var rr = results[i] || { ok: false, message: '응답 없음' };
      var d = document.createElement('div');
      d.className = 'ap-item ' + (rr.ok ? 'ok' : 'err');
      d.innerHTML =
        '<div class="src">' + (rr.ok ? '✅ ' : '⚠️ ') + esc(ed.src) + '</div>' +
        '<div class="old">' + esc(ed.original) + '</div>' +
        '<div class="new">' + esc(ed.updated) + '</div>' +
        (rr.ok ? '' : '<div class="msg">' + esc(rr.message || '실패') + '</div>');
      body.appendChild(d);
    });
    var pending = pendingEdits().length;
    panel.querySelector('.ap-count').textContent = pending;
    panel.querySelector('.ap-save').disabled = pending === 0;
  }

  // ---- UI 만들기 -----------------------------------------------------------
  function buildUI() {
    if (built) return;
    built = true;

    var bar = document.createElement('div');
    bar.id = 'admin-bar';
    bar.innerHTML =
      '<span class="ab-title">✏️ 관리자 편집 모드</span>' +
      '<span class="ab-hint">텍스트를 클릭해 수정 · Enter 확정 · Esc 취소</span>' +
      '<span class="ab-spacer"></span>' +
      '<button class="ab-off">모드 끄기 (Ctrl+Shift+E)</button>';
    document.body.appendChild(bar);
    bar.querySelector('.ab-off').addEventListener('click', function () { toggle(false); });

    panel = document.createElement('div');
    panel.id = 'admin-panel';
    panel.innerHTML =
      '<div class="ap-head"><b>변경분</b><span class="ap-count">0</span></div>' +
      '<div class="ap-body"></div>' +
      '<div class="ap-status"></div>' +
      '<div class="ap-foot">' +
      '<button class="ap-reset" title="모든 수정 되돌리기">되돌리기</button>' +
      '<button class="ap-save" disabled>' + (REMOTE ? '초안 저장' : '저장') + '</button>' +
      '</div>';
    document.body.appendChild(panel);
    panel.querySelector('.ap-save').addEventListener('click', save);
    panel.querySelector('.ap-reset').addEventListener('click', resetAll);
  }

  function resetAll() {
    editables.forEach(function (el) {
      if (el.dataset.orig !== undefined) el.textContent = el.dataset.orig;
      el.removeAttribute('data-admin-dirty');
      saveErrors.delete(el);
    });
    setStatus('');
    renderPanel();
  }

  // ---- 모드 토글 -----------------------------------------------------------
  function toggle(on) {
    if (on === undefined) on = !document.documentElement.classList.contains('admin-on');
    if (!on && !EMBEDDED && pendingEdits().length && !window.confirm('저장하지 않은 수정이 있어요. 편집 모드를 끌까요?')) return;
    if (on) {
      buildUI();
      if (!editables.length) editables = collect();
      editables.forEach(enableEl);
      document.documentElement.classList.add('admin-on');
      renderPanel();
      localStorage.setItem(STATE_KEY, '1');
      console.log('[datatous admin] 편집 대상', editables.length, '개 활성화');
    } else {
      editables.forEach(disableEl);
      document.documentElement.classList.remove('admin-on');
      localStorage.setItem(STATE_KEY, '0');
    }
  }

  // ---- 시동 ---------------------------------------------------------------
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'E' || e.key === 'e')) {
      e.preventDefault(); toggle();
    }
  });

  function initializeSourcePositions() {
    var positions = Object.create(null);
    editables.forEach(function (el) {
      var source = sourceFor(el);
      var original = normText(el.textContent);
      var key = source + '\u0000' + original;
      var occurrence = positions[key] || 0;
      positions[key] = occurrence + 1;
      el.dataset.baseOrig = original;
      el.dataset.baseOccurrence = String(occurrence);
      el.dataset.orig = original;
    });
  }

  function findDraftTarget(edit) {
    return editables.find(function (el) {
      return sourceFor(el) === edit.src &&
        el.dataset.baseOrig === edit.original &&
        Number(el.dataset.baseOccurrence) === edit.occurrence_index;
    });
  }

  // 초안에서 뺀 문구는 공개 원본으로 되돌리되, 아직 저장하지 않은 새 수정은 건드리지 않는다.
  function dropDraftEdit(edit) {
    var target = findDraftTarget(edit);
    if (!target) return;
    if (normText(target.textContent) === target.dataset.orig) target.textContent = target.dataset.baseOrig;
    target.dataset.orig = target.dataset.baseOrig;
    if (target.hasAttribute('data-admin-edit')) markDirty(target);
    renderPanel();
  }

  function connectConsole() {
    document.documentElement.classList.add('admin-embedded');
    window.addEventListener('message', function (event) {
      if (event.origin !== window.location.origin || event.source !== window.parent) return;
      var data = event.data || {};
      if (data.type !== 'axhub-command') return;
      if (data.command === 'save') save();
      else if (data.command === 'reset') resetAll();
      else if (data.command === 'edit-mode') toggle(data.on === true);
      else if (data.command === 'drop' && data.edit) dropDraftEdit(data.edit);
    });
    // 링크 이동은 콘솔이 맡아야 저장하지 않은 수정을 확인하고 편집 가능한 미리보기 주소로 연다.
    document.addEventListener('click', function (event) {
      var link = event.target.closest && event.target.closest('a[href]');
      if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.target.closest('[data-admin-edit]')) return;
      var url = new URL(link.href, window.location.href);
      if (!/^https?:$/.test(url.protocol)) return;
      if (url.origin === window.location.origin && url.pathname === window.location.pathname && url.hash) return;
      event.preventDefault();
      if (url.origin !== window.location.origin) {
        window.open(url.href, '_blank', 'noopener');
      } else {
        notifyConsole({ type: 'axhub-navigate', path: url.pathname.replace(/^\/preview(?=\/)/, '') });
      }
    }, true);
  }

  function restoreRemoteDraft() {
    editables = collect();
    initializeSourcePositions();
    return fetch('/api/draft', { credentials: 'same-origin', cache: 'no-store' })
      .then(function (response) {
        if (response.status === 401 && window.parent !== window) {
          window.parent.location.assign('/admin');
          throw new Error('로그인이 만료됐어요. 다시 로그인해 주세요.');
        }
        if (!response.ok) throw new Error('저장된 초안을 불러오지 못했어요. 다시 로그인해 주세요.');
        return response.json();
      })
      .then(function (body) {
        var pageSources = new Set(editables.map(sourceFor));
        var missing = 0;
        (body.edits || []).forEach(function (edit) {
          if (!pageSources.has(edit.src)) return;
          var target = findDraftTarget(edit);
          if (!target) { missing++; return; }
          target.textContent = edit.updated;
          target.dataset.orig = edit.updated;
        });
        if (missing) {
          remoteLoadError = missing + '건의 초안을 이 화면에서 찾지 못했어요. 원본이 바뀌었는지 확인해 주세요.';
        }
      })
      .catch(function (error) {
        remoteLoadError = error.message;
      });
  }

  function boot() {
    if (REMOTE) {
      if (EMBEDDED) connectConsole();
      restoreRemoteDraft().then(function () {
        toggle(true);
        notifyConsole({ type: 'axhub-ready', error: remoteLoadError });
      });
    } else if (localStorage.getItem(STATE_KEY) === '1' || FORCED) {
      toggle(true);
    } else {
      console.log('[datatous admin] 대기 중 — Ctrl+Shift+E 로 편집 모드 켜기');
    }
  }
  window.addEventListener('beforeunload', function (event) {
    if (EMBEDDED || !pendingEdits().length) return;   // 콘솔이 대신 확인한다
    event.preventDefault();
    event.returnValue = '';
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
