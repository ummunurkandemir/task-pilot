(function () {
  'use strict';
  if (window._taskPilotLoaded) return;
  window._taskPilotLoaded = true;

  // ─── STYLES ───────────────────────────────────────────────────────────────
  const STYLES = `
    #tp-trigger {
      position: fixed; right: 0; top: 50%; transform: translateY(-50%);
      z-index: 2147483646; background: #0052CC; color: #fff; border: none;
      border-radius: 8px 0 0 8px; padding: 14px 6px; cursor: pointer;
      writing-mode: vertical-rl; font: 600 12px/1 -apple-system,sans-serif;
      letter-spacing: 1px; box-shadow: -3px 0 10px rgba(0,0,0,.2);
      transition: background .2s, right .3s;
    }
    #tp-trigger:hover { background: #0065FF; }

    #tp-panel {
      position: fixed; right: -400px; top: 0; width: 380px; height: 100vh;
      background: #fff; z-index: 2147483647; display: flex; flex-direction: column;
      box-shadow: -4px 0 24px rgba(0,0,0,.15); font-family: -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
      transition: right .3s ease;
    }
    #tp-panel.tp-open { right: 0; }

    .tp-hd {
      background: #0052CC; color: #fff; padding: 12px 14px;
      display: flex; align-items: center; justify-content: space-between; flex-shrink: 0;
    }
    .tp-hd-title { font: 600 15px/1 inherit; display: flex; align-items: center; gap: 7px; }
    .tp-hd-right { display: flex; align-items: center; gap: 8px; }
    .tp-btn-analyze {
      background: #fff; color: #0052CC; border: none; border-radius: 4px;
      padding: 6px 12px; font: 600 12px/1 inherit; cursor: pointer; transition: opacity .15s;
    }
    .tp-btn-analyze:hover { opacity: .85; }
    .tp-btn-analyze:disabled { opacity: .5; cursor: not-allowed; }
    .tp-btn-close {
      background: none; border: none; color: #fff; font-size: 18px; cursor: pointer;
      padding: 2px 4px; opacity: .7; line-height: 1;
    }
    .tp-btn-close:hover { opacity: 1; }

    .tp-meta {
      padding: 6px 14px; background: #F4F5F7; border-bottom: 1px solid #DFE1E6;
      font-size: 11px; color: #6B778C; flex-shrink: 0;
    }
    .tp-meta strong { color: #0052CC; }

    .tp-body { flex: 1; overflow-y: auto; display: flex; flex-direction: column; }

    .tp-empty {
      flex: 1; display: flex; flex-direction: column; align-items: center;
      justify-content: center; padding: 32px; text-align: center; color: #6B778C;
    }
    .tp-empty-icon { font-size: 44px; margin-bottom: 14px; }
    .tp-empty p { font-size: 13px; line-height: 1.6; margin: 0; }

    .tp-loading {
      flex: 1; display: flex; flex-direction: column; align-items: center;
      justify-content: center; gap: 14px; color: #6B778C; font-size: 13px;
    }
    .tp-spinner {
      width: 30px; height: 30px; border: 3px solid #DFE1E6;
      border-top-color: #0052CC; border-radius: 50%;
      animation: tp-spin .7s linear infinite;
    }
    @keyframes tp-spin { to { transform: rotate(360deg); } }

    .tp-error-box {
      margin: 14px; padding: 12px 14px; background: #FFEBE6;
      border: 1px solid #FF8F73; border-radius: 4px;
      color: #BF2600; font-size: 13px; line-height: 1.5;
    }

    .tp-tabs {
      display: flex; background: #F4F5F7;
      border-bottom: 2px solid #DFE1E6; flex-shrink: 0;
    }
    .tp-tab {
      flex: 1; padding: 10px 4px; border: none; background: none;
      font-size: 12px; cursor: pointer; color: #6B778C;
      border-bottom: 2px solid transparent; margin-bottom: -2px; transition: all .15s;
    }
    .tp-tab:hover { color: #0052CC; background: #fff; }
    .tp-tab.tp-active { color: #0052CC; border-bottom-color: #0052CC; background: #fff; font-weight: 700; }

    .tp-tab-pane { padding: 14px; display: none; }
    .tp-tab-pane.tp-active { display: block; }

    .tp-section { margin-bottom: 18px; }
    .tp-section h3 {
      font-size: 10px; font-weight: 700; text-transform: uppercase;
      letter-spacing: .6px; color: #6B778C; margin: 0 0 7px 0;
    }
    .tp-section p { font-size: 13px; line-height: 1.6; color: #172B4D; margin: 0; }

    .tp-list { margin: 0; padding: 0; list-style: none; }
    .tp-list li {
      display: flex; align-items: flex-start; gap: 7px;
      padding: 5px 0; font-size: 13px; color: #172B4D; line-height: 1.4;
      border-bottom: 1px solid #F4F5F7;
    }
    .tp-list li:last-child { border-bottom: none; }
    .tp-list li::before { content: '•'; color: #0052CC; flex-shrink: 0; margin-top: 1px; }
    .tp-list.tp-empty-list li { color: #6B778C; }
    .tp-list.tp-empty-list li::before { content: '–'; color: #6B778C; }

    .tp-tl { position: relative; padding-left: 18px; }
    .tp-tl::before {
      content: ''; position: absolute; left: 6px; top: 6px; bottom: 6px;
      width: 2px; background: #DFE1E6;
    }
    .tp-tl-item { position: relative; margin-bottom: 14px; }
    .tp-tl-item::before {
      content: ''; position: absolute; left: -15px; top: 5px;
      width: 9px; height: 9px; border-radius: 50%; background: #0052CC;
      border: 2px solid #fff; box-shadow: 0 0 0 2px #0052CC;
    }
    .tp-tl-date { font-size: 11px; color: #6B778C; font-weight: 700; margin-bottom: 2px; }
    .tp-tl-event { font-size: 13px; color: #172B4D; line-height: 1.4; }

    .tp-reply-lbl { font-size: 12px; color: #6B778C; margin: 0 0 7px 0; }
    .tp-reply-ctx {
      width: 100%; min-height: 80px; padding: 8px 10px;
      border: 1px solid #DFE1E6; border-radius: 4px;
      font: 13px/1.5 -apple-system,sans-serif; color: #172B4D;
      resize: vertical; box-sizing: border-box; margin-bottom: 10px;
    }
    .tp-reply-ctx:focus { outline: none; border-color: #0052CC; box-shadow: 0 0 0 2px rgba(0,82,204,.2); }
    .tp-reply-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 14px; }
    .tp-reply-btn {
      padding: 9px 4px; border: 1px solid #DFE1E6; border-radius: 4px;
      background: #fff; font-size: 12px; cursor: pointer; text-align: center;
      color: #172B4D; transition: all .15s;
    }
    .tp-reply-btn:hover { border-color: #0052CC; color: #0052CC; background: #F0F4FF; }
    .tp-reply-btn.tp-loading { opacity: .5; cursor: not-allowed; pointer-events: none; }

    .tp-reply-result { background: #F4F5F7; border-radius: 4px; padding: 12px; }
    .tp-reply-text { font-size: 13px; color: #172B4D; line-height: 1.6; white-space: pre-wrap; margin: 0 0 8px 0; }
    .tp-copy-btn {
      background: #0052CC; color: #fff; border: none; border-radius: 4px;
      padding: 6px 12px; font-size: 12px; cursor: pointer; transition: background .15s;
    }
    .tp-copy-btn:hover { background: #0065FF; }
  `;

  // ─── HTML ──────────────────────────────────────────────────────────────────
  const PANEL_HTML = `
    <button id="tp-trigger">🚀 Task Pilot</button>
    <div id="tp-panel">
      <div class="tp-hd">
        <div class="tp-hd-title">🚀 Task Pilot</div>
        <div class="tp-hd-right">
          <button class="tp-btn-analyze" id="tp-analyze-btn">Analyze</button>
          <button class="tp-btn-close" id="tp-close-btn">✕</button>
        </div>
      </div>
      <div id="tp-meta" class="tp-meta" style="display:none"></div>
      <div class="tp-body" id="tp-body">
        <div class="tp-empty" id="tp-empty">
          <div class="tp-empty-icon">🎯</div>
          <p>"Analyze" butonuna tıkla.<br>Ticket otomatik okunur, AI analizi başlar.</p>
        </div>
        <div class="tp-loading" id="tp-loading" style="display:none">
          <div class="tp-spinner"></div>
          <span>Ticket analiz ediliyor...</span>
        </div>
        <div class="tp-error-box" id="tp-error" style="display:none"></div>
        <div id="tp-results" style="display:none">
          <div class="tp-tabs">
            <button class="tp-tab tp-active" data-tab="analyze">📋 Analiz</button>
            <button class="tp-tab" data-tab="timeline">📅 Timeline</button>
            <button class="tp-tab" data-tab="reply">✉️ Yanıt</button>
          </div>
          <div class="tp-tab-pane tp-active" id="tp-tab-analyze">
            <div class="tp-section">
              <h3>Özet</h3>
              <p id="tp-summary"></p>
            </div>
            <div class="tp-section">
              <h3>✅ Kontrol Edilecekler</h3>
              <ul class="tp-list" id="tp-checklist"></ul>
            </div>
            <div class="tp-section">
              <h3>❓ Eksik Bilgiler</h3>
              <ul class="tp-list" id="tp-missing"></ul>
            </div>
            <div class="tp-section">
              <h3>💬 Partnera Sorulacaklar</h3>
              <ul class="tp-list" id="tp-questions"></ul>
            </div>
          </div>
          <div class="tp-tab-pane" id="tp-tab-timeline">
            <div class="tp-tl" id="tp-timeline"></div>
          </div>
          <div class="tp-tab-pane" id="tp-tab-reply">
            <p class="tp-reply-lbl">Yanıt vermek istediğin comment'i yapıştır:</p>
            <textarea class="tp-reply-ctx" id="tp-reply-ctx" placeholder="Comment veya içeriği buraya yapıştır..."></textarea>
            <div class="tp-reply-grid">
              <button class="tp-reply-btn" data-type="professional">🤝 Professional</button>
              <button class="tp-reply-btn" data-type="technical">⚙️ Technical</button>
              <button class="tp-reply-btn" data-type="friendly">😊 Friendly</button>
              <button class="tp-reply-btn" data-type="escalation">🚨 Escalation</button>
            </div>
            <div id="tp-reply-result" style="display:none" class="tp-reply-result">
              <p class="tp-reply-text" id="tp-reply-text"></p>
              <button class="tp-copy-btn" id="tp-copy-btn">📋 Kopyala</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  // ─── DOM EXTRACTION ────────────────────────────────────────────────────────
  function extractTicket() {
    const d = { ticketId: '', title: '', description: '', comments: [] };

    const urlMatch = location.pathname.match(/\/browse\/([A-Z]+-\d+)/i);
    if (urlMatch) d.ticketId = urlMatch[1].toUpperCase();
    if (!d.ticketId) {
      const m = document.title.match(/\[([A-Z]+-\d+)\]/i) || document.title.match(/([A-Z]+-\d+)/i);
      if (m) d.ticketId = m[1].toUpperCase();
    }

    const titleSelectors = [
      'h1[data-testid*="summary"]',
      '[data-test-id="issue.views.issue-base.foundation.summary.heading"]',
      '[data-testid="issue-title"]',
      '#summary-val',
      '.issue-header-field h1',
      '[class*="IssueTitle"] h1',
    ];
    for (const s of titleSelectors) {
      const el = document.querySelector(s);
      if (el?.textContent.trim()) { d.title = el.textContent.trim(); break; }
    }

    const descSelectors = [
      '[data-testid="issue.views.field.description.view-description-container"]',
      '[data-component-selector="jira-issue-view-base-description"]',
      '#description-val',
      '.description-area',
    ];
    for (const s of descSelectors) {
      const el = document.querySelector(s);
      if (el?.textContent.trim()) { d.description = el.textContent.trim().slice(0, 3000); break; }
    }

    const commentSelectors = [
      '[data-testid*="comment-content"]',
      '[data-component-selector="jira-issue-activity-comment-content"]',
      '.action-body',
      '[class*="CommentBody"]',
    ];
    let els = [];
    for (const s of commentSelectors) {
      els = [...document.querySelectorAll(s)];
      if (els.length) break;
    }
    d.comments = els.slice(-10).map(e => e.textContent.trim()).filter(t => t.length > 10);

    return d;
  }

  // ─── HELPERS ──────────────────────────────────────────────────────────────
  function esc(str) {
    const d = document.createElement('div');
    d.appendChild(document.createTextNode(str));
    return d.innerHTML;
  }

  function showOnly(id) {
    ['tp-empty', 'tp-loading', 'tp-error', 'tp-results'].forEach(n => {
      const el = document.getElementById(n);
      if (el) el.style.display = 'none';
    });
    const t = document.getElementById(id);
    if (t) t.style.display = '';
  }

  function setTab(name) {
    document.querySelectorAll('#tp-panel .tp-tab').forEach(t => t.classList.remove('tp-active'));
    document.querySelectorAll('#tp-panel .tp-tab-pane').forEach(p => p.classList.remove('tp-active'));
    document.querySelector(`#tp-panel .tp-tab[data-tab="${name}"]`)?.classList.add('tp-active');
    document.getElementById(`tp-tab-${name}`)?.classList.add('tp-active');
  }

  function renderList(id, items, emptyMsg) {
    const el = document.getElementById(id);
    if (!el) return;
    if (!items?.length) {
      el.className = 'tp-list tp-empty-list';
      el.innerHTML = `<li>${esc(emptyMsg)}</li>`;
      return;
    }
    el.className = 'tp-list';
    el.innerHTML = items.map(i => `<li>${esc(i)}</li>`).join('');
  }

  function renderResults(data) {
    document.getElementById('tp-summary').textContent = data.summary || '—';
    renderList('tp-checklist', data.checkList, 'Kontrol maddesi bulunamadı');
    renderList('tp-missing', data.missingInfo, 'Eksik bilgi tespit edilmedi');
    renderList('tp-questions', data.questionsForPartner, 'Soru oluşturulmadı');

    const tl = document.getElementById('tp-timeline');
    if (tl) {
      if (!data.timeline?.length) {
        tl.innerHTML = '<p style="color:#6B778C;font-size:13px">Timeline bilgisi bulunamadı.</p>';
      } else {
        tl.innerHTML = data.timeline.map(i => `
          <div class="tp-tl-item">
            <div class="tp-tl-date">${esc(i.date || '')}</div>
            <div class="tp-tl-event">${esc(i.event || '')}</div>
          </div>`).join('');
      }
    }
  }

  function showError(msg) {
    const el = document.getElementById('tp-error');
    const isApiKey = msg.includes('API key');
    el.innerHTML = `<span>⚠️ ${esc(msg)}</span>${isApiKey
      ? `<br><button id="tp-open-options" style="margin-top:10px;padding:7px 14px;background:#0052CC;color:#fff;border:none;border-radius:4px;font-size:12px;font-weight:600;cursor:pointer;">⚙️ API Key Ayarla</button>`
      : ''}`;
    showOnly('tp-error');
    if (isApiKey) {
      document.getElementById('tp-open-options')?.addEventListener('click', () => {
        chrome.runtime.sendMessage({ type: 'OPEN_OPTIONS' });
      });
    }
  }

  // ─── INIT ─────────────────────────────────────────────────────────────────
  let currentTicket = null;

  function init() {
    const style = document.createElement('style');
    style.textContent = STYLES;
    document.head.appendChild(style);

    const wrap = document.createElement('div');
    wrap.innerHTML = PANEL_HTML;
    document.body.appendChild(wrap);

    const panel = document.getElementById('tp-panel');
    const trigger = document.getElementById('tp-trigger');

    function openPanel() {
      panel.classList.add('tp-open');
      trigger.style.right = '380px';
    }
    function closePanel() {
      panel.classList.remove('tp-open');
      trigger.style.right = '0';
    }

    trigger.addEventListener('click', () => panel.classList.contains('tp-open') ? closePanel() : openPanel());
    document.getElementById('tp-close-btn').addEventListener('click', closePanel);

    document.querySelectorAll('#tp-panel .tp-tab').forEach(t => {
      t.addEventListener('click', () => setTab(t.dataset.tab));
    });

    document.getElementById('tp-analyze-btn').addEventListener('click', async () => {
      const btn = document.getElementById('tp-analyze-btn');
      btn.disabled = true;
      btn.textContent = '⏳';
      showOnly('tp-loading');

      currentTicket = extractTicket();

      const meta = document.getElementById('tp-meta');
      if (currentTicket.ticketId) {
        meta.innerHTML = `<strong>${esc(currentTicket.ticketId)}</strong> · ${currentTicket.comments.length} yorum · ${esc(currentTicket.title.slice(0, 50))}${currentTicket.title.length > 50 ? '…' : ''}`;
        meta.style.display = 'block';
      }

      try {
        const res = await chrome.runtime.sendMessage({ type: 'ANALYZE_TICKET', data: currentTicket });
        if (res.error) {
          showError(res.error);
        } else {
          renderResults(res.data);
          showOnly('tp-results');
          setTab('analyze');
        }
      } catch (e) {
        showError(e.message);
      }

      btn.disabled = false;
      btn.textContent = '↺ Tekrar';
    });

    document.querySelectorAll('.tp-reply-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const ctx = document.getElementById('tp-reply-ctx').value.trim();
        if (!ctx) { alert('Lütfen yanıt vermek istediğin içeriği yapıştır.'); return; }

        document.querySelectorAll('.tp-reply-btn').forEach(b => b.classList.add('tp-loading'));

        const res = await chrome.runtime.sendMessage({
          type: 'GENERATE_REPLY',
          data: { ticketTitle: currentTicket?.title || '', context: ctx, replyType: btn.dataset.type }
        });

        document.querySelectorAll('.tp-reply-btn').forEach(b => b.classList.remove('tp-loading'));

        const resultEl = document.getElementById('tp-reply-result');
        document.getElementById('tp-reply-text').textContent = res.error ? 'Hata: ' + res.error : res.text;
        resultEl.style.display = 'block';
      });
    });

    document.getElementById('tp-copy-btn').addEventListener('click', () => {
      navigator.clipboard.writeText(document.getElementById('tp-reply-text').textContent).then(() => {
        const b = document.getElementById('tp-copy-btn');
        b.textContent = '✅ Kopyalandı!';
        setTimeout(() => { b.textContent = '📋 Kopyala'; }, 2000);
      });
    });
  }

  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init);
})();
