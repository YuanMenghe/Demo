/* ══════════════════════════════════════════════════════════
   iso-audit-2026 · 本地解密与题答分离交互
   正文与目录均加密存放于 ./assets/content.bin
   ══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var SLUG = 'iso-audit-2026';
  var KEY_THEME = SLUG + '-theme';
  var KEY_FONT = SLUG + '-font';
  var KEY_CHECKS = SLUG + '-checks-v1';
  var KEY_NOTES = SLUG + '-notes-v1';
  var KEY_AUTH = SLUG + '-auth-v1';
  var MAX_TRIES = 5;
  var LOCK_MS = 30000;

  var $ = function (id) { return document.getElementById(id); };
  var root = document.documentElement;
  var gate = $('gate'), gateForm = $('gateForm'), pwInput = $('pwInput'), pwToggle = $('pwToggle'),
      rememberBox = $('rememberBox'), gateSubmit = $('gateSubmit'), gateMsg = $('gateMsg');
  var app = $('app'), mainContent = $('mainContent'), desktopToc = $('desktopToc'),
      mobileSecStrip = $('mobileSecStrip'), mobileTocBody = $('mobileTocBody'),
      sidebarStats = $('sidebarStats'),
      sidebarSub = $('sidebarSub'),
      unmasteredNum = $('unmasteredNum'),
      mobileToggleText = $('mobileToggleText'),
      mobileToggleIcon = $('mobileToggleIcon'),
      qaToolbar = document.querySelector('.qa-toolbar'),
      searchToggleBtn = $('searchToggleBtn'),
      searchInput = $('searchInput'), searchNextBtn = $('searchNextBtn'), searchStatus = $('searchStatus'),
      expandAllBtn = $('expandAllBtn'), collapseAllBtn = $('collapseAllBtn'),
      filterUnmasteredBtn = $('filterUnmasteredBtn'), clearLocalBtn = $('clearLocalBtn'),
      lockBtn = $('lockBtn'), mobileTocBtn = $('mobileTocBtn'),
      mobileToggleAllBtn = $('mobileToggleAllBtn'), mobileTopBtn = $('mobileTopBtn'),
      tocDialog = $('tocDialog'), tocDialogClose = $('tocDialogClose'),
      mindmapDialog = $('mindmapDialog'), mapDialogTitle = $('mapDialogTitle'),
      mapDialogBody = $('mapDialogBody'), mapDialogClose = $('mapDialogClose'),
      toastEl = $('toast');

  var payload = null;
  var allItems = [];
  var envCache = null;
  var tries = 0;
  var lockedUntil = 0;
  var onlyUnmastered = false;
  var searchHits = [];
  var searchIdx = -1;
  var lastSearchTerm = '';
  var toastTimer = null;
  var prePrintOpenIds = null;
  var supportsBeforeMatch = 'onbeforematch' in HTMLElement.prototype;

  /* ── 存储辅助 ── */
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function ssGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function ssDel(k) { try { sessionStorage.removeItem(k); } catch (e) {} }

  function readChecks() {
    try {
      var raw = JSON.parse(lsGet(KEY_CHECKS) || '[]');
      return new Set(Array.isArray(raw) ? raw : []);
    } catch (e) { return new Set(); }
  }
  function saveChecks(set) {
    lsSet(KEY_CHECKS, JSON.stringify(Array.from(set)));
  }
  function readNotes() {
    try {
      var raw = JSON.parse(lsGet(KEY_NOTES) || '{}');
      return (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
    } catch (e) { return {}; }
  }
  function saveNotes(obj) {
    lsSet(KEY_NOTES, JSON.stringify(obj));
  }
  function getStoredPw() {
    return ssGet(KEY_AUTH) || lsGet(KEY_AUTH);
  }
  function clearAuth() {
    lsDel(KEY_AUTH);
    ssDel(KEY_AUTH);
  }

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 2200);
  }

  /* ── 主题与字号 ── */
  function systemDark() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  function applyTheme(mode) {
    var metaCs = document.querySelector('meta[name="color-scheme"]');
    var metaTc = document.querySelector('meta[name="theme-color"]');
    var resolved;
    if (mode === 'light' || mode === 'dark') {
      lsSet(KEY_THEME, mode);
      if (metaCs) metaCs.content = mode;
      resolved = mode;
    } else {
      mode = 'system';
      lsDel(KEY_THEME);
      if (metaCs) metaCs.content = 'light dark';
      resolved = systemDark() ? 'dark' : 'light';
    }
    root.setAttribute('data-theme', resolved);
    root.setAttribute('data-theme-mode', mode);
    if (metaTc) metaTc.content = resolved === 'dark' ? '#131719' : '#f5f3ee';
    document.querySelectorAll('[data-theme-opt]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-theme-opt') === mode ? 'true' : 'false');
    });
  }

  function applyFont(font) {
    if (font !== 'sm' && font !== 'md' && font !== 'lg' && font !== 'xl') font = 'md';
    root.setAttribute('data-font', font);
    lsSet(KEY_FONT, font);
    document.querySelectorAll('[data-font-opt]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-font-opt') === font ? 'true' : 'false');
    });
  }

  // Init theme & font button states
  applyTheme(lsGet(KEY_THEME) || 'system');
  applyFont(lsGet(KEY_FONT) || 'md');

  document.querySelectorAll('[data-theme-opt]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyTheme(btn.getAttribute('data-theme-opt'));
    });
  });
  document.querySelectorAll('[data-font-opt]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyFont(btn.getAttribute('data-font-opt'));
    });
  });

  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var onScheme = function () {
      if (!lsGet(KEY_THEME)) applyTheme('system');
    };
    if (mq.addEventListener) mq.addEventListener('change', onScheme);
    else if (mq.addListener) mq.addListener(onScheme);
  }

  window.addEventListener('storage', function (e) {
    if (e.key === KEY_THEME) applyTheme(e.newValue || 'system');
    if (e.key === KEY_FONT) applyFont(e.newValue || 'md');
  });

  /* ── Dialog 轻关闭兼容回退（不支持 closedby 的浏览器如 Safari） ── */
  function attachDialogFallback(dlg) {
    if (!dlg || 'closedBy' in HTMLDialogElement.prototype) return;
    dlg.addEventListener('click', function (ev) {
      if (ev.target !== dlg) return;
      var rect = dlg.getBoundingClientRect();
      var inside = (
        rect.top <= ev.clientY &&
        ev.clientY <= rect.top + rect.height &&
        rect.left <= ev.clientX &&
        ev.clientX <= rect.left + rect.width
      );
      if (!inside) dlg.close();
    });
  }
  attachDialogFallback(tocDialog);
  attachDialogFallback(mindmapDialog);
  tocDialogClose.addEventListener('click', function () { tocDialog.close(); });
  mapDialogClose.addEventListener('click', function () { mindmapDialog.close(); });

  /* ── 密码可见切换 ── */
  pwToggle.addEventListener('click', function () {
    var showing = pwInput.type === 'text';
    pwInput.type = showing ? 'password' : 'text';
    pwToggle.textContent = showing ? '显示' : '隐藏';
    pwToggle.setAttribute('aria-pressed', showing ? 'false' : 'true');
    pwToggle.setAttribute('aria-label', showing ? '显示口令' : '隐藏口令');
    pwInput.focus();
  });

  /* ── AES-256-GCM 解密 ── */
  function b64ToBytes(b64) {
    var bin = atob(b64);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function loadEnvelope() {
    if (envCache) return Promise.resolve(envCache);
    return fetch('./assets/content.bin', { cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) throw new Error('内容包加载失败（HTTP ' + r.status + '）');
        return r.json();
      })
      .then(function (env) {
        envCache = env;
        return env;
      });
  }

  function decryptPayload(password) {
    return loadEnvelope().then(function (env) {
      if (!window.crypto || !window.crypto.subtle) {
        throw new Error('当前环境不支持浏览器解密（请通过 HTTPS 或 localhost 打开）');
      }
      var enc = new TextEncoder();
      return crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey'])
        .then(function (km) {
          return crypto.subtle.deriveKey(
            { name: 'PBKDF2', salt: b64ToBytes(env.salt), iterations: env.iter, hash: 'SHA-256' },
            km,
            { name: 'AES-GCM', length: 256 },
            false,
            ['decrypt']
          );
        })
        .then(function (key) {
          var data = b64ToBytes(env.data);
          var tag = b64ToBytes(env.tag);
          var packed = new Uint8Array(data.length + tag.length);
          packed.set(data, 0);
          packed.set(tag, data.length);
          return crypto.subtle.decrypt(
            { name: 'AES-GCM', iv: b64ToBytes(env.iv), tagLength: 128 },
            key,
            packed
          ).catch(function () {
            var e = new Error('BAD_PASSWORD');
            e.code = 'BAD_PASSWORD';
            throw e;
          });
        })
        .then(function (buf) {
          return JSON.parse(new TextDecoder().decode(buf));
        });
    });
  }

  function decryptWithTrimFallback(rawPw) {
    return decryptPayload(rawPw).then(function (data) {
      return { data: data, usedPw: rawPw };
    }).catch(function (err) {
      var trimmed = rawPw.trim();
      if (err && err.code === 'BAD_PASSWORD' && trimmed && trimmed !== rawPw) {
        return decryptPayload(trimmed).then(function (data) {
          return { data: data, usedPw: trimmed };
        });
      }
      throw err;
    });
  }

  /* ── 渲染工具 ── */
  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function systemTagClass(sys) {
    if (sys === 'ISO 9001') return 'tag tag-9001';
    if (sys === 'ISO 27001') return 'tag tag-27001';
    return 'tag tag-common';
  }

  function setAnswerOpen(card, open) {
    var btn = card.querySelector('.qa-toggle');
    var ans = card.querySelector('.qa-answer');
    var label = card.querySelector('.qa-state-label');
    if (!btn || !ans) return;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      ans.removeAttribute('hidden');
      if (label) label.textContent = '收起答案 ▲';
    } else {
      ans.setAttribute('hidden', supportsBeforeMatch ? 'until-found' : '');
      if (label) label.textContent = '展开答案 ▼';
    }
  }

  function getOpenCount() {
    return mainContent.querySelectorAll('.qa-toggle[aria-expanded="true"]').length;
  }

  function updateCounts() {
    var total = allItems.length;
    var checks = readChecks();
    var mastered = 0;
    allItems.forEach(function (it) { if (checks.has(it.id)) mastered++; });
    var openCount = getOpenCount();
    var remaining = total - mastered;
    var summary = '已展开 ' + openCount + '/' + total + ' · 已掌握 ' + mastered + '/' + total;
    if (unmasteredNum) unmasteredNum.textContent = String(remaining);
    if (filterUnmasteredBtn) filterUnmasteredBtn.setAttribute('title', summary + '（点击筛选未掌握题）');
    if (sidebarStats) sidebarStats.textContent = '已掌握 ' + mastered + ' / ' + total + ' 题';
    var allOpen = openCount === total && total > 0;
    if (mobileToggleText) mobileToggleText.textContent = allOpen ? '全收' : '全展';
    if (mobileToggleIcon) {
      mobileToggleIcon.innerHTML = allOpen
        ? '<path d="m7 11 5-5 5 5"/><path d="m7 18 5-5 5 5"/>'
        : '<path d="m7 6 5 5 5-5"/><path d="m7 13 5 5 5-5"/>';
    }

    // Sync TOC completion dots
    document.querySelectorAll('.toc-sub-link[data-item-id]').forEach(function (a) {
      a.classList.toggle('is-done', checks.has(a.getAttribute('data-item-id')));
    });
  }

  function applyFilter() {
    var checks = readChecks();
    var notes = readNotes();
    var visibleTotal = 0;
    mainContent.querySelectorAll('.qa-section').forEach(function (sec) {
      var secVisible = 0;
      sec.querySelectorAll('.qa-card').forEach(function (card) {
        var id = card.id;
        var mastered = checks.has(id);
        var hasNote = Boolean(notes[id]);
        card.classList.toggle('is-mastered', mastered);
        var localTag = card.querySelector('.tag-local');
        if (localTag) localTag.hidden = !(mastered || hasNote);
        var show = !onlyUnmastered || !mastered;
        card.hidden = !show;
        if (show) {
          secVisible++;
          visibleTotal++;
        }
      });
      sec.hidden = secVisible === 0;
    });

    var empty = mainContent.querySelector('.empty-state');
    if (visibleTotal === 0) {
      if (!empty) {
        empty = document.createElement('div');
        empty.className = 'empty-state';
        empty.textContent = '当前全部题目均已标记为「已掌握」，点击「仅看未掌握」可查看全部题目。';
        mainContent.appendChild(empty);
      }
      empty.hidden = false;
    } else if (empty) {
      empty.hidden = true;
    }
    updateCounts();
  }

  function buildTocHtml() {
    var checks = readChecks();
    var html = '';
    payload.sections.forEach(function (sec) {
      html += '<div class="toc-sec">';
      html += '<a class="toc-sec-link" href="#' + escHtml(sec.id) + '" data-sec-id="' + escHtml(sec.id) + '">' + escHtml(sec.shortTitle) + '（' + sec.items.length + '）</a>';
      html += '<ul class="toc-sub-list">';
      sec.items.forEach(function (it) {
        var shortQ = it.question.replace(/^Q\d+\.\s*/, '');
        if (shortQ.length > 22) shortQ = shortQ.slice(0, 22) + '…';
        html += '<li><a class="toc-sub-link' + (checks.has(it.id) ? ' is-done' : '') + '" href="#' + escHtml(it.id) + '" data-item-id="' + escHtml(it.id) + '">';
        html += '<span class="toc-dot" aria-hidden="true"></span>';
        html += '<span>' + escHtml(it.code) + ' ' + escHtml(shortQ) + '</span>';
        html += '</a></li>';
      });
      html += '</ul></div>';
    });
    return html;
  }

  function renderApp(data) {
    payload = data;
    allItems = data.sections.flatMap(function (s) { return s.items; });
    document.title = data.meta.title;
    var pageTitleEl = $('pageTitle');
    if (pageTitleEl) pageTitleEl.textContent = data.meta.title;
    if (sidebarSub) sidebarSub.textContent = data.meta.eyebrow || '';
    var footerEyebrow = $('footerEyebrow');
    if (footerEyebrow) footerEyebrow.textContent = data.meta.eyebrow || '';
    var headBadge = $('headBadge');
    if (headBadge) {
      if (data.meta.badge) {
        headBadge.textContent = window.innerWidth < 600 ? (allItems.length + '题') : data.meta.badge;
        headBadge.title = data.meta.badge;
        headBadge.hidden = false;
      } else {
        headBadge.hidden = true;
      }
    }
    var footerMetaEl = $('footerMeta');
    if (footerMetaEl) footerMetaEl.textContent = '整理日期：' + data.meta.updatedAt + ' · 共 ' + data.sections.length + ' 个分区、' + allItems.length + ' 道题。';

    var checks = readChecks();
    var notes = readNotes();

    // Mobile 3-column section strip
    mobileSecStrip.innerHTML = data.sections.map(function (sec, idx) {
      return '<a class="sec-pill" href="#' + escHtml(sec.id) + '" data-sec-id="' + escHtml(sec.id) + '"' + (idx === 0 ? ' aria-current="true"' : '') + '>' + escHtml(sec.shortTitle) + ' ' + sec.items.length + '</a>';
    }).join('');

    // Desktop & mobile TOC
    var tocHtml = buildTocHtml();
    desktopToc.innerHTML = tocHtml;
    mobileTocBody.innerHTML = tocHtml;

    // Sections & QA cards (answers default collapsed)
    var out = '';
    data.sections.forEach(function (sec) {
      out += '<section id="' + escHtml(sec.id) + '" class="qa-section">';
      out += '<div class="sec-head"><h2>' + escHtml(sec.title) + '</h2></div>';
      out += '<div class="qa-list">';
      sec.items.forEach(function (it) {
        var mastered = checks.has(it.id);
        var noteVal = notes[it.id] || '';
        var ansId = 'ans-' + it.id;
        out += '<article id="' + escHtml(it.id) + '" class="qa-card' + (mastered ? ' is-mastered' : '') + '">';
        out += '<button type="button" class="qa-toggle" aria-expanded="false" aria-controls="' + escHtml(ansId) + '">';
        out += '<span class="qa-meta-row">';
        out += '<span class="qa-code">' + escHtml(it.code) + '</span>';
        out += '<span class="' + systemTagClass(it.system) + '">' + escHtml(it.system) + '</span>';
        if (it.mindmap) out += '<span class="tag tag-map">含思维导图</span>';
        if (it.discrepancy) out += '<span class="tag tag-diff">口径差异</span>';
        out += '<span class="tag tag-local"' + ((mastered || noteVal) ? '' : ' hidden') + '>本机</span>';
        out += '<span class="qa-state-label">展开答案 ▼</span>';
        out += '</span>';
        out += '<span class="qa-question-text">' + escHtml(it.question) + '</span>';
        out += '</button>';

        out += '<div id="' + escHtml(ansId) + '" class="qa-answer" hidden="' + (supportsBeforeMatch ? 'until-found' : '') + '">';
        out += '<div class="qa-answer-inner">';
        out += '<div class="one-liner"><p class="answer-label">核心结论（先背这句）</p><p>' + it.oneLiner + '</p></div>';

        if (it.points && it.points.length) {
          out += '<ul class="answer-points">' + it.points.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul>';
        }
        if (it.copyText) {
          out += '<div class="copy-row"><button type="button" class="btn btn-sm copy-btn" data-copy="' + escHtml(it.copyText) + '">' + escHtml(it.copyLabel || '复制文本') + '</button></div>';
        }
        if (it.table) {
          out += '<div class="table-wrap"><table class="data-table"><thead><tr>' +
            it.table.headers.map(function (h) { return '<th>' + escHtml(h) + '</th>'; }).join('') +
            '</tr></thead><tbody>' +
            it.table.rows.map(function (row) {
              return '<tr>' + row.map(function (c) { return '<td>' + escHtml(c) + '</td>'; }).join('') + '</tr>';
            }).join('') +
            '</tbody></table></div>';
        }
        if (it.mindmap) {
          out += '<div class="mindmap-box">';
          out += '<div class="mindmap-head"><p class="mindmap-title">' + escHtml(it.mindmap.title) + '</p>';
          out += '<button type="button" class="btn btn-sm map-zoom-btn" data-map-id="' + escHtml(it.id) + '">放大查看</button></div>';
          out += '<div class="mindmap-scroll">' + it.mindmap.svg + '</div>';
          if (it.mindmap.caption) out += '<p class="mindmap-cap">' + escHtml(it.mindmap.caption) + '（支持横向滑动）</p>';
          out += '</div>';
        }
        if (it.discrepancy) {
          out += '<div class="diff-box"><span class="diff-badge">口径差异提醒</span><p>' + it.discrepancy + '</p></div>';
        }
        if (it.source) {
          out += '<p class="source-line">原件出处：' + escHtml(it.source) + '</p>';
        }
        out += '<div class="local-box">';
        out += '<div class="local-check-row"><label class="check-label"><input type="checkbox" class="master-check" data-id="' + escHtml(it.id) + '"' + (mastered ? ' checked' : '') + '><span>已掌握（仅存本机）</span></label></div>';
        out += '<textarea class="note-input" rows="1" data-id="' + escHtml(it.id) + '" placeholder="个人备注（例如现场谁来答、要带哪页文件）">' + escHtml(noteVal) + '</textarea>';
        out += '</div>';

        out += '</div></div></article>';
      });
      out += '</div></section>';
    });

    mainContent.innerHTML = out;
    gate.hidden = true;
    app.hidden = false;

    updateCounts();
    if (location.hash) {
      navigateToHash(location.hash, false);
    }
    setupScrollSpy();
  }

  /* ── 内容区事件委托 ── */
  mainContent.addEventListener('click', function (ev) {
    var toggleBtn = ev.target.closest('.qa-toggle');
    if (toggleBtn) {
      var card = toggleBtn.closest('.qa-card');
      var isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
      setAnswerOpen(card, !isOpen);
      updateCounts();
      return;
    }

    var copyBtn = ev.target.closest('.copy-btn');
    if (copyBtn) {
      var txt = copyBtn.getAttribute('data-copy');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () {
          toast('已复制地址');
        }).catch(function () {
          fallbackCopy(txt);
        });
      } else {
        fallbackCopy(txt);
      }
      return;
    }

    var zoomBtn = ev.target.closest('.map-zoom-btn');
    if (zoomBtn) {
      var mapItem = allItems.find(function (x) { return x.id === zoomBtn.getAttribute('data-map-id'); });
      if (mapItem && mapItem.mindmap) {
        mapDialogTitle.textContent = mapItem.mindmap.title;
        mapDialogBody.innerHTML = mapItem.mindmap.svg;
        mindmapDialog.showModal();
      }
    }
  });

  // Sync UI state when browser native Find-in-page expands hidden="until-found"
  mainContent.addEventListener('beforematch', function (ev) {
    var card = ev.target.closest('.qa-card');
    if (card) {
      setAnswerOpen(card, true);
      updateCounts();
    }
  });

  mainContent.addEventListener('change', function (ev) {
    var chk = ev.target.closest('.master-check');
    if (!chk) return;
    var id = chk.getAttribute('data-id');
    var checks = readChecks();
    if (chk.checked) checks.add(id);
    else checks.delete(id);
    saveChecks(checks);
    var scrollY = window.scrollY;
    applyFilter();
    window.scrollTo({ top: scrollY, behavior: 'auto' });
    toast(chk.checked ? '已标记掌握（本机）' : '已取消掌握标记');
  });

  mainContent.addEventListener('input', function (ev) {
    var ta = ev.target.closest('.note-input');
    if (!ta) return;
    var id = ta.getAttribute('data-id');
    var notes = readNotes();
    var val = ta.value.trim();
    if (val) notes[id] = ta.value;
    else delete notes[id];
    saveNotes(notes);
    var card = ta.closest('.qa-card');
    if (card) {
      var checks = readChecks();
      var localTag = card.querySelector('.tag-local');
      if (localTag) localTag.hidden = !(checks.has(id) || Boolean(val));
    }
  });

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      toast('已复制地址');
    } catch (e) {
      toast('复制失败，请手动选中');
    }
    document.body.removeChild(ta);
  }

  /* ── 全部展开 / 收起 / 筛选 ── */
  function expandAll(open) {
    mainContent.querySelectorAll('.qa-card').forEach(function (card) {
      setAnswerOpen(card, open);
    });
    updateCounts();
  }
  expandAllBtn.addEventListener('click', function () { expandAll(true); });
  collapseAllBtn.addEventListener('click', function () { expandAll(false); });
  mobileToggleAllBtn.addEventListener('click', function () {
    var allOpen = getOpenCount() === allItems.length;
    expandAll(!allOpen);
  });
  mobileTopBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: prefersReduced() ? 'auto' : 'smooth' });
  });
  mobileTocBtn.addEventListener('click', function () {
    tocDialog.showModal();
  });

  filterUnmasteredBtn.addEventListener('click', function () {
    onlyUnmastered = !onlyUnmastered;
    filterUnmasteredBtn.setAttribute('aria-pressed', onlyUnmastered ? 'true' : 'false');
    applyFilter();
  });

  if (searchToggleBtn && qaToolbar) {
    searchToggleBtn.addEventListener('click', function () {
      var opening = !qaToolbar.classList.contains('is-search-open');
      if (!opening && searchInput.value.trim()) {
        searchInput.value = '';
        clearSearchHit();
        searchStatus.textContent = '';
        searchHits = [];
        searchIdx = -1;
        lastSearchTerm = '';
      }
      qaToolbar.classList.toggle('is-search-open', opening);
      searchToggleBtn.setAttribute('aria-expanded', opening ? 'true' : 'false');
      searchToggleBtn.setAttribute('aria-pressed', opening ? 'true' : 'false');
      if (opening) searchInput.focus();
    });
  }

  /* ── 页内搜索（跳转到下一条并自动展开，不隐藏其他题） ── */
  function clearSearchHit() {
    mainContent.querySelectorAll('.is-search-hit').forEach(function (el) {
      el.classList.remove('is-search-hit');
    });
  }

  function runSearchNext() {
    var term = searchInput.value.trim().toLowerCase();
    if (!term) {
      searchHits = [];
      searchIdx = -1;
      lastSearchTerm = '';
      searchStatus.textContent = '';
      clearSearchHit();
      return;
    }
    if (term !== lastSearchTerm) {
      lastSearchTerm = term;
      searchIdx = -1;
      searchHits = [];
      allItems.forEach(function (it) {
        var hay = [
          it.question,
          it.oneLiner,
          (it.points || []).join(' '),
          it.discrepancy || '',
          it.source || '',
          it.table ? it.table.rows.flat().join(' ') : ''
        ].join(' ').replace(/<[^>]+>/g, '').toLowerCase();
        if (hay.indexOf(term) !== -1) searchHits.push(it.id);
      });
    }
    clearSearchHit();
    if (searchHits.length === 0) {
      searchStatus.textContent = '0 条匹配';
      return;
    }
    searchIdx = (searchIdx + 1) % searchHits.length;
    var targetId = searchHits[searchIdx];
    var card = document.getElementById(targetId);
    if (card) {
      if (qaToolbar && window.innerWidth < 900) {
        qaToolbar.classList.add('is-search-open');
        if (searchToggleBtn) {
          searchToggleBtn.setAttribute('aria-expanded', 'true');
          searchToggleBtn.setAttribute('aria-pressed', 'true');
        }
      }
      if (card.hidden) {
        onlyUnmastered = false;
        filterUnmasteredBtn.setAttribute('aria-pressed', 'false');
        applyFilter();
      }
      setAnswerOpen(card, true);
      updateCounts();
      card.classList.add('is-search-hit');
      card.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'start' });
    }
    searchStatus.textContent = (searchIdx + 1) + ' / ' + searchHits.length;
  }

  searchNextBtn.addEventListener('click', runSearchNext);
  searchInput.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter') {
      ev.preventDefault();
      runSearchNext();
    }
  });
  searchInput.addEventListener('search', function () {
    if (!searchInput.value.trim()) {
      clearSearchHit();
      searchStatus.textContent = '';
      searchHits = [];
      searchIdx = -1;
      lastSearchTerm = '';
    }
  });

  /* ── 清除本机修改 / 锁定退出 ── */
  clearLocalBtn.addEventListener('click', function () {
    if (!confirm('确定清除这台浏览器里的「已掌握」勾选、个人备注，并将主题与字号恢复默认吗？（不退出当前解锁状态）')) return;
    lsDel(KEY_CHECKS);
    lsDel(KEY_NOTES);
    lsDel(KEY_THEME);
    lsDel(KEY_FONT);
    onlyUnmastered = false;
    filterUnmasteredBtn.setAttribute('aria-pressed', 'false');
    mainContent.querySelectorAll('.master-check').forEach(function (c) { c.checked = false; });
    mainContent.querySelectorAll('.note-input').forEach(function (t) { t.value = ''; });
    applyTheme('system');
    applyFont('md');
    applyFilter();
    toast('已清除本机修改');
  });

  lockBtn.addEventListener('click', function () {
    clearAuth();
    payload = null;
    allItems = [];
    mainContent.innerHTML = '';
    desktopToc.innerHTML = '';
    mobileTocBody.innerHTML = '';
    mobileSecStrip.innerHTML = '';
    pwInput.value = '';
    gateMsg.textContent = '';
    document.title = '应知应会汇总 · 访问验证';
    app.hidden = true;
    gate.hidden = false;
    pwInput.focus();
  });

  /* ── 目录与 Hash 书签跳转 ── */
  function prefersReduced() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function setCurrentToc(secId, itemId) {
    document.querySelectorAll('.sec-pill').forEach(function (a) {
      a.setAttribute('aria-current', a.getAttribute('data-sec-id') === secId ? 'true' : 'false');
    });
    document.querySelectorAll('.toc-sec-link').forEach(function (a) {
      a.setAttribute('aria-current', a.getAttribute('data-sec-id') === secId ? 'true' : 'false');
    });
    document.querySelectorAll('.toc-sub-link').forEach(function (a) {
      a.setAttribute('aria-current', itemId && a.getAttribute('data-item-id') === itemId ? 'true' : 'false');
    });
  }

  function navigateToHash(hash, push) {
    var id = (hash || '').replace(/^#/, '');
    if (!id) return;
    var target = document.getElementById(id);
    if (!target) return;
    if (target.classList.contains('qa-card')) {
      if (target.hidden) {
        onlyUnmastered = false;
        filterUnmasteredBtn.setAttribute('aria-pressed', 'false');
        applyFilter();
      }
      var parentSec = target.closest('.qa-section');
      setCurrentToc(parentSec ? parentSec.id : '', target.id);
    } else if (target.classList.contains('qa-section')) {
      setCurrentToc(target.id, '');
    }
    if (push) {
      history.pushState(null, '', '#' + id);
    }
    target.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'start' });
  }

  function onTocClick(ev) {
    var a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    ev.preventDefault();
    if (tocDialog.open) tocDialog.close();
    navigateToHash(a.getAttribute('href'), true);
  }
  desktopToc.addEventListener('click', onTocClick);
  mobileTocBody.addEventListener('click', onTocClick);
  mobileSecStrip.addEventListener('click', onTocClick);

  window.addEventListener('hashchange', function () {
    if (!app.hidden) navigateToHash(location.hash, false);
  });

  function setupScrollSpy() {
    if (!('IntersectionObserver' in window)) return;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        if (el.classList.contains('qa-section')) {
          setCurrentToc(el.id, '');
        }
      });
    }, { rootMargin: '-20% 0px -65% 0px', threshold: 0 });
    mainContent.querySelectorAll('.qa-section').forEach(function (s) { observer.observe(s); });
  }

  /* ── 打印前展开全部答案，打印后恢复 ── */
  window.addEventListener('beforeprint', function () {
    if (app.hidden) return;
    prePrintOpenIds = new Set();
    mainContent.querySelectorAll('.qa-card').forEach(function (card) {
      var btn = card.querySelector('.qa-toggle');
      if (btn && btn.getAttribute('aria-expanded') === 'true') prePrintOpenIds.add(card.id);
      setAnswerOpen(card, true);
    });
  });
  window.addEventListener('afterprint', function () {
    if (!prePrintOpenIds) return;
    mainContent.querySelectorAll('.qa-card').forEach(function (card) {
      setAnswerOpen(card, prePrintOpenIds.has(card.id));
    });
    prePrintOpenIds = null;
    updateCounts();
  });

  /* ── 登录表单与自动解锁 ── */
  gateForm.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var now = Date.now();
    if (now < lockedUntil) {
      gateMsg.textContent = '尝试次数过多，请 ' + Math.ceil((lockedUntil - now) / 1000) + ' 秒后再试。';
      return;
    }
    var pw = pwInput.value;
    if (!pw) {
      gateMsg.textContent = '请输入访问口令。';
      pwInput.focus();
      return;
    }
    gateSubmit.disabled = true;
    gateSubmit.textContent = '正在解密…';
    gateMsg.textContent = '';

    decryptWithTrimFallback(pw).then(function (res) {
      tries = 0;
      if (rememberBox.checked) {
        lsSet(KEY_AUTH, res.usedPw);
        ssDel(KEY_AUTH);
      } else {
        ssSet(KEY_AUTH, res.usedPw);
        lsDel(KEY_AUTH);
      }
      try {
        renderApp(res.data);
      } catch (renderErr) {
        console.error('renderApp failed:', renderErr);
        gateMsg.textContent = '口令正确，但页面缓存未同步，请强制刷新页面后重试。';
      }
    }).catch(function (err) {
      if (err && err.code === 'BAD_PASSWORD') {
        tries++;
        if (tries >= MAX_TRIES) {
          lockedUntil = Date.now() + LOCK_MS;
          tries = 0;
          gateMsg.textContent = '口令连续错误 5 次，已暂停 30 秒。';
        } else {
          gateMsg.textContent = '口令不正确（剩余 ' + (MAX_TRIES - tries) + ' 次尝试）。';
        }
        pwInput.select();
      } else {
        var msg = (err && err.message) ? err.message : '加载或解密时出现异常，请刷新重试。';
        gateMsg.textContent = msg;
      }
    }).finally(function () {
      gateSubmit.disabled = false;
      gateSubmit.textContent = '解密并进入';
    });
  });

  // Try saved password on load
  var saved = getStoredPw();
  if (saved) {
    gateMsg.textContent = '正在使用本机保存的口令解密…';
    decryptWithTrimFallback(saved).then(function (res) {
      gateMsg.textContent = '';
      try {
        renderApp(res.data);
      } catch (renderErr) {
        console.error('renderApp failed:', renderErr);
        gateMsg.textContent = '口令已验证，但页面缓存未同步，请强制刷新页面后重试。';
      }
    }).catch(function (err) {
      if (err && err.code === 'BAD_PASSWORD') {
        clearAuth();
        gateMsg.textContent = '本机保存的口令已失效，请重新输入。';
      } else {
        gateMsg.textContent = (err && err.message) ? err.message : '加载失败，请刷新重试。';
      }
    });
  }
})();
