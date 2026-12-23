/* Interactive Prototype for Everest Medicines Etripamil (星必妥®) V4.1 Proposal.
 * Zero dependencies, 100% client-side localStorage persistence, offline-ready.
 */
(function () {
  "use strict";

  var SEED = window.DEMO_SEED;
  var STATE_KEY = "everest-etripamil-demo-state-v1";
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
      permissionTier: "multi", // "basic" | "multi"
      allowExternalLitForReps: true,
      viewportPreview: "desktop",
      activeView: "assistant",
      entryMode: "insight", // "insight" | "qa"
      activeChatId: null,
      detailTab: "graph", // "graph" | "profile" | "source"
      activeDoctorId: "doc-chen",
      activeSourceId: "src-chen-pm",
      includeExternalPeers: true,
      selectedPeerId: null,
      faqTab: "pending",
      orgTab: "tree",
      users: deepClone(SEED.DEFAULT_USERS),
      regionGroups: deepClone(SEED.DEFAULT_REGION_GROUPS),
      faqs: deepClone(SEED.DEFAULT_FAQS),
      pendingFaqs: deepClone(SEED.DEFAULT_PENDING_FAQS),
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
      return parsed;
    } catch (e) {
      return makeInitialState();
    }
  }

  var state = loadState();
  var expertFilter = { search: "", region: "all", dept: "all", tier: "all" };
  var pickerState = { groupIds: [], provinces: [], cities: [], doctorIds: [], docSearch: "", ceilingIds: null, isAll: false };

  function saveState() {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function getUser(id) {
    return state.users.find(function (u) { return u.id === id; }) || state.users[0];
  }

  function getDoctor(id) {
    return SEED.EXPERTS.find(function (d) { return d.id === id; }) || SEED.EXPERTS[0];
  }

  function getGroup(id) {
    return state.regionGroups.find(function (g) { return g.id === id; }) || null;
  }

  function getProvincesForScope(scope) {
    var set = {};
    if (!scope) return [];
    (scope.groupIds || []).forEach(function (gid) {
      var g = getGroup(gid);
      if (g) {
        g.provinces.forEach(function (p) { set[p] = true; });
      }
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

  // Cascading 3-tier scope enforcement: Rep/CSO scope is intersected with parent LM's effective ceiling.
  function getEffectiveDoctorIds(userId, _visited) {
    var visited = _visited || {};
    if (visited[userId]) return [];
    visited[userId] = true;
    var u = getUser(userId);
    if (!u) return [];
    if (state.permissionTier === "basic") {
      return SEED.EXPERTS.map(function (d) { return d.id; });
    }
    if (u.role === "admin" || u.role === "medical" || (u.scope && u.scope.all)) {
      return SEED.EXPERTS.map(function (d) { return d.id; });
    }
    var own = matchDoctorsByScope(u.scope);
    if ((u.role === "rep" || u.role === "cso") && u.managerId) {
      var mgrIds = {};
      getEffectiveDoctorIds(u.managerId, visited).forEach(function (id) { mgrIds[id] = true; });
      return own.filter(function (id) { return mgrIds[id]; });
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

  // Theme management (Modern Web Guidance 3-state meta color-scheme)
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

  // Dialog helpers (native <dialog closedby="any"> + Safari fallback)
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
  }

  // Accessible validation ARIA sync (Modern Web Guidance)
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
               esc(u.name + "（" + u.roleLabel + "）" + (u.role === "rep" || u.role === "cso" ? extra : "")) + "</option>";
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
    var effIds = getEffectiveDoctorIds(u.id);
    document.getElementById("badge-expert-count").textContent = String(effIds.length);
    var pendingTotal = state.pendingFaqs.filter(function (p) { return p.status === "pending"; }).length;
    var badge = document.getElementById("badge-faq-pending");
    badge.textContent = String(pendingTotal);
    badge.hidden = pendingTotal === 0;

    document.querySelectorAll(".nav-item, .bnav-item").forEach(function (btn) {
      var active = btn.dataset.view === state.activeView;
      btn.classList.toggle("is-active", active);
      if (active) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });

    // Subordinate chats section for LM / Admin in multi-tier mode
    var subSec = document.getElementById("sub-chats-section");
    var subList = document.getElementById("sub-chats-list");
    if (canSeeSubordinateChats(u)) {
      var subIds = {};
      if (u.role === "admin") {
        state.users.filter(function (x) { return x.role === "rep" || x.role === "cso"; }).forEach(function (x) { subIds[x.id] = true; });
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

    // Current user's own history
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
    ["assistant", "experts", "faq", "org"].forEach(function (v) {
      var el = document.getElementById("view-" + v);
      el.hidden = state.activeView !== v;
      el.classList.toggle("is-active", state.activeView === v);
    });
    if (state.activeView === "assistant") renderAssistant();
    if (state.activeView === "experts") renderExpertsView();
    if (state.activeView === "faq") renderFaqView();
    if (state.activeView === "org") renderOrgView();
  }

  function syncModePills() {
    document.querySelectorAll("[data-entry-mode]").forEach(function (btn) {
      var sel = btn.dataset.entryMode === state.entryMode;
      btn.classList.toggle("is-selected", sel);
      btn.setAttribute("aria-pressed", String(sel));
    });
    var hint = document.getElementById("home-mode-hint");
    hint.textContent = state.entryMode === "insight"
      ? "当前通道：专家洞察（限定 500 人池）"
      : "当前通道：一线学术问答（过审与学习分两区）";
  }

  // View 1: Smart Assistant
  function renderAssistant() {
    syncModePills();
    var home = document.getElementById("assistant-home");
    var ws = document.getElementById("assistant-workspace");
    var u = getUser(state.currentUserId);

    var grid = document.getElementById("preset-grid");
    grid.innerHTML = SEED.PRESET_PROMPTS.map(function (p, i) {
      var tagCls = p.tag === "PV 提醒" ? "is-pv" : (p.mode === "qa" ? "is-qa" : "");
      return '<button type="button" class="preset-card" data-preset-idx="' + i + '">' +
        '<span class="preset-tag ' + tagCls + '">' + esc(p.tag) + "</span>" +
        '<span class="preset-text">' + esc(p.label) + "</span></button>";
    }).join("");

    document.getElementById("home-scope-strip").innerHTML =
      "当前账号：<strong>" + esc(u.name) + "（" + esc(u.roleLabel) + "）</strong> ｜ 可见范围：" + esc(getScopeText(u));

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

    // Manager coaching / feedback display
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
        '<div class="qa-zone-body">「' + esc(doc.name) + " · " + esc(doc.province) + " · " + esc(doc.hospital) + '」不在您当前获授的专家范围内。您的当前权限为：' + esc(getScopeText(u)) + "。如需调整范围，请联系上级 <strong>" + esc(mgr) + "</strong> 修改。</div>" +
        '<div class="qa-zone-foot"><button type="button" class="chip-btn" data-jump-view="experts">查看我的可见专家</button></div>' +
        "</div></div>";
    }

    if (m.kind === "insight-miss") {
      return '<div class="msg-noah">' + head +
        '<div class="exec-strip"><span class="exec-check">✓</span>已查询 500 人专家库</div>' +
        '<div class="qa-zone is-blocked">' +
        '<div class="qa-zone-head">未在 500 人专家池匹配到目标专家</div>' +
        '<div class="qa-zone-body">本入口仅支持以云顶 500 人池内专家为主体提问（当前演示样本 12 位，如陈志远、周明远、孙悦、徐文博、刘明辉、林建华、何敏、高翔等）。</div>' +
        '<div class="qa-zone-foot"><button type="button" class="chip-btn" data-jump-view="experts">浏览 500 人专家库</button></div>' +
        "</div></div>";
    }

    if (m.kind === "insight") {
      var d = getDoctor(m.docId);
      if (effIds.indexOf(d.id) === -1) {
        return renderAssistantMessage({ kind: "insight-blocked", docId: d.id }, u, effIds);
      }
      var verdict = d.isRisingStarCandidate
        ? '<span class="status-pill is-mint">符合 Rising Star 候选</span><span>基于 ' + d.risingStarReasons.length + " 项公开依据（附出处）</span>"
        : '<span class="status-pill is-slate">暂未达新星阈值</span><span>' + (d.tier === "key" ? "重点专家 · 已核验 3 类公开信号" : "普通专家 · 仅核验学术与试验两类信号") + "</span>";
      var reasonsHtml = d.risingStarReasons.length
        ? '<ul class="reason-list">' + d.risingStarReasons.map(function (r) {
            return "<li>" + esc(r.text) + ' <button type="button" class="source-link" data-open-source="' + esc(r.sourceId) + '">' + esc(r.sourceLabel) + "</button></li>";
          }).join("") + "</ul>"
        : '<div class="ai-note">' + esc(d.profile.academic) + "</div>";
      return '<div class="msg-noah">' + head +
        '<div class="exec-strip"><span class="exec-check">✓</span>已查询 500 人专家库与公开关系库（最近月更：' + esc(d.lastMonthlySync) + "）</div>" +
        '<div class="rs-verdict">' + verdict + "</div>" +
        reasonsHtml +
        '<button type="button" class="artifact-pill" data-open-graph="' + esc(d.id) + '">' +
        "<span>● " + esc(d.name) + " · 公开合作关系网络（点击在右侧详情展开）</span><span aria-hidden='true'>›</span></button>" +
        '<div class="ai-note">关系图仅展示 1 度公开合作，不标注 Rising Star 或星标；新星候选与引用前请人工核验原文。</div>' +
        "</div>";
    }

    // Q&A message (dual zone + PV + live FAQ isolation)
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
        '<div class="qa-zone-body">该标准 FAQ 已被医学管理员设为「仅医学可见」，当前账号无权查看正文。</div></div>';
    } else if (faq && !m.uncovered) {
      upperHtml = '<div class="qa-zone is-approved">' +
        '<div class="qa-zone-head"><span>上区 · 过审口径，可直接对医生讲</span><span>第 1 层 · 标准 FAQ</span></div>' +
        '<div class="qa-zone-body">' + esc(faq.answer) + "</div>" +
        '<div class="qa-zone-foot"><span>依据：' + esc(faq.source) + '</span>' +
        (faq.sourceId ? '<button type="button" class="source-link" data-open-source="' + esc(faq.sourceId) + '">查看依据</button>' : "") +
        "</div></div>";
    } else {
      upperHtml = '<div class="qa-zone is-blocked">' +
        '<div class="qa-zone-head"><span>上区 · 过审口径，可直接对医生讲</span><span>未命中核准答案</span></div>' +
        '<div class="qa-zone-body">当前第 1–2 层核准库暂无直接覆盖该问题的标准答案，请勿将下区学习文献直接作为对外口径口述。</div>' +
        '<div class="qa-zone-foot"><button type="button" class="btn-primary" data-submit-faq="' + esc(m.queryText || "") + '">一键提交医学补充 FAQ</button></div>' +
        "</div>";
    }

    var lowerHtml = "";
    var showLit = state.allowExternalLitForReps || isMedicalRole;
    if (!showLit) {
      lowerHtml = '<div class="qa-zone is-blocked">' +
        '<div class="qa-zone-head"><span>下区 · 公开文献区（已按合规策略对一线关闭）</span></div>' +
        '<div class="qa-zone-body">企业管理员已开启「向一线代表隐藏公开文献区」。</div></div>';
    } else {
      var l3Title = faq ? (faq.layer3Title || "公开文献背景（示意）") : "公开医学检索摘要（未见本土 COPD 大样本 RWE）";
      var l3Body = faq ? (faq.layer3Body || "相关公开文献仅作内部学习参考。") : "PubMed 与公开试验库暂未检索到中国人群合并慢性阻塞性肺疾病（COPD）的 PSVT 真实世界研究全文；全球 III 期 RAPID 仅覆盖一般 PSVT 人群，供内部了解研究背景。";
      var l3Src = faq && faq.layer3SourceId ? faq.layer3SourceId : "src-rapid";
      lowerHtml = '<div class="qa-zone is-learning">' +
        '<div class="qa-zone-head"><span>下区 · 公开文献，仅内部学习，勿直接对外转发或口述</span><span>第 3 层 · 公开文献</span></div>' +
        '<div class="qa-zone-body"><strong>' + esc(l3Title) + "：</strong>" + esc(l3Body) + "</div>" +
        '<div class="qa-zone-foot"><button type="button" class="source-link" data-open-source="' + esc(l3Src) + '">查看文献摘要</button></div>' +
        "</div>";
    }

    return '<div class="msg-noah">' + head +
      '<div class="exec-strip"><span class="exec-check">✓</span>已检索 3 层资料库（过审口径与学习文献分开展示）</div>' +
      pvHtml + upperHtml + lowerHtml +
      '<div class="ai-note">直接命中已审 FAQ 原文可直接讲；AI 归纳内容正式对外前须人工核对原文。</div>' +
      "</div>";
  }

  // Right Detail Panel (Graph / Profile / Source)
  function renderDetailPanel() {
    var tabs = [
      { id: "graph", btn: "tab-graph", panel: "panel-graph" },
      { id: "profile", btn: "tab-profile", panel: "panel-profile" },
      { id: "source", btn: "tab-source", panel: "panel-source" }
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
    renderSourceTab();
  }

  // STRICT RULE: Zero Rising Star / 新星 / 候选 / star icons anywhere inside the relationship graph!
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
        '<div style="color:var(--text)">' + esc(selectedPeer.detail) + "</div>" +
        '<div class="card-actions">' +
        '<button type="button" class="source-link" data-open-source="' + esc(selectedPeer.sourceId) + '">查看合作出处</button>' +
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
      '<div class="ai-note" style="margin-top:8px">点击连线或节点查看合作论文/试验出处；缺单位标「待人工确认」。</div>';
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

    // Center node (deep teal, crisp white text)
    parts.push('<rect x="' + (cx - 66) + '" y="' + (cy - 24) + '" width="132" height="48" rx="10" fill="#00695C"/>');
    parts.push('<text x="' + cx + '" y="' + (cy - 4) + '" text-anchor="middle" font-size="12.5" font-weight="700" fill="#FFFFFF">' + esc(doctor.graph.centerLabel) + "</text>");
    parts.push('<text x="' + cx + '" y="' + (cy + 13) + '" text-anchor="middle" font-size="9.8" fill="#D6F5EE">' + esc(doctor.graph.centerSub.slice(0, 14)) + "</text>");
    parts.push("</svg>");
    return parts.join("");
  }

  function renderProfileTab() {
    var box = document.getElementById("detail-profile-content");
    var d = getDoctor(state.activeDoctorId);
    var p = d.profile;
    box.innerHTML =
      '<div class="profile-head">' +
      "<div><h3>" + esc(d.name) + " · " + esc(d.title) + "</h3>" +
      '<div class="profile-sub">' + esc(d.province + " · " + d.city + " · " + d.hospital + " · " + d.department) + "</div>" +
      '<div class="profile-sub">最近按月增量更新：' + esc(d.lastMonthlySync) + "</div></div>" +
      '<button type="button" class="chip-btn" data-open-error="' + esc(d.id) + '">一线报错修正</button>' +
      "</div>" +
      '<div class="profile-grid">' +
      profileField("1. 基础信息", esc(p.basic)) +
      profileField("2. 学术动态（全部专家）", esc(p.academic)) +
      profileField("3. 公开平台发声（仅重点专家）", esc(p.social)) +
      profileField("4. 管理与药事关注（仅重点专家）", esc(p.admin)) +
      profileField("5. 公开关系网络", esc(p.relations)) +
      profileField("6. 核心关注话题", '<div class="topic-tags">' + p.topics.map(function (t) { return '<span class="topic-tag">' + esc(t) + "</span>"; }).join("") + "</div>") +
      "</div>";
  }

  function profileField(label, bodyHtml) {
    return '<div class="profile-field"><div class="profile-field-label">' + esc(label) + '</div><div class="profile-field-body">' + bodyHtml + "</div></div>";
  }

  function renderSourceTab() {
    var box = document.getElementById("detail-source-content");
    var src = SEED.SOURCES_MAP[state.activeSourceId] || SEED.SOURCES_MAP["src-chen-pm"];
    box.innerHTML =
      '<div class="info-card">' +
      '<div class="info-card-head"><span class="status-pill is-blue">' + esc(src.type) + '</span><span class="profile-sub">' + esc(src.date) + "</span></div>" +
      "<strong>" + esc(src.title) + "</strong>" +
      '<div class="profile-sub">编号 / 出处：' + esc(src.ref) + "</div>" +
      '<div class="qa-zone-body">' + esc(src.excerpt) + "</div>" +
      '<div class="card-actions"><a class="chip-btn" href="' + esc(src.url) + '" target="_blank" rel="noopener" style="text-decoration:none">打开外部数据库入口 ↗</a></div>' +
      '<div class="ai-note">演示原型中的文献编号与摘要为脱敏示意，正式系统直连真实原文链接。</div>' +
      "</div>";
  }

  // View 2: 500-doctor Expert Library
  function renderExpertsView() {
    var u = getUser(state.currentUserId);
    var effIds = getEffectiveDoctorIds(u.id);
    var effSet = {};
    effIds.forEach(function (id) { effSet[id] = true; });

    document.getElementById("experts-scope-banner").innerHTML =
      "<div>当前账号：<strong>" + esc(u.name) + "（" + esc(u.roleLabel) + "）</strong> ｜ 可见范围：<strong>" + esc(getScopeText(u)) + "</strong></div>" +
      '<span class="status-pill is-mint">样本 ' + effIds.length + " / " + SEED.EXPERTS.length + " 位</span>";

    var regSel = document.getElementById("expert-region-filter");
    var regOpts = '<option value="all">全部大区 / 省市</option>';
    state.regionGroups.forEach(function (g) {
      regOpts += '<option value="grp:' + esc(g.id) + '"' + (expertFilter.region === "grp:" + g.id ? " selected" : "") + ">" + esc(g.name) + "</option>";
    });
    SEED.ALL_PROVINCES.forEach(function (p) {
      regOpts += '<option value="prov:' + esc(p) + '"' + (expertFilter.region === "prov:" + p ? " selected" : "") + ">" + esc(p) + "</option>";
    });
    regSel.innerHTML = regOpts;

    var list = SEED.EXPERTS.filter(function (d) {
      if (!effSet[d.id]) return false;
      if (expertFilter.dept !== "all" && d.department !== expertFilter.dept) return false;
      if (expertFilter.tier === "key" && d.tier !== "key") return false;
      if (expertFilter.tier === "ordinary" && d.tier !== "ordinary") return false;
      if (expertFilter.tier === "rising" && !d.isRisingStarCandidate) return false;
      if (expertFilter.region.indexOf("grp:") === 0) {
        var g = getGroup(expertFilter.region.slice(4));
        if (!g || g.provinces.indexOf(d.province) === -1) return false;
      } else if (expertFilter.region.indexOf("prov:") === 0) {
        if (d.province !== expertFilter.region.slice(5)) return false;
      }
      if (expertFilter.search) {
        var q = expertFilter.search.toLowerCase();
        var hay = (d.name + d.hospital + d.department + d.province + d.city).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    var grid = document.getElementById("expert-grid");
    if (!list.length) {
      grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1">当前权限与筛选条件下无匹配专家。可切换顶部账号、权限档位或清空筛选条件。</div>';
      return;
    }
    grid.innerHTML = list.map(function (d) {
      return '<article class="expert-card">' +
        '<div class="expert-card-top"><div><div class="expert-name">' + esc(d.name) + " · " + esc(d.title) + "</div>" +
        '<div class="expert-loc">' + esc(d.province + " · " + d.city + " · " + d.hospital + " · " + d.department) + "</div></div></div>" +
        '<div class="expert-badges">' +
        '<span class="status-pill ' + (d.tier === "key" ? "is-blue" : "is-slate") + '">' + (d.tier === "key" ? "重点专家" : "普通专家") + "</span>" +
        (d.isRisingStarCandidate ? '<span class="status-pill is-mint">Rising Star 候选</span>' : "") +
        "</div>" +
        '<div class="expert-summary">' + esc(d.profile.academic) + "</div>" +
        '<div class="card-actions">' +
        '<button type="button" class="btn-primary" data-ask-doctor="' + esc(d.id) + '">对话查新星与关系</button>' +
        '<button type="button" class="btn-secondary" data-view-profile="' + esc(d.id) + '">查看 6 项画像</button>' +
        "</div></article>";
    }).join("");
  }

  // View 3: FAQ Review Backend
  function renderFaqView() {
    var tabs = [
      { id: "pending", btn: "faq-tab-pending", panel: "faq-panel-pending" },
      { id: "published", btn: "faq-tab-published", panel: "faq-panel-published" },
      { id: "errors", btn: "faq-tab-errors", panel: "faq-panel-errors" }
    ];
    tabs.forEach(function (t) {
      var sel = state.faqTab === t.id;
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
    var isMed = u.role === "medical" || u.role === "admin";

    var pendingEl = document.getElementById("faq-pending-list");
    var pending = state.pendingFaqs.filter(function (p) { return p.status === "pending"; });
    if (!pending.length) {
      pendingEl.innerHTML = '<div class="empty-state">暂无待审问题。可在「智能助手」尝试「未覆盖回流」场景一键提交至此。</div>';
    } else {
      pendingEl.innerHTML = '<div class="list-stack">' + pending.map(function (p) {
        return '<div class="info-card">' +
          '<div class="info-card-head"><span class="status-pill is-warn">待医学审核</span><span class="profile-sub">' + esc(p.submittedByName + " · " + p.submittedAt) + "</span></div>" +
          "<strong>" + esc(p.question) + "</strong>" +
          '<div class="card-actions">' +
          (isMed
            ? '<button type="button" class="btn-primary" data-open-publish="' + esc(p.id) + '">审定并发布</button>'
            : '<span class="profile-sub">当前账号为非医学角色；切到「陈医学」或「系统管理员」可审定发布。</span>') +
          "</div></div>";
      }).join("") + "</div>";
    }

    var pubEl = document.getElementById("faq-published-list");
    pubEl.innerHTML = '<div class="list-stack">' + state.faqs.map(function (f) {
      var visTag = f.visibility === "medical_only"
        ? '<span class="status-pill is-indigo">仅医学可见</span>'
        : '<span class="status-pill is-mint">全员可见（含 CSO）</span>';
      return '<div class="info-card">' +
        '<div class="info-card-head">' + visTag + '<span class="profile-sub">更新：' + esc(f.updatedAt) + "</span></div>" +
        "<strong>" + esc(f.question) + "</strong>" +
        '<div class="qa-zone-body">' + (f.visibility === "medical_only" && !isMed ? "（当前角色无权查看「仅医学可见」FAQ 正文）" : esc(f.answer)) + "</div>" +
        '<div class="profile-sub">依据：' + esc(f.source) + "</div>" +
        "</div>";
    }).join("") + "</div>";

    var errEl = document.getElementById("faq-errors-list");
    var errHtml = '<div class="list-stack">' + state.errorReports.map(function (r) {
      return '<div class="info-card">' +
        '<div class="info-card-head"><span class="status-pill ' + (r.status === "已修正" ? "is-mint" : "is-warn") + '">' + esc(r.status) + '</span><span class="profile-sub">' + esc(r.submittedByName + " · " + r.submittedAt) + "</span></div>" +
        "<strong>" + esc(r.docName) + " · " + esc(r.field) + "</strong>" +
        '<div class="qa-zone-body">' + esc(r.detail) + "</div>" +
        (isMed && r.status !== "已修正"
          ? '<div class="card-actions"><button type="button" class="btn-secondary" data-resolve-error="' + esc(r.id) + '">标记已核验修正</button></div>'
          : "") +
        "</div>";
    }).join("") + "</div>";
    errEl.innerHTML = errHtml;
  }

  // View 4: 3-Tier Org & Region Group Permissions (NO self-registration)
  function renderOrgView() {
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

    var u = getUser(state.currentUserId);
    var headActions = document.getElementById("org-head-actions");
    if (u.role === "admin") {
      headActions.innerHTML = '<div class="card-actions"><button type="button" class="btn-secondary" id="btn-add-group">+ 新建区域组合</button><button type="button" class="btn-primary" id="btn-add-member">+ 开通 LM / 成员账号</button></div>';
    } else if (u.role === "lm") {
      headActions.innerHTML = '<button type="button" class="btn-primary" id="btn-add-member">+ 给下级开通账号</button>';
    } else {
      headActions.innerHTML = "";
    }

    var banner = document.getElementById("org-gov-banner");
    if (u.role === "admin") {
      banner.innerHTML = "<div><strong>当前视角：企业管理员（L1）</strong> ｜ 可新建或编辑华东/华中等大区组合，开通 LM 与成员账号，随时调整任意层级的可见范围。</div>";
    } else if (u.role === "lm") {
      banner.innerHTML = "<div><strong>当前视角：LM 直线经理（L2 · " + esc(u.name) + "）</strong> ｜ 我的授权上限：<strong>" + esc(getScopeText(u)) + "</strong>。只能给下级开通账号并在此范围内分配或调整权限。</div>";
    } else {
      var mgr = u.managerId ? getUser(u.managerId) : null;
      banner.innerHTML = "<div><strong>当前视角：" + esc(u.roleLabel) + "</strong> ｜ " + (mgr ? ("直属上级：" + esc(mgr.name) + " ｜ ") : "") + "当前可见：" + esc(getScopeText(u)) + "（账号与范围由上级统一开通和调整）。</div>";
    }

    renderOrgTree(u);
    renderRegionGroups(u);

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
            '<div class="profile-sub">' + esc(a.contact) + "</div>" +
            '<div class="profile-sub">范围：全量专家池</div></div>';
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
            '<button type="button" class="chip-btn" data-switch-user="' + esc(s.id) + '">切入该账号验证</button>' +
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
      html += '<div class="info-card"><strong>我的权限与汇报关系（只读）</strong>' +
        '<div class="qa-zone-body">直属上级：' + esc(mgr2 ? (mgr2.name + "（" + mgr2.roleLabel + "）") : "企业管理员") + "</div>" +
        '<div class="qa-zone-body">当前权限档位：' + (state.permissionTier === "multi" ? "多级权限增选包" : "基础全员版") + "</div>" +
        '<div class="qa-zone-body">获授范围：' + esc(getScopeText(u)) + "</div>" +
        '<div class="profile-sub">可见专家样本：' + (myDocs.length ? esc(myDocs.join("；")) : "暂未分配专家，请联系上级 LM 开通。") + "</div>" +
        '<div class="ai-note">本系统不开放自助注册或自行扩权，如需新增专家请切换至上级 LM 或企业管理员账号操作。</div>' +
        "</div>";
    }
    box.innerHTML = html;
  }

  function renderRegionGroups(u) {
    var box = document.getElementById("org-groups-content");
    var isAdmin = u.role === "admin";
    var html = '<div class="org-grid">' + state.regionGroups.map(function (g) {
      var count = SEED.EXPERTS.filter(function (d) { return g.provinces.indexOf(d.province) !== -1; }).length;
      return '<div class="info-card">' +
        '<div class="info-card-head"><strong>' + esc(g.name) + '</strong><span class="status-pill ' + (g.source === "预置" ? "is-slate" : "is-mint") + '">' + esc(g.source) + "</span></div>" +
        '<div class="qa-zone-body">包含省市：' + esc(g.provinces.join("、")) + "</div>" +
        '<div class="profile-sub">当前样本匹配：' + count + " 位专家</div>" +
        (isAdmin ? '<div class="card-actions"><button type="button" class="btn-secondary" data-edit-group="' + esc(g.id) + '">编辑省市组合</button></div>' : "") +
        "</div>";
    }).join("") + "</div>";
    if (!isAdmin) {
      html += '<div class="ai-note" style="margin-top:10px">大区组合由我方按甲方规则预置，或由「企业管理员」自定义新建与调整。</div>';
    }
    box.innerHTML = html;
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
    var mgrWrap = document.getElementById("member-manager-wrap");

    nameInput.value = editUser ? editUser.name : "";
    contactInput.value = editUser ? editUser.contact : "";
    nameInput.classList.remove("user-invalid-fallback");
    contactInput.classList.remove("user-invalid-fallback");

    if (cur.role === "lm") {
      // LM can only create/edit direct subordinates within their own org line!
      roleSel.innerHTML = cur.orgLine === "cso"
        ? '<option value="cso">一线销售 · CSO</option>'
        : '<option value="rep">一线销售 · 自营</option>';
      orgSel.value = cur.orgLine;
      orgSel.disabled = true;
      mgrSel.innerHTML = '<option value="' + esc(cur.id) + '">' + esc(cur.name + "（" + cur.roleLabel + "）") + "</option>";
      mgrWrap.hidden = false;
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
        lms.map(function (lm) {
          return '<option value="' + esc(lm.id) + '">' + esc(lm.name + "（" + lm.roleLabel + "）") + "</option>";
        }).join("");
      mgrSel.value = editUser && editUser.managerId ? editUser.managerId : "u-admin";
      mgrWrap.hidden = false;
      pickerState.ceilingIds = null;
      document.getElementById("member-ceiling-hint").textContent = "（企业管理员可分配全部区域与专家）";
    }

    pickerState.groupIds = editUser ? deepClone(editUser.scope.groupIds || []) : [];
    pickerState.provinces = editUser ? deepClone(editUser.scope.provinces || []) : [];
    pickerState.cities = editUser ? deepClone(editUser.scope.cities || []) : [];
    pickerState.doctorIds = editUser ? deepClone(editUser.scope.doctorIds || []) : [];
    pickerState.docSearch = "";
    pickerState.isAll = !!(editUser && editUser.scope && editUser.scope.all);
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

    // Groups
    var grpBox = document.getElementById("picker-groups");
    grpBox.innerHTML = state.regionGroups.map(function (g) {
      var fullyInCeiling = !ceilingSet || g.provinces.some(function (p) { return availProvs[p]; });
      if (!fullyInCeiling) return "";
      var checked = pickerState.groupIds.indexOf(g.id) !== -1;
      return '<label class="check-chip"><input type="checkbox" data-pick-group="' + esc(g.id) + '"' + (checked ? " checked" : "") + "><span>" + esc(g.name) + "</span></label>";
    }).join("") || '<span class="profile-sub">当前权限上限内无大区组</span>';

    // Provinces & Cities
    var geoBox = document.getElementById("picker-geo");
    var provList = Object.keys(availProvs);
    var cityList = Object.keys(availCities);
    geoBox.innerHTML =
      provList.map(function (p) {
        var checked = pickerState.provinces.indexOf(p) !== -1;
        return '<label class="check-chip"><input type="checkbox" data-pick-prov="' + esc(p) + '"' + (checked ? " checked" : "") + "><span>" + esc(p) + "（省/直辖市）</span></label>";
      }).join("") +
      cityList.filter(function (c) { return provList.indexOf(c) === -1; }).map(function (c) {
        var checked = pickerState.cities.indexOf(c) !== -1;
        return '<label class="check-chip"><input type="checkbox" data-pick-city="' + esc(c) + '"' + (checked ? " checked" : "") + "><span>" + esc(c) + "（市）</span></label>";
      }).join("");

    // Individual doctors
    var docBox = document.getElementById("picker-docs");
    var q = pickerState.docSearch.toLowerCase();
    var shownDocs = availableDocs.filter(function (d) {
      if (!q) return true;
      return (d.name + d.hospital + d.province + d.city + d.department).toLowerCase().indexOf(q) !== -1;
    });
    docBox.innerHTML = shownDocs.map(function (d) {
      var checked = pickerState.doctorIds.indexOf(d.id) !== -1;
      return '<label class="doc-check-row"><input type="checkbox" data-pick-doc="' + esc(d.id) + '"' + (checked ? " checked" : "") + "><span><strong>" + esc(d.name) + "</strong> · " + esc(d.city + " · " + d.hospital) + "</span></label>";
    }).join("");

    var matched = matchDoctorsByScope(pickerState).filter(function (id) { return !ceilingSet || ceilingSet[id]; });
    document.getElementById("member-scope-preview").textContent = "已匹配 " + matched.length + " 位样本专家";
  }

  function saveMemberForm(e) {
    e.preventDefault();
    var form = e.target;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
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
      var newId = uid("u");
      state.users.push({
        id: newId,
        name: name,
        contact: contact,
        role: role,
        roleLabel: roleLabel,
        orgLine: orgLine,
        managerId: mgrId,
        scope: scope
      });
      showToast("已开通「" + name + "」账号，可在顶部切换验证");
    }
    saveState();
    document.getElementById("dlg-member").close();
    renderAll();
  }

  // Region Group Dialog (Admin only)
  var groupPickerProvs = [];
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
    var box = document.getElementById("group-provinces-box");
    box.innerHTML = SEED.ALL_PROVINCES.map(function (p) {
      var checked = groupPickerProvs.indexOf(p) !== -1;
      return '<label class="check-chip"><input type="checkbox" data-grp-prov="' + esc(p) + '"' + (checked ? " checked" : "") + "><span>" + esc(p) + "</span></label>";
    }).join("");
    var count = SEED.EXPERTS.filter(function (d) { return groupPickerProvs.indexOf(d.province) !== -1; }).length;
    document.getElementById("group-match-preview").textContent = "当前样本匹配 " + count + " 位专家";
  }

  function saveGroupForm(e) {
    e.preventDefault();
    var form = e.target;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    var name = document.getElementById("group-name").value.trim();
    if (!groupPickerProvs.length) {
      showToast("请至少勾选一个省份或直辖市");
      return;
    }
    var editId = document.getElementById("group-edit-id").value;
    if (editId) {
      var g = getGroup(editId);
      g.name = name;
      g.provinces = deepClone(groupPickerProvs);
      g.source = "管理员修改";
      showToast("已更新区域组合「" + name + "」");
    } else {
      state.regionGroups.push({
        id: uid("grp"),
        name: name,
        source: "管理员自建",
        provinces: deepClone(groupPickerProvs)
      });
      showToast("已新建区域组合「" + name + "」，可在权限分配中勾选");
    }
    saveState();
    document.getElementById("dlg-group").close();
    renderAll();
  }

  // Publish FAQ Dialog
  function openPublishDialog(pendingId) {
    var p = state.pendingFaqs.find(function (x) { return x.id === pendingId; });
    if (!p) return;
    document.getElementById("faq-pub-id").value = p.id;
    document.getElementById("faq-pub-question").value = p.question;
    document.getElementById("faq-pub-answer").value = "";
    document.getElementById("faq-pub-source").value = "星必妥® 中国核准说明书 / 医学审定纪要";
    document.getElementById("dlg-faq-publish").showModal();
  }

  function saveFaqPublishForm(e) {
    e.preventDefault();
    if (!e.target.checkValidity()) {
      e.target.reportValidity();
      return;
    }
    var pendId = document.getElementById("faq-pub-id").value;
    var q = document.getElementById("faq-pub-question").value.trim();
    var a = document.getElementById("faq-pub-answer").value.trim();
    var s = document.getElementById("faq-pub-source").value.trim();
    var vis = e.target.querySelector('input[name="faq-vis"]:checked').value;
    var kws = q.replace(/[？?，,。、®（）()]/g, " ").split(/\s+/).filter(function (w) { return w.length >= 2; }).slice(0, 6);
    if (q.indexOf("COPD") !== -1 || q.indexOf("慢阻肺") !== -1) kws.push("COPD", "慢阻肺", "慢性阻塞性肺疾病");
    if (q.indexOf("妊娠") !== -1 || q.indexOf("孕期") !== -1) kws.push("妊娠", "孕期");

    state.faqs.unshift({
      id: uid("faq"),
      question: q,
      keywords: kws,
      answer: a,
      source: s,
      sourceId: "src-label-iv",
      visibility: vis,
      layer3Title: "公开文献参考（仅学习）",
      layer3Body: "如存在新增公开研究，仍仅在下区展示并标注勿直接对外转发。",
      layer3SourceId: "src-rapid",
      updatedAt: nowStamp().slice(0, 10)
    });
    var pend = state.pendingFaqs.find(function (x) { return x.id === pendId; });
    if (pend) pend.status = "published";
    saveState();
    document.getElementById("dlg-faq-publish").close();
    showToast("已发布到第 1 层标准 FAQ，对话再问即可命中上区");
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
    if (!e.target.checkValidity()) {
      e.target.reportValidity();
      return;
    }
    var doc = getDoctor(document.getElementById("err-doc-id").value);
    var u = getUser(state.currentUserId);
    state.errorReports.unshift({
      id: uid("err"),
      docId: doc.id,
      docName: doc.name + "（" + doc.hospital + "）",
      field: document.getElementById("err-field").value,
      detail: document.getElementById("err-detail").value.trim(),
      submittedByName: u.name + "（" + u.roleLabel + "）",
      submittedAt: nowStamp(),
      status: "待处理"
    });
    saveState();
    document.getElementById("dlg-error-report").close();
    showToast("报错已记录至「FAQ 审核后台 → 专家报错记录」");
    renderSidebar();
  }

  // Query Execution Engine
  function findMatchedDoctor(text) {
    var hit = SEED.EXPERTS.find(function (d) { return text.indexOf(d.name) !== -1; });
    if (hit) return hit;
    hit = SEED.EXPERTS.find(function (d) { return text.indexOf(d.hospital) !== -1; });
    return hit || null;
  }

  function findMatchedFaq(text) {
    var best = null, bestScore = 0;
    state.faqs.forEach(function (f) {
      var score = 0;
      if (f.question === text) score += 10;
      (f.keywords || []).forEach(function (kw) {
        if (kw && text.toLowerCase().indexOf(kw.toLowerCase()) !== -1) score += 2;
      });
      if (score > bestScore) {
        bestScore = score;
        best = f;
      }
    });
    return bestScore >= 2 ? best : null;
  }

  function submitQuery(rawText, forceMode) {
    var text = String(rawText || "").trim();
    if (!text) return;
    var mode = forceMode || state.entryMode;
    state.entryMode = mode;
    var u = getUser(state.currentUserId);
    var chat = state.chats.find(function (c) { return c.id === state.activeChatId && c.ownerId === u.id; });
    if (!chat) {
      chat = {
        id: uid("chat"),
        ownerId: u.id,
        title: text.slice(0, 18) + (text.length > 18 ? "…" : ""),
        createdAt: nowStamp(),
        messages: [],
        coaching: []
      };
      state.chats.unshift(chat);
      state.activeChatId = chat.id;
    }

    chat.messages.push({ role: "user", mode: mode, text: text, ts: nowTime() });

    if (mode === "insight") {
      var doc = findMatchedDoctor(text);
      if (!doc) {
        chat.messages.push({ role: "assistant", kind: "insight-miss", ts: nowTime() });
      } else {
        var effIds = getEffectiveDoctorIds(u.id);
        if (effIds.indexOf(doc.id) === -1) {
          chat.messages.push({ role: "assistant", kind: "insight-blocked", docId: doc.id, ts: nowTime() });
        } else {
          state.activeDoctorId = doc.id;
          state.selectedPeerId = doc.graph.peers && doc.graph.peers.length ? doc.graph.peers[0].id : null;
          state.detailTab = "graph";
          chat.messages.push({ role: "assistant", kind: "insight", docId: doc.id, ts: nowTime() });
        }
      }
    } else {
      var pv = PV_REGEX.test(text);
      var faq = findMatchedFaq(text);
      chat.messages.push({
        role: "assistant",
        kind: "qa",
        faqId: faq ? faq.id : null,
        uncovered: !faq,
        pvTriggered: pv,
        queryText: text,
        ts: nowTime()
      });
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

  // Event Binding
  function bindEvents() {
    document.getElementById("account-select").addEventListener("change", function (e) {
      state.currentUserId = e.target.value;
      var eff = getEffectiveDoctorIds(state.currentUserId);
      if (eff.length && eff.indexOf(state.activeDoctorId) === -1) state.activeDoctorId = eff[0];
      state.activeChatId = null;
      saveState();
      renderAll();
      showToast("已切换至 " + getUser(state.currentUserId).name);
    });

    document.getElementById("tier-basic-btn").addEventListener("click", function () {
      state.permissionTier = "basic";
      saveState();
      renderAll();
      showToast("已切至基础全员版：全员可查全部专家池");
    });
    document.getElementById("tier-multi-btn").addEventListener("click", function () {
      state.permissionTier = "multi";
      saveState();
      renderAll();
      showToast("已切至多级权限增选包：按三级汇报与大区组隔离");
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
      btn.addEventListener("click", function () {
        applyTheme(btn.dataset.themeChoice);
      });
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

    document.getElementById("btn-home-attach").addEventListener("click", function () {
      showToast("演示原型未接入文件上传后端，请直接输入问题或点下方场景");
    });

    document.getElementById("home-composer").addEventListener("submit", function (e) {
      e.preventDefault();
      var inp = document.getElementById("home-input");
      if (!inp.value.trim()) {
        showToast("请输入问题或点击下方快速演示场景");
        inp.focus();
        return;
      }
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

    // Global click delegation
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
      if (target.dataset.jumpView) {
        state.activeView = target.dataset.jumpView;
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
          if (lastIns) {
            state.activeDoctorId = lastIns.docId;
            state.detailTab = "graph";
          }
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
      if (target.dataset.faqTab) {
        state.faqTab = target.dataset.faqTab;
        saveState();
        renderFaqView();
        return;
      }
      if (target.dataset.orgTab) {
        state.orgTab = target.dataset.orgTab;
        saveState();
        renderOrgView();
        return;
      }
      if (target.dataset.openSource) {
        state.activeSourceId = target.dataset.openSource;
        state.detailTab = "source";
        state.activeView = "assistant";
        renderDetailPanel();
        if (window.innerWidth < 900 || state.viewportPreview === "mobile") openDetailDrawer();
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
      if (target.dataset.selectPeer) {
        state.selectedPeerId = target.dataset.selectPeer;
        renderGraphTab();
        return;
      }
      if (target.dataset.askDoctor) {
        var ad = getDoctor(target.dataset.askDoctor);
        submitQuery(ad.hospital + ad.department + ad.name + ad.title + "，他是 Rising Star 吗？他的公开合作关系网络如何？", "insight");
        return;
      }
      if (target.dataset.viewProfile) {
        var vd = getDoctor(target.dataset.viewProfile);
        state.activeDoctorId = vd.id;
        state.detailTab = "profile";
        var cur = getUser(state.currentUserId);
        var ch2 = state.chats.find(function (c) { return c.ownerId === cur.id; });
        if (!ch2) {
          submitQuery(vd.name + "画像速览", "insight");
          state.detailTab = "profile";
          renderDetailPanel();
        } else {
          state.activeChatId = ch2.id;
          state.activeView = "assistant";
          renderAll();
        }
        if (window.innerWidth < 900 || state.viewportPreview === "mobile") openDetailDrawer();
        return;
      }
      if (target.dataset.openError) {
        openErrorDialog(target.dataset.openError);
        return;
      }
      if (target.dataset.submitFaq !== undefined) {
        var qText = target.dataset.submitFaq;
        var exists = state.pendingFaqs.some(function (x) { return x.question === qText && x.status === "pending"; });
        if (exists) {
          showToast("该问题已在「待医学审核」列表中");
          return;
        }
        var u2 = getUser(state.currentUserId);
        state.pendingFaqs.unshift({
          id: uid("pend"),
          question: qText,
          submittedBy: u2.id,
          submittedByName: u2.name + "（" + u2.roleLabel + "）",
          submittedAt: nowStamp(),
          status: "pending"
        });
        saveState();
        renderSidebar();
        showToast("已提交至「FAQ 审核后台 → 待医学审核」");
        return;
      }
      if (target.dataset.logPv !== undefined) {
        state.pvLogs.unshift({ query: target.dataset.logPv, user: getUser(state.currentUserId).name, ts: nowStamp() });
        saveState();
        showToast("已登记 PV（药物警戒）转交流程留痕");
        return;
      }
      if (target.dataset.openPublish) {
        openPublishDialog(target.dataset.openPublish);
        return;
      }
      if (target.dataset.resolveError) {
        var rep = state.errorReports.find(function (x) { return x.id === target.dataset.resolveError; });
        if (rep) rep.status = "已修正";
        saveState();
        renderFaqView();
        showToast("已标记为已核验修正");
        return;
      }
      if (target.dataset.editMember) {
        openMemberDialog(target.dataset.editMember);
        return;
      }
      if (target.dataset.switchUser) {
        state.currentUserId = target.dataset.switchUser;
        state.activeChatId = null;
        state.activeView = "experts";
        saveState();
        renderAll();
        showToast("已切换至 " + getUser(state.currentUserId).name + " 验证可见专家范围");
        return;
      }
      if (target.dataset.editGroup) {
        openGroupDialog(target.dataset.editGroup);
        return;
      }
      if (target.dataset.expTier) {
        expertFilter.tier = target.dataset.expTier;
        document.querySelectorAll("[data-exp-tier]").forEach(function (b) {
          var on = b.dataset.expTier === expertFilter.tier;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-pressed", String(on));
        });
        renderExpertsView();
        return;
      }
    });

    // Dynamic form / checkbox delegation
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

    document.getElementById("expert-search").addEventListener("input", function (e) {
      expertFilter.search = e.target.value;
      renderExpertsView();
    });
    document.getElementById("expert-region-filter").addEventListener("change", function (e) {
      expertFilter.region = e.target.value;
      renderExpertsView();
    });
    document.getElementById("expert-dept-filter").addEventListener("change", function (e) {
      expertFilter.dept = e.target.value;
      renderExpertsView();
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
          chat.coaching.push({
            id: uid("coach"),
            authorId: u.id,
            authorName: u.name + "（" + u.roleLabel + "）",
            text: txt,
            ts: nowStamp()
          });
          saveState();
          renderAssistant();
          renderSidebar();
          showToast("已发送上级辅导意见");
        }
      }
    });

    document.getElementById("form-member").addEventListener("submit", saveMemberForm);
    document.getElementById("form-group").addEventListener("submit", saveGroupForm);
    document.getElementById("form-faq-publish").addEventListener("submit", saveFaqPublishForm);
    document.getElementById("form-error-report").addEventListener("submit", saveErrorForm);

    // Arrow key navigation for accessible tablists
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

  // Boot
  setupDialogs();
  initValidationSync();
  bindEvents();
  renderAll();
})();
