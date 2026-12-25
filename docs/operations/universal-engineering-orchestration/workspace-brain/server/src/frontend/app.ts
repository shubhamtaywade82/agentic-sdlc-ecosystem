// Workspace Brain console frontend.
// Extracted from public/index.html inline script; bundled to public/app.js via esbuild.
// @ts-nocheck — DOM-heavy code migrated mechanically; strict typing is tightened incrementally.

(function () {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const STORAGE = {
    theme: 'wb_theme_v1',
    tabs: 'wb_tabs_v1',
    pins: 'wb_pins_v1',
    autoReload: 'wb_autoreload_v1',
    sortBy: 'wb_sort_v1',
    sidebarW: 'wb_sidebar_w_v1',
    inspectorW: 'wb_inspector_w_v1'
  };

  const state = {
    currentPath: null, // null when Overview is active
    viewMode: 'rendered', // rendered | raw | diff
    rawCache: new Map(), // path -> { text, meta, mtime }
    openTabs: [], // array of paths
    pinned: loadJSONStorage(STORAGE.pins, ['README.md', 'AGENTS.md']),
    autoReload: loadJSONStorage(STORAGE.autoReload, true),
    sortBy: loadJSONStorage(STORAGE.sortBy, 'name'),
    showHidden: false,
    filesIndex: [],
    gitStatus: { available: false, changes: [], commits: [] },
    gitChangeMap: new Map(),
    liveFeed: [],
    liveConnected: false,
    mermaidCounter: 0,
    lastFocusedBeforeModal: null,
    cmdActiveIdx: 0,
    cmdEntries: [],
    highlightLine: null,
    activeRequestToken: 0,
    eventSource: null,
    reconnectDelay: 800,
    lastSyncTime: null
  };

  // Elements
  const workspaceEl = $('#workspace');
  const sidebarEl = $('#sidebar');
  const overlayEl = $('#overlay');
  const treeEl = $('#tree');
  const contentEl = $('#content');
  const tabBarEl = $('#tabBar');
  const breadcrumbEl = $('#breadcrumb');
  const docMetaBarEl = $('#docMetaBar');
  const viewToggleEl = $('#viewToggle');
  const diffTabBtn = $('#diffTabBtn');
  const pinBtn = $('#pinBtn');
  const staleBanner = $('#staleBanner');
  const deletedNotice = $('#deletedNotice');
  const liveStatusBtn = $('#liveStatus');
  const liveStatusText = $('#liveStatusText');
  const autoReloadToggle = $('#autoReloadToggle');
  const tocListEl = $('#tocList');
  const tocEmptyEl = $('#tocEmpty');
  const liveFeedListEl = $('#liveFeedList');
  const liveEventBadgeEl = $('#liveEventBadge');
  const docInfoPaneEl = $('#docInfoPane');
  const gitPanelEl = $('#gitPanel');
  const gitDirtyBadgeEl = $('#gitDirtyBadge');

  function loadJSONStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (_) {
      return fallback;
    }
  }
  function saveJSONStorage(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
  function cssEscape(s) {
    return String(s).replace(/["\\]/g, '\\$&');
  }
  function slugify(s) {
    return String(s).toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-').slice(0, 48);
  }
  function formatBytes(b) {
    if (b === null || b === undefined) return '';
    if (b < 1024) return b + ' B';
    if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' KB';
    return (b / 1024 / 1024).toFixed(1) + ' MB';
  }
  function formatRelative(ms) {
    if (!ms) return '';
    const sec = Math.max(0, Math.round((Date.now() - ms) / 1000));
    if (sec < 10) return 'just now';
    if (sec < 60) return sec + 's ago';
    const min = Math.round(sec / 60);
    if (min < 60) return min + 'm ago';
    const hr = Math.round(min / 60);
    if (hr < 24) return hr + 'h ago';
    const d = Math.round(hr / 24);
    return d + 'd ago';
  }
  function formatDateTime(ms) {
    if (!ms) return '';
    try {
      return new Intl.DateTimeFormat(undefined, {
        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit'
      }).format(new Date(ms));
    } catch (_) {
      return new Date(ms).toLocaleString();
    }
  }
  function resolvePath(base, rel) {
    const cleanRel = rel.split('#')[0].split('?')[0];
    const parts = (base ? base.split('/') : []).concat(cleanRel.split('/'));
    const out = [];
    for (const seg of parts) {
      if (!seg || seg === '.') continue;
      if (seg === '..') { out.pop(); continue; }
      out.push(seg);
    }
    return out.join('/');
  }

  function showToast(msg) {
    const region = $('#toastRegion');
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    region.appendChild(t);
    setTimeout(() => t.remove(), 3400);
  }

  async function fetchJSON(url) {
    const r = await fetch(url, { cache: 'no-store' });
    if (!r.ok) throw new Error(r.status + ' ' + r.statusText);
    return r.json();
  }
  async function fetchText(url) {
    const r = await fetch(url, { cache: 'no-store' });
    if (!r.ok) {
      let msg = r.status + ' ' + r.statusText;
      try { const j = await r.json(); if (j.error) msg = j.error; } catch (_) {}
      throw new Error(msg);
    }
    return r.text();
  }

  // ---------- Icons ----------
  function fileIconSvg(name) {
    const ext = String(name).split('.').pop().toLowerCase();
    const colors = {
      md: '#38bdf8', markdown: '#38bdf8', mdx: '#38bdf8',
      json: '#f59e0b', js: '#eab308', mjs: '#eab308', ts: '#3b82f6', tsx: '#3b82f6',
      html: '#f97316', htm: '#f97316', css: '#6366f1',
      py: '#3776ab', go: '#06b6d4', rs: '#f97316', yml: '#ec4899', yaml: '#ec4899',
      png: '#22c55e', jpg: '#22c55e', jpeg: '#22c55e', svg: '#10b981', webp: '#22c55e'
    };
    const stroke = colors[ext] || 'currentColor';
    return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`;
  }
  function folderIconSvg(open) {
    return open
      ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2" aria-hidden="true"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>'
      : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/></svg>';
  }

  // ---------- Theme ----------
  function applyTheme(theme) {
    const next = theme === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    const meta = $('#themeColorMeta');
    if (meta) meta.setAttribute('content', next === 'light' ? '#f8fafc' : '#090d16');
    const hljsLink = $('#hljsTheme');
    if (hljsLink) {
      hljsLink.crossOrigin = 'anonymous';
      if (next === 'light') {
        hljsLink.href = 'https://cdn.jsdelivr.net/npm/highlight.js@11.9.0/styles/github.min.css';
        hljsLink.integrity = 'sha384-eFTL69TLRZTkNfYZOLM+G04821K1qZao/4QLJbet1pP4tcF+fdXq/9CdqAbWRl/L';
      } else {
        hljsLink.href = 'https://cdn.jsdelivr.net/npm/highlight.js@11.9.0/styles/github-dark.min.css';
        hljsLink.integrity = 'sha384-wH75j6z1lH97ZOpMOInqhgKzFkAInZPPSPlZpYKYTOqsaizPvhQZmAtLcPKXpLyH';
      }
    }
    if (window.mermaid) {
      try { mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: next === 'light' ? 'default' : 'dark' }); } catch (_) {}
    }
    saveJSONStorage(STORAGE.theme, next);
  }
  $('#themeToggle').addEventListener('click', () => {
    const cur = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    applyTheme(cur === 'dark' ? 'light' : 'dark');
  });
  applyTheme(loadJSONStorage(STORAGE.theme, 'dark'));

  // ---------- Resizable Splitters ----------
  function initSplitter(splitterEl, cssVar, storageKey, isRight) {
    const saved = loadJSONStorage(storageKey, null);
    if (saved) document.documentElement.style.setProperty(cssVar, saved + 'px');

    let dragging = false;
    splitterEl.addEventListener('pointerdown', (e) => {
      dragging = true;
      splitterEl.classList.add('dragging');
      splitterEl.setPointerCapture(e.pointerId);
      document.body.style.userSelect = 'none';
    });
    splitterEl.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const w = isRight ? window.innerWidth - e.clientX : e.clientX;
      const clamped = Math.max(190, Math.min(520, Math.round(w)));
      document.documentElement.style.setProperty(cssVar, clamped + 'px');
      saveJSONStorage(storageKey, clamped);
    });
    const stopDrag = () => {
      if (!dragging) return;
      dragging = false;
      splitterEl.classList.remove('dragging');
      document.body.style.userSelect = '';
    };
    splitterEl.addEventListener('pointerup', stopDrag);
    splitterEl.addEventListener('pointercancel', stopDrag);
    splitterEl.addEventListener('dblclick', () => {
      const def = isRight ? 268 : 286;
      document.documentElement.style.setProperty(cssVar, def + 'px');
      saveJSONStorage(storageKey, def);
    });
    splitterEl.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const cur = parseInt(getComputedStyle(document.documentElement).getPropertyValue(cssVar), 10) || (isRight ? 268 : 286);
      const delta = e.key === 'ArrowLeft' ? (isRight ? 16 : -16) : (isRight ? -16 : 16);
      const next = Math.max(190, Math.min(520, cur + delta));
      document.documentElement.style.setProperty(cssVar, next + 'px');
      saveJSONStorage(storageKey, next);
    });
  }
  initSplitter($('#leftSplitter'), '--sidebar-w', STORAGE.sidebarW, false);
  initSplitter($('#rightSplitter'), '--inspector-w', STORAGE.inspectorW, true);

  // ---------- Hash & Navigation ----------
  function getPathFromHash() {
    const h = location.hash.replace(/^#\/?/, '');
    if (h) {
      const clean = h.split('?')[0];
      return clean ? decodeURIComponent(clean) : null;
    }
    const p = location.pathname.replace(/^\/+/, '');
    if (p && p !== 'index.html') return decodeURIComponent(p);
    return null;
  }
  function setHash(p) {
    const canonical = p ? '/#/' + encodeURIComponent(p) : '/#/';
    if (location.pathname + location.hash !== canonical) {
      history.replaceState(null, '', canonical);
    }
  }

  // ---------- Tabs ----------
  function renderTabBar() {
    tabBarEl.innerHTML = '';

    // Overview Tab
    const ovItem = document.createElement('div');
    ovItem.className = 'tab-item' + (state.currentPath === null ? ' active' : '');
    ovItem.dataset.tabId = '__overview__';
    ovItem.setAttribute('role', 'tab');
    ovItem.setAttribute('aria-selected', String(state.currentPath === null));

    const ovBtn = document.createElement('button');
    ovBtn.type = 'button';
    ovBtn.className = 'tab-main-btn';
    ovBtn.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg><span class="tab-label">Overview</span>';
    ovBtn.addEventListener('click', () => openOverview());
    ovItem.appendChild(ovBtn);
    tabBarEl.appendChild(ovItem);

    for (const p of state.openTabs) {
      const item = document.createElement('div');
      item.className = 'tab-item' + (state.currentPath === p ? ' active' : '');
      item.dataset.tabId = p;
      item.setAttribute('role', 'tab');
      item.setAttribute('aria-selected', String(state.currentPath === p));

      const mainBtn = document.createElement('button');
      mainBtn.type = 'button';
      mainBtn.className = 'tab-main-btn';
      mainBtn.title = p;
      const name = p.split('/').pop();
      const g = state.gitChangeMap.get(p);
      mainBtn.innerHTML = fileIconSvg(name) +
        `<span class="tab-label">${escapeHtml(name)}</span>` +
        '<span class="tab-live-dot" title="Updated live"></span>' +
        (g ? `<span class="git-tag ${escapeHtml(g.code[0] === '?' ? 'U' : g.code.trim()[0])}">${escapeHtml(g.code)}</span>` : '');
      mainBtn.addEventListener('click', () => openFile(p));
      item.addEventListener('auxclick', (e) => {
        if (e.button === 1) { e.preventDefault(); closeTab(p); }
      });

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'tab-close';
      closeBtn.setAttribute('aria-label', 'Close ' + name);
      closeBtn.textContent = '×';
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeTab(p);
      });

      item.appendChild(mainBtn);
      item.appendChild(closeBtn);
      tabBarEl.appendChild(item);
    }
  }

  function addOpenTab(p) {
    if (!p) return;
    if (!state.openTabs.includes(p)) {
      state.openTabs.push(p);
      if (state.openTabs.length > 14) state.openTabs.shift();
      saveJSONStorage(STORAGE.tabs, state.openTabs);
    }
  }

  function closeTab(p) {
    const idx = state.openTabs.indexOf(p);
    if (idx === -1) return;
    state.openTabs.splice(idx, 1);
    saveJSONStorage(STORAGE.tabs, state.openTabs);
    if (state.currentPath === p) {
      const next = state.openTabs[idx] || state.openTabs[idx - 1] || null;
      if (next) openFile(next);
      else openOverview();
    } else {
      renderTabBar();
    }
  }

  // ---------- Pinned ----------
  function renderPinned() {
    const sec = $('#pinnedSection');
    const list = $('#pinnedList');
    const cnt = $('#pinnedCountLabel');
    if (!state.pinned || state.pinned.length === 0) {
      sec.hidden = true;
      return;
    }
    sec.hidden = false;
    if (cnt) cnt.textContent = '(' + state.pinned.length + ')';
    list.innerHTML = '';
    for (const p of state.pinned) {
      const row = document.createElement('div');
      row.className = 'pin-row';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pin-item';
      btn.title = p;
      const name = p.split('/').pop();
      btn.innerHTML = fileIconSvg(name) + `<span class="p-name">${escapeHtml(name)}</span>`;
      btn.addEventListener('click', () => openFile(p));

      const unpin = document.createElement('button');
      unpin.type = 'button';
      unpin.className = 'pin-unpin';
      unpin.setAttribute('aria-label', 'Unpin ' + name);
      unpin.textContent = '×';
      unpin.addEventListener('click', () => {
        state.pinned = state.pinned.filter((x) => x !== p);
        saveJSONStorage(STORAGE.pins, state.pinned);
        updatePinButton();
        renderPinned();
      });

      row.appendChild(btn);
      row.appendChild(unpin);
      list.appendChild(row);
    }
  }
  $('#pinnedToggleBtn').addEventListener('click', () => {
    const sec = $('#pinnedSection');
    const collapsed = sec.classList.toggle('collapsed');
    $('#pinnedToggleBtn').setAttribute('aria-expanded', String(!collapsed));
    $('#pinnedChev').textContent = collapsed ? '▸' : '▾';
  });

  function updatePinButton() {
    if (!state.currentPath) {
      pinBtn.hidden = true;
      return;
    }
    pinBtn.hidden = false;
    const isPinned = state.pinned.includes(state.currentPath);
    pinBtn.classList.toggle('active', isPinned);
    pinBtn.setAttribute('aria-label', isPinned ? 'Unpin current file' : 'Pin current file');
    pinBtn.title = isPinned ? 'Unpin file' : 'Pin file';
  }

  pinBtn.addEventListener('click', () => {
    if (!state.currentPath) return;
    const idx = state.pinned.indexOf(state.currentPath);
    if (idx >= 0) {
      state.pinned.splice(idx, 1);
      showToast('Unpinned ' + state.currentPath.split('/').pop());
    } else {
      state.pinned.unshift(state.currentPath);
      showToast('Pinned ' + state.currentPath.split('/').pop());
    }
    saveJSONStorage(STORAGE.pins, state.pinned);
    updatePinButton();
    renderPinned();
  });

  // ---------- File Tree ----------
  function createTreeNode(item) {
    const li = document.createElement('li');
    li.className = item.dir ? 'dir' : 'file';
    li.setAttribute('role', 'treeitem');
    if (item.dir) li.setAttribute('aria-expanded', 'false');
    li.dataset.path = item.path;
    li.dataset.name = item.name.toLowerCase();

    const row = document.createElement('div');
    row.className = 'tree-row';
    row.tabIndex = 0;
    row.title = item.path;

    const chev = document.createElement('span');
    chev.className = 'chev';
    chev.setAttribute('aria-hidden', 'true');
    if (item.dir) {
      chev.innerHTML = '<svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor"><path d="M3 1.5L7.5 5 3 8.5Z"/></svg>';
    }
    row.appendChild(chev);

    const ico = document.createElement('span');
    ico.className = 'node-ico';
    ico.innerHTML = item.dir ? folderIconSvg(false) : fileIconSvg(item.name);
    row.appendChild(ico);

    const nm = document.createElement('span');
    nm.className = 'name';
    nm.textContent = item.name;
    row.appendChild(nm);

    const g = state.gitChangeMap.get(item.path);
    if (g) {
      const tag = document.createElement('span');
      const code = g.code.trim();
      const cls = code.startsWith('?') ? 'U' : code[0];
      tag.className = 'git-tag ' + cls;
      tag.textContent = code;
      row.appendChild(tag);
    }

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'tree-row-copy';
    copyBtn.title = 'Copy path';
    copyBtn.setAttribute('aria-label', 'Copy path ' + item.path);
    copyBtn.innerHTML = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
    copyBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      navigator.clipboard?.writeText(item.path).then(() => showToast('Copied ' + item.path)).catch(() => {});
    });
    row.appendChild(copyBtn);

    li.appendChild(row);

    const activate = (e) => {
      e.stopPropagation();
      if (item.dir) toggleNode(li, item.path);
      else {
        selectTreeItem(li);
        openFile(item.path);
        if (window.matchMedia('(max-width: 820px)').matches) closeMobileDrawers();
      }
    };
    row.addEventListener('click', activate);
    row.addEventListener('keydown', (e) => {
      const visibleRows = () => $$('.tree-row', treeEl).filter((r) => !r.closest('li.hidden') && r.offsetParent !== null);
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate(e);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        const rows = visibleRows();
        const idx = rows.indexOf(row);
        if (idx >= 0 && idx + 1 < rows.length) rows[idx + 1].focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const rows = visibleRows();
        const idx = rows.indexOf(row);
        if (idx > 0) rows[idx - 1].focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        const rows = visibleRows();
        if (rows.length) rows[0].focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        const rows = visibleRows();
        if (rows.length) rows[rows.length - 1].focus();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (item.dir && !li.classList.contains('open')) toggleNode(li, item.path);
        else if (item.dir && li.classList.contains('open')) {
          const firstChild = li.querySelector(':scope > ul > li:not(.hidden) > .tree-row');
          if (firstChild) firstChild.focus();
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (item.dir && li.classList.contains('open')) {
          toggleNode(li, item.path);
        } else {
          const parentLi = li.parentElement?.closest('li.dir');
          const parentRow = parentLi?.querySelector(':scope > .tree-row');
          if (parentRow) parentRow.focus();
        }
      }
    });
    return li;
  }

  function selectTreeItem(li) {
    $$('#tree li.selected').forEach((x) => {
      x.classList.remove('selected');
      x.setAttribute('aria-selected', 'false');
    });
    if (li) {
      li.classList.add('selected');
      li.setAttribute('aria-selected', 'true');
    }
  }

  function treeListQuery(dirPath) {
    const params = new URLSearchParams({ dir: dirPath });
    if (state.showHidden) params.set('hidden', '1');
    if (state.sortBy === 'recent') params.set('sort', 'recent');
    return '/api/list?' + params.toString();
  }

  async function toggleNode(li, fullPath, forceOpen) {
    const existingUl = li.querySelector(':scope > ul');
    if (existingUl && !forceOpen) {
      existingUl.remove();
      li.classList.remove('open');
      li.setAttribute('aria-expanded', 'false');
      const ico = li.querySelector(':scope > .tree-row .node-ico');
      if (ico) ico.innerHTML = folderIconSvg(false);
      return;
    }
    if (existingUl && forceOpen) return;
    if (li.dataset.loading === '1') return;

    li.dataset.loading = '1';
    let items;
    try {
      items = await fetchJSON(treeListQuery(fullPath));
    } catch (_) {
      delete li.dataset.loading;
      return;
    }
    delete li.dataset.loading;

    const sub = document.createElement('ul');
    sub.setAttribute('role', 'group');
    for (const it of items) {
      const node = createTreeNode(it);
      if (state.currentPath === it.path) {
        node.classList.add('selected');
        node.setAttribute('aria-selected', 'true');
      }
      sub.appendChild(node);
    }
    const prev = li.querySelector(':scope > ul');
    if (prev) prev.remove();
    li.appendChild(sub);
    li.classList.add('open');
    li.setAttribute('aria-expanded', 'true');
    const ico = li.querySelector(':scope > .tree-row .node-ico');
    if (ico) ico.innerHTML = folderIconSvg(true);
  }

  async function initTree(preserveScroll = false) {
    const prevScroll = preserveScroll ? treeEl.scrollTop : 0;
    if (!preserveScroll) {
      treeEl.innerHTML = '<div class="state"><div class="skeleton" style="width:82%"></div><div class="skeleton" style="width:65%"></div><div class="skeleton" style="width:74%"></div></div>';
    }
    try {
      const items = await fetchJSON(treeListQuery('.'));
      treeEl.innerHTML = '';
      const ul = document.createElement('ul');
      for (const it of items) {
        const node = createTreeNode(it);
        if (state.currentPath === it.path) {
          node.classList.add('selected');
          node.setAttribute('aria-selected', 'true');
        }
        ul.appendChild(node);
      }
      treeEl.appendChild(ul);
      if (preserveScroll) treeEl.scrollTop = prevScroll;
    } catch (e) {
      treeEl.innerHTML = `<div class="state"><h3>Could not load tree</h3><p>${escapeHtml(e.message)}</p><button class="btn-primary" id="retryTreeBtn" type="button">Retry</button></div>`;
      $('#retryTreeBtn').addEventListener('click', () => initTree(false));
    }
  }

  async function refreshExpandedDirectory(dirPath) {
    const prevScroll = treeEl.scrollTop;
    if (!dirPath || dirPath === '.') {
      const openPaths = new Set($$('#tree li.dir.open').map((li) => li.dataset.path));
      await initTree(true);
      for (const p of [...openPaths].sort((a, b) => a.length - b.length)) {
        const li = treeEl.querySelector(`li.dir[data-path="${cssEscape(p)}"]`);
        if (li) await toggleNode(li, p, true);
      }
      treeEl.scrollTop = prevScroll;
      return;
    }
    const dirLi = treeEl.querySelector(`li.dir[data-path="${cssEscape(dirPath)}"]`);
    if (!dirLi || !dirLi.classList.contains('open')) return;
    const openSubPaths = new Set($$('li.dir.open', dirLi).map((li) => li.dataset.path));
    const oldUl = dirLi.querySelector(':scope > ul');
    if (oldUl) oldUl.remove();
    dirLi.classList.remove('open');
    await toggleNode(dirLi, dirPath, true);
    for (const p of [...openSubPaths].sort((a, b) => a.length - b.length)) {
      const subLi = dirLi.querySelector(`li.dir[data-path="${cssEscape(p)}"]`);
      if (subLi) await toggleNode(subLi, p, true);
    }
    treeEl.scrollTop = prevScroll;
  }

  async function expandToPath(targetPath) {
    if (!targetPath) return;
    if ((targetPath.startsWith('.') || targetPath.includes('/.')) && !state.showHidden) {
      state.showHidden = true;
      const hb = $('#toggleHiddenBtn');
      if (hb) { hb.setAttribute('aria-pressed', 'true'); hb.classList.add('active'); }
      await refreshExpandedDirectory('.');
      await refreshFilesIndex();
    }
    const parts = targetPath.split('/');
    let acc = '';
    for (let i = 0; i < parts.length; i++) {
      acc = acc ? acc + '/' + parts[i] : parts[i];
      const li = treeEl.querySelector(`li[data-path="${cssEscape(acc)}"]`);
      if (!li) break;
      if (i < parts.length - 1) {
        await toggleNode(li, acc, true);
      } else {
        selectTreeItem(li);
        li.scrollIntoView({ block: 'nearest' });
      }
    }
  }

  function applyTreeGitBadges() {
    $$('#tree li').forEach((li) => {
      const row = li.querySelector(':scope > .tree-row');
      if (!row) return;
      const oldTag = row.querySelector('.git-tag');
      if (oldTag) oldTag.remove();
      const g = state.gitChangeMap.get(li.dataset.path);
      if (g) {
        const tag = document.createElement('span');
        const code = g.code.trim();
        const cls = code.startsWith('?') ? 'U' : code[0];
        tag.className = 'git-tag ' + cls;
        tag.textContent = code;
        row.appendChild(tag);
      }
    });
  }

  // Tree Controls
  $('#expandAllBtn').addEventListener('click', async () => {
    const dirs = $$('#tree li.dir:not(.open)');
    for (const d of dirs) await toggleNode(d, d.dataset.path, true);
  });
  $('#collapseAllBtn').addEventListener('click', () => {
    $$('#tree li.dir.open ul').forEach((u) => u.remove());
    $$('#tree li.dir.open').forEach((li) => {
      li.classList.remove('open');
      li.setAttribute('aria-expanded', 'false');
      const ico = li.querySelector(':scope > .tree-row .node-ico');
      if (ico) ico.innerHTML = folderIconSvg(false);
    });
  });
  $('#revealActiveBtn').addEventListener('click', async () => {
    if (!state.currentPath) { showToast('Open a file first to locate it in Explorer'); return; }
    if ((state.currentPath.startsWith('.') || state.currentPath.includes('/.')) && !state.showHidden) {
      await $('#toggleHiddenBtn').click();
    }
    await expandToPath(state.currentPath);
  });
  const sortTreeBtn = $('#sortTreeBtn');
  function updateSortTreeUI() {
    const isRecent = state.sortBy === 'recent';
    sortTreeBtn.textContent = isRecent ? 'Recent' : 'Name';
    sortTreeBtn.setAttribute('aria-pressed', String(isRecent));
    sortTreeBtn.classList.toggle('active', isRecent);
  }
  updateSortTreeUI();
  sortTreeBtn.addEventListener('click', async () => {
    state.sortBy = state.sortBy === 'recent' ? 'name' : 'recent';
    saveJSONStorage(STORAGE.sortBy, state.sortBy);
    updateSortTreeUI();
    await refreshExpandedDirectory('.');
    if (treeFilterInput.value.trim()) treeFilterInput.dispatchEvent(new Event('input'));
  });
  $('#toggleHiddenBtn').addEventListener('click', async (e) => {
    state.showHidden = !state.showHidden;
    e.currentTarget.setAttribute('aria-pressed', String(state.showHidden));
    e.currentTarget.classList.toggle('active', state.showHidden);
    await refreshExpandedDirectory('.');
    await refreshFilesIndex();
    if (treeFilterInput.value.trim()) treeFilterInput.dispatchEvent(new Event('input'));
  });
  $('#refreshTreeBtn').addEventListener('click', () => refreshExpandedDirectory('.'));

  // Deep Tree Filter (uses indexed paths to auto-expand only matching ancestor folders)
  const treeFilterInput = $('#treeFilterInput');
  const clearTreeFilterBtn = $('#clearTreeFilterBtn');
  const treeFilterCount = $('#treeFilterCount');
  let filterRunSeq = 0;

  treeFilterInput.addEventListener('input', async () => {
    const seq = ++filterRunSeq;
    const q = treeFilterInput.value.trim().toLowerCase();
    clearTreeFilterBtn.hidden = !q;

    if (!q) {
      treeFilterCount.hidden = true;
      $$('#tree li').forEach((li) => li.classList.remove('hidden'));
      return;
    }

    if (state.filesIndex.length === 0) await refreshFilesIndex();
    if (seq !== filterRunSeq) return;

    const matchedFiles = state.filesIndex
      .filter((f) => f.path.toLowerCase().includes(q) || f.name.toLowerCase().includes(q))
      .slice(0, 80);

    // Expand only the ancestor directories needed to reveal matching files
    const ancestorDirs = new Set();
    for (const f of matchedFiles) {
      const parts = f.path.split('/');
      let acc = '';
      for (let i = 0; i < parts.length - 1; i++) {
        acc = acc ? acc + '/' + parts[i] : parts[i];
        ancestorDirs.add(acc);
      }
    }

    for (const dirPath of [...ancestorDirs].sort((a, b) => a.split('/').length - b.split('/').length)) {
      if (seq !== filterRunSeq) return;
      const li = treeEl.querySelector(`li.dir[data-path="${cssEscape(dirPath)}"]`);
      if (li && !li.classList.contains('open')) {
        await toggleNode(li, dirPath, true);
      }
    }
    if (seq !== filterRunSeq) return;

    const all = $$('#tree li');
    all.forEach((li) => {
      const match = (li.dataset.name || '').includes(q) || (li.dataset.path || '').toLowerCase().includes(q);
      li.dataset._match = match ? '1' : '0';
    });
    const byDepth = all.slice().sort((a, b) => $$('li', b).length - $$('li', a).length);
    for (const li of byDepth) {
      if (li.dataset._match === '1') { li.classList.remove('hidden'); continue; }
      const hasChildMatch = $$('li', li).some((c) => c.dataset._match === '1');
      li.classList.toggle('hidden', !hasChildMatch);
    }
    all.filter((li) => li.classList.contains('file')).forEach((li) => li.classList.toggle('hidden', li.dataset._match !== '1'));

    const visibleMatchCount = $$('#tree li.file:not(.hidden)').length;
    treeFilterCount.textContent = String(visibleMatchCount);
    treeFilterCount.hidden = false;
  });
  clearTreeFilterBtn.addEventListener('click', () => {
    treeFilterInput.value = '';
    treeFilterInput.dispatchEvent(new Event('input'));
    treeFilterInput.focus();
  });

  // ---------- Overview Mission Control ----------
  async function openOverview() {
    state.currentPath = null;
    state.highlightLine = null;
    setHash('');
    selectTreeItem(null);
    viewToggleEl.hidden = true;
    staleBanner.hidden = true;
    deletedNotice.hidden = true;
    updatePinButton();
    renderTabBar();
    updateBreadcrumb(null);
    docMetaBarEl.innerHTML = '';
    tocListEl.innerHTML = '';
    tocEmptyEl.hidden = false;
    docInfoPaneEl.innerHTML = '<div class="state"><p>Select a file to inspect metadata, word count, and Git status.</p></div>';

    const token = ++state.activeRequestToken;
    contentEl.setAttribute('aria-busy', 'true');
    try {
      const ov = await fetchJSON('/api/overview');
      if (token !== state.activeRequestToken || state.currentPath !== null) return;
      renderOverview(ov);
    } catch (e) {
      if (token !== state.activeRequestToken) return;
      contentEl.innerHTML = `<div class="content-inner"><div class="state"><h3>Failed to load workspace overview</h3><p>${escapeHtml(e.message)}</p></div></div>`;
    } finally {
      contentEl.setAttribute('aria-busy', 'false');
    }
  }

  function renderOverview(ov) {
    contentEl.innerHTML = '';
    const root = document.createElement('div');
    root.className = 'content-inner ov-grid';
    root.setAttribute('data-overview-root', 'true');

    const gitSummary = ov.git.available
      ? `${ov.git.branch}${ov.git.headShort ? ' @ ' + ov.git.headShort : ''}`
      : 'Non-git workspace';

    root.innerHTML = `
      <section class="ov-hero">
        <div>
          <h1>${escapeHtml(ov.rootName || 'Workspace Brain')}</h1>
          <p>Live engineering knowledge console watching repository files, Git changes, and Universal Engineering Orchestration documentation in real time.</p>
        </div>
        <div class="ov-actions">
          <button class="btn-primary" type="button" id="ovCmdBtn">Quick Jump (Ctrl+K)</button>
          <a class="btn-secondary" href="/static/index.html" target="_blank" rel="noopener">Spec Workbench ↗</a>
        </div>
      </section>

      <section class="kpi-grid" aria-label="Workspace telemetry">
        <div class="kpi-card">
          <span class="kpi-label">Indexed Files</span>
          <span class="kpi-val">${ov.stats.totalFiles}</span>
          <span class="kpi-sub">${ov.stats.totalDirs} folders · ${formatBytes(ov.stats.totalSize)}</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">UEO Surface</span>
          <span class="kpi-val">${ov.ueo.architectureDocs + ov.ueo.workspaceBrainSpecs}</span>
          <span class="kpi-sub">${ov.ueo.architectureDocs} arch · ${ov.ueo.workPackages} WPs · ${ov.ueo.acceptanceRuns} runs</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Git Workspace</span>
          <span class="kpi-val">${ov.git.available ? ov.git.dirtyCount : '—'}</span>
          <span class="kpi-sub">${escapeHtml(gitSummary)}</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Live Watcher</span>
          <span class="kpi-val">${ov.watcher.active ? 'Active' : 'Idle'}</span>
          <span class="kpi-sub">${ov.watcher.clients} client(s) · v${ov.watcher.indexVersion}</span>
        </div>
      </section>

      <section aria-label="Core UEO & Workspace Brain Entrypoints">
        <div class="sec-label" style="margin-bottom:8px;"><span>Engineering Entrypoints</span></div>
        <div class="surface-grid">
          <button type="button" class="surf-card" data-open-doc="docs/architecture/universal-engineering-orchestration/README.md">
            <span class="surf-title">UEO Architecture <span class="badge-count">${ov.ueo.architectureDocs}</span></span>
            <span class="surf-desc">Canonical 13-document target design &amp; operating contract.</span>
          </button>
          <button type="button" class="surf-card" data-open-doc="docs/operations/universal-engineering-orchestration/CURRENT_STATUS.md">
            <span class="surf-title">Programme Status</span>
            <span class="surf-desc">Current stage gates, audits, work packages &amp; acceptance evidence.</span>
          </button>
          <button type="button" class="surf-card" data-open-doc="docs/specs/workspace-brain/SPECIFICATION.md">
            <span class="surf-title">Workspace Brain Spec <span class="badge-count">${ov.ueo.workspaceBrainSpecs}</span></span>
            <span class="surf-desc">Target config schema, lifecycle, and WB-01–WB-16 acceptance rules.</span>
          </button>
          <button type="button" class="surf-card" data-open-doc="AGENTS.md">
            <span class="surf-title">AGENTS.md</span>
            <span class="surf-desc">Repository agent instructions, triage labels, and UEO guardrails.</span>
          </button>
          <button type="button" class="surf-card" data-open-doc="docs/operations/universal-engineering-orchestration/acceptance/runs/2026-12-20-workspace-brain-web-pilot.md">
            <span class="surf-title">Acceptance Runs <span class="badge-count">${ov.ueo.acceptanceRuns}</span></span>
            <span class="surf-desc">Reproducible verification records and unsupported-scope notes.</span>
          </button>
          <button type="button" class="surf-card" id="ovSkillsBtn">
            <span class="surf-title">Agent Skills <span class="badge-count">${ov.ueo.skillsCount}</span></span>
            <span class="surf-desc">Enable dotfiles to browse .agents/skills/ definitions live.</span>
          </button>
        </div>
      </section>

      <section class="card" aria-label="Relationship graph of repository files">
        <div class="card-head">
          <h2>Relationship Graph</h2>
          <div class="graph-controls" role="group" aria-label="Graph controls">
            <button class="gc-btn active" type="button" data-graph-scope="core">Core</button>
            <button class="gc-btn" type="button" data-graph-scope="all">All</button>
            <button class="gc-btn ${graphEngine.edgeMode === 'all' ? '' : 'active'}" type="button" data-graph-edges="strong">Strong links</button>
            <button class="gc-btn ${graphEngine.edgeMode === 'all' ? 'active' : ''}" type="button" data-graph-edges="all">All links</button>
            <button class="gc-btn" type="button" data-graph-hierarchy="1">Hierarchy</button>
            <button class="gc-btn ${graphEngine.layoutMode === 'force' ? '' : 'active'}" type="button" data-graph-layout="flow">Flow</button>
            <button class="gc-btn ${graphEngine.layoutMode === 'force' ? 'active' : ''}" type="button" data-graph-layout="force">Force</button>
            <button class="gc-btn active" type="button" data-graph-view="graph">Graph</button>
            <button class="gc-btn" type="button" data-graph-view="table">Table</button>
            <span class="graph-stats" id="ovGraphStats">—</span>
          </div>
        </div>
        <div class="graph-wrap" id="ovGraphWrap" aria-label="Interactive force-directed graph of file relationships">
          <canvas id="ovGraphCanvas" aria-hidden="true"></canvas>
          <div class="graph-tooltip" id="ovGraphTip" role="status"></div>
        </div>
        <div class="graph-legend" id="ovGraphLegend" aria-hidden="true"></div>
        <div class="graph-table" id="ovGraphTable" hidden></div>
      </section>

      <section class="two-col">
        <div class="card">
          <div class="card-head">
            <h2>Recently Modified Files</h2>
            <span class="badge-count">${ov.recentFiles.length}</span>
          </div>
          <div class="card-body" id="ovRecentList"></div>
        </div>
        <div class="card">
          <div class="card-head">
            <h2>Language &amp; File Mix</h2>
            <span class="badge-count">${ov.stats.topExtensions.length}</span>
          </div>
          <div class="card-body" id="ovExtList"></div>
        </div>
      </section>
    `;

    contentEl.appendChild(root);
    $('#ovCmdBtn', root).addEventListener('click', openCommandPalette);
    $('#ovSkillsBtn', root).addEventListener('click', async () => {
      if (!state.showHidden) {
        $('#toggleHiddenBtn').click();
      }
      switchSidebarTab('files');
      showToast('Dotfiles enabled — expand .agents/skills');
    });
    $$('[data-open-doc]', root).forEach((btn) => {
      btn.addEventListener('click', () => openFile(btn.dataset.openDoc));
    });

    graphWireControls(root);
    renderGraph();

    const recentBox = $('#ovRecentList', root);
    if (ov.recentFiles.length === 0) {
      recentBox.innerHTML = '<div class="state"><p>No visible files yet.</p></div>';
    } else {
      for (const f of ov.recentFiles.slice(0, 8)) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'row-btn';
        b.innerHTML = fileIconSvg(f.name) +
          `<span class="rb-main mono" style="font-size:12px;">${escapeHtml(f.path)}</span>` +
          `<span class="rb-sub">${escapeHtml(formatRelative(f.mtime))}</span>`;
        b.addEventListener('click', () => openFile(f.path));
        recentBox.appendChild(b);
      }
    }

    const extBox = $('#ovExtList', root);
    const maxExt = Math.max(1, ...ov.stats.topExtensions.map((x) => x.count));
    for (const item of ov.stats.topExtensions) {
      const pct = Math.round((item.count / maxExt) * 100);
      const row = document.createElement('div');
      row.style.cssText = 'padding: 6px 8px; display:flex; align-items:center; gap:10px; font-size:12px;';
      row.innerHTML = `<span class="mono" style="width:68px; color:var(--ink-2);">${escapeHtml(item.ext)}</span>
        <div style="flex:1; height:6px; border-radius:999px; background:var(--panel); overflow:hidden;">
          <div style="width:${pct}%; height:100%; background:var(--accent); border-radius:999px;"></div>
        </div>
        <span class="tnum" style="width:36px; text-align:right; color:var(--muted);">${item.count}</span>`;
      extBox.appendChild(row);
    }
  }

  // ---------- Relationship Graph (Overview) ----------
  const graphEngine = {
    data: null,
    nodes: [],
    edges: [],
    clusterColor: new Map(),
    running: false,
    alpha: 0,
    layoutMode: 'flow',
    edgeMode: 'strong',    hoverNode: null,
    dragNode: null,
    dragPan: null,
    lastKey: null,
    raf: 0,
    pan: { x: 0, y: 0, scale: 1 },
    lastPointer: null,
    moved: 0,
    ctx: null,
    canvas: null,
    wrap: null,
    tip: null,
    width: 0,
    height: 0,
    dpr: 1,
    edgeColor: { link: '#38bdf8', import: '#f59e0b', ref: '#a78bfa', contains: '#64748b' }
  };
  window.__graphEngine = graphEngine;

  function graphSeedLayout() {
    const clusters = [...new Set(graphEngine.nodes.map((n) => n.cluster))];
    const clusterIdx = new Map(clusters.map((c, i) => [c, i]));
    const counts = new Map();
    for (const n of graphEngine.nodes) counts.set(n.cluster, (counts.get(n.cluster) || 0) + 1);
    const nClusters = Math.max(1, clusters.length);
    const clusterCenter = new Map();
    const bigR = Math.min(graphEngine.width, graphEngine.height) * 0.38;
    clusters.forEach((c, i) => {
      const ang = (i / nClusters) * Math.PI * 2 - Math.PI / 2;
      const cx = graphEngine.width / 2 + Math.cos(ang) * bigR;
      const cy = graphEngine.height / 2 + Math.sin(ang) * bigR;
      clusterCenter.set(c, { x: cx, y: cy });
    });
    const perCluster = new Map();
    for (const n of graphEngine.nodes) {
      const cc = clusterCenter.get(n.cluster) || { x: graphEngine.width / 2, y: graphEngine.height / 2 };
      const cnt = counts.get(n.cluster) || 1;
      const idx = perCluster.get(n.cluster) || 0;
      perCluster.set(n.cluster, idx + 1);
      const ang = (idx / cnt) * Math.PI * 2;
      const r = 18 + Math.sqrt(cnt) * 11;
      n.x = cc.x + Math.cos(ang) * r + (Math.random() - 0.5) * 8;
      n.y = cc.y + Math.sin(ang) * r + (Math.random() - 0.5) * 8;
      n.vx = 0;
      n.vy = 0;
    }
    graphEngine.alpha = 1;
  }

  function graphStep() {
    const nodes = graphEngine.nodes;
    const edges = graphEngine.edges;
    const area = Math.max(40000, graphEngine.width * graphEngine.height);
    const k = Math.sqrt(area / Math.max(1, nodes.length)) * 1.35;
    const alpha = graphEngine.alpha;

    // Repulsion
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        let dx = a.x - b.x;
        let dy = a.y - b.y;
        let d2 = dx * dx + dy * dy;
        if (d2 < 1) { dx = (Math.random() - 0.5); dy = (Math.random() - 0.5); d2 = dx * dx + dy * dy; }
        const d = Math.sqrt(d2);
        const force = (k * k) / d * 0.075 * alpha;
        const fx = (dx / d) * force;
        const fy = (dy / d) * force;
        a.vx += fx; a.vy += fy;
        b.vx -= fx; b.vy -= fy;
      }
    }
    // Spring attraction
    for (const e of edges) {
      const s = nodes.find((n) => n.id === e.source);
      const t = nodes.find((n) => n.id === e.target);
      if (!s || !t) continue;
      const dx = s.x - t.x;
      const dy = s.y - t.y;
      const d = Math.max(1, Math.sqrt(dx * dx + dy * dy));
      const rest = k * 1.45;
      const force = ((d - rest) / d) * 0.05 * alpha;
      s.vx -= dx * force; s.vy -= dy * force;
      t.vx += dx * force; t.vy += dy * force;
    }
    // Integrate + centering toward cluster mean
    const clusterMean = new Map();
    const clusterCnt = new Map();
    for (const n of nodes) {
      const m = clusterMean.get(n.cluster) || { x: 0, y: 0 };
      m.x += n.x; m.y += n.y;
      clusterMean.set(n.cluster, m);
      clusterCnt.set(n.cluster, (clusterCnt.get(n.cluster) || 0) + 1);
    }
    for (const n of nodes) {
      const m = clusterMean.get(n.cluster);
      const cnt = clusterCnt.get(n.cluster) || 1;
      const cx = m.x / cnt;
      const cy = m.y / cnt;
      n.vx += (cx - n.x) * 0.012 * alpha;
      n.vy += (cy - n.y) * 0.012 * alpha;
      n.vx *= 0.82;
      n.vy *= 0.82;
      n.x += n.vx;
      n.y += n.vy;
      // Keep inside a padded bounds box
      const pad = 60;
      if (n.x < pad) { n.x = pad; n.vx *= -0.3; }
      if (n.x > graphEngine.width - pad) { n.x = graphEngine.width - pad; n.vx *= -0.3; }
      if (n.y < pad) { n.y = pad; n.vy *= -0.3; }
      if (n.y > graphEngine.height - pad) { n.y = graphEngine.height - pad; n.vy *= -0.3; }
    }
    // Collision resolution: keep node bodies from overlapping
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.max(0.01, Math.sqrt(dx * dx + dy * dy));
        const min = graphNodeRadius(a) + graphNodeRadius(b) + 10;
        if (d < min) {
          const push = (min - d) / 2;
          const ux = dx / d;
          const uy = dy / d;
          a.x -= ux * push; a.y -= uy * push;
          b.x += ux * push; b.y += uy * push;
        }
      }
    }
    graphEngine.alpha = Math.max(0, alpha - 0.004);
  }

  function graphNodeRadius(n) {
    return 3.5 + Math.min(9, Math.sqrt(Math.max(0, n.degree || 0)) * 1.7);
  }

  function graphToScreen(n) {
    return {
      x: n.x * graphEngine.pan.scale + graphEngine.pan.x,
      y: n.y * graphEngine.pan.scale + graphEngine.pan.y
    };
  }

  // ---------- Flow diagram layout (layered, left-to-right) ----------
  function graphFlowLayout() {
    const g = graphEngine;
    const nodes = g.nodes;
    const edges = g.edges;
    const layer = new Map();
    const adj = new Map();
    const rev = new Map();
    for (const n of nodes) { adj.set(n.id, []); rev.set(n.id, []); }
    for (const e of edges) {
      if (adj.has(e.source) && rev.has(e.target)) {
        adj.get(e.source).push(e.target);
        rev.get(e.target).push(e.source);
      }
    }
    // Longest-path layering; nodes without incoming edges start at layer 0.
    const incoming = new Map(nodes.map((n) => [n.id, rev.get(n.id).length]));
    const queue = [];
    for (const n of nodes) if ((incoming.get(n.id) || 0) === 0) { layer.set(n.id, 0); queue.push(n.id); }
    let guard = 0;
    while (queue.length && guard++ < nodes.length * 2) {
      const id = queue.shift();
      for (const t of adj.get(id) || []) {
        const candidate = (layer.get(id) || 0) + 1;
        if (candidate > (layer.get(t) || -1)) layer.set(t, candidate);
        queue.push(t);
      }
    }
    // Any remaining (cycles / isolated): append after the deepest layer.
    let maxLayer = 0;
    for (const n of nodes) if (layer.has(n.id)) maxLayer = Math.max(maxLayer, layer.get(n.id));
    const leftover = nodes.filter((n) => !layer.has(n.id));
    for (const n of leftover) layer.set(n.id, maxLayer + 1);
    if (leftover.length) maxLayer += 1;

    // Barycenter ordering passes to reduce crossings.
    const layers = [];
    for (let i = 0; i <= maxLayer; i++) layers.push([]);
    for (const n of nodes) layers[layer.get(n.id)].push(n);
    const orderPass = (dir, useRev) => {
      for (let i = 0; i <= maxLayer; i++) {
        const li = dir === 'fwd' ? i : maxLayer - i;
        const rows = layers[li];
        const neighbors = useRev ? rev : adj;
        rows.sort((a, b) => {
          const bary = (n) => {
            const ns = (neighbors.get(n.id) || []).map((x) => layer.get(x)).filter((v) => v !== undefined);
            if (!ns.length) return n._seed || 0;
            return ns.reduce((s, v) => s + v, 0) / ns.length;
          };
          return bary(a) - bary(b);
        });
      }
    };
    // Seed stable initial order by path so barycenter has a starting point.
    for (const n of nodes) n._seed = Math.random();
    for (let pass = 0; pass < 4; pass++) { orderPass('fwd', true); orderPass('bwd', false); }
    for (const n of nodes) delete n._seed;

    // Position: layer index on x, row index on y, centered.
    const layerCounts = layers.map((l) => l.length);
    const maxRows = Math.max(1, ...layerCounts);
    const hPad = 90;
    const vPad = 70;
    const availW = Math.max(320, g.width - hPad * 2);
    const availH = Math.max(320, g.height - vPad * 2);
    const layerGap = maxLayer > 0 ? availW / maxLayer : availW;
    const rowGap = maxRows > 1 ? availH / (maxRows - 1) : availH;
    layers.forEach((rows, li) => {
      const x = hPad + (maxLayer > 0 ? (li / maxLayer) * availW : availW / 2);
      rows.forEach((n, ri) => {
        const y = vPad + ((maxRows - 1) - ri) * rowGap;
        n.x = x;
        n.y = y;
        n.vx = 0;
        n.vy = 0;
      });
    });
    g.layerMap = layer;
    g.maxLayer = maxLayer;
    g.alpha = 0;
    g.running = false;
  }

  function graphDraw() {
    const g = graphEngine;
    const ctx = g.ctx;
    if (!ctx) return;
    ctx.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
    ctx.clearRect(0, 0, g.width, g.height);
    ctx.save();
    ctx.translate(g.pan.x, g.pan.y);
    ctx.scale(g.pan.scale, g.pan.scale);

    const hoverNeighbors = new Set();
    if (g.hoverNode) {
      hoverNeighbors.add(g.hoverNode.id);
      for (const e of g.edges) {
        if (e.source === g.hoverNode.id) hoverNeighbors.add(e.target);
        else if (e.target === g.hoverNode.id) hoverNeighbors.add(e.source);
      }
    }
    const dimmed = g.hoverNode !== null;

    // Edges
    for (const e of g.edges) {
      const s = g.nodes.find((n) => n.id === e.source);
      const t = g.nodes.find((n) => n.id === e.target);
      if (!s || !t) continue;
      const active = !dimmed || (hoverNeighbors.has(s.id) && hoverNeighbors.has(t.id));
      ctx.globalAlpha = dimmed && !active ? 0.03 : active ? 0.9 : 0.16;
      ctx.strokeStyle = g.edgeColor[e.kind] || '#64748b';
      ctx.lineWidth = (e.kind === 'contains' ? 0.5 : 1) / g.pan.scale;
      ctx.beginPath();
      if (g.layoutMode === 'flow' && g.layerMap) {
        const ls = g.layerMap.get(s.id);
        const lt = g.layerMap.get(t.id);
        const r = graphNodeRadius(t) + 3;
        if (lt !== undefined && ls !== undefined && lt <= ls) {
          // Back edge: arc looping above/below
          const dx = t.x - s.x;
          const dy = t.y - s.y;
          const dist = Math.max(1, Math.sqrt(dx * dx + dy * dy));
          const nx = -dy / dist;
          const ny = dx / dist;
          const loop = 22;
          ctx.moveTo(s.x, s.y);
          ctx.bezierCurveTo(s.x + nx * loop, s.y + ny * loop, t.x + nx * loop, t.y + ny * loop, t.x, t.y);
          ctx.stroke();
          ctx.globalAlpha = 1;
          continue;
        }
        const midX = (s.x + t.x) / 2;
        ctx.moveTo(s.x + r, s.y);
        ctx.bezierCurveTo(midX, s.y, midX, t.y, t.x - r, t.y);
        ctx.stroke();
        // Arrowhead
        const ang = 0;
        const tipX = t.x - r;
        const tipY = t.y;
        const ah = Math.max(4, 6 / g.pan.scale);
        ctx.fillStyle = g.edgeColor[e.kind] || '#64748b';
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(tipX - ah, tipY - ah * 0.6);
        ctx.lineTo(tipX - ah, tipY + ah * 0.6);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
      } else {
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(t.x, t.y);
        ctx.stroke();
      }
    }

    // Nodes: draw bodies first, then labels with collision avoidance
    for (const n of g.nodes) {
      const r = graphNodeRadius(n);
      const isHover = g.hoverNode && g.hoverNode.id === n.id;
      const isNeighbor = g.hoverNode && hoverNeighbors.has(n.id);
      ctx.globalAlpha = dimmed && !isHover && !isNeighbor ? 0.25 : 1;
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fillStyle = g.clusterColor.get(n.cluster) || '#38bdf8';
      ctx.fill();
      if (isHover) {
        ctx.lineWidth = 2 / g.pan.scale;
        ctx.strokeStyle = '#e6edf7';
        ctx.stroke();
      }
    }
    // Labels: flow mode labels every node (hubs first, collision-checked);
    // force mode labels hubs + hover only.
    const labelable = g.nodes
      .filter((n) => g.layoutMode === 'flow' ? g.pan.scale > 0.45 : ((n.degree >= 6 || (g.hoverNode && g.hoverNode.id === n.id)) && g.pan.scale > 0.5))
      .sort((a, b) => {
        const ah = g.hoverNode && g.hoverNode.id === a.id ? 1 : 0;
        const bh = g.hoverNode && g.hoverNode.id === b.id ? 1 : 0;
        if (ah !== bh) return bh - ah;
        return (b.degree || 0) - (a.degree || 0);
      });
    const lastLabelY = new Map();
    const minLabelGap = 13 / Math.min(2, Math.max(0.3, g.pan.scale));
    for (const n of labelable) {
      const isHover = g.hoverNode && g.hoverNode.id === n.id;
      const isNeighbor = g.hoverNode && hoverNeighbors.has(n.id);
      const layer = g.layerMap ? g.layerMap.get(n.id) : undefined;
      const lastY = lastLabelY.get(layer) ?? -Infinity;
      if (!isHover && Math.abs(n.y - lastY) < minLabelGap) continue;
      const r = graphNodeRadius(n);
      ctx.globalAlpha = dimmed && !isHover && !isNeighbor ? 0.3 : 0.95;
      ctx.fillStyle = isHover ? '#ffffff' : '#cbd5e1';
      ctx.font = `${Math.max(8, 10 / g.pan.scale)}px ${getComputedStyle(document.body).getPropertyValue('--font-mono') || 'monospace'}`;
      const label = n.name.length > 26 ? n.name.slice(0, 25) + '…' : n.name;
      const tw = ctx.measureText(label).width;
      const onRightEdge = layer !== undefined && g.maxLayer !== undefined && layer === g.maxLayer;
      const lx = onRightEdge ? n.x - r - tw - 4 / g.pan.scale : n.x + r + 4 / g.pan.scale;
      ctx.fillText(label, lx, n.y + 3.5 / g.pan.scale);
      lastLabelY.set(layer, n.y);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function graphHitTest(px, py) {
    const g = graphEngine;
    let best = null;
    let bestD = Infinity;
    for (const n of g.nodes) {
      const s = graphToScreen(n);
      const r = graphNodeRadius(n) * g.pan.scale + 5;
      const dx = px - s.x;
      const dy = py - s.y;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < r && d < bestD) { bestD = d; best = n; }
    }
    return best;
  }

  function graphShowTip(node, px, py) {
    const tip = graphEngine.tip;
    if (!tip) return;
    if (!node) {
      tip.classList.remove('visible');
      tip.innerHTML = '';
      return;
    }
    const clusterLabel = (graphEngine.data.clusters.find((c) => c.id === node.cluster) || {}).label || node.cluster;
    tip.innerHTML = `<div class="gt-path">${escapeHtml(node.id)}</div>
      <div class="gt-sub">${escapeHtml(clusterLabel)} · in ${node.inDegree} / out ${node.outDegree}${node.gitStatus ? ' · git: ' + escapeHtml(node.gitStatus) : ''}</div>
      <div class="gt-sub">Click to open</div>`;
    const wrapRect = graphEngine.wrap.getBoundingClientRect();
    const tipW = Math.min(340, tip.offsetWidth || 240);
    let x = px - wrapRect.left + 14;
    let y = py - wrapRect.top + 14;
    if (x + tipW > wrapRect.width - 8) x = px - wrapRect.left - tipW - 14;
    tip.style.left = x + 'px';
    tip.style.top = y + 'px';
    tip.classList.add('visible');
  }

  function graphRenderTable() {
    const table = document.getElementById('ovGraphTable');
    if (!table) return;
    table.innerHTML = '';
    const sorted = [...graphEngine.nodes].sort((a, b) => b.degree - a.degree);
    for (const n of sorted) {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'gt-row';
      const color = graphEngine.clusterColor.get(n.cluster) || '#38bdf8';
      const clusterLabel = (graphEngine.data.clusters.find((c) => c.id === n.cluster) || {}).label || n.cluster;
      row.innerHTML = `<span class="gt-cluster"><span class="gl-dot" style="background:${color}"></span>${escapeHtml(clusterLabel)}</span>
        <span class="gt-path">${escapeHtml(n.id)}</span>
        <span class="gt-deg">in ${n.inDegree} · out ${n.outDegree}</span>`;
      row.addEventListener('click', () => openFile(n.id));
      table.appendChild(row);
    }
  }

  function graphRenderLegend() {
    const legend = document.getElementById('ovGraphLegend');
    if (!legend) return;
    const parts = [];
    for (const c of graphEngine.data.clusters) {
      parts.push(`<span class="gl-item"><span class="gl-dot" style="background:${c.color}"></span>${escapeHtml(c.label)}</span>`);
    }
    for (const [kind, color] of Object.entries(graphEngine.edgeColor)) {
      parts.push(`<span class="gl-item"><span class="gl-edge" style="border-color:${color}"></span>${kind}</span>`);
    }
    legend.innerHTML = parts.join('');
  }

  function graphTick() {
    if (graphEngine.alpha > 0.008) {
      for (let i = 0; i < 3; i++) graphStep();
      graphDraw();
      graphEngine.raf = requestAnimationFrame(graphTick);
    } else {
      graphEngine.alpha = 0;
      graphDraw();
      graphEngine.running = false;
    }
  }

  function graphStart() {
    if (graphEngine.running) return;
    graphEngine.running = true;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      for (let i = 0; i < 260 && graphEngine.alpha > 0.008; i++) graphStep();
      graphEngine.alpha = 0;
      graphEngine.running = false;
      graphDraw();
    } else {
      graphEngine.raf = requestAnimationFrame(graphTick);
    }
  }

  function graphResize() {
    const g = graphEngine;
    const wrap = document.getElementById('ovGraphWrap');
    const canvas = document.getElementById('ovGraphCanvas');
    if (!wrap || !canvas) return;
    g.wrap = wrap;
    g.canvas = canvas;
    g.ctx = canvas.getContext('2d');
    g.tip = document.getElementById('ovGraphTip');
    const rect = wrap.getBoundingClientRect();
    g.width = Math.max(200, rect.width);
    g.height = Math.max(200, rect.height);
    g.dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(g.width * g.dpr);
    canvas.height = Math.round(g.height * g.dpr);
    canvas.style.width = g.width + 'px';
    canvas.style.height = g.height + 'px';
    if (g.nodes.length) graphDraw();
  }

  function graphBindEvents() {
    const g = graphEngine;
    const wrap = g.wrap;
    if (!wrap || wrap.dataset.graphBound === '1') return;
    wrap.dataset.graphBound = '1';

    wrap.addEventListener('pointerdown', (e) => {
      g.lastPointer = { x: e.clientX, y: e.clientY };
      g.moved = 0;
      const rect = wrap.getBoundingClientRect();
      const hit = graphHitTest(e.clientX - rect.left, e.clientY - rect.top);
      if (hit) {
        g.dragNode = hit;
        wrap.setPointerCapture(e.pointerId);
      } else {
        g.dragPan = { x: g.pan.x - e.clientX + rect.left, y: g.pan.y - e.clientY + rect.top, px: e.clientX, py: e.clientY };
        wrap.classList.add('dragging');
        wrap.setPointerCapture(e.pointerId);
      }
    });
    wrap.addEventListener('pointermove', (e) => {
      const rect = wrap.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      if (g.dragNode) {
        g.moved += Math.abs(e.clientX - g.lastPointer.x) + Math.abs(e.clientY - g.lastPointer.y);
        g.lastPointer = { x: e.clientX, y: e.clientY };
        g.dragNode.x = (px - g.pan.x) / g.pan.scale;
        g.dragNode.y = (py - g.pan.y) / g.pan.scale;
        graphDraw();
        if (g.layoutMode !== 'flow' && !g.running && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          g.alpha = Math.max(g.alpha, 0.08);
          g.running = true;
          g.raf = requestAnimationFrame(graphTick);
        }
        return;
      }
      if (g.dragPan) {
        g.moved += Math.abs(e.clientX - g.lastPointer.x) + Math.abs(e.clientY - g.lastPointer.y);
        g.lastPointer = { x: e.clientX, y: e.clientY };
        g.pan.x = e.clientX + g.dragPan.x - rect.left;
        g.pan.y = e.clientY + g.dragPan.y - rect.top;
        graphDraw();
        return;
      }
      const hit = graphHitTest(px, py);
      if (hit !== g.hoverNode) {
        g.hoverNode = hit;
        graphDraw();
        graphShowTip(hit, e.clientX, e.clientY);
        wrap.style.cursor = hit ? 'pointer' : 'grab';
      } else if (hit) {
        graphShowTip(hit, e.clientX, e.clientY);
      }
    });
    const endDrag = (e) => {
      if (g.dragNode) {
        if (g.moved < 6) openFile(g.dragNode.id);
        g.dragNode = null;
      }
      if (g.dragPan) {
        g.dragPan = null;
        wrap.classList.remove('dragging');
      }
      g.moved = 0;
    };
    wrap.addEventListener('pointerup', endDrag);
    wrap.addEventListener('pointercancel', endDrag);
    wrap.addEventListener('pointerleave', () => {
      g.hoverNode = null;
      graphDraw();
      graphShowTip(null, 0, 0);
    });
    wrap.addEventListener('wheel', (e) => {
      e.preventDefault();
      const rect = wrap.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const factor = Math.exp(-e.deltaY * 0.0012);
      const newScale = Math.min(3, Math.max(0.3, g.pan.scale * factor));
      const k = newScale / g.pan.scale;
      g.pan.x = px - (px - g.pan.x) * k;
      g.pan.y = py - (py - g.pan.y) * k;
      g.pan.scale = newScale;
      graphDraw();
    }, { passive: false });
    window.addEventListener('resize', graphResize);
  }

  function graphApplyEdgeFilter(mode) {
    const g = graphEngine;
    if (!g.allEdges) return;
    g.edgeMode = mode || 'strong';
    g.edges = g.edgeMode === 'all' ? g.allEdges : g.allEdges.filter((e) => e.kind === 'link' || e.kind === 'import');
    const statsEl = document.getElementById('ovGraphStats');
    if (statsEl && g.data) statsEl.textContent = `${g.data.stats.nodeCount} nodes · ${g.edges.length} links · ${g.data.stats.isolatedCount} isolated`;
    if (g.layoutMode === 'flow') {
      graphFlowLayout();
      graphDraw();
      return;
    }
    g.alpha = Math.max(g.alpha, 0.15);
    graphDraw();
    if (!g.running && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      g.running = true;
      g.raf = requestAnimationFrame(graphTick);
    }
  }

  async function renderGraph() {
    const wrap = document.getElementById('ovGraphWrap');
    const statsEl = document.getElementById('ovGraphStats');
    const tableEl = document.getElementById('ovGraphTable');
    if (!wrap || !statsEl) return;
    const scope = (document.querySelector('[data-graph-scope].active') || {}).dataset?.graphScope || 'core';
    const hierarchy = document.querySelector('[data-graph-hierarchy].active') ? '1' : '0';
    const key = scope + '|' + hierarchy;
    if (key === graphEngine.lastKey && graphEngine.data) {
      // Live refresh: reuse cached data and node positions, skip re-simulation
      const edgeMode = document.querySelector('[data-graph-edges].active')?.dataset.graphEdges || 'strong';
      if (graphEngine.edgeMode !== edgeMode) graphApplyEdgeFilter(edgeMode);
      statsEl.textContent = `${graphEngine.data.stats.nodeCount} nodes · ${graphEngine.edges.length} links · ${graphEngine.data.stats.isolatedCount} isolated`;
      if (tableEl) {
        graphRenderTable();
        const viewBtn = document.querySelector('[data-graph-view="table"]');
        tableEl.hidden = !(viewBtn && viewBtn.classList.contains('active'));
      }
      graphRenderLegend();
      graphResize();
      const layoutMode = document.querySelector('[data-graph-layout].active')?.dataset.graphLayout || 'flow';
      if (graphEngine.layoutMode !== layoutMode) {
        graphEngine.layoutMode = layoutMode;
        if (layoutMode === 'flow') graphFlowLayout();
        else { graphSeedLayout(); graphStart(); }
      }
      graphBindEvents();
      graphDraw();
      return;
    }
    statsEl.textContent = 'Loading graph…';
    let data;
    try {
      data = await fetchJSON('/api/graph?scope=' + encodeURIComponent(scope) + '&hierarchy=' + hierarchy);
    } catch (e) {
      statsEl.textContent = 'Unavailable';
      let errBox = document.getElementById('ovGraphErr');
      if (!errBox) {
        errBox = document.createElement('div');
        errBox.id = 'ovGraphErr';
        errBox.className = 'graph-empty';
        errBox.style.cssText = 'position:absolute; inset:0; display:flex; align-items:center; justify-content:center; background:var(--bg);';
        wrap.appendChild(errBox);
      }
      errBox.innerHTML = 'Failed to load relationship graph: ' + escapeHtml(e.message);
      return;
    }
    graphEngine.lastKey = key;
    graphEngine.data = data;
    graphEngine.nodes = data.nodes.map((n) => ({ ...n }));
    graphEngine.allEdges = data.edges;
    graphEngine.clusterColor = new Map(data.clusters.map((c) => [c.id, c.color]));
    graphEngine.pan = { x: 0, y: 0, scale: 1 };
    graphEngine.hoverNode = null;
    const edgeMode = document.querySelector('[data-graph-edges].active')?.dataset.graphEdges || 'strong';
    graphApplyEdgeFilter(edgeMode);
    const errBox = document.getElementById('ovGraphErr');
    if (errBox) errBox.remove();
    if (tableEl) {
      graphRenderTable();
      const viewBtn = document.querySelector('[data-graph-view="table"]');
      tableEl.hidden = !(viewBtn && viewBtn.classList.contains('active'));
    }
    graphResize();
    graphEngine.layoutMode = document.querySelector('[data-graph-layout].active')?.dataset.graphLayout || 'flow';
    if (graphEngine.layoutMode === 'flow') {
      graphFlowLayout();
      graphDraw();
    } else {
      graphSeedLayout();
      graphStart();
    }
    graphRenderLegend();
    graphBindEvents();
  }

  function graphWireControls(root) {
    $$('[data-graph-scope]', root).forEach((btn) => {
      btn.addEventListener('click', () => {
        $$('[data-graph-scope]', root).forEach((b) => b.classList.toggle('active', b === btn));
        renderGraph();
      });
    });
    const hierarchyBtn = $('[data-graph-hierarchy]', root);
    if (hierarchyBtn) {
      hierarchyBtn.addEventListener('click', () => {
        hierarchyBtn.classList.toggle('active');
        renderGraph();
      });
    }
    $$('[data-graph-edges]', root).forEach((btn) => {
      btn.addEventListener('click', () => {
        $$('[data-graph-edges]', root).forEach((b) => b.classList.toggle('active', b === btn));
        graphApplyEdgeFilter(btn.dataset.graphEdges);
      });
    });
    $$('[data-graph-layout]', root).forEach((btn) => {
      btn.addEventListener('click', () => {
        $$('[data-graph-layout]', root).forEach((b) => b.classList.toggle('active', b === btn));
        const g = graphEngine;
        if (!g.nodes.length) return;
        g.layoutMode = btn.dataset.graphLayout;
        g.hoverNode = null;
        if (g.layoutMode === 'flow') {
          graphFlowLayout();
          graphDraw();
        } else {
          graphSeedLayout();
          graphStart();
        }
      });
    });
    $$('[data-graph-view]', root).forEach((btn) => {
      btn.addEventListener('click', () => {
        $$('[data-graph-view]', root).forEach((b) => b.classList.toggle('active', b === btn));
        const table = document.getElementById('ovGraphTable');
        const wrap = document.getElementById('ovGraphWrap');
        const legend = document.getElementById('ovGraphLegend');
        const graphMode = btn.dataset.graphView === 'graph';
        if (table) table.hidden = graphMode;
        if (wrap) wrap.hidden = !graphMode;
        if (legend) legend.hidden = !graphMode;
        if (graphMode) graphResize();
      });
    });
  }

  // ---------- Document Loading & Rendering ----------
  function updateBreadcrumb(p) {
    breadcrumbEl.innerHTML = '';
    const homeBtn = document.createElement('button');
    homeBtn.type = 'button';
    homeBtn.className = 'bc-btn';
    homeBtn.textContent = 'workspace';
    homeBtn.addEventListener('click', openOverview);
    breadcrumbEl.appendChild(homeBtn);

    if (!p) {
      const sep = document.createElement('span');
      sep.className = 'bc-sep';
      sep.textContent = '/';
      breadcrumbEl.appendChild(sep);
      const cur = document.createElement('span');
      cur.className = 'bc-current';
      cur.textContent = 'Overview';
      breadcrumbEl.appendChild(cur);
      return;
    }

    const parts = p.split('/');
    let acc = '';
    parts.forEach((part, idx) => {
      const sep = document.createElement('span');
      sep.className = 'bc-sep';
      sep.textContent = '/';
      breadcrumbEl.appendChild(sep);

      acc = acc ? acc + '/' + part : part;
      if (idx < parts.length - 1) {
        const dirTarget = acc;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bc-btn';
        btn.textContent = part;
        btn.addEventListener('click', () => {
          switchSidebarTab('files');
          expandToPath(dirTarget + '/_');
          const li = treeEl.querySelector(`li.dir[data-path="${cssEscape(dirTarget)}"]`);
          if (li) {
            toggleNode(li, dirTarget, true);
            li.scrollIntoView({ block: 'nearest' });
          }
        });
        breadcrumbEl.appendChild(btn);
      } else {
        const cur = document.createElement('span');
        cur.className = 'bc-current';
        cur.textContent = part;
        breadcrumbEl.appendChild(cur);
      }
    });
  }

  function updateDocHeader(p, meta, extra = {}) {
    docMetaBarEl.innerHTML = '';
    if (!p) return;

    if (meta) {
      if (meta.size !== undefined) {
        const s = document.createElement('span');
        s.className = 'meta-chip tnum';
        s.textContent = formatBytes(meta.size);
        docMetaBarEl.appendChild(s);
      }
      if (meta.lines !== null && meta.lines !== undefined) {
        const l = document.createElement('span');
        l.className = 'meta-chip tnum';
        l.textContent = meta.lines + ' lines';
        docMetaBarEl.appendChild(l);
      }
      if (meta.words > 40) {
        const mins = Math.max(1, Math.round(meta.words / 220));
        const r = document.createElement('span');
        r.className = 'meta-chip tnum';
        r.textContent = `${mins} min read`;
        docMetaBarEl.appendChild(r);
      }
      if (meta.mtime) {
        const m = document.createElement('span');
        m.className = 'meta-chip';
        m.title = formatDateTime(meta.mtime);
        m.textContent = 'Modified ' + formatRelative(meta.mtime);
        docMetaBarEl.appendChild(m);
      }
    }

    if (extra.liveSynced) {
      const syncChip = document.createElement('span');
      syncChip.className = 'meta-chip sync-ok';
      syncChip.textContent = 'Synced live';
      docMetaBarEl.appendChild(syncChip);
    }

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'mini-action';
    copyBtn.textContent = 'Copy path';
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(p);
        copyBtn.textContent = 'Copied';
        setTimeout(() => { copyBtn.textContent = 'Copy path'; }, 1400);
      } catch (_) {}
    });
    docMetaBarEl.appendChild(copyBtn);

    const dlLink = document.createElement('a');
    dlLink.className = 'mini-action';
    dlLink.href = '/api/raw?path=' + encodeURIComponent(p);
    dlLink.download = p.split('/').pop();
    dlLink.textContent = 'Download';
    docMetaBarEl.appendChild(dlLink);
  }

  function renderDocInfoInspector(p, meta, text) {
    const ext = p.split('.').pop().toLowerCase();
    const g = state.gitChangeMap.get(p);
    const headings = text && /\.(md|markdown|mdx)$/i.test(p) ? (text.match(/^#{1,4}\s+.+$/gm) || []).length : 0;
    docInfoPaneEl.innerHTML = `
      <dl class="info-dl">
        <div class="info-row"><dt>Path</dt><dd class="mono" style="font-size:11px;">${escapeHtml(p)}</dd></div>
        <div class="info-row"><dt>Extension</dt><dd class="mono">.${escapeHtml(ext)}</dd></div>
        <div class="info-row"><dt>Size</dt><dd class="tnum">${meta ? escapeHtml(formatBytes(meta.size)) : '—'}</dd></div>
        <div class="info-row"><dt>Lines</dt><dd class="tnum">${meta && meta.lines != null ? meta.lines : '—'}</dd></div>
        <div class="info-row"><dt>Words</dt><dd class="tnum">${meta && meta.words != null ? meta.words : '—'}</dd></div>
        <div class="info-row"><dt>Headings</dt><dd class="tnum">${headings}</dd></div>
        <div class="info-row"><dt>Git State</dt><dd>${g ? escapeHtml(g.label + ' (' + g.code + ')') : 'clean'}</dd></div>
        <div class="info-row"><dt>Modified</dt><dd>${meta && meta.mtime ? escapeHtml(formatDateTime(meta.mtime)) : '—'}</dd></div>
      </dl>
    `;
  }

  async function openFile(p, options = {}) {
    if (!p) return;
    const { preserveScroll = false, liveSynced = false, view = null, line = null } = options;
    const prevScrollTop = preserveScroll ? contentEl.scrollTop : 0;
    const isSameFile = state.currentPath === p;

    state.currentPath = p;
    state.highlightLine = line;
    if (view) state.viewMode = view;
    else if (!isSameFile) state.viewMode = 'rendered';

    addOpenTab(p);
    setHash(p);
    staleBanner.hidden = true;
    deletedNotice.hidden = true;
    updateBreadcrumb(p);
    updatePinButton();
    renderTabBar();

    const isImg = /\.(png|jpe?g|gif|svg|webp|ico|bmp)$/i.test(p);
    viewToggleEl.hidden = isImg;
    $$('#viewToggle button').forEach((b) => b.classList.toggle('active', b.dataset.view === state.viewMode));

    if (!preserveScroll) {
      contentEl.innerHTML = '<div class="content-inner"><div class="skeleton" style="width:55%"></div><div class="skeleton" style="width:85%"></div><div class="skeleton" style="width:68%"></div></div>';
    }

    const token = ++state.activeRequestToken;
    contentEl.setAttribute('aria-busy', 'true');

    try {
      const meta = await fetchJSON('/api/meta?path=' + encodeURIComponent(p)).catch(() => null);
      if (token !== state.activeRequestToken) return;

      updateDocHeader(p, meta, { liveSynced });

      if (isImg) {
        renderImage(p);
        renderDocInfoInspector(p, meta, null);
        tocListEl.innerHTML = '';
        tocEmptyEl.hidden = false;
      } else if (state.viewMode === 'diff') {
        const diffData = await fetchJSON('/api/git/diff?path=' + encodeURIComponent(p));
        if (token !== state.activeRequestToken) return;
        renderDiffView(diffData);
        renderDocInfoInspector(p, meta, null);
        tocListEl.innerHTML = '';
        tocEmptyEl.hidden = false;
      } else {
        const text = await fetchText('/api/docs?path=' + encodeURIComponent(p));
        if (token !== state.activeRequestToken) return;
        state.rawCache.set(p, { text, meta, mtime: meta ? meta.mtime : Date.now() });
        await renderDocument(p, text);
        renderDocInfoInspector(p, meta, text);
      }

      if (preserveScroll) {
        requestAnimationFrame(() => { contentEl.scrollTop = prevScrollTop; });
      } else if (state.highlightLine) {
        requestAnimationFrame(() => {
          const row = contentEl.querySelector(`[data-line="${state.highlightLine}"]`);
          if (row) row.scrollIntoView({ block: 'center' });
        });
      } else {
        contentEl.scrollTop = 0;
      }

      expandToPath(p).catch(() => {});
    } catch (e) {
      if (token !== state.activeRequestToken) return;
      contentEl.innerHTML = `<div class="content-inner"><div class="state"><h3>Could not load file</h3><p>${escapeHtml(e.message)}</p><button class="btn-primary" id="retryDocBtn" type="button">Retry</button></div></div>`;
      $('#retryDocBtn').addEventListener('click', () => openFile(p, options));
    } finally {
      contentEl.setAttribute('aria-busy', 'false');
    }
  }

  // ---------- Format Renderers ----------
  function fallbackMarkdown(mdText) {
    // Clean, zero-dependency markdown renderer when CDN marked isn't loaded yet
    const lines = String(mdText).split(/\r?\n/);
    const out = [];
    let inCode = false;
    let codeLang = '';
    let codeBuf = [];
    let inList = false;

    const closeList = () => { if (inList) { out.push('</ul>'); inList = false; } };
    const inline = (s) => escapeHtml(s)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');

    for (const rawLine of lines) {
      if (rawLine.startsWith('```')) {
        closeList();
        if (!inCode) {
          inCode = true;
          codeLang = rawLine.slice(3).trim();
          codeBuf = [];
        } else {
          const cls = codeLang ? ` class="language-${escapeHtml(codeLang)}"` : '';
          out.push(`<pre><code${cls}>${escapeHtml(codeBuf.join('\n'))}</code></pre>`);
          inCode = false;
        }
        continue;
      }
      if (inCode) { codeBuf.push(rawLine); continue; }
      const h = rawLine.match(/^(#{1,4})\s+(.*)$/);
      if (h) { closeList(); out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`); continue; }
      const li = rawLine.match(/^[-*]\s+(.*)$/);
      if (li) {
        if (!inList) { out.push('<ul>'); inList = true; }
        out.push(`<li>${inline(li[1])}</li>`);
        continue;
      }
      closeList();
      if (!rawLine.trim()) continue;
      if (rawLine.startsWith('> ')) { out.push(`<blockquote>${inline(rawLine.slice(2))}</blockquote>`); continue; }
      out.push(`<p>${inline(rawLine)}</p>`);
    }
    closeList();
    return out.join('\n');
  }

  async function renderDocument(p, text) {
    if (state.viewMode === 'raw') {
      renderNumberedCode(text, p, p.split('.').pop().toLowerCase(), false);
      tocListEl.innerHTML = '';
      tocEmptyEl.hidden = false;
      return;
    }

    const ext = p.split('.').pop().toLowerCase();
    if (/\.(md|markdown|mdx)$/i.test(p)) {
      await renderMarkdown(text, p);
      return;
    }
    tocListEl.innerHTML = '';
    tocEmptyEl.hidden = false;

    if (ext === 'json') renderJSON(text, p);
    else if (ext === 'html' || ext === 'htm') renderHTML(text, p);
    else if (ext === 'csv' || ext === 'tsv') renderCSV(text, ext === 'tsv' ? '\t' : ',');
    else renderNumberedCode(text, p, ext, true);
  }

  const SAFE_MD_TAGS = new Set([
    'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'br', 'hr', 'blockquote',
    'pre', 'code', 'ul', 'ol', 'li', 'table', 'thead', 'tbody', 'tfoot',
    'tr', 'th', 'td', 'strong', 'b', 'em', 'i', 'del', 's', 'a', 'img',
    'span', 'div', 'sub', 'sup', 'kbd', 'details', 'summary', 'input'
  ]);
  const DROP_MD_SUBTREE_TAGS = new Set([
    'script', 'style', 'iframe', 'frame', 'frameset', 'object', 'embed',
    'applet', 'svg', 'math', 'form', 'textarea', 'select', 'button',
    'option', 'link', 'meta', 'base', 'noscript', 'template'
  ]);
  const SAFE_MD_ATTRS = new Set(['title', 'id', 'class', 'colspan', 'rowspan', 'align', 'start', 'open', 'alt', 'width', 'height']);

  function isSafeMarkdownUrl(raw, allowMailto) {
    const cleaned = String(raw || '').replace(/[\u0000-\u0020\u007f]+/g, '');
    if (!cleaned || cleaned.startsWith('#')) return true;
    if (cleaned.startsWith('//')) return false;
    const scheme = cleaned.match(/^([a-z][a-z0-9+.-]*):/i);
    if (!scheme) return true;
    const proto = scheme[1].toLowerCase();
    return proto === 'http' || proto === 'https' || (allowMailto && proto === 'mailto');
  }

  function copySafeMarkdownAttrs(srcEl, dstEl, tag) {
    for (const attr of Array.from(srcEl.attributes)) {
      const name = attr.name.toLowerCase();
      if (name === 'href' && tag === 'a' && isSafeMarkdownUrl(attr.value, true)) {
        dstEl.setAttribute('href', attr.value);
      } else if (name === 'src' && tag === 'img' && isSafeMarkdownUrl(attr.value, false)) {
        dstEl.setAttribute('src', attr.value);
      } else if (SAFE_MD_ATTRS.has(name)) {
        dstEl.setAttribute(name, attr.value);
      }
    }
    if (tag === 'input' && srcEl.getAttribute('type')?.toLowerCase() === 'checkbox') {
      dstEl.setAttribute('type', 'checkbox');
      dstEl.setAttribute('disabled', '');
      if (srcEl.hasAttribute('checked')) dstEl.setAttribute('checked', '');
    }
  }

  function cloneSanitizedNodes(srcParent, dstParent, targetDoc) {
    for (const node of Array.from(srcParent.childNodes)) {
      if (node.nodeType === Node.TEXT_NODE) {
        dstParent.appendChild(targetDoc.createTextNode(node.textContent || ''));
        continue;
      }
      if (node.nodeType !== Node.ELEMENT_NODE) continue;
      const tag = node.tagName.toLowerCase();
      if (DROP_MD_SUBTREE_TAGS.has(tag)) continue;
      if (!SAFE_MD_TAGS.has(tag)) {
        cloneSanitizedNodes(node, dstParent, targetDoc);
        continue;
      }
      if (tag === 'input' && node.getAttribute('type')?.toLowerCase() !== 'checkbox') continue;
      const clean = targetDoc.createElement(tag);
      copySafeMarkdownAttrs(node, clean, tag);
      cloneSanitizedNodes(node, clean, targetDoc);
      dstParent.appendChild(clean);
    }
  }

  function sanitizeMarkdownHtml(rawHtml) {
    // Parse into an inert document so scripts and event handlers never execute before filtering.
    const parsed = new DOMParser().parseFromString(String(rawHtml || ''), 'text/html');
    const frag = document.createDocumentFragment();
    cloneSanitizedNodes(parsed.body, frag, document);
    return frag;
  }

  async function renderMarkdown(text, p) {
    const html = typeof window.marked !== 'undefined'
      ? window.marked.parse(text, { gfm: true, breaks: false })
      : fallbackMarkdown(text);

    contentEl.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'content-inner prose';
    wrap.appendChild(sanitizeMarkdownHtml(html));
    contentEl.appendChild(wrap);

    // Transform GitHub-style alerts [!NOTE], [!TIP], [!IMPORTANT], [!WARNING], [!CAUTION]
    $$('blockquote', wrap).forEach((bq) => {
      const firstP = bq.querySelector('p');
      if (!firstP) return;
      const m = firstP.innerHTML.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](?:<br\s*\/?>|\s)*/i);
      if (!m) return;
      const kind = m[1].toLowerCase();
      firstP.innerHTML = firstP.innerHTML.slice(m[0].length);
      const box = document.createElement('div');
      box.className = 'callout ' + kind;
      box.innerHTML = `<div class="callout-title">${escapeHtml(m[1])}</div>`;
      while (bq.firstChild) box.appendChild(bq.firstChild);
      bq.replaceWith(box);
    });

    // Responsive table wrapper
    $$('table', wrap).forEach((tbl) => {
      const sc = document.createElement('div');
      sc.className = 'table-scroll';
      tbl.parentNode.insertBefore(sc, tbl);
      sc.appendChild(tbl);
    });

    // Intercept relative SPA links
    wrap.addEventListener('click', (e) => {
      const a = e.target.closest('a');
      if (!a) return;
      const href = a.getAttribute('href');
      if (!href) return;
      if (href.startsWith('#')) {
        const targetEl = document.getElementById(href.slice(1));
        if (targetEl) { e.preventDefault(); targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
        return;
      }
      if (href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('//')) {
        a.target = '_blank';
        a.rel = 'noopener';
        return;
      }
      e.preventDefault();
      const base = state.currentPath ? state.currentPath.split('/').slice(0, -1).join('/') : '';
      const resolved = resolvePath(base, href);
      if (resolved) openFile(resolved);
    });

    // Mermaid blocks
    const mermaidBlocks = $$('code.language-mermaid', wrap);
    if (mermaidBlocks.length > 0 && window.mermaid) {
      for (const block of mermaidBlocks) {
        const pre = block.closest('pre');
        const src = block.textContent;
        const card = document.createElement('div');
        card.className = 'mermaid-card';
        const head = document.createElement('div');
        head.className = 'code-head';
        head.innerHTML = '<span class="code-lang">Mermaid Diagram</span><div class="code-tools"><button type="button" data-mz="-0.15">−</button><button type="button" data-mz="0">Reset</button><button type="button" data-mz="0.15">+</button><button type="button" data-msrc>Source</button></div>';
        const stage = document.createElement('div');
        stage.className = 'mermaid-stage';
        const rawSrc = document.createElement('pre');
        rawSrc.hidden = true;
        rawSrc.innerHTML = `<code>${escapeHtml(src)}</code>`;

        card.appendChild(head);
        card.appendChild(stage);
        card.appendChild(rawSrc);

        try {
          const id = 'wb-mmd-' + (++state.mermaidCounter);
          const { svg } = await window.mermaid.render(id, src);
          stage.innerHTML = svg;
          let zoom = 1;
          $$('[data-mz]', head).forEach((btn) => {
            btn.addEventListener('click', () => {
              const delta = Number(btn.dataset.mz);
              zoom = delta === 0 ? 1 : Math.max(0.5, Math.min(2.2, zoom + delta));
              const svgEl = stage.querySelector('svg');
              if (svgEl) svgEl.style.transform = `scale(${zoom})`;
            });
          });
          $('[data-msrc]', head).addEventListener('click', () => {
            rawSrc.hidden = !rawSrc.hidden;
            stage.hidden = !rawSrc.hidden;
          });
        } catch (_) {
          stage.hidden = true;
          rawSrc.hidden = false;
        }
        if (pre) pre.replaceWith(card);
      }
    }

    // Syntax highlighting + code-wrap header
    $$('pre', wrap).forEach((pre) => {
      if (pre.closest('.mermaid-card')) return;
      const codeEl = pre.querySelector('code');
      const m = codeEl ? codeEl.className.match(/language-(\w+)/) : null;
      const lang = m ? m[1] : '';
      if (window.hljs && codeEl) {
        try { window.hljs.highlightElement(codeEl); } catch (_) {}
      }
      const box = document.createElement('div');
      box.className = 'code-wrap';
      const head = document.createElement('div');
      head.className = 'code-head';
      head.innerHTML = `<span class="code-lang">${escapeHtml(lang || 'text')}</span><div class="code-tools"><button type="button" data-copy>Copy</button></div>`;
      $('[data-copy]', head).addEventListener('click', async (e) => {
        try {
          await navigator.clipboard.writeText(codeEl ? codeEl.textContent : pre.textContent);
          e.target.textContent = 'Copied';
          setTimeout(() => { e.target.textContent = 'Copy'; }, 1400);
        } catch (_) {}
      });
      if (lang === 'html' || lang === 'xml') {
        const pv = document.createElement('button');
        pv.type = 'button';
        pv.textContent = 'Preview';
        pv.addEventListener('click', () => {
          const existing = box.querySelector('iframe');
          if (existing) { existing.remove(); return; }
          const iframe = document.createElement('iframe');
          iframe.className = 'preview-frame';
          iframe.setAttribute('sandbox', 'allow-scripts');
          iframe.srcdoc = codeEl ? codeEl.textContent : pre.textContent;
          box.appendChild(iframe);
        });
        $('.code-tools', head).appendChild(pv);
      }
      pre.parentNode.insertBefore(box, pre);
      box.appendChild(head);
      box.appendChild(pre);
    });

    // Headings & TOC
    const headings = $$('h1, h2, h3, h4', wrap);
    tocListEl.innerHTML = '';
    if (headings.length === 0) {
      tocEmptyEl.hidden = false;
    } else {
      tocEmptyEl.hidden = true;
      headings.forEach((h, i) => {
        const rawText = h.textContent.trim();
        if (!h.id) h.id = 'h-' + i + '-' + slugify(rawText);
        const a = document.createElement('a');
        a.className = 'heading-anchor';
        a.href = '#' + h.id;
        a.textContent = '#';
        a.setAttribute('aria-label', 'Anchor for ' + rawText);
        h.appendChild(a);

        const li = document.createElement('li');
        li.className = 'l' + h.tagName[1];
        li.dataset.tocText = rawText.toLowerCase();
        const link = document.createElement('a');
        link.href = '#' + h.id;
        link.textContent = rawText;
        link.addEventListener('click', (e) => {
          e.preventDefault();
          h.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        li.appendChild(link);
        tocListEl.appendChild(li);
      });
    }
    bindScrollSpy(headings);
  }

  let currentSpyHeadings = [];
  contentEl.addEventListener('scroll', () => {
    if (!currentSpyHeadings.length) return;
    let activeId = null;
    const top = contentEl.scrollTop + 40;
    for (const h of currentSpyHeadings) {
      if (h.offsetTop <= top) activeId = h.id;
    }
    $$('#tocList a').forEach((a) => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + activeId);
    });
  });
  function bindScrollSpy(headings) {
    currentSpyHeadings = [...headings];
  }

  function renderNumberedCode(text, p, ext, highlight) {
    contentEl.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'content-inner';
    const box = document.createElement('div');
    box.className = 'code-wrap';

    const head = document.createElement('div');
    head.className = 'code-head';
    head.innerHTML = `<span class="code-lang">${escapeHtml(ext || 'text')}</span>
      <div class="code-tools">
        <button type="button" id="wrapLinesBtn">Wrap</button>
        <button type="button" id="copyCodeBtn">Copy</button>
      </div>`;
    box.appendChild(head);

    const scroll = document.createElement('div');
    scroll.style.overflow = 'auto';
    const tbl = document.createElement('div');
    tbl.className = 'numbered-code';

    const lines = text.split(/\r?\n/);
    const maxRender = Math.min(lines.length, 4000);
    const frag = document.createDocumentFragment();
    for (let i = 0; i < maxRender; i++) {
      const lineNo = i + 1;
      const row = document.createElement('div');
      row.className = 'nc-row' + (state.highlightLine === lineNo ? ' hl' : '');
      row.dataset.line = String(lineNo);

      const num = document.createElement('span');
      num.className = 'nc-num';
      num.textContent = String(lineNo);

      const code = document.createElement('span');
      code.className = 'nc-line';
      code.textContent = lines[i] || ' ';

      row.appendChild(num);
      row.appendChild(code);
      frag.appendChild(row);
    }
    tbl.appendChild(frag);
    scroll.appendChild(tbl);
    box.appendChild(scroll);

    if (lines.length > maxRender) {
      const note = document.createElement('div');
      note.className = 'code-head';
      note.textContent = `Showing first ${maxRender} of ${lines.length} lines. Use Download for full file.`;
      box.appendChild(note);
    }

    wrap.appendChild(box);
    contentEl.appendChild(wrap);

    $('#wrapLinesBtn', head).addEventListener('click', () => box.classList.toggle('wrap-lines'));
    $('#copyCodeBtn', head).addEventListener('click', async (e) => {
      try {
        await navigator.clipboard.writeText(text);
        e.target.textContent = 'Copied';
        setTimeout(() => { e.target.textContent = 'Copy'; }, 1400);
      } catch (_) {}
    });
  }

  function renderJSON(text, p) {
    let parsed = null;
    try { parsed = JSON.parse(text); } catch (_) {}
    if (parsed === null) {
      renderNumberedCode(text, p, 'json', false);
      return;
    }

    contentEl.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'content-inner';
    const box = document.createElement('div');
    box.className = 'code-wrap';

    const pretty = JSON.stringify(parsed, null, 2);
    const head = document.createElement('div');
    head.className = 'code-head';
    head.innerHTML = `<span class="code-lang">JSON Inspector</span>
      <div class="code-tools">
        <button type="button" id="jsonExpandAllBtn">Expand All</button>
        <button type="button" id="jsonCollapseAllBtn">Collapse All</button>
        <button type="button" id="jsonModeBtn">Formatted Source</button>
        <button type="button" id="jsonCopyBtn">Copy JSON</button>
      </div>`;
    box.appendChild(head);

    const treeContainer = document.createElement('div');
    treeContainer.className = 'json-tree';
    treeContainer.appendChild(buildJsonTree(parsed, '$', 0));
    box.appendChild(treeContainer);

    const srcContainer = document.createElement('pre');
    srcContainer.hidden = true;
    const code = document.createElement('code');
    code.className = 'language-json';
    code.textContent = pretty;
    srcContainer.appendChild(code);
    box.appendChild(srcContainer);

    wrap.appendChild(box);
    contentEl.appendChild(wrap);

    if (window.hljs) try { window.hljs.highlightElement(code); } catch (_) {}

    $('#jsonExpandAllBtn', head).addEventListener('click', () => {
      $$('.jt-sub', treeContainer).forEach((el) => { el.hidden = false; });
      $$('.jt-toggle', treeContainer).forEach((btn) => { if (btn.textContent) btn.textContent = '▾'; });
    });
    $('#jsonCollapseAllBtn', head).addEventListener('click', () => {
      $$('.jt-sub', treeContainer).forEach((el) => { el.hidden = true; });
      $$('.jt-toggle', treeContainer).forEach((btn) => { if (btn.textContent) btn.textContent = '▸'; });
    });
    $('#jsonModeBtn', head).addEventListener('click', (e) => {
      const showingTree = !treeContainer.hidden;
      treeContainer.hidden = showingTree;
      srcContainer.hidden = !showingTree;
      e.target.textContent = showingTree ? 'Tree View' : 'Formatted Source';
    });
    $('#jsonCopyBtn', head).addEventListener('click', async (e) => {
      try {
        await navigator.clipboard.writeText(pretty);
        e.target.textContent = 'Copied';
        setTimeout(() => { e.target.textContent = 'Copy JSON'; }, 1400);
      } catch (_) {}
    });
  }

  function buildJsonTree(val, jsonPath, depth) {
    const frag = document.createDocumentFragment();
    const isObj = val !== null && typeof val === 'object';
    if (!isObj) {
      const span = document.createElement('span');
      if (typeof val === 'string') { span.className = 'jt-str'; span.textContent = JSON.stringify(val); }
      else if (typeof val === 'number') { span.className = 'jt-num'; span.textContent = String(val); }
      else if (typeof val === 'boolean') { span.className = 'jt-bool'; span.textContent = String(val); }
      else { span.className = 'jt-null'; span.textContent = 'null'; }
      frag.appendChild(span);
      return frag;
    }
    const keys = Object.keys(val);
    const isArr = Array.isArray(val);
    const container = document.createElement('div');
    if (depth > 0) container.className = 'jt-node';

    for (const k of keys.slice(0, 200)) {
      const child = val[k];
      const childIsObj = child !== null && typeof child === 'object';
      const childPath = isArr ? `${jsonPath}[${k}]` : `${jsonPath}.${k}`;

      const row = document.createElement('div');
      row.className = 'jt-row';

      let subBox = null;
      if (childIsObj && Object.keys(child).length > 0) {
        const tgl = document.createElement('button');
        tgl.type = 'button';
        tgl.className = 'jt-toggle';
        const expanded = depth < 2;
        tgl.textContent = expanded ? '▾' : '▸';
        tgl.setAttribute('aria-label', 'Toggle ' + k);
        row.appendChild(tgl);
        subBox = document.createElement('div');
        subBox.className = 'jt-sub';
        subBox.hidden = !expanded;
        subBox.appendChild(buildJsonTree(child, childPath, depth + 1));
        tgl.addEventListener('click', () => {
          subBox.hidden = !subBox.hidden;
          tgl.textContent = subBox.hidden ? '▸' : '▾';
        });
      } else {
        const sp = document.createElement('span');
        sp.className = 'jt-toggle';
        row.appendChild(sp);
      }

      const keyBtn = document.createElement('button');
      keyBtn.type = 'button';
      keyBtn.className = 'jt-key';
      keyBtn.textContent = isArr ? `[${k}]` : k;
      keyBtn.title = 'Copy path: ' + childPath;
      keyBtn.addEventListener('click', () => {
        navigator.clipboard?.writeText(childPath).then(() => showToast('Copied ' + childPath)).catch(() => {});
      });
      row.appendChild(keyBtn);

      const colon = document.createElement('span');
      colon.textContent = ':';
      colon.style.color = 'var(--faint)';
      row.appendChild(colon);

      if (childIsObj) {
        const count = Object.keys(child).length;
        const sum = document.createElement('span');
        sum.className = 'jt-null';
        sum.textContent = Array.isArray(child) ? `Array(${count})` : `Object(${count})`;
        row.appendChild(sum);
      } else {
        row.appendChild(buildJsonTree(child, childPath, depth + 1));
      }

      container.appendChild(row);
      if (subBox) container.appendChild(subBox);
    }
    frag.appendChild(container);
    return frag;
  }

  function renderHTML(text, p) {
    contentEl.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'content-inner';

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'html-src-toggle';
    toggle.textContent = 'Source';
    toggle.setAttribute('aria-label', 'Toggle HTML source view');

    const iframe = document.createElement('iframe');
    iframe.className = 'preview-frame';
    iframe.setAttribute('sandbox', 'allow-scripts');
    iframe.srcdoc = text;

    const pre = document.createElement('pre');
    pre.hidden = true;
    pre.innerHTML = `<code>${escapeHtml(text)}</code>`;

    toggle.addEventListener('click', () => {
      pre.hidden = !pre.hidden;
      iframe.hidden = !pre.hidden;
      toggle.textContent = pre.hidden ? 'Source' : 'Preview';
    });

    wrap.appendChild(iframe);
    wrap.appendChild(pre);
    wrap.appendChild(toggle);
    contentEl.appendChild(wrap);
  }

  function renderCSV(text, delim) {
    const rows = text.trim().split(/\r?\n/).slice(0, 300).map((r) => r.split(delim));
    if (rows.length === 0) { renderNumberedCode(text, '', 'csv', false); return; }
    contentEl.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'content-inner prose';
    const scroll = document.createElement('div');
    scroll.className = 'table-scroll';
    const tbl = document.createElement('table');
    const thead = document.createElement('thead');
    const hr = document.createElement('tr');
    rows[0].forEach((c) => { const th = document.createElement('th'); th.textContent = c; hr.appendChild(th); });
    thead.appendChild(hr);
    tbl.appendChild(thead);
    const tbody = document.createElement('tbody');
    rows.slice(1).forEach((r) => {
      const tr = document.createElement('tr');
      r.forEach((c) => { const td = document.createElement('td'); td.className = 'tnum'; td.textContent = c; tr.appendChild(td); });
      tbody.appendChild(tr);
    });
    tbl.appendChild(tbody);
    scroll.appendChild(tbl);
    wrap.appendChild(scroll);
    contentEl.appendChild(wrap);
  }

  function renderImage(p) {
    contentEl.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'content-inner';
    const box = document.createElement('div');
    box.className = 'code-wrap';
    box.innerHTML = `<div class="code-head"><span class="code-lang">Image · ${escapeHtml(p)}</span><div class="code-tools"><span id="imgDim" class="tnum"></span><button type="button" id="imgCheckerBtn">Checkerboard</button></div></div>`;
    const stage = document.createElement('div');
    stage.className = 'img-stage';
    const img = document.createElement('img');
    img.src = '/api/raw?path=' + encodeURIComponent(p) + '&t=' + Date.now();
    img.alt = p;
    img.addEventListener('load', () => {
      const dim = $('#imgDim', box);
      if (dim) dim.textContent = `${img.naturalWidth} × ${img.naturalHeight}px`;
    });
    stage.appendChild(img);
    box.appendChild(stage);
    wrap.appendChild(box);
    contentEl.appendChild(wrap);
    $('#imgCheckerBtn', box).addEventListener('click', () => stage.classList.toggle('checker'));
  }

  function renderDiffView(diffData) {
    contentEl.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'content-inner';
    if (!diffData.available) {
      wrap.innerHTML = '<div class="state"><h3>Git not available</h3><p>This workspace does not have an active Git repository.</p></div>';
      contentEl.appendChild(wrap);
      return;
    }
    if (!diffData.hasDiff || !diffData.diff) {
      wrap.innerHTML = `<div class="state"><h3>Working tree clean</h3><p>No uncommitted changes for <span class="mono">${escapeHtml(diffData.path)}</span>.</p></div>`;
      contentEl.appendChild(wrap);
      return;
    }
    const box = document.createElement('div');
    box.className = 'code-wrap';
    box.innerHTML = `<div class="code-head"><span class="code-lang">Git Diff · ${escapeHtml(diffData.status)}</span><div class="code-tools"><button type="button" id="copyPatchBtn">Copy Patch</button></div></div>`;
    const dt = document.createElement('div');
    dt.className = 'diff-table';
    for (const line of diffData.diff.split(/\r?\n/)) {
      const row = document.createElement('div');
      let cls = 'diff-line';
      if (line.startsWith('@@')) cls += ' hunk';
      else if (line.startsWith('+++') || line.startsWith('---') || line.startsWith('diff ') || line.startsWith('index ') || line.startsWith('new file')) cls += ' meta';
      else if (line.startsWith('+')) cls += ' add';
      else if (line.startsWith('-')) cls += ' del';
      row.className = cls;
      row.textContent = line || ' ';
      dt.appendChild(row);
    }
    box.appendChild(dt);
    wrap.appendChild(box);
    contentEl.appendChild(wrap);
    $('#copyPatchBtn', box).addEventListener('click', async (e) => {
      try {
        await navigator.clipboard.writeText(diffData.diff);
        e.target.textContent = 'Copied';
        setTimeout(() => { e.target.textContent = 'Copy Patch'; }, 1400);
      } catch (_) {}
    });
  }

  // ---------- View Mode Toggle ----------
  viewToggleEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-view]');
    if (!btn || !state.currentPath) return;
    state.viewMode = btn.dataset.view;
    $$('#viewToggle button').forEach((b) => b.classList.toggle('active', b === btn));
    openFile(state.currentPath, { view: state.viewMode });
  });

  // ---------- Sidebar & Inspector Tabs ----------
  function switchSidebarTab(tabId) {
    $$('#sbTabs button').forEach((b) => {
      const active = b.dataset.sbTab === tabId;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });
    $('#sbPaneFiles').classList.toggle('active', tabId === 'files');
    $('#sbPaneSearch').classList.toggle('active', tabId === 'search');
    $('#sbPaneGit').classList.toggle('active', tabId === 'git');
    if (tabId === 'git') refreshGitPanel();
  }
  $('#sbTabs').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-sb-tab]');
    if (b) switchSidebarTab(b.dataset.sbTab);
  });

  function switchInspectorTab(tabId) {
    $$('#inspectorTabs button').forEach((b) => {
      const active = b.dataset.inspTab === tabId;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });
    $('#inspPaneOutline').classList.toggle('active', tabId === 'outline');
    $('#inspPaneLive').classList.toggle('active', tabId === 'live');
    $('#inspPaneInfo').classList.toggle('active', tabId === 'info');
  }
  $('#inspectorTabs').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-insp-tab]');
    if (b) switchInspectorTab(b.dataset.inspTab);
  });

  $('#tocFilterInput').addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    $$('#tocList li').forEach((li) => {
      li.hidden = q ? !(li.dataset.tocText || '').includes(q) : false;
    });
  });

  // ---------- Content Search ----------
  let contentSearchTimer = null;
  const contentSearchInput = $('#contentSearchInput');
  const searchCaseBtn = $('#searchCaseBtn');
  const searchRegexBtn = $('#searchRegexBtn');
  const searchExtSelect = $('#searchExtSelect');

  function triggerContentSearch() {
    clearTimeout(contentSearchTimer);
    const q = contentSearchInput.value.trim();
    const box = $('#contentSearchResults');
    if (q.length < 2) {
      box.innerHTML = '<div class="state"><p>Type 2+ characters to search file contents with line numbers.</p></div>';
      return;
    }
    contentSearchTimer = setTimeout(async () => {
      const params = new URLSearchParams({
        q,
        root: '.',
        case: searchCaseBtn.getAttribute('aria-pressed') === 'true' ? '1' : '0',
        regex: searchRegexBtn.getAttribute('aria-pressed') === 'true' ? '1' : '0',
        ext: searchExtSelect.value
      });
      try {
        const res = await fetch('/api/search?' + params.toString());
        const data = await res.json();
        if (!res.ok) {
          box.innerHTML = `<div class="state"><p>${escapeHtml(data.error || 'Search error')}</p></div>`;
          return;
        }
        if (!data.results || data.results.length === 0) {
          box.innerHTML = `<div class="state"><p>No matches for "${escapeHtml(q)}".</p></div>`;
          return;
        }
        box.innerHTML = '';
        for (const r of data.results) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'sr-item';
          btn.innerHTML = `
            <div class="sr-top">
              <span class="sr-path">${escapeHtml(r.path)}</span>
              <span class="sr-cnt">${r.matchCount}</span>
            </div>
            <div class="sr-snippet"><span class="sr-line">L${r.line}:</span>${escapeHtml(r.snippet)}</div>
          `;
          btn.addEventListener('click', () => {
            openFile(r.path, { view: /\.(md|markdown)$/i.test(r.path) ? 'rendered' : 'raw', line: r.line });
          });
          box.appendChild(btn);
        }
      } catch (e) {
        box.innerHTML = `<div class="state"><p>${escapeHtml(e.message)}</p></div>`;
      }
    }, 260);
  }
  contentSearchInput.addEventListener('input', triggerContentSearch);
  searchCaseBtn.addEventListener('click', () => {
    searchCaseBtn.setAttribute('aria-pressed', String(searchCaseBtn.getAttribute('aria-pressed') !== 'true'));
    triggerContentSearch();
  });
  searchRegexBtn.addEventListener('click', () => {
    searchRegexBtn.setAttribute('aria-pressed', String(searchRegexBtn.getAttribute('aria-pressed') !== 'true'));
    triggerContentSearch();
  });
  searchExtSelect.addEventListener('change', triggerContentSearch);

  // ---------- Git Status ----------
  async function refreshGitPanel() {
    try {
      const g = await fetchJSON('/api/git/status');
      state.gitStatus = g;
      state.gitChangeMap.clear();
      if (g.available && Array.isArray(g.changes)) {
        for (const c of g.changes) state.gitChangeMap.set(c.path, c);
      }

      if (g.available && g.dirtyCount > 0) {
        gitDirtyBadgeEl.hidden = false;
        gitDirtyBadgeEl.textContent = String(g.dirtyCount);
        gitDirtyBadgeEl.classList.toggle('warn', true);
      } else {
        gitDirtyBadgeEl.hidden = true;
      }

      applyTreeGitBadges();
      renderTabBar();
      renderGitSidebar(g);
    } catch (_) {}
  }

  function renderGitSidebar(g) {
    if (!g.available) {
      gitPanelEl.innerHTML = `<div class="state"><h3>Git Unavailable</h3><p>${escapeHtml(g.reason || 'Not a Git repository.')}</p></div>`;
      return;
    }
    gitPanelEl.innerHTML = `
      <div class="git-head-card">
        <div class="git-branch-row">
          <span class="git-branch-pill" data-git-branch>${escapeHtml(g.branch || 'HEAD')}</span>
          <span class="git-sha">${escapeHtml(g.headShort || '')}</span>
        </div>
        <div style="font-size:11.5px; color:var(--muted);">
          ${g.dirtyCount === 0 ? 'Working tree clean' : `${g.dirtyCount} change(s) · ${g.modifiedCount} modified · ${g.untrackedCount} untracked`}
        </div>
      </div>
    `;

    const chHead = document.createElement('div');
    chHead.className = 'sec-label';
    chHead.innerHTML = `<span>Changed Files</span><span>${g.changes.length}</span>`;
    gitPanelEl.appendChild(chHead);

    const chList = document.createElement('div');
    chList.className = 'git-list';
    if (g.changes.length === 0) {
      const empty = document.createElement('div');
      empty.style.cssText = 'font-size:12px; color:var(--faint); padding:4px;';
      empty.textContent = 'No uncommitted changes.';
      chList.appendChild(empty);
    } else {
      for (const c of g.changes) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'git-file-btn';
        const code = c.code.trim();
        b.innerHTML = `<span class="git-tag ${code.startsWith('?') ? 'U' : code[0]}">${escapeHtml(code)}</span><span class="gf-path">${escapeHtml(c.path)}</span>`;
        b.addEventListener('click', () => openFile(c.path, { view: 'diff' }));
        chList.appendChild(b);
      }
    }
    gitPanelEl.appendChild(chList);

    if (g.commits && g.commits.length > 0) {
      const cmHead = document.createElement('div');
      cmHead.className = 'sec-label';
      cmHead.innerHTML = '<span>Recent Commits</span>';
      gitPanelEl.appendChild(cmHead);

      const cmList = document.createElement('div');
      cmList.className = 'git-list';
      for (const cm of g.commits) {
        const row = document.createElement('div');
        row.className = 'commit-item';
        row.innerHTML = `<div class="commit-sub" title="${escapeHtml(cm.subject)}">${escapeHtml(cm.subject)}</div>
          <div class="commit-meta"><span class="mono">${escapeHtml(cm.shortSha)}</span><span>${escapeHtml(cm.author)}</span></div>`;
        cmList.appendChild(row);
      }
      gitPanelEl.appendChild(cmList);
    }
  }

  // ---------- Live SSE Stream & Feed ----------
  function pushLiveEvent(kind, label, pathVal) {
    state.liveFeed.unshift({ id: Date.now() + '-' + Math.random(), kind, label, path: pathVal, time: Date.now() });
    if (state.liveFeed.length > 80) state.liveFeed.pop();
    liveEventBadgeEl.textContent = String(state.liveFeed.length);
    renderLiveFeed();
  }

  function renderLiveFeed() {
    if (state.liveFeed.length === 0) {
      liveFeedListEl.innerHTML = '<div class="state"><p>Waiting for workspace filesystem &amp; Git events…</p></div>';
      return;
    }
    liveFeedListEl.innerHTML = '';
    for (const ev of state.liveFeed) {
      const card = document.createElement('div');
      card.className = 'feed-item';
      const top = document.createElement('div');
      top.className = 'feed-top';
      top.innerHTML = `<span class="feed-kind ${escapeHtml(ev.kind)}">${escapeHtml(ev.label)}</span><span class="feed-time">${escapeHtml(formatDateTime(ev.time))}</span>`;
      card.appendChild(top);
      if (ev.path) {
        const pBtn = document.createElement('button');
        pBtn.type = 'button';
        pBtn.className = 'feed-path';
        pBtn.textContent = ev.path;
        pBtn.addEventListener('click', () => openFile(ev.path));
        card.appendChild(pBtn);
      }
      liveFeedListEl.appendChild(card);
    }
  }
  $('#clearFeedBtn').addEventListener('click', () => {
    state.liveFeed = [];
    liveEventBadgeEl.textContent = '0';
    renderLiveFeed();
  });

  function setLiveStatusUI(mode, text) {
    liveStatusBtn.classList.remove('connected', 'reconnecting', 'paused');
    liveStatusBtn.classList.add(mode);
    liveStatusText.textContent = text;
  }

  function connectLiveEvents() {
    if (state.eventSource) {
      try { state.eventSource.close(); } catch (_) {}
    }
    const es = new EventSource('/api/events');
    state.eventSource = es;

    es.addEventListener('connected', (e) => {
      state.liveConnected = true;
      state.reconnectDelay = 800;
      setLiveStatusUI('connected', state.autoReload ? 'Live · Watching' : 'Live · Paused');
      let info = {};
      try { info = JSON.parse(e.data); } catch (_) {}
      pushLiveEvent('sys', 'connected', info.rootName ? `Watching ${info.rootName}` : 'Stream ready');
    });

    es.addEventListener('fs-change', async (e) => {
      let evt;
      try { evt = JSON.parse(e.data); } catch (_) { return; }
      pushLiveEvent(evt.kind || 'modify', evt.kind || 'change', evt.path);

      await refreshFilesIndex();

      const parentDir = evt.path && evt.path.includes('/') ? evt.path.split('/').slice(0, -1).join('/') : '.';
      await refreshExpandedDirectory(parentDir);

      // Flash updated node if present
      const changedLi = treeEl.querySelector(`li[data-path="${cssEscape(evt.path)}"]`);
      if (changedLi) {
        changedLi.classList.add('live-flash');
        setTimeout(() => changedLi.classList.remove('live-flash'), 1200);
      }

      // If Overview is active, refresh live overview silently
      if (state.currentPath === null) {
        fetchJSON('/api/overview').then((ov) => {
          if (state.currentPath === null) renderOverview(ov);
        }).catch(() => {});
        return;
      }

      // If currently open document changed
      if (state.currentPath === evt.path) {
        if (!evt.exists || evt.kind === 'delete') {
          deletedNotice.hidden = false;
          staleBanner.hidden = true;
          return;
        }
        if (state.autoReload) {
          await openFile(evt.path, { preserveScroll: true, liveSynced: true, view: state.viewMode });
        } else {
          staleBanner.hidden = false;
        }
      } else {
        const tabEl = tabBarEl.querySelector(`[data-tab-id="${cssEscape(evt.path)}"]`);
        if (tabEl) tabEl.classList.add('updated');
      }
    });

    es.addEventListener('git-change', (e) => {
      let evt = {};
      try { evt = JSON.parse(e.data); } catch (_) {}
      pushLiveEvent('git', 'git', evt.branch ? `${evt.branch} (${evt.dirtyCount} changes)` : 'Git updated');
      refreshGitPanel();
      if (state.currentPath && state.viewMode === 'diff') {
        openFile(state.currentPath, { preserveScroll: true, view: 'diff' });
      }
    });

    es.onerror = () => {
      state.liveConnected = false;
      setLiveStatusUI('reconnecting', 'Reconnecting…');
      try { es.close(); } catch (_) {}
      const delay = Math.min(10000, state.reconnectDelay);
      state.reconnectDelay = Math.round(state.reconnectDelay * 1.6);
      setTimeout(connectLiveEvents, delay);
    };
  }

  liveStatusBtn.addEventListener('click', () => {
    switchInspectorTab('live');
    if (workspaceEl.classList.contains('no-inspector')) toggleInspector();
  });

  function updateAutoReloadUI() {
    autoReloadToggle.setAttribute('aria-pressed', String(state.autoReload));
    $('#autoReloadLabel').textContent = state.autoReload ? 'Auto-sync' : 'Paused';
    if (state.liveConnected) {
      setLiveStatusUI('connected', state.autoReload ? 'Live · Watching' : 'Live · Paused');
    }
  }
  autoReloadToggle.addEventListener('click', () => {
    state.autoReload = !state.autoReload;
    saveJSONStorage(STORAGE.autoReload, state.autoReload);
    updateAutoReloadUI();
    showToast(state.autoReload ? 'Live auto-reload enabled' : 'Live auto-reload paused');
  });
  updateAutoReloadUI();

  $('#staleReloadBtn').addEventListener('click', () => {
    if (state.currentPath) openFile(state.currentPath, { preserveScroll: true, liveSynced: true, view: state.viewMode });
  });
  $('#staleDiffBtn').addEventListener('click', () => {
    if (state.currentPath) openFile(state.currentPath, { view: 'diff' });
  });
  $('#deletedOverviewBtn').addEventListener('click', openOverview);

  // ---------- Command Palette & Modals ----------
  const cmdPalette = $('#cmdPalette');
  const cmdInput = $('#cmdInput');
  const cmdList = $('#cmdList');
  const shortcutsModal = $('#shortcutsModal');

  const COMMANDS = [
    { id: 'overview', name: 'Go to Overview Dashboard', hint: 'Mission Control', run: openOverview },
    { id: 'theme', name: 'Toggle Dark / Light Theme', hint: 'Appearance', run: () => $('#themeToggle').click() },
    { id: 'autoreload', name: 'Toggle Live Auto-Sync', hint: 'Live Watch', run: () => autoReloadToggle.click() },
    { id: 'sidebar', name: 'Toggle Explorer Sidebar', hint: 'Ctrl+B', run: toggleSidebar },
    { id: 'inspector', name: 'Toggle Inspector Panel', hint: 'Ctrl+\\', run: toggleInspector },
    { id: 'git', name: 'Open Git Changes Panel', hint: 'Sidebar', run: () => switchSidebarTab('git') },
    { id: 'live', name: 'Open Live Activity Feed', hint: 'Inspector', run: () => switchInspectorTab('live') },
    { id: 'dotfiles', name: 'Toggle Dotfiles Visibility', hint: 'Explorer', run: () => $('#toggleHiddenBtn').click() }
  ];

  async function refreshFilesIndex() {
    try {
      const data = await fetchJSON('/api/files' + (state.showHidden ? '?hidden=1' : ''));
      state.filesIndex = data.files || [];
    } catch (_) {}
  }

  function openCommandPalette() {
    state.lastFocusedBeforeModal = document.activeElement;
    cmdPalette.classList.add('open');
    cmdInput.value = '';
    renderCmdEntries('');
    requestAnimationFrame(() => cmdInput.focus());
  }

  function closeModal(modalEl) {
    modalEl.classList.remove('open');
    if (state.lastFocusedBeforeModal && typeof state.lastFocusedBeforeModal.focus === 'function') {
      state.lastFocusedBeforeModal.focus();
    }
    state.lastFocusedBeforeModal = null;
  }

  function renderCmdEntries(raw) {
    const q = raw.trim().toLowerCase();
    const isCmdOnly = q.startsWith('>');
    const cleanQ = isCmdOnly ? q.slice(1).trim() : q;

    const entries = [];
    for (const c of COMMANDS) {
      if (!cleanQ || c.name.toLowerCase().includes(cleanQ) || c.hint.toLowerCase().includes(cleanQ)) {
        entries.push({ type: 'cmd', name: c.name, sub: c.hint, run: c.run });
      }
    }
    if (!isCmdOnly) {
      const matchedFiles = state.filesIndex
        .filter((f) => !cleanQ || f.path.toLowerCase().includes(cleanQ))
        .slice(0, 40);
      for (const f of matchedFiles) {
        const dir = f.path.includes('/') ? f.path.split('/').slice(0, -1).join('/') : 'root';
        entries.push({ type: 'file', name: f.name, sub: dir, path: f.path, run: () => openFile(f.path) });
      }
    }

    state.cmdEntries = entries;
    state.cmdActiveIdx = 0;
    cmdList.innerHTML = '';

    if (entries.length === 0) {
      cmdList.innerHTML = '<div class="state"><p>No matching files or commands.</p></div>';
      return;
    }

    entries.forEach((entry, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cmd-item' + (idx === 0 ? ' active' : '');
      btn.setAttribute('role', 'option');
      btn.setAttribute('aria-selected', String(idx === 0));
      const ico = entry.type === 'file'
        ? fileIconSvg(entry.name)
        : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>';
      btn.innerHTML = `<span class="ci-left">${ico}<span class="ci-name">${escapeHtml(entry.name)}</span></span><span class="ci-dir">${escapeHtml(entry.sub)}</span>`;
      btn.addEventListener('click', () => {
        closeModal(cmdPalette);
        entry.run();
      });
      cmdList.appendChild(btn);
    });
  }

  cmdInput.addEventListener('input', () => renderCmdEntries(cmdInput.value));
  cmdInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (state.cmdEntries.length) {
        state.cmdActiveIdx = (state.cmdActiveIdx + 1) % state.cmdEntries.length;
        updateCmdActive();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (state.cmdEntries.length) {
        state.cmdActiveIdx = (state.cmdActiveIdx - 1 + state.cmdEntries.length) % state.cmdEntries.length;
        updateCmdActive();
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const chosen = state.cmdEntries[state.cmdActiveIdx];
      if (chosen) {
        closeModal(cmdPalette);
        chosen.run();
      }
    }
  });
  function updateCmdActive() {
    $$('.cmd-item', cmdList).forEach((el, idx) => {
      const act = idx === state.cmdActiveIdx;
      el.classList.toggle('active', act);
      el.setAttribute('aria-selected', String(act));
      if (act) el.scrollIntoView({ block: 'nearest' });
    });
  }

  $('#cmdOpenBtn').addEventListener('click', openCommandPalette);
  $('#cmdCloseBtn').addEventListener('click', () => closeModal(cmdPalette));
  cmdPalette.addEventListener('click', (e) => { if (e.target === cmdPalette) closeModal(cmdPalette); });

  function openShortcutsModal() {
    state.lastFocusedBeforeModal = document.activeElement;
    shortcutsModal.classList.add('open');
    requestAnimationFrame(() => $('#closeShortcutsBtn').focus());
  }
  $('#helpBtn').addEventListener('click', openShortcutsModal);
  $('#closeShortcutsBtn').addEventListener('click', () => closeModal(shortcutsModal));
  shortcutsModal.addEventListener('click', (e) => { if (e.target === shortcutsModal) closeModal(shortcutsModal); });

  // Focus trap & Escape for modals
  document.addEventListener('keydown', (e) => {
    const activeModal = cmdPalette.classList.contains('open') ? cmdPalette : (shortcutsModal.classList.contains('open') ? shortcutsModal : null);
    if (activeModal) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal(activeModal);
        return;
      }
      if (e.key === 'Tab') {
        const focusables = $$('button, input, [href]', activeModal).filter((el) => !el.hidden && el.offsetParent !== null);
        if (focusables.length > 0) {
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      }
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openCommandPalette();
    } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'f') {
      e.preventDefault();
      if (workspaceEl.classList.contains('no-sidebar')) toggleSidebar();
      switchSidebarTab('search');
      requestAnimationFrame(() => contentSearchInput.focus());
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      toggleSidebar();
    } else if ((e.ctrlKey || e.metaKey) && e.key === '\\') {
      e.preventDefault();
      toggleInspector();
    } else if (e.key === '?' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      openShortcutsModal();
    }
  });

  // ---------- Layout Toggles & Mobile Drawer ----------
  function toggleSidebar() {
    const hidden = workspaceEl.classList.toggle('no-sidebar');
    $('#sidebarToggleBtn').classList.toggle('active', !hidden);
  }
  function toggleInspector() {
    if (window.matchMedia('(max-width: 1100px)').matches) {
      const open = workspaceEl.classList.toggle('show-mobile-insp');
      overlayEl.classList.toggle('open', open || sidebarEl.classList.contains('open'));
      $('#inspectorToggleBtn').classList.toggle('active', open);
    } else {
      const hidden = workspaceEl.classList.toggle('no-inspector');
      $('#inspectorToggleBtn').classList.toggle('active', !hidden);
    }
  }
  function closeMobileDrawers() {
    sidebarEl.classList.remove('open');
    workspaceEl.classList.remove('show-mobile-insp');
    overlayEl.classList.remove('open');
    $('#mobileToggle').setAttribute('aria-expanded', 'false');
  }
  $('#sidebarToggleBtn').addEventListener('click', toggleSidebar);
  $('#inspectorToggleBtn').addEventListener('click', toggleInspector);
  $('#mobileToggle').addEventListener('click', () => {
    const open = sidebarEl.classList.toggle('open');
    overlayEl.classList.toggle('open', open);
    $('#mobileToggle').setAttribute('aria-expanded', String(open));
  });
  overlayEl.addEventListener('click', closeMobileDrawers);
  $('#brandHomeBtn').addEventListener('click', openOverview);

  window.addEventListener('hashchange', () => {
    const p = getPathFromHash();
    if (p && p !== state.currentPath) openFile(p);
    else if (!p && state.currentPath !== null) openOverview();
  });

  // ---------- Boot Immediately (No Blocking CDN Wait!) ----------
  async function boot() {
    const savedTabs = loadJSONStorage(STORAGE.tabs, []);
    if (Array.isArray(savedTabs)) state.openTabs = savedTabs.filter((x) => typeof x === 'string');

    renderPinned();
    renderTabBar();
    connectLiveEvents();

    await Promise.all([
      initTree(),
      refreshFilesIndex(),
      refreshGitPanel()
    ]);

    const initialPath = getPathFromHash();
    if (initialPath) {
      await openFile(initialPath);
    } else {
      await openOverview();
    }

    // Re-enhance markdown once deferred highlight.js / marked / mermaid finish loading
    let checks = 0;
    const enhanceTimer = setInterval(() => {
      checks++;
      if (typeof window.marked !== 'undefined' && window.hljs) {
        clearInterval(enhanceTimer);
        if (window.mermaid) {
          try {
            mermaid.initialize({
              startOnLoad: false,
              securityLevel: 'strict',
              theme: document.documentElement.dataset.theme === 'light' ? 'default' : 'dark'
            });
          } catch (_) {}
        }
        if (state.currentPath && state.viewMode === 'rendered' && state.rawCache.has(state.currentPath)) {
          const cached = state.rawCache.get(state.currentPath);
          renderDocument(state.currentPath, cached.text);
        }
      } else if (checks > 60) {
        clearInterval(enhanceTimer);
      }
    }, 100);
  }

  boot();
})();
