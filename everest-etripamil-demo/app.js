/* Interactive Prototype for Everest Medicines Etripamil (星必妥®) V4.1 Proposal.
 * Features: @ expert type-ahead scoped by 3-tier permissions, merged single-doctor profile
 * with inline superscript citations & bottom reference list, lightweight FAQ gap collection & CSV export,
 * and strict role-scoped region-group visibility (frontline sales never see unrelated region settings).
 */
(function () {
  "use strict";

  var SEED = window.DEMO_SEED;
  var STATE_KEY = "everest-etripamil-demo-state-v2";
  var THEME_KEY = "everest-etripamil-demo-theme";
  var PV_REGEX = /出血|头晕|不良反应|副作用|晕厥|过敏|低血压|心悸加重/;

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function nowStamp() {
    var d = new Date();
    var pad = function (n) { return String(n).padStart(2, "0"); };
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
  }

  function nowTime() {
    var d = new Date();
    var pad = function (n) { return String(n).padStart(2, "0"); };
    return pad(d.getHours()) + ":" + pad(d.getMinutes());
  }

  function uid(prefix) {
    return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
  }

  function makeInitialState() {
    return {
      currentUserId: "u-lm-east",
      permissionTier: "multi",
      allowExternalLitForReps: true,
      viewportPreview: "desktop",
      activeView: "assistant",
      entryMode: "insight",
      activeChatId: null,
      detailTab: "graph",
      activeDoctorId: "doc-chen",
      includeExternalPeers: true,
      selectedPeerId: null,
      gapsTab: "uncovered",
      orgTab: "tree",
      users: deepClone(SEED.DEFAULT_USERS),
      regionGroups: deepClone(SEED.DEFAULT_REGION_GROUPS),
      faqs: deepClone(SEED.DEFAULT_FAQS),
      uncoveredGaps: deepClone(SEED.DEFAULT_UNCOVERED_GAPS),
      errorReports: deepClone(SEED.DEFAULT_ERROR_REPORTS),
      chats: deepClone(SEED.DEFAULT_CHATS),
      pvLogs: []
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STATE_KEY);
      if (!raw) return makeInitialState();
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.users) || !Array.isArray(parsed.regionGroups)) {
        return makeInitialState();
      }
      var init = makeInitialState();
      Object.keys(init).forEach(function (k) {
        if (parsed[k] === undefined) parsed[k] = init[k];
      });
      if (!parsed.users.some(function (u) { return u.id === parsed.currentUserId; })) {
        parsed.currentUserId = parsed.users[0].id;
      }
      if (["assistant", "gaps", "org"].indexOf(parsed.activeView) === -1) parsed.activeView = "assistant";
      if (["graph", "profile"].indexOf(parsed.detailTab) === -1) parsed.detailTab = "graph";
      return parsed;
    } catch (e) {
      return makeInitialState();
    }
  }

  var state = loadState();
  var pickerState = { groupIds: [], provinces: [], cities: [], doctorIds: [], docSearch: "", ceilingIds: null };
  var groupPickerProvs = [];
  var atState = { activeInput: null, activePopup: null, startIdx: -1, items: [], highlightIdx: 0 };

  function saveState() {
    try { localStorage.setItem(STATE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function getUser(id) {
    return state.users.find(function (u) { return u.id === id; }) || state.users[0];
  }

  function getDoctor(id) {
    return SEED.EXPERTS.find(function (d) { return d.id === id; }) || SEED.EXPERTS[0];
  }

  function formatLoc(d) {
    return d.province === d.city ? d.city : (d.province + " · " + d.city);
  }

  function getRef(doctor, num) {
    return (doctor.references || []).find(function (r) { return r.num === num; }) || null;
  }

  function citeSupHtml(doctor, nums) {
    return (nums || []).map(function (n) {
      var r = getRef(doctor, n);
      if (!r) return "";
      if (!r.url || r.isDemoRef) {
        return '<a class="cite-sup cite-demo" href="#demo-ref" data-demo-ref-title="' + esc(r.title) + '" data-demo-ref-meta="' + esc(r.meta || "") + '" title="' + esc("[" + r.num + "] " + r.title + "（示意引文）") + '">[' + r.num + "]</a>";
      }
      return '<a class="cite-sup" href="' + esc(r.url) + '" target="_blank" rel="noopener" title="' + esc("[" + r.num + "] " + r.title) + '">[' + r.num + "]</a>";
    }).join("");
  }

  function getGroup(id) {
    return state.regionGroups.find(function (g) { return g.id === id; }) || null;
  }

  function getProvincesForScope(scope) {
    var set = {};
    if (!scope) return [];
    (scope.groupIds || []).forEach(function (gid) {
      var g = getGroup(gid);
      if (g) g.provinces.forEach(function (p) { set[p] = true; });
    });
    (scope.provinces || []).forEach(function (p) { set[p] = true; });
    return Object.keys(set);
  }

  function matchDoctorsByScope(scope) {
    if (!scope) return [];
    if (scope.all) return SEED.EXPERTS.map(function (d) { return d.id; });
    var provSet = {};
    getProvincesForScope(scope).forEach(function (p) { provSet[p] = true; });
    var citySet = {};
    (scope.cities || []).forEach(function (c) { citySet[c] = true; });
    var docSet = {};
    (scope.doctorIds || []).forEach(function (id) { docSet[id] = true; });
    return SEED.EXPERTS.filter(function (d) {
      return provSet[d.province] || citySet[d.city] || docSet[d.id];
    }).map(function (d) { return d.id; });
  }

  function getEffectiveDoctorIds(userId, _visited) {
    var visited = _visited || {};
    if (visited[userId]) return [];
    visited[userId] = true;
    var u = getUser(userId);
    if (!u) return [];
    if (state.permissionTier === "basic") return SEED.EXPERTS.map(function (d) { return d.id; });
    if (u.role === "admin" || u.role === "medical" || (u.scope && u.scope.all)) {
      return SEED.EXPERTS.map(function (d) { return d.id; });
    }
    var own = matchDoctorsByScope(u.scope);
    if ((u.role === "rep" || u.role === "cso") && u.managerId) {
      var mgrSet = {};
      getEffectiveDoctorIds(u.managerId, visited).forEach(function (id) { mgrSet[id] = true; });
      return own.filter(function (id) { return mgrSet[id]; });
    }
    return own;
  }

  function getScopeText(u) {
    if (state.permissionTier === "basic") return "基础全员版（全池 12/12 样本，映射 500 人池）";
    if (!u) return "";
    if (u.role === "admin" || u.role === "medical" || (u.scope && u.scope.all)) return "全量专家池";
    var bits = [];
    (u.scope.groupIds || []).forEach(function (gid) {
      var g = getGroup(gid);
      if (g) bits.push(g.name);
    });
    (u.scope.provinces || []).forEach(function (p) { bits.push(p); });
    (u.scope.cities || []).forEach(function (c) { bits.push(c); });
    if ((u.scope.doctorIds || []).length) bits.push("指定 " + u.scope.doctorIds.length + " 位专家");
    var ids = getEffectiveDoctorIds(u.id);
    return (bits.length ? bits.join("、") : "未分配范围") + "（" + ids.length + " 位样本）";
  }

  function canSeeSubordinateChats(u) {
    return state.permissionTier === "multi" && (u.role === "lm" || u.role === "admin");
  }

  function getSubordinates(managerId) {
    return state.users.filter(function (u) { return u.managerId === managerId && (u.role === "rep" || u.role === "cso"); });
  }

  function getRoleTagClass(u) {
    if (u.role === "admin") return "is-mint";
    if (u.orgLine === "cso") return "is-indigo";
    if (u.role === "lm") return "is-blue";
    return "is-slate";
  }

  function isFrontline(u) {
    return u.role === "rep" || u.role === "cso";
  }

  function showToast(msg) {
    var t = document.getElementById("toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () { t.hidden = true; }, 2600);
  }

  function announce(msg) {
    var a = document.getElementById("a11y-announcer");
    a.textContent = "";
    setTimeout(function () { a.textContent = msg; }, 80);
  }

  // CSV Export helper (UTF-8 BOM so Excel opens Chinese cleanly)
  function downloadCsv(filename, headers, rows) {
    var cell = function (v) {
      var s = String(v == null ? "" : v);
      return '"' + s.replace(/"/g, '""') + '"';
    };
    var lines = [headers.map(cell).join(",")];
    rows.forEach(function (r) { lines.push(r.map(cell).join(",")); });
    var blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  // Theme management (Modern Web Guidance)
  function getStoredTheme() {
    try {
      var v = localStorage.getItem(THEME_KEY);
      if (v === "light" || v === "dark") return v;
    } catch (e) {}
    return "system";
  }

  function applyTheme(choice) {
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (choice === "light" || choice === "dark") {
      try { localStorage.setItem(THEME_KEY, choice); } catch (e) {}
      meta.content = choice;
    } else {
      try { localStorage.removeItem(THEME_KEY); } catch (e) {}
      meta.content = "light dark";
    }
    document.querySelectorAll("[data-theme-choice]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.dataset.themeChoice === choice));
    });
  }

  window.addEventListener("storage", function (e) {
    if (e.key === THEME_KEY) applyTheme(getStoredTheme());
  });

  // Dialog helpers
  function setupDialogs() {
    document.querySelectorAll("dialog.modal").forEach(function (dlg) {
      if (!("closedBy" in HTMLDialogElement.prototype)) {
        dlg.addEventListener("click", function (event) {
          if (event.target !== dlg) return;
          var rect = dlg.getBoundingClientRect();
          var inside = rect.top <= event.clientY && event.clientY <= rect.top + rect.height &&
                       rect.left <= event.clientX && event.clientX <= rect.left + rect.width;
          if (!inside) dlg.close();
        });
      }
    });
    document.querySelectorAll("[data-close-dialog]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var dlg = document.getElementById(btn.dataset.closeDialog);
        if (dlg && dlg.open) dlg.close();
      });
    });
    document.addEventListener("click", function (e) {
      var link = e.target.closest("[data-demo-ref-title]");
      if (!link) return;
      e.preventDefault();
      var titleEl = document.getElementById("demo-ref-title");
      var metaEl = document.getElementById("demo-ref-meta");
      var dlg = document.getElementById("dlg-demo-ref");
      if (titleEl) titleEl.textContent = link.dataset.demoRefTitle || "";
      if (metaEl) metaEl.textContent = link.dataset.demoRefMeta || "";
      if (dlg && typeof dlg.showModal === "function") dlg.showModal();
    });
  }

  function initValidationSync() {
    var linkError = function (el, shown) {
      var errorId = el.dataset && el.dataset.error;
      if (!errorId) return;
      var ids = (el.getAttribute("aria-describedby") || "").split(/\s+/).filter(function (id) { return id && id !== errorId; });
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
      else el.removeAttribute("aria-describedby");
    };
    var syncAria = function (el) {
      if (!el.matches || !el.matches("input, select, textarea")) return;
      var invalid = false;
      try { invalid = el.matches(":user-invalid"); } catch (e) { invalid = el.classList.contains("user-invalid-fallback"); }
      el.setAttribute("aria-invalid", invalid ? "true" : "false");
      linkError(el, invalid);
    };
    document.querySelectorAll("input, select, textarea").forEach(syncAria);
    document.addEventListener("blur", function (e) { syncAria(e.target); }, true);
    document.addEventListener("input", function (e) {
      if (e.target.hasAttribute && e.target.hasAttribute("aria-invalid")) syncAria(e.target);
    });
    document.addEventListener("invalid", function (e) {
      e.target.classList.add("user-invalid-fallback");
      syncAria(e.target);
    }, true);
  }

  // @ Type-Ahead Expert Picker Engine (scoped strictly to current user's effective doctors)
  function closeAtPopup() {
    if (atState.activePopup) {
      atState.activePopup.hidden = true;
      atState.activePopup.innerHTML = "";
    }
    if (atState.activeInput) atState.activeInput.setAttribute("aria-expanded", "false");
    atState.activeInput = null;
    atState.activePopup = null;
    atState.startIdx = -1;
    atState.items = [];
    atState.highlightIdx = 0;
  }

  function updateAtPopup(inputEl, popupEl) {
    var caret = typeof inputEl.selectionStart === "number" ? inputEl.selectionStart : inputEl.value.length;
    var before = inputEl.value.slice(0, caret);
    var m = before.match(/@([^\s@（）()]*)$/);
    if (!m) {
      closeAtPopup();
      return;
    }
    var query = m[1].trim().toLowerCase();
    var u = getUser(state.currentUserId);
    var effSet = {};
    getEffectiveDoctorIds(u.id).forEach(function (id) { effSet[id] = true; });
    var matches = SEED.EXPERTS.filter(function (d) {
      if (!effSet[d.id]) return false;
      if (!query) return true;
      var hay = (d.name + d.title + d.province + d.city + d.hospital + d.department).toLowerCase();
      return hay.indexOf(query) !== -1;
    });

    atState.activeInput = inputEl;
    atState.activePopup = popupEl;
    atState.startIdx = caret - m[0].length;
    atState.items = matches;
    atState.highlightIdx = 0;

    renderAtPopup();
    popupEl.hidden = false;
    inputEl.setAttribute("aria-expanded", "true");
  }

  function renderAtPopup() {
    var popupEl = atState.activePopup;
    if (!popupEl) return;
    var u = getUser(state.currentUserId);
    var effCount = getEffectiveDoctorIds(u.id).length;
    var head = '<div class="at-popup-head">可见专家联想（当前权限 ' + effCount + " / " + SEED.EXPERTS.length + " 位样本，上下键选择）</div>";
    if (!atState.items.length) {
      popupEl.innerHTML = head + '<div class="at-empty">当前权限范围内未匹配到对应专家</div>';
      return;
    }
    popupEl.innerHTML = head + atState.items.map(function (d, i) {
      var active = i === atState.highlightIdx;
      return '<button type="button" role="option" aria-selected="' + String(active) + '" class="at-option' + (active ? " is-active" : "") + '" data-at-pick-idx="' + i + '">' +
        '<div class="at-opt-main"><strong>' + esc(d.name) + "</strong><span>" + esc(d.title) + " · " + esc(d.department) + "</span></div>" +
        '<div class="at-opt-sub">' + esc(formatLoc(d) + " · " + d.hospital) + "</div>" +
        "</button>";
    }).join("");
  }

  function selectAtOption(idx) {
    if (!atState.activeInput || !atState.items[idx]) return;
    var inputEl = atState.activeInput;
    var d = atState.items[idx];
    var caret = typeof inputEl.selectionStart === "number" ? inputEl.selectionStart : inputEl.value.length;
    var inserted = "@" + d.name + "（" + d.title + " · " + d.city + " · " + d.hospital + "） ";
    inputEl.value = inputEl.value.slice(0, atState.startIdx) + inserted + inputEl.value.slice(caret);
    var newCaret = atState.startIdx + inserted.length;
    state.entryMode = "insight";
    syncModePills();
    closeAtPopup();
    inputEl.focus();
    if (inputEl.setSelectionRange) inputEl.setSelectionRange(newCaret, newCaret);
  }

  function insertAtAndOpen(inputEl, popupEl) {
    var val = inputEl.value;
    var prefix = val && !/\s$/.test(val) ? " @" : "@";
    inputEl.value = val + prefix;
    inputEl.focus();
    if (inputEl.setSelectionRange) inputEl.setSelectionRange(inputEl.value.length, inputEl.value.length);
    updateAtPopup(inputEl, popupEl);
  }

  function setupTypeahead(inputId, popupId) {
    var inputEl = document.getElementById(inputId);
    var popupEl = document.getElementById(popupId);
    inputEl.addEventListener("input", function () { updateAtPopup(inputEl, popupEl); });
    inputEl.addEventListener("keydown", function (e) {
      if (popupEl.hidden || !atState.items.length) {
        if (e.key === "Escape" && !popupEl.hidden) closeAtPopup();
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        atState.highlightIdx = (atState.highlightIdx + 1) % atState.items.length;
        renderAtPopup();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        atState.highlightIdx = (atState.highlightIdx - 1 + atState.items.length) % atState.items.length;
        renderAtPopup();
      } else if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        selectAtOption(atState.highlightIdx);
      } else if (e.key === "Escape") {
        e.preventDefault();
        closeAtPopup();
      }
    });
    popupEl.addEventListener("mousedown", function (e) {
      var btn = e.target.closest("[data-at-pick-idx]");
      if (!btn) return;
      e.preventDefault();
      selectAtOption(Number(btn.dataset.atPickIdx));
    });
  }

  // Top Control Bar Rendering
  function renderDemoBar() {
    var sel = document.getElementById("account-select");
    var groups = [
      { label: "L1 企业管理员", filter: function (u) { return u.role === "admin"; } },
      { label: "L2 LM（直线经理）", filter: function (u) { return u.role === "lm"; } },
      { label: "L3 一线销售（自营与 CSO）", filter: function (u) { return u.role === "rep" || u.role === "cso"; } },
      { label: "医学管理员", filter: function (u) { return u.role === "medical"; } }
    ];
    sel.innerHTML = groups.map(function (g) {
      var list = state.users.filter(g.filter);
      if (!list.length) return "";
      return '<optgroup label="' + esc(g.label) + '">' + list.map(function (u) {
        var extra = u.managerId ? (" · " + (getUser(u.managerId).name || "") + "下属") : "";
        return '<option value="' + esc(u.id) + '"' + (u.id === state.currentUserId ? " selected" : "") + ">" +
               esc(u.name + "（" + u.roleLabel + "）" + (isFrontline(u) ? extra : "")) + "</option>";
      }).join("") + "</optgroup>";
    }).join("");

    document.getElementById("tier-basic-btn").setAttribute("aria-pressed", String(state.permissionTier === "basic"));
    document.getElementById("tier-multi-btn").setAttribute("aria-pressed", String(state.permissionTier === "multi"));
    document.getElementById("vp-desktop-btn").setAttribute("aria-pressed", String(state.viewportPreview === "desktop"));
    document.getElementById("vp-mobile-btn").setAttribute("aria-pressed", String(state.viewportPreview === "mobile"));
    document.getElementById("viewport-shell").classList.toggle("phone-preview", state.viewportPreview === "mobile");
    applyTheme(getStoredTheme());
  }

  // Left Sidebar Rendering
  function renderSidebar() {
    var u = getUser(state.currentUserId);
    var visibleGaps = getVisibleGapsForUser(u);
    var badge = document.getElementById("badge-gaps-count");
    badge.textContent = String(visibleGaps.length);
    badge.hidden = visibleGaps.length === 0;

    document.querySelectorAll(".nav-item, .bnav-item").forEach(function (btn) {
      var active = btn.dataset.view === state.activeView;
      btn.classList.toggle("is-active", active);
      if (active) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });

    var subSec = document.getElementById("sub-chats-section");
    var subList = document.getElementById("sub-chats-list");
    if (canSeeSubordinateChats(u)) {
      var subIds = {};
      if (u.role === "admin") {
        state.users.filter(isFrontline).forEach(function (x) { subIds[x.id] = true; });
      } else {
        getSubordinates(u.id).forEach(function (x) { subIds[x.id] = true; });
      }
      var subChats = state.chats.filter(function (c) { return subIds[c.ownerId]; });
      subSec.hidden = false;
      if (!subChats.length) {
        subList.innerHTML = '<div class="history-item-meta" style="padding:4px 8px">暂无下属提问记录</div>';
      } else {
        subList.innerHTML = subChats.map(function (c) {
          var owner = getUser(c.ownerId);
          var act = state.activeView === "assistant" && state.activeChatId === c.id;
          return '<button type="button" class="history-item' + (act ? " is-active" : "") + '" data-open-chat="' + esc(c.id) + '">' +
            '<span class="history-item-title">' + esc(c.title) + "</span>" +
            '<span class="history-item-meta"><span class="history-tag">' + esc(owner.name) + "</span>" +
            (c.coaching && c.coaching.length ? ("<span>已批注 " + c.coaching.length + "</span>") : "<span>待辅导</span>") +
            "</span></button>";
        }).join("");
      }
    } else {
      subSec.hidden = true;
    }

    var myChats = state.chats.filter(function (c) { return c.ownerId === u.id; });
    var myList = document.getElementById("my-chats-list");
    if (!myChats.length) {
      myList.innerHTML = '<div class="history-item-meta" style="padding:4px 8px">暂无提问，点击上方开始</div>';
    } else {
      myList.innerHTML = myChats.map(function (c) {
        var act = state.activeView === "assistant" && state.activeChatId === c.id;
        return '<button type="button" class="history-item' + (act ? " is-active" : "") + '" data-open-chat="' + esc(c.id) + '">' +
          '<span class="history-item-title">' + esc(c.title) + "</span>" +
          '<span class="history-item-meta">' + esc(c.createdAt) +
          (c.coaching && c.coaching.length ? '<span class="history-tag">含上级意见</span>' : "") +
          "</span></button>";
      }).join("");
    }

    var mgrText = u.managerId ? ("上级：" + getUser(u.managerId).name) : "顶级管理员";
    document.getElementById("sidebar-user-card").innerHTML =
      '<div class="user-avatar' + (u.orgLine === "cso" ? " is-cso" : "") + '">' + esc(u.name.slice(0, 1)) + "</div>" +
      '<div class="user-meta">' +
      '<div class="user-meta-name">' + esc(u.name) + "</div>" +
      '<div class="user-meta-sub">' + esc(u.roleLabel + " · " + mgrText) + "</div>" +
      "</div>";
  }

  function renderViews() {
    ["assistant", "gaps", "org"].forEach(function (v) {
      var el = document.getElementById("view-" + v);
      el.hidden = state.activeView !== v;
      el.classList.toggle("is-active", state.activeView === v);
    });
    if (state.activeView === "assistant") renderAssistant();
    if (state.activeView === "gaps") renderGapsView();
    if (state.activeView === "org") renderOrgView();
  }

  function syncModePills() {
    document.querySelectorAll("[data-entry-mode]").forEach(function (btn) {
      var sel = btn.dataset.entryMode === state.entryMode;
      btn.classList.toggle("is-selected", sel);
      btn.setAttribute("aria-pressed", String(sel));
    });
    document.getElementById("home-mode-hint").textContent = state.entryMode === "insight"
      ? "当前通道：专家洞察（输入 @ 可选权限内专家）"
      : "当前通道：一线学术问答（过审与学习分两区）";
  }

  // View 1: Smart Assistant
  function renderAssistant() {
    syncModePills();
    var home = document.getElementById("assistant-home");
    var ws = document.getElementById("assistant-workspace");
    var u = getUser(state.currentUserId);

    document.getElementById("preset-grid").innerHTML = SEED.PRESET_PROMPTS.map(function (p, i) {
      var tagCls = p.tag === "PV 提醒" ? "is-pv" : (p.mode === "qa" ? "is-qa" : "");
      return '<button type="button" class="preset-card" data-preset-idx="' + i + '">' +
        '<span class="preset-tag ' + tagCls + '">' + esc(p.tag) + "</span>" +
        '<span class="preset-text">' + esc(p.label) + "</span></button>";
    }).join("");

    document.getElementById("home-scope-strip").innerHTML =
      "当前账号：<strong>" + esc(u.name) + "（" + esc(u.roleLabel) + "）</strong> ｜ 可见范围：" + esc(getScopeText(u)) + "（输入 <strong>@</strong> 联想选人）";

    var activeChat = state.chats.find(function (c) { return c.id === state.activeChatId; });
    if (!activeChat) {
      home.hidden = false;
      ws.hidden = true;
      return;
    }
    home.hidden = true;
    ws.hidden = false;

    document.getElementById("active-chat-title").textContent = activeChat.title;
    var owner = getUser(activeChat.ownerId);
    var ownerBadge = document.getElementById("active-chat-owner");
    if (activeChat.ownerId !== u.id) {
      ownerBadge.textContent = "下属提问 · " + owner.name;
      ownerBadge.hidden = false;
    } else {
      ownerBadge.hidden = true;
    }

    var msgBox = document.getElementById("chat-messages");
    var effIds = getEffectiveDoctorIds(u.id);
    var html = activeChat.messages.map(function (m) {
      if (m.role === "user") {
        var senderLabel = activeChat.ownerId === u.id ? "用户" : owner.name;
        return '<div class="msg-user-wrap">' +
          '<span class="msg-sender">' + esc(senderLabel) + " · " + esc(m.ts || "") + "</span>" +
          '<div class="msg-user-bubble">' + esc(m.text) + "</div></div>";
      }
      return renderAssistantMessage(m, u, effIds);
    }).join("");

    var canCoach = canSeeSubordinateChats(u) && activeChat.ownerId !== u.id;
    var coaching = activeChat.coaching || [];
    if (coaching.length || canCoach) {
      html += '<div class="coaching-box">' +
        '<div class="coaching-head">' + (canCoach ? ("上级辅导批注（" + esc(owner.name) + "可见）") : "来自上级的辅导意见") + "</div>" +
        coaching.map(function (c) {
          return '<div class="coach-item"><div class="coach-meta">' + esc(c.authorName) + " · " + esc(c.ts) + "</div><div>" + esc(c.text) + "</div></div>";
        }).join("") +
        (canCoach
          ? '<form class="coach-form" id="form-coaching"><input type="text" id="coach-input" class="text-input" placeholder="写下给该下属的沟通建议或合规提醒..." aria-label="辅导意见"><button type="submit" class="btn-primary">发送辅导</button></form>'
          : "") +
        "</div>";
    }

    msgBox.innerHTML = html;
    msgBox.scrollTop = msgBox.scrollHeight;
    renderDetailPanel();
  }

  function renderAssistantMessage(m, u, effIds) {
    var head = '<div class="noah-head">' +
      '<svg class="brand-mark" width="22" height="14" viewBox="0 0 32 18" aria-hidden="true"><circle cx="10.5" cy="9" r="6.2" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="21.5" cy="9" r="6.2" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>' +
      '<span class="noah-name">NOAH</span>' +
      '<span class="noah-done">✓ 完成</span></div>';

    if (m.kind === "insight-blocked") {
      var doc = getDoctor(m.docId);
      var mgr = u.managerId ? getUser(u.managerId).name : "企业管理员";
      return '<div class="msg-noah">' + head +
        '<div class="exec-strip"><span class="exec-check">✓</span>已校验当前账号的专家池可见范围</div>' +
        '<div class="qa-zone is-blocked">' +
        '<div class="qa-zone-head">不在当前可见范围内（多级权限增选包）</div>' +
        '<div class="qa-zone-body">「' + esc(doc.name) + " · " + esc(doc.province) + " · " + esc(doc.hospital) + '」不在您当前获授的专家范围内。当前权限：' + esc(getScopeText(u)) + "。如需调整，请联系上级 <strong>" + esc(mgr) + "</strong>；在输入框输入 <strong>@</strong> 可查看本人可选专家。</div>" +
        "</div></div>";
    }

    if (m.kind === "insight-miss") {
      return '<div class="msg-noah">' + head +
        '<div class="exec-strip"><span class="exec-check">✓</span>已查询 500 人专家库</div>' +
        '<div class="qa-zone is-blocked">' +
        '<div class="qa-zone-head">未匹配到目标专家</div>' +
        '<div class="qa-zone-body">请在输入框里输入 <strong>@</strong>（例如 <strong>@陈</strong> 或点击右下角 <strong>@</strong> 按钮），直接从联想列表中选择您权限范围内的专家。</div>' +
        "</div></div>";
    }

    if (m.kind === "insight") {
      var d = getDoctor(m.docId);
      if (effIds.indexOf(d.id) === -1) return renderAssistantMessage({ kind: "insight-blocked", docId: d.id }, u, effIds);
      var verdict = d.isRisingStarCandidate
        ? '<span class="status-pill is-mint">符合 Rising Star 候选</span><span>基于 ' + d.risingStarReasons.length + " 项公开依据</span>"
        : '<span class="status-pill is-slate">暂未达新星阈值</span><span>' + (d.tier === "key" ? "重点专家 · 已评估 3 类公开信号" : "普通专家 · 已评估学术与试验两类信号") + "</span>";
      var reasonsHtml = d.risingStarReasons.length
        ? '<ul class="reason-list">' + d.risingStarReasons.map(function (r) {
            return "<li>" + esc(r.text) + citeSupHtml(d, [r.refNum]) + "</li>";
          }).join("") + "</ul>"
        : '<div class="ai-note">' + esc(d.summary.traits[0].text) + citeSupHtml(d, d.summary.traits[0].cites) + "</div>";
      return '<div class="msg-noah">' + head +
        '<div class="exec-strip"><span class="exec-check">✓</span>已查询 500 人专家库与公开关系库（最近月更：' + esc(d.lastMonthlySync) + "）</div>" +
        '<div class="rs-verdict">' + verdict + "</div>" +
        reasonsHtml +
        '<div class="card-actions">' +
        '<button type="button" class="artifact-pill" data-open-graph="' + esc(d.id) + '"><span>● 公开合作关系网络</span><span aria-hidden="true">›</span></button>' +
        '<button type="button" class="chip-btn" data-open-profile="' + esc(d.id) + '">查看单人画像与引文</button>' +
        "</div>" +
        '<div class="ai-note">关系图仅展示 1 度公开合作，不标注 Rising Star 或星标；点击角标 [1][2] 可直达原文。</div>' +
        "</div>";
    }

    // Q&A message
    var faq = m.faqId ? state.faqs.find(function (f) { return f.id === m.faqId; }) : null;
    var pvHtml = "";
    if (m.pvTriggered) {
      pvHtml = '<div class="pv-banner">' +
        "<div><strong>⚠ 触发 PV（药物警戒）提示：</strong>检测到疑似不良反应关键词，请按云顶流程及时收集最小必要信息并转交 PV 接口人。</div>" +
        '<div><button type="button" class="chip-btn" data-log-pv="' + esc(m.queryText || "") + '">登记转交 PV 留痕</button></div>' +
        "</div>";
    }

    var isMedicalRole = u.role === "medical" || u.role === "admin";
    var upperHtml = "";
    if (faq && faq.visibility === "medical_only" && !isMedicalRole) {
      upperHtml = '<div class="qa-zone is-blocked">' +
        '<div class="qa-zone-head"><span>上区 · 过审口径，可直接对医生讲</span><span>仅医学可见</span></div>' +
        '<div class="qa-zone-body">该标准 FAQ 仅对医学团队可见，当前账号无权查看正文。</div></div>';
    } else if (faq && !m.uncovered) {
      upperHtml = '<div class="qa-zone is-approved">' +
        '<div class="qa-zone-head"><span>上区 · 过审口径，可直接对医生讲</span><span>第 1 层 · 标准 FAQ</span></div>' +
        '<div class="qa-zone-body">' + esc(faq.answer) +
        ' <a class="cite-sup" href="' + esc(faq.sourceUrl || "https://www.nmpa.gov.cn/") + '" target="_blank" rel="noopener" title="' + esc(faq.source) + '">[1]</a></div>' +
        '<div class="qa-zone-foot"><span>依据：' + esc(faq.source) + "</span></div></div>";
    } else {
      upperHtml = '<div class="qa-zone is-blocked">' +
        '<div class="qa-zone-head"><span>上区 · 过审口径，可直接对医生讲</span><span>未命中核准答案</span></div>' +
        '<div class="qa-zone-body">当前生效 FAQ 暂未覆盖此问题，可记录到导出清单，定期打包交由云顶内部审定更新。</div>' +
        '<div class="qa-zone-foot"><button type="button" class="btn-primary" data-record-gap="' + esc(m.queryText || "") + '">记录到待补充导出清单</button></div>' +
        "</div>";
    }

    var showLit = state.allowExternalLitForReps || isMedicalRole;
    var lowerHtml = "";
    if (!showLit) {
      lowerHtml = '<div class="qa-zone is-blocked">' +
        '<div class="qa-zone-head"><span>下区 · 公开文献区（已按合规策略对一线关闭）</span></div>' +
        '<div class="qa-zone-body">企业管理员已开启「向一线代表隐藏公开文献区」。</div></div>';
    } else {
      var l3Title = faq ? faq.layer3Title : "公开文献检索参考";
      var l3Body = faq ? faq.layer3Body : "PubMed 与公开试验库暂未见针对该特殊人群的国内核准证据或大样本数据；全球 III 期研究仅覆盖一般 PSVT 人群，供内部了解研究背景。";
      var l3Url = faq && faq.layer3Url ? faq.layer3Url : "https://pubmed.ncbi.nlm.nih.gov/";
      lowerHtml = '<div class="qa-zone is-learning">' +
        '<div class="qa-zone-head"><span>下区 · 公开文献，仅内部学习，勿直接对外转发或口述</span><span>第 3 层 · 公开文献</span></div>' +
        '<div class="qa-zone-body"><strong>' + esc(l3Title) + "：</strong>" + esc(l3Body) +
        ' <a class="cite-sup" href="' + esc(l3Url) + '" target="_blank" rel="noopener">[2]</a></div></div>';
    }

    return '<div class="msg-noah">' + head +
      '<div class="exec-strip"><span class="exec-check">✓</span>已检索 3 层资料库（过审口径与学习文献分开展示）</div>' +
      pvHtml + upperHtml + lowerHtml +
      '<div class="ai-note">直接命中已审 FAQ 原文可直接讲；AI 归纳内容正式对外前须人工核对原文。</div>' +
      "</div>";
  }

  // Right Detail Panel (2 tabs: 公开关系网络 + 合并后的单人画像)
  function renderDetailPanel() {
    var tabs = [
      { id: "graph", btn: "tab-graph", panel: "panel-graph" },
      { id: "profile", btn: "tab-profile", panel: "panel-profile" }
    ];
    tabs.forEach(function (t) {
      var sel = state.detailTab === t.id;
      document.getElementById(t.btn).setAttribute("aria-selected", String(sel));
      var p = document.getElementById(t.panel);
      if (sel) {
        p.removeAttribute("hidden");
        p.setAttribute("tabindex", "0");
      } else {
        p.setAttribute("hidden", "until-found");
        p.removeAttribute("tabindex");
      }
    });
    renderGraphTab();
    renderProfileTab();
  }

  // STRICT RULE: Zero Rising Star / 新星 / 候选 / star icons inside relationship graph!
  function renderGraphTab() {
    var box = document.getElementById("detail-graph-content");
    var d = getDoctor(state.activeDoctorId);
    var peers = (d.graph && d.graph.peers) ? d.graph.peers.filter(function (p) {
      return state.includeExternalPeers ? true : p.inPool;
    }) : [];

    var svgHtml = buildNetworkSvg(d, peers);
    var selectedPeer = peers.find(function (p) { return p.id === state.selectedPeerId; }) || peers[0] || null;
    var detailCard = "";
    if (selectedPeer) {
      detailCard = '<div class="graph-detail-card">' +
        '<div><strong>' + esc(d.name) + " ↔ " + esc(selectedPeer.name) + "</strong>（" + esc(selectedPeer.countLabel) + (selectedPeer.inPool ? "" : " · 名单外学者") + "）</div>" +
        '<div style="color:var(--text)">' + esc(selectedPeer.detail) + citeSupHtml(d, [selectedPeer.refNum]) + "</div>" +
        '<div class="card-actions">' +
        '<button type="button" class="chip-btn" data-open-profile="' + esc(d.id) + '">看引文汇总</button>' +
        (selectedPeer.doctorId ? '<button type="button" class="chip-btn" data-ask-doctor="' + esc(selectedPeer.doctorId) + '">转问此专家</button>' : "") +
        "</div></div>";
    } else {
      detailCard = '<div class="graph-detail-card">当前筛选下暂无已核验的 1 度公开合作连线；缺单位记录标「待人工确认」，未自动绘制。</div>';
    }

    box.innerHTML =
      '<div class="graph-controls">' +
      '<div class="graph-legend">' +
      '<span class="legend-item"><span class="legend-solid"></span>论文合著（篇数）</span>' +
      '<span class="legend-item"><span class="legend-dash"></span>试验共研（项目数）</span>' +
      "</div>" +
      '<label class="inline-check" style="font-size:12px">' +
      '<input type="checkbox" id="chk-ext-peers"' + (state.includeExternalPeers ? " checked" : "") + ">" +
      "<span>含名单外公开合作学者</span></label>" +
      "</div>" +
      '<div class="graph-box">' + svgHtml + "</div>" +
      detailCard +
      '<div class="ai-note" style="margin-top:8px">点击连线或节点查看合作详情；角标直达原文，缺单位标「待人工确认」。</div>';
  }

  function buildNetworkSvg(doctor, peers) {
    var W = 500, H = 310, cx = 250, cy = 154;
    var coords = [
      [88, 66], [412, 66], [84, 240], [250, 260], [416, 240], [250, 44]
    ];
    var parts = ['<svg class="graph-svg" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(doctor.name) + '公开合作关系网络图">'];

    peers.forEach(function (p, i) {
      var pt = coords[i % coords.length];
      var px = pt[0], py = pt[1];
      var isDash = p.edgeType === "dash";
      var stroke = isDash ? "var(--blue)" : "var(--brand-deep)";
      var sel = state.selectedPeerId === p.id;
      var lx = Math.round((cx + px) / 2);
      var ly = Math.round((cy + py) / 2);
      parts.push('<line class="graph-edge-hit" data-select-peer="' + esc(p.id) + '" x1="' + cx + '" y1="' + cy + '" x2="' + px + '" y2="' + py + '" stroke="' + stroke + '" stroke-width="' + (sel ? 3.5 : 2.3) + '"' + (isDash ? ' stroke-dasharray="6 4"' : "") + "/>");
      parts.push('<rect class="graph-edge-hit" data-select-peer="' + esc(p.id) + '" x="' + (lx - 30) + '" y="' + (ly - 10) + '" width="60" height="20" rx="10" fill="var(--bg)" stroke="' + (sel ? stroke : "var(--line)") + '" stroke-width="1"/>');
      parts.push('<text class="graph-edge-hit" data-select-peer="' + esc(p.id) + '" x="' + lx + '" y="' + (ly + 4) + '" text-anchor="middle" font-size="10.5" font-weight="600" fill="var(--text)">' + esc(p.countLabel) + "</text>");
    });

    peers.forEach(function (p, i) {
      var pt = coords[i % coords.length];
      var px = pt[0], py = pt[1];
      var nw = 122;
      var shortSub = p.sub.split(" · ")[1] || p.sub.split(" · ")[0] || p.sub;
      var sel = state.selectedPeerId === p.id;
      parts.push('<g class="graph-node" data-select-peer="' + esc(p.id) + '">');
      parts.push('<rect x="' + (px - nw / 2) + '" y="' + (py - 20) + '" width="' + nw + '" height="40" rx="8" fill="' + (p.inPool ? "var(--surface)" : "var(--surface-2)") + '" stroke="' + (sel ? "var(--brand-deep)" : "var(--line-strong)") + '" stroke-width="' + (sel ? 2 : 1.1) + '"' + (p.inPool ? "" : ' stroke-dasharray="4 3"') + "/>");
      parts.push('<text x="' + px + '" y="' + (py - 3) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--ink)">' + esc(p.name) + "</text>");
      parts.push('<text x="' + px + '" y="' + (py + 12) + '" text-anchor="middle" font-size="9.5" fill="var(--muted)">' + esc(shortSub) + "</text>");
      parts.push("</g>");
    });

    parts.push('<rect x="' + (cx - 66) + '" y="' + (cy - 24) + '" width="132" height="48" rx="10" fill="#00695C"/>');
    parts.push('<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" font-size="12.5" font-weight="700" fill="#FFFFFF">' + esc(doctor.graph.centerLabel) + "</text>");
    parts.push('<text x="' + cx + '" y="' + (cy + 13) + '" text-anchor="middle" font-size="9.8" fill="#D6F5EE">' + esc(doctor.graph.centerSub.slice(0, 14)) + "</text>");
    parts.push("</svg>");
    return parts.join("");
  }

  // Merged single-doctor profile with superscript citations + bottom bibliography
  function renderProfileTab() {
    var box = document.getElementById("detail-profile-content");
    var d = getDoctor(state.activeDoctorId);
    var s = d.summary;
    var traitsHtml = s.traits.map(function (t) { return '<div class="summary-body">' + esc(t.text) + citeSupHtml(d, t.cites) + "</div>"; }).join("");
    var intHtml = '<ul class="summary-list">' + s.interests.map(function (t) { return "<li>" + esc(t.text) + citeSupHtml(d, t.cites) + "</li>"; }).join("") + "</ul>";
    var pubHtml = '<ul class="summary-list">' + s.publications.map(function (t) { return "<li>" + esc(t.text) + citeSupHtml(d, t.cites) + "</li>"; }).join("") + "</ul>";
    var refsHtml = (d.references || []).map(function (r) {
      if (!r.url || r.isDemoRef) {
        return '<li><a class="ref-link ref-link-demo" href="#demo-ref" data-demo-ref-title="' + esc(r.title) + '" data-demo-ref-meta="' + esc(r.meta || "") + '">' + esc(r.title) + ' · 示意说明</a><span class="ref-meta">' + esc(r.meta) + "</span></li>";
      }
      return '<li><a class="ref-link" href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.title) + ' ↗</a><span class="ref-meta">' + esc(r.meta) + "</span></li>";
    }).join("");

    box.innerHTML =
      '<div class="profile-head">' +
      "<div><h3>" + esc(d.name) + " · " + esc(d.title) + "</h3>" +
      '<div class="profile-sub">' + esc(formatLoc(d) + " · " + d.hospital + " · " + d.department) + "</div>" +
      '<div class="profile-sub">最近按月更新：' + esc(d.lastMonthlySync) + "</div></div>" +
      '<button type="button" class="chip-btn" data-open-error="' + esc(d.id) + '">报错修正</button>' +
      "</div>" +
      '<div class="profile-grid">' +
      '<div class="summary-section"><div class="summary-title">人物特征</div>' + traitsHtml + "</div>" +
      '<div class="summary-section"><div class="summary-title">关注方向与兴趣</div>' + intHtml +
      '<div class="topic-tags">' + (s.topics || []).map(function (t) { return '<span class="topic-tag">' + esc(t) + "</span>"; }).join("") + "</div></div>" +
      '<div class="summary-section"><div class="summary-title">发表与研究</div>' + pubHtml + "</div>" +
      "</div>" +
      '<div class="ref-box"><div class="summary-title">参考文献与原文引文</div><ol class="ref-list">' + refsHtml + "</ol>" +
      '<div class="ai-note" style="margin-top:6px">学术与试验编号跳转至对应检索平台；标注「示意说明」的条目点击可查看脱敏提示，正式系统直达原文页面。</div></div>';
  }

  // View 2: Uncovered Questions Export (No online review system)
  function getVisibleGapsForUser(u) {
    if (isFrontline(u)) {
      return state.uncoveredGaps.filter(function (g) { return (g.ownerIds || []).indexOf(u.id) !== -1; });
    }
    return state.uncoveredGaps.slice();
  }

  function renderGapsView() {
    var tabs = [
      { id: "uncovered", btn: "gaps-tab-uncovered", panel: "gaps-panel-uncovered" },
      { id: "active", btn: "gaps-tab-active", panel: "gaps-panel-active" },
      { id: "errors", btn: "gaps-tab-errors", panel: "gaps-panel-errors" }
    ];
    tabs.forEach(function (t) {
      var sel = state.gapsTab === t.id;
      document.getElementById(t.btn).setAttribute("aria-selected", String(sel));
      var p = document.getElementById(t.panel);
      if (sel) {
        p.removeAttribute("hidden");
        p.setAttribute("tabindex", "0");
      } else {
        p.setAttribute("hidden", "until-found");
        p.removeAttribute("tabindex");
      }
    });

    var u = getUser(state.currentUserId);
    var canExport = !isFrontline(u);
    var isMed = u.role === "medical" || u.role === "admin";
    var gaps = getVisibleGapsForUser(u).sort(function (a, b) { return b.count - a.count; });

    document.getElementById("gaps-head-actions").innerHTML = canExport
      ? '<div class="card-actions"><button type="button" class="btn-secondary" id="btn-export-errors">导出报错清单 (CSV)</button><button type="button" class="btn-primary" id="btn-export-gaps">导出未覆盖问题 (CSV)</button></div>'
      : "";

    document.getElementById("gaps-info-banner").innerHTML = canExport
      ? "<div>已归集 <strong>" + gaps.length + " 条</strong>未覆盖问题与 <strong>" + state.errorReports.length + " 条</strong>画像报错。导出后交云顶医学在内部现有流程审定，再定期回传批量更新。</div>"
      : "<div>您当前仅可见本人记录的 <strong>" + gaps.length + " 条</strong>未覆盖问题；汇总导出由上级 LM 或企业管理员定期执行。</div>";

    var uncEl = document.getElementById("gaps-uncovered-list");
    if (!gaps.length) {
      uncEl.innerHTML = '<div class="empty-state">暂无未覆盖问题。可在「智能助手」尝试「缺口收集」场景一键记录至此。</div>';
    } else {
      uncEl.innerHTML = '<div class="list-stack">' + gaps.map(function (g) {
        return '<div class="info-card">' +
          '<div class="info-card-head"><span class="status-pill is-warn">提问 ' + g.count + ' 次</span><span class="profile-sub">' + esc(g.lastSubmittedByName + " · " + g.lastSubmittedAt) + "</span></div>" +
          "<strong>" + esc(g.question) + "</strong>" +
          '<div class="profile-sub">状态：' + esc(g.status) + "</div>" +
          "</div>";
      }).join("") + "</div>";
    }

    var actEl = document.getElementById("gaps-active-list");
    actEl.innerHTML = '<div class="list-stack">' + state.faqs.map(function (f) {
      var visTag = f.visibility === "medical_only"
        ? '<span class="status-pill is-indigo">仅医学可见</span>'
        : '<span class="status-pill is-mint">全员可见（含 CSO）</span>';
      return '<div class="info-card">' +
        '<div class="info-card-head">' + visTag + '<span class="profile-sub">导入日期：' + esc(f.updatedAt) + "</span></div>" +
        "<strong>" + esc(f.question) + "</strong>" +
        '<div class="qa-zone-body">' + (f.visibility === "medical_only" && !isMed ? "（当前角色无权查看「仅医学可见」FAQ 正文）" : esc(f.answer)) + "</div>" +
        '<div class="profile-sub">依据：' + esc(f.source) + "</div>" +
        "</div>";
    }).join("") + "</div>";

    var errEl = document.getElementById("gaps-errors-list");
    errEl.innerHTML = '<div class="list-stack">' + state.errorReports.map(function (r) {
      return '<div class="info-card">' +
        '<div class="info-card-head"><span class="status-pill is-slate">待导出核验</span><span class="profile-sub">' + esc(r.submittedByName + " · " + r.submittedAt) + "</span></div>" +
        "<strong>" + esc(r.docName) + " · " + esc(r.field) + "</strong>" +
        '<div class="qa-zone-body">' + esc(r.detail) + "</div></div>";
    }).join("") + "</div>";

    var expGaps = document.getElementById("btn-export-gaps");
    if (expGaps) expGaps.addEventListener("click", function () {
      downloadCsv(
        "星必妥_未覆盖问题导出清单.csv",
        ["问题内容", "提问次数", "最近提交人", "最近时间", "处理状态"],
        gaps.map(function (g) { return [g.question, g.count, g.lastSubmittedByName, g.lastSubmittedAt, g.status]; })
      );
      showToast("已导出未覆盖问题清单（CSV，可用 Excel 打开）");
    });
    var expErrs = document.getElementById("btn-export-errors");
    if (expErrs) expErrs.addEventListener("click", function () {
      downloadCsv(
        "星必妥_画像报错导出清单.csv",
        ["专家", "待修正字段", "说明", "提交人", "提交时间"],
        state.errorReports.map(function (r) { return [r.docName, r.field, r.detail, r.submittedByName, r.submittedAt]; })
      );
      showToast("已导出画像报错清单（CSV，可用 Excel 打开）");
    });
  }

  // View 3: 3-Tier Org & Role-Scoped Region Groups
  // STRICT RULE: Frontline sales & LMs do NOT see unrelated region-group configuration!
  function renderOrgView() {
    var u = getUser(state.currentUserId);
    var canSeeRegionConfig = u.role === "admin";
    var tablist = document.getElementById("org-tablist");
    var grpPanel = document.getElementById("org-panel-groups");

    if (!canSeeRegionConfig) {
      state.orgTab = "tree";
      tablist.hidden = true;
      grpPanel.setAttribute("hidden", "until-found");
      document.getElementById("org-groups-content").innerHTML = "";
    } else {
      tablist.hidden = false;
      var tabs = [
        { id: "tree", btn: "org-tab-tree", panel: "org-panel-tree" },
        { id: "groups", btn: "org-tab-groups", panel: "org-panel-groups" }
      ];
      tabs.forEach(function (t) {
        var sel = state.orgTab === t.id;
        document.getElementById(t.btn).setAttribute("aria-selected", String(sel));
        var p = document.getElementById(t.panel);
        if (sel) {
          p.removeAttribute("hidden");
          p.setAttribute("tabindex", "0");
        } else {
          p.setAttribute("hidden", "until-found");
          p.removeAttribute("tabindex");
        }
      });
    }

    var headActions = document.getElementById("org-head-actions");
    var pageSub = document.getElementById("org-page-sub");
    if (u.role === "admin") {
      pageSub.textContent = "不开放自助注册。我方仅开通企业管理员，按「企业管理员 → LM（直线经理）→ 一线销售」逐级开号与改权。";
      headActions.innerHTML = '<div class="card-actions"><button type="button" class="btn-secondary" id="btn-add-group">+ 新建区域组合</button><button type="button" class="btn-primary" id="btn-add-member">+ 开通 LM / 成员账号</button></div>';
    } else if (u.role === "lm") {
      pageSub.textContent = "在本人获授范围上限内，为直属下级开通账号并指定或调整可见专家范围。";
      headActions.innerHTML = '<button type="button" class="btn-primary" id="btn-add-member">+ 给下级开通账号</button>';
    } else {
      pageSub.textContent = "查看本人当前账号归属与可见专家范围。";
      headActions.innerHTML = "";
    }

    var banner = document.getElementById("org-gov-banner");
    if (u.role === "admin") {
      banner.innerHTML = "<div><strong>当前视角：企业管理员（L1）</strong> ｜ 可新建或编辑华东/华中等大区组合，开通 LM 与成员账号，随时调整任意层级的可见范围。</div>";
    } else if (u.role === "lm") {
      banner.innerHTML = "<div><strong>当前视角：LM 直线经理（L2 · " + esc(u.name) + "）</strong> ｜ 我的授权上限：<strong>" + esc(getScopeText(u)) + "</strong>。</div>";
    } else {
      var mgr = u.managerId ? getUser(u.managerId) : null;
      banner.innerHTML = "<div><strong>当前视角：" + esc(u.roleLabel) + "</strong> ｜ " + (mgr ? ("直属上级：" + esc(mgr.name) + " ｜ ") : "") + "当前可见：" + esc(getScopeText(u)) + "。</div>";
    }

    renderOrgTree(u);
    if (canSeeRegionConfig) renderRegionGroups();

    var addMemBtn = document.getElementById("btn-add-member");
    if (addMemBtn) addMemBtn.addEventListener("click", function () { openMemberDialog(null); });
    var addGrpBtn = document.getElementById("btn-add-group");
    if (addGrpBtn) addGrpBtn.addEventListener("click", function () { openGroupDialog(null); });
  }

  function renderOrgTree(u) {
    var box = document.getElementById("org-tree-content");
    var html = "";

    if (u.role === "admin") {
      html += '<div class="admin-switch-bar">' +
        '<strong>全局策略：</strong>' +
        '<label class="inline-check"><input type="checkbox" id="chk-admin-lit"' + (state.allowExternalLitForReps ? " checked" : "") + "><span>对一线代表开放下区公开文献</span></label>" +
        '<span class="profile-sub">当前专家池档位：' + (state.permissionTier === "multi" ? "多级权限增选包" : "基础全员版") + "</span>" +
        "</div>";

      var admins = state.users.filter(function (x) { return x.role === "admin" || x.role === "medical"; });
      var lms = state.users.filter(function (x) { return x.role === "lm"; });
      html += '<div class="org-tier-block"><div class="org-tier-label"><span class="status-pill is-mint">L1</span>企业管理员与医学管理员（由若生初始开通）</div><div class="org-grid">' +
        admins.map(function (a) {
          return '<div class="org-card is-admin"><div class="info-card-head"><strong>' + esc(a.name) + '</strong><span class="status-pill is-mint">' + esc(a.roleLabel) + "</span></div>" +
            '<div class="profile-sub">' + esc(a.contact) + '</div><div class="profile-sub">范围：全量专家池</div></div>';
        }).join("") + "</div></div>";

      html += '<div class="org-tier-block"><div class="org-tier-label"><span class="status-pill is-blue">L2 → L3</span>LM（直线经理）及其直属一线销售（自营与 CSO 隔离）</div><div class="org-grid">' +
        lms.map(function (lm) {
          var subs = getSubordinates(lm.id);
          return '<div class="org-card ' + (lm.orgLine === "cso" ? "is-cso" : "is-lm") + '">' +
            '<div class="info-card-head"><strong>' + esc(lm.name) + '</strong><span class="status-pill ' + getRoleTagClass(lm) + '">' + esc(lm.roleLabel) + "</span></div>" +
            '<div class="profile-sub">' + esc(getScopeText(lm)) + "</div>" +
            '<div class="card-actions"><button type="button" class="btn-secondary" data-edit-member="' + esc(lm.id) + '">修改 LM 权限</button></div>' +
            '<div class="org-sub-list">' +
            (subs.length ? subs.map(function (s) {
              return '<div class="org-sub-row"><div><strong>' + esc(s.name) + '</strong> · <span class="profile-sub">' + esc(getScopeText(s)) + "</span></div>" +
                '<button type="button" class="chip-btn" data-edit-member="' + esc(s.id) + '">改权</button></div>';
            }).join("") : '<div class="profile-sub">暂未开通下属账号</div>') +
            "</div></div>";
        }).join("") + "</div></div>";
    } else if (u.role === "lm") {
      var mySubs = getSubordinates(u.id);
      html += '<div class="org-tier-block"><div class="org-tier-label"><span class="status-pill is-blue">L3</span>我的直属一线团队（共 ' + mySubs.length + " 人）</div>";
      if (!mySubs.length) {
        html += '<div class="empty-state">暂未给下级开通账号，点击右上角「+ 给下级开通账号」。</div>';
      } else {
        html += '<div class="org-grid">' + mySubs.map(function (s) {
          var subDocs = getEffectiveDoctorIds(s.id).map(function (id) { return getDoctor(id).name; });
          return '<div class="org-card ' + (s.orgLine === "cso" ? "is-cso" : "is-lm") + '">' +
            '<div class="info-card-head"><strong>' + esc(s.name) + '</strong><span class="status-pill ' + getRoleTagClass(s) + '">' + esc(s.roleLabel) + "</span></div>" +
            '<div class="profile-sub">' + esc(s.contact) + "</div>" +
            '<div class="expert-summary"><strong>可见范围：</strong>' + esc(getScopeText(s)) + "</div>" +
            '<div class="profile-sub">匹配专家：' + (subDocs.length ? esc(subDocs.join("、")) : "无") + "</div>" +
            '<div class="card-actions">' +
            '<button type="button" class="btn-secondary" data-edit-member="' + esc(s.id) + '">修改权限</button>' +
            '<button type="button" class="chip-btn" data-switch-user="' + esc(s.id) + '">切入验证 @ 联想</button>' +
            "</div></div>";
        }).join("") + "</div>";
      }
      html += "</div>";
    } else {
      var mgr2 = u.managerId ? getUser(u.managerId) : null;
      var myDocs = getEffectiveDoctorIds(u.id).map(function (id) {
        var d = getDoctor(id);
        return d.name + "（" + d.province + " · " + d.hospital + "）";
      });
      html += '<div class="info-card"><strong>我的账号与可见范围（只读）</strong>' +
        '<div class="qa-zone-body">直属上级：' + esc(mgr2 ? (mgr2.name + "（" + mgr2.roleLabel + "）") : "企业管理员") + "</div>" +
        '<div class="qa-zone-body">当前权限档位：' + (state.permissionTier === "multi" ? "多级权限增选包" : "基础全员版") + "</div>" +
        '<div class="qa-zone-body">我的范围：' + esc(getScopeText(u)) + "</div>" +
        '<div class="profile-sub">可在智能助手输入 <strong>@</strong> 联想选择：' + (myDocs.length ? esc(myDocs.join("；")) : "暂未分配专家，请联系上级 LM 开通。") + "</div>" +
        '<div class="ai-note">本系统不开放自助注册或自行扩权，如需调整请联系上级 LM。</div>' +
        "</div>";
    }
    box.innerHTML = html;
  }

  function renderRegionGroups() {
    var box = document.getElementById("org-groups-content");
    box.innerHTML = '<div class="org-grid">' + state.regionGroups.map(function (g) {
      var count = SEED.EXPERTS.filter(function (d) { return g.provinces.indexOf(d.province) !== -1; }).length;
      return '<div class="info-card">' +
        '<div class="info-card-head"><strong>' + esc(g.name) + '</strong><span class="status-pill ' + (g.source === "预置" ? "is-slate" : "is-mint") + '">' + esc(g.source) + "</span></div>" +
        '<div class="qa-zone-body">包含省市：' + esc(g.provinces.join("、")) + "</div>" +
        '<div class="profile-sub">当前样本匹配：' + count + " 位专家</div>" +
        '<div class="card-actions"><button type="button" class="btn-secondary" data-edit-group="' + esc(g.id) + '">编辑省市组合</button></div>' +
        "</div>";
    }).join("") + "</div>";
  }

  // Member Create / Edit Dialog + Cascading Picker
  function openMemberDialog(editUserId) {
    var cur = getUser(state.currentUserId);
    var editUser = editUserId ? getUser(editUserId) : null;
    document.getElementById("member-edit-id").value = editUser ? editUser.id : "";
    document.getElementById("dlg-member-title").textContent = editUser
      ? ("修改权限 · " + editUser.name)
      : (cur.role === "lm" ? "给下级开通账号并指定范围" : "开通 LM / 成员账号");

    var nameInput = document.getElementById("member-name");
    var contactInput = document.getElementById("member-contact");
    var roleSel = document.getElementById("member-role");
    var orgSel = document.getElementById("member-orgline");
    var mgrSel = document.getElementById("member-manager");

    nameInput.value = editUser ? editUser.name : "";
    contactInput.value = editUser ? editUser.contact : "";
    nameInput.classList.remove("user-invalid-fallback");
    contactInput.classList.remove("user-invalid-fallback");

    if (cur.role === "lm") {
      roleSel.innerHTML = cur.orgLine === "cso"
        ? '<option value="cso">一线销售 · CSO</option>'
        : '<option value="rep">一线销售 · 自营</option>';
      orgSel.value = cur.orgLine;
      orgSel.disabled = true;
      mgrSel.innerHTML = '<option value="' + esc(cur.id) + '">' + esc(cur.name + "（" + cur.roleLabel + "）") + "</option>";
      pickerState.ceilingIds = getEffectiveDoctorIds(cur.id);
      document.getElementById("member-ceiling-hint").textContent = "（仅限在您的授权上限内分配：" + pickerState.ceilingIds.length + " 位样本）";
    } else {
      roleSel.innerHTML =
        '<option value="lm">L2 LM（直线经理）</option>' +
        '<option value="rep">L3 一线销售 · 自营</option>' +
        '<option value="cso">L3 一线销售 · CSO</option>';
      roleSel.value = editUser ? editUser.role : "lm";
      orgSel.disabled = false;
      orgSel.value = editUser ? editUser.orgLine : "direct";
      var lms = state.users.filter(function (x) { return x.role === "lm"; });
      mgrSel.innerHTML = '<option value="u-admin">系统管理员（L1 企业管理员）</option>' +
        lms.map(function (lm) { return '<option value="' + esc(lm.id) + '">' + esc(lm.name + "（" + lm.roleLabel + "）") + "</option>"; }).join("");
      mgrSel.value = editUser && editUser.managerId ? editUser.managerId : "u-admin";
      pickerState.ceilingIds = null;
      document.getElementById("member-ceiling-hint").textContent = "（企业管理员可分配全部区域与专家）";
    }

    pickerState.groupIds = editUser ? deepClone(editUser.scope.groupIds || []) : [];
    pickerState.provinces = editUser ? deepClone(editUser.scope.provinces || []) : [];
    pickerState.cities = editUser ? deepClone(editUser.scope.cities || []) : [];
    pickerState.doctorIds = editUser ? deepClone(editUser.scope.doctorIds || []) : [];
    pickerState.docSearch = "";
    document.getElementById("picker-doc-search").value = "";

    renderScopePicker();
    document.getElementById("dlg-member").showModal();
  }

  function renderScopePicker() {
    var ceilingSet = null;
    if (pickerState.ceilingIds) {
      ceilingSet = {};
      pickerState.ceilingIds.forEach(function (id) { ceilingSet[id] = true; });
    }
    var availableDocs = SEED.EXPERTS.filter(function (d) { return !ceilingSet || ceilingSet[d.id]; });
    var availProvs = {};
    var availCities = {};
    availableDocs.forEach(function (d) {
      availProvs[d.province] = true;
      availCities[d.city] = d.province;
    });

    var grpBox = document.getElementById("picker-groups");
    grpBox.innerHTML = state.regionGroups.map(function (g) {
      var anyInCeiling = !ceilingSet || g.provinces.some(function (p) { return availProvs[p]; });
      if (!anyInCeiling) return "";
      var checked = pickerState.groupIds.indexOf(g.id) !== -1;
      return '<label class="check-chip"><input type="checkbox" data-pick-group="' + esc(g.id) + '"' + (checked ? " checked" : "") + "><span>" + esc(g.name) + "</span></label>";
    }).join("") || '<span class="profile-sub">当前权限上限内无大区组</span>';

    var provList = Object.keys(availProvs);
    var cityList = Object.keys(availCities);
    document.getElementById("picker-geo").innerHTML =
      provList.map(function (p) {
        var checked = pickerState.provinces.indexOf(p) !== -1;
        return '<label class="check-chip"><input type="checkbox" data-pick-prov="' + esc(p) + '"' + (checked ? " checked" : "") + "><span>" + esc(p) + "（省/直辖市）</span></label>";
      }).join("") +
      cityList.filter(function (c) { return provList.indexOf(c) === -1; }).map(function (c) {
        var checked = pickerState.cities.indexOf(c) !== -1;
        return '<label class="check-chip"><input type="checkbox" data-pick-city="' + esc(c) + '"' + (checked ? " checked" : "") + "><span>" + esc(c) + "（市）</span></label>";
      }).join("");

    var q = pickerState.docSearch.toLowerCase();
    var shownDocs = availableDocs.filter(function (d) {
      if (!q) return true;
      return (d.name + d.hospital + d.province + d.city + d.department).toLowerCase().indexOf(q) !== -1;
    });
    document.getElementById("picker-docs").innerHTML = shownDocs.map(function (d) {
      var checked = pickerState.doctorIds.indexOf(d.id) !== -1;
      return '<label class="doc-check-row"><input type="checkbox" data-pick-doc="' + esc(d.id) + '"' + (checked ? " checked" : "") + "><span><strong>" + esc(d.name) + "</strong> · " + esc(d.city + " · " + d.hospital) + "</span></label>";
    }).join("");

    var matched = matchDoctorsByScope(pickerState).filter(function (id) { return !ceilingSet || ceilingSet[id]; });
    document.getElementById("member-scope-preview").textContent = "已匹配 " + matched.length + " 位样本专家";
  }

  function saveMemberForm(e) {
    e.preventDefault();
    if (!e.target.checkValidity()) { e.target.reportValidity(); return; }
    var cur = getUser(state.currentUserId);
    var editId = document.getElementById("member-edit-id").value;
    var name = document.getElementById("member-name").value.trim();
    var contact = document.getElementById("member-contact").value.trim();
    var role = document.getElementById("member-role").value;
    var orgLine = role === "cso" ? "cso" : (cur.role === "lm" ? cur.orgLine : document.getElementById("member-orgline").value);
    var mgrId = cur.role === "lm" ? cur.id : (role === "lm" ? "u-admin" : document.getElementById("member-manager").value);
    var roleLabel = role === "lm"
      ? ("LM · " + (orgLine === "cso" ? "CSO" : "自营"))
      : (orgLine === "cso" ? "一线销售 · CSO" : "一线销售 · 自营");

    var scope = {
      all: false,
      groupIds: deepClone(pickerState.groupIds),
      provinces: deepClone(pickerState.provinces),
      cities: deepClone(pickerState.cities),
      doctorIds: deepClone(pickerState.doctorIds)
    };

    if (editId) {
      var u = getUser(editId);
      u.name = name;
      u.contact = contact;
      if (u.role !== "admin" && u.role !== "medical") {
        u.role = role;
        u.orgLine = orgLine;
        u.roleLabel = roleLabel;
        u.managerId = mgrId;
      }
      u.scope = scope;
      showToast("已更新「" + name + "」的权限范围");
    } else {
      state.users.push({ id: uid("u"), name: name, contact: contact, role: role, roleLabel: roleLabel, orgLine: orgLine, managerId: mgrId, scope: scope });
      showToast("已开通「" + name + "」账号，可在顶部切换验证");
    }
    saveState();
    document.getElementById("dlg-member").close();
    renderAll();
  }

  // Region Group Dialog (Admin only)
  function openGroupDialog(editGroupId) {
    var g = editGroupId ? getGroup(editGroupId) : null;
    document.getElementById("group-edit-id").value = g ? g.id : "";
    document.getElementById("dlg-group-title").textContent = g ? ("编辑区域组合 · " + g.name) : "新建区域组合";
    document.getElementById("group-name").value = g ? g.name : "";
    groupPickerProvs = g ? deepClone(g.provinces) : [];
    renderGroupPicker();
    document.getElementById("dlg-group").showModal();
  }

  function renderGroupPicker() {
    document.getElementById("group-provinces-box").innerHTML = SEED.ALL_PROVINCES.map(function (p) {
      var checked = groupPickerProvs.indexOf(p) !== -1;
      return '<label class="check-chip"><input type="checkbox" data-grp-prov="' + esc(p) + '"' + (checked ? " checked" : "") + "><span>" + esc(p) + "</span></label>";
    }).join("");
    var count = SEED.EXPERTS.filter(function (d) { return groupPickerProvs.indexOf(d.province) !== -1; }).length;
    document.getElementById("group-match-preview").textContent = "当前样本匹配 " + count + " 位专家";
  }

  function saveGroupForm(e) {
    e.preventDefault();
    if (!e.target.checkValidity()) { e.target.reportValidity(); return; }
    var name = document.getElementById("group-name").value.trim();
    if (!groupPickerProvs.length) { showToast("请至少勾选一个省份或直辖市"); return; }
    var editId = document.getElementById("group-edit-id").value;
    if (editId) {
      var g = getGroup(editId);
      g.name = name;
      g.provinces = deepClone(groupPickerProvs);
      g.source = "管理员修改";
      showToast("已更新区域组合「" + name + "」");
    } else {
      state.regionGroups.push({ id: uid("grp"), name: name, source: "管理员自建", provinces: deepClone(groupPickerProvs) });
      showToast("已新建区域组合「" + name + "」");
    }
    saveState();
    document.getElementById("dlg-group").close();
    renderAll();
  }

  // Error Report Dialog
  function openErrorDialog(docId) {
    var d = getDoctor(docId);
    document.getElementById("err-doc-id").value = d.id;
    document.getElementById("err-doc-label").textContent = "目标专家：" + d.name + "（" + d.province + " · " + d.hospital + "）";
    document.getElementById("err-detail").value = "";
    document.getElementById("dlg-error-report").showModal();
  }

  function saveErrorForm(e) {
    e.preventDefault();
    if (!e.target.checkValidity()) { e.target.reportValidity(); return; }
    var doc = getDoctor(document.getElementById("err-doc-id").value);
    var u = getUser(state.currentUserId);
    state.errorReports.unshift({
      id: uid("err"),
      docId: doc.id,
      docName: doc.name + "（" + doc.hospital + "）",
      field: document.getElementById("err-field").value,
      detail: document.getElementById("err-detail").value.trim(),
      submittedByName: u.name + "（" + u.roleLabel + "）",
      submittedAt: nowStamp()
    });
    saveState();
    document.getElementById("dlg-error-report").close();
    showToast("已记入「未覆盖问题导出 → 画像报错清单」");
  }

  // Query Engine
  function findMatchedDoctor(text) {
    var hit = SEED.EXPERTS.find(function (d) { return text.indexOf(d.name) !== -1; });
    if (hit) return hit;
    return SEED.EXPERTS.find(function (d) { return text.indexOf(d.hospital) !== -1; }) || null;
  }

  function findMatchedFaq(text) {
    var best = null, bestScore = 0;
    state.faqs.forEach(function (f) {
      var score = 0;
      if (f.question === text) score += 10;
      (f.keywords || []).forEach(function (kw) {
        if (kw && text.toLowerCase().indexOf(kw.toLowerCase()) !== -1) score += 2;
      });
      if (score > bestScore) { bestScore = score; best = f; }
    });
    return bestScore >= 2 ? best : null;
  }

  function submitQuery(rawText, forceMode) {
    closeAtPopup();
    var text = String(rawText || "").trim();
    if (!text) return;
    var mode = forceMode || state.entryMode;
    state.entryMode = mode;
    var u = getUser(state.currentUserId);
    var chat = state.chats.find(function (c) { return c.id === state.activeChatId && c.ownerId === u.id; });
    if (!chat) {
      chat = { id: uid("chat"), ownerId: u.id, title: text.slice(0, 18) + (text.length > 18 ? "…" : ""), createdAt: nowStamp(), messages: [], coaching: [] };
      state.chats.unshift(chat);
      state.activeChatId = chat.id;
    }

    chat.messages.push({ role: "user", mode: mode, text: text, ts: nowTime() });

    if (mode === "insight") {
      var doc = findMatchedDoctor(text);
      if (!doc) {
        chat.messages.push({ role: "assistant", kind: "insight-miss", ts: nowTime() });
      } else if (getEffectiveDoctorIds(u.id).indexOf(doc.id) === -1) {
        chat.messages.push({ role: "assistant", kind: "insight-blocked", docId: doc.id, ts: nowTime() });
      } else {
        state.activeDoctorId = doc.id;
        state.selectedPeerId = doc.graph.peers && doc.graph.peers.length ? doc.graph.peers[0].id : null;
        state.detailTab = "graph";
        chat.messages.push({ role: "assistant", kind: "insight", docId: doc.id, ts: nowTime() });
      }
    } else {
      var faq = findMatchedFaq(text);
      chat.messages.push({ role: "assistant", kind: "qa", faqId: faq ? faq.id : null, uncovered: !faq, pvTriggered: PV_REGEX.test(text), queryText: text, ts: nowTime() });
    }

    state.activeView = "assistant";
    saveState();
    renderAll();
    announce("已返回演示回答");
  }

  function closeDrawers() {
    document.getElementById("sidebar").classList.remove("is-open");
    document.getElementById("detail-pane").classList.remove("is-open");
    document.getElementById("sidebar-backdrop").hidden = true;
    document.getElementById("detail-backdrop").hidden = true;
  }

  function openSidebarDrawer() {
    closeDrawers();
    document.getElementById("sidebar").classList.add("is-open");
    document.getElementById("sidebar-backdrop").hidden = false;
  }

  function openDetailDrawer() {
    closeDrawers();
    document.getElementById("detail-pane").classList.add("is-open");
    document.getElementById("detail-backdrop").hidden = false;
  }

  function renderAll() {
    renderDemoBar();
    renderSidebar();
    renderViews();
  }

  function bindEvents() {
    setupTypeahead("home-input", "home-at-popup");
    setupTypeahead("chat-input", "chat-at-popup");

    document.getElementById("btn-home-at").addEventListener("click", function () {
      insertAtAndOpen(document.getElementById("home-input"), document.getElementById("home-at-popup"));
    });
    document.getElementById("btn-chat-at").addEventListener("click", function () {
      insertAtAndOpen(document.getElementById("chat-input"), document.getElementById("chat-at-popup"));
    });

    document.addEventListener("click", function (e) {
      if (!e.target.closest(".composer-anchor")) closeAtPopup();
    });

    document.getElementById("account-select").addEventListener("change", function (e) {
      state.currentUserId = e.target.value;
      var eff = getEffectiveDoctorIds(state.currentUserId);
      if (eff.length && eff.indexOf(state.activeDoctorId) === -1) state.activeDoctorId = eff[0];
      state.activeChatId = null;
      if (getUser(state.currentUserId).role !== "admin" && state.orgTab === "groups") state.orgTab = "tree";
      closeAtPopup();
      saveState();
      renderAll();
      showToast("已切换至 " + getUser(state.currentUserId).name);
    });

    document.getElementById("tier-basic-btn").addEventListener("click", function () {
      state.permissionTier = "basic";
      saveState();
      renderAll();
      showToast("已切至基础全员版：@ 联想覆盖全部专家池");
    });
    document.getElementById("tier-multi-btn").addEventListener("click", function () {
      state.permissionTier = "multi";
      saveState();
      renderAll();
      showToast("已切至多级权限增选包：按三级汇报与大区隔离");
    });

    document.getElementById("vp-desktop-btn").addEventListener("click", function () {
      state.viewportPreview = "desktop";
      saveState();
      renderDemoBar();
      closeDrawers();
    });
    document.getElementById("vp-mobile-btn").addEventListener("click", function () {
      state.viewportPreview = "mobile";
      saveState();
      renderDemoBar();
      closeDrawers();
    });

    document.querySelectorAll("[data-theme-choice]").forEach(function (btn) {
      btn.addEventListener("click", function () { applyTheme(btn.dataset.themeChoice); });
    });

    document.getElementById("btn-open-reset").addEventListener("click", function () {
      document.getElementById("dlg-confirm-reset").showModal();
    });
    document.getElementById("btn-confirm-reset").addEventListener("click", function () {
      try { localStorage.removeItem(STATE_KEY); localStorage.removeItem(THEME_KEY); } catch (e) {}
      state = makeInitialState();
      document.getElementById("dlg-confirm-reset").close();
      renderAll();
      showToast("已重置全部演示数据");
    });

    document.getElementById("btn-new-chat").addEventListener("click", function () {
      state.activeView = "assistant";
      state.activeChatId = null;
      closeDrawers();
      saveState();
      renderAll();
    });
    document.getElementById("btn-mobile-new").addEventListener("click", function () {
      state.activeView = "assistant";
      state.activeChatId = null;
      saveState();
      renderAll();
    });
    document.getElementById("btn-back-home").addEventListener("click", function () {
      state.activeChatId = null;
      saveState();
      renderAll();
    });

    document.getElementById("btn-open-sidebar").addEventListener("click", openSidebarDrawer);
    document.getElementById("btn-close-sidebar").addEventListener("click", closeDrawers);
    document.getElementById("sidebar-backdrop").addEventListener("click", closeDrawers);
    document.getElementById("btn-open-detail").addEventListener("click", openDetailDrawer);
    document.getElementById("btn-close-detail").addEventListener("click", closeDrawers);
    document.getElementById("detail-backdrop").addEventListener("click", closeDrawers);

    document.getElementById("home-composer").addEventListener("submit", function (e) {
      e.preventDefault();
      var inp = document.getElementById("home-input");
      if (!inp.value.trim()) { showToast("请输入问题，或输入 @ 选择专家"); inp.focus(); return; }
      var v = inp.value;
      inp.value = "";
      submitQuery(v, state.entryMode);
    });

    document.getElementById("chat-composer").addEventListener("submit", function (e) {
      e.preventDefault();
      var inp = document.getElementById("chat-input");
      if (!inp.value.trim()) return;
      var v = inp.value;
      inp.value = "";
      submitQuery(v, state.entryMode);
    });

    document.addEventListener("click", function (e) {
      var target = e.target.closest("button, [data-select-peer]");
      if (!target) return;

      if (target.dataset.view) {
        state.activeView = target.dataset.view;
        closeDrawers();
        saveState();
        renderAll();
        return;
      }
      if (target.dataset.entryMode) {
        state.entryMode = target.dataset.entryMode;
        syncModePills();
        saveState();
        return;
      }
      if (target.dataset.presetIdx !== undefined) {
        var p = SEED.PRESET_PROMPTS[Number(target.dataset.presetIdx)];
        if (p) submitQuery(p.text, p.mode);
        return;
      }
      if (target.dataset.openChat) {
        state.activeView = "assistant";
        state.activeChatId = target.dataset.openChat;
        var ch = state.chats.find(function (c) { return c.id === state.activeChatId; });
        if (ch) {
          var lastIns = ch.messages.slice().reverse().find(function (m) { return m.kind === "insight" && m.docId; });
          if (lastIns) { state.activeDoctorId = lastIns.docId; state.detailTab = "graph"; }
        }
        closeDrawers();
        saveState();
        renderAll();
        return;
      }
      if (target.dataset.detailTab) {
        state.detailTab = target.dataset.detailTab;
        saveState();
        renderDetailPanel();
        return;
      }
      if (target.dataset.gapsTab) {
        state.gapsTab = target.dataset.gapsTab;
        saveState();
        renderGapsView();
        return;
      }
      if (target.dataset.orgTab) {
        state.orgTab = target.dataset.orgTab;
        saveState();
        renderOrgView();
        return;
      }
      if (target.dataset.openGraph) {
        state.activeDoctorId = target.dataset.openGraph;
        state.detailTab = "graph";
        var doc = getDoctor(target.dataset.openGraph);
        state.selectedPeerId = doc.graph.peers.length ? doc.graph.peers[0].id : null;
        renderDetailPanel();
        if (window.innerWidth < 900 || state.viewportPreview === "mobile") openDetailDrawer();
        return;
      }
      if (target.dataset.openProfile) {
        state.activeDoctorId = target.dataset.openProfile;
        state.detailTab = "profile";
        renderDetailPanel();
        if (window.innerWidth < 900 || state.viewportPreview === "mobile") openDetailDrawer();
        return;
      }
      if (target.dataset.selectPeer) {
        state.selectedPeerId = target.dataset.selectPeer;
        renderGraphTab();
        return;
      }
      if (target.dataset.askDoctor) {
        var ad = getDoctor(target.dataset.askDoctor);
        submitQuery("@" + ad.name + "（" + ad.title + " · " + ad.city + " · " + ad.hospital + "） 他是 Rising Star 吗？关系网如何？", "insight");
        return;
      }
      if (target.dataset.openError) {
        openErrorDialog(target.dataset.openError);
        return;
      }
      if (target.dataset.recordGap !== undefined) {
        var qText = target.dataset.recordGap;
        var u2 = getUser(state.currentUserId);
        var existing = state.uncoveredGaps.find(function (x) { return x.question === qText; });
        if (existing) {
          existing.count += 1;
          existing.lastSubmittedByName = u2.name + "（" + u2.roleLabel + "）";
          existing.lastSubmittedAt = nowStamp();
          if ((existing.ownerIds || []).indexOf(u2.id) === -1) existing.ownerIds.push(u2.id);
          showToast("已累加至「未覆盖问题导出」（当前 " + existing.count + " 次）");
        } else {
          state.uncoveredGaps.unshift({
            id: uid("gap"),
            question: qText,
            count: 1,
            ownerIds: [u2.id],
            lastSubmittedByName: u2.name + "（" + u2.roleLabel + "）",
            lastSubmittedAt: nowStamp(),
            status: "待导出交企业内部审定"
          });
          showToast("已记录至「未覆盖问题导出」，可定期导出交云顶内部审定");
        }
        saveState();
        renderSidebar();
        return;
      }
      if (target.dataset.logPv !== undefined) {
        state.pvLogs.unshift({ query: target.dataset.logPv, user: getUser(state.currentUserId).name, ts: nowStamp() });
        saveState();
        showToast("已登记 PV（药物警戒）转交流程留痕");
        return;
      }
      if (target.dataset.editMember) {
        openMemberDialog(target.dataset.editMember);
        return;
      }
      if (target.dataset.switchUser) {
        state.currentUserId = target.dataset.switchUser;
        state.activeChatId = null;
        state.activeView = "assistant";
        saveState();
        renderAll();
        var homeInp = document.getElementById("home-input");
        insertAtAndOpen(homeInp, document.getElementById("home-at-popup"));
        showToast("已切至 " + getUser(state.currentUserId).name + "，已打开 @ 联想供核对可见范围");
        return;
      }
      if (target.dataset.editGroup) {
        openGroupDialog(target.dataset.editGroup);
        return;
      }
    });

    document.addEventListener("change", function (e) {
      var t = e.target;
      if (t.id === "chk-ext-peers") {
        state.includeExternalPeers = t.checked;
        saveState();
        renderGraphTab();
      } else if (t.id === "chk-admin-lit") {
        state.allowExternalLitForReps = t.checked;
        saveState();
        showToast(t.checked ? "已向一线代表开放下区公开文献" : "已按合规策略向一线代表隐藏公开文献");
      } else if (t.dataset.pickGroup) {
        toggleInArr(pickerState.groupIds, t.dataset.pickGroup, t.checked);
        renderScopePicker();
      } else if (t.dataset.pickProv) {
        toggleInArr(pickerState.provinces, t.dataset.pickProv, t.checked);
        renderScopePicker();
      } else if (t.dataset.pickCity) {
        toggleInArr(pickerState.cities, t.dataset.pickCity, t.checked);
        renderScopePicker();
      } else if (t.dataset.pickDoc) {
        toggleInArr(pickerState.doctorIds, t.dataset.pickDoc, t.checked);
        renderScopePicker();
      } else if (t.dataset.grpProv) {
        toggleInArr(groupPickerProvs, t.dataset.grpProv, t.checked);
        renderGroupPicker();
      } else if (t.id === "member-role") {
        var orgSel = document.getElementById("member-orgline");
        if (t.value === "cso") orgSel.value = "cso";
        else if (t.value === "rep") orgSel.value = "direct";
      }
    });

    document.getElementById("picker-doc-search").addEventListener("input", function (e) {
      pickerState.docSearch = e.target.value;
      renderScopePicker();
    });

    document.addEventListener("submit", function (e) {
      if (e.target.id === "form-coaching") {
        e.preventDefault();
        var inp = document.getElementById("coach-input");
        var txt = inp.value.trim();
        if (!txt) return;
        var chat = state.chats.find(function (c) { return c.id === state.activeChatId; });
        var u = getUser(state.currentUserId);
        if (chat) {
          chat.coaching = chat.coaching || [];
          chat.coaching.push({ id: uid("coach"), authorId: u.id, authorName: u.name + "（" + u.roleLabel + "）", text: txt, ts: nowStamp() });
          saveState();
          renderAssistant();
          renderSidebar();
          showToast("已发送上级辅导意见");
        }
      }
    });

    document.getElementById("form-member").addEventListener("submit", saveMemberForm);
    document.getElementById("form-group").addEventListener("submit", saveGroupForm);
    document.getElementById("form-error-report").addEventListener("submit", saveErrorForm);

    document.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      var tab = e.target.closest('[role="tab"]');
      if (!tab) return;
      var list = tab.closest('[role="tablist"]');
      if (!list) return;
      var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
      var idx = tabs.indexOf(tab);
      if (idx === -1) return;
      var next = tabs[(idx + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      e.preventDefault();
      next.focus();
      next.click();
    });
  }

  function toggleInArr(arr, val, add) {
    var idx = arr.indexOf(val);
    if (add && idx === -1) arr.push(val);
    if (!add && idx !== -1) arr.splice(idx, 1);
  }

  setupDialogs();
  initValidationSync();
  bindEvents();
  renderAll();
})();
