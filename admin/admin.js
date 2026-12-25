(() => {
  'use strict';

  const API = (window.JHY_CONFIG && window.JHY_CONFIG.apiBase) ||
    'https://jhymtechsolutions-backend-production.up.railway.app';
  const TOKEN_KEY = 'jhy_admin_token';
  const USER_KEY = 'jhy_admin_user';

  const STATUSES = {
    new: 'New', in_review: 'In review', check_sent: 'Check sent', plan_sent: 'Plan sent',
    accepted: 'Accepted', in_delivery: 'In delivery', delivered: 'Delivered', closed: 'Closed'
  };
  const CATEGORIES = { business_development: 'Business development', research: 'Research', other: 'Other' };
  const TYPES = {
    readiness_check: 'Free readiness check', readiness_plan: 'Readiness plan',
    grant_proposal: 'Grant proposal', concept_note: 'Concept note', eoi: 'Expression of Interest',
    results_framework: 'Results / M&E framework', budget: 'Budget and narrative',
    business_plan: 'Business plan', capacity_statement: 'Capacity statement',
    research: 'Research', academic_support: 'Academic support', other: 'Other',
    general: 'General enquiry', proposal: 'Proposal (older)'
  };
  const PROFILE_LABELS = {
    cacRegistered: 'CAC registered',
    yearsOperating: 'Years operating',
    annualBudget: 'Annual budget',
    auditedAccounts: 'Audited accounts',
    pastGrants: 'Past grants',
    teamSize: 'Team size'
  };
  const PROFILE_VALUES = {
    yes: 'Yes', no: 'No', in_progress: 'In progress',
    under_5m: 'Under NGN 5m', '5m_25m': 'NGN 5m to 25m', '25m_100m': 'NGN 25m to 100m', over_100m: 'Over NGN 100m',
    none: 'None', some: 'Some', many: 'Many',
    '1_5': '1 to 5', '6_20': '6 to 20', over_20: 'Over 20'
  };

  const $ = (id) => document.getElementById(id);

  let token = sessionStorage.getItem(TOKEN_KEY) || '';
  let user = null;
  try { user = JSON.parse(sessionStorage.getItem(USER_KEY) || 'null'); } catch (e) { user = null; }
  const state = { page: 1, pages: 1 };
  let searchTimer = null;

  const canEdit = () => !!user && (user.role === 'admin' || user.role === 'editor');
  const isAdmin = () => !!user && user.role === 'admin';

  // Build elements with textContent only, so submitted text can never run as code
  function el(tag, opts = {}, ...kids) {
    const node = document.createElement(tag);
    if (opts.class) node.className = opts.class;
    if (opts.text != null) node.textContent = opts.text;
    if (opts.attrs) Object.entries(opts.attrs).forEach(([k, v]) => node.setAttribute(k, v));
    kids.flat().forEach((k) => { if (k) node.appendChild(k); });
    return node;
  }

  const fmtDate = (iso) => {
    const d = new Date(iso);
    return isNaN(d) ? '' : d.toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };
  const fmtDay = (iso) => {
    const d = new Date(iso);
    return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  let toastTimer = null;
  function toast(message, isError) {
    const t = $('toast');
    t.textContent = message;
    t.className = 'toast' + (isError ? ' err' : '');
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 3500);
  }

  async function api(path, options = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 40000);
    try {
      const res = await fetch(API + path, { ...options, headers, signal: controller.signal });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401 && token) {
        signOut('Your session ended. Please sign in again.');
        throw new Error('Session ended');
      }
      if (!res.ok || data.success === false) {
        throw new Error(data.message || `Request failed (${res.status})`);
      }
      return data;
    } catch (e) {
      if (e.name === 'AbortError') throw new Error('The server took too long to respond. Please try again.');
      throw e;
    } finally {
      clearTimeout(timer);
    }
  }

  function showLogin(message) {
    $('app-view').hidden = true;
    $('login-view').hidden = false;
    $('login-error').textContent = message || '';
    closeDrawer();
  }

  function signOut(message) {
    token = '';
    user = null;
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    showLogin(message);
  }

  function showApp() {
    $('login-view').hidden = true;
    $('app-view').hidden = false;
    $('who').textContent = `${user.name} · ${user.role}`;
    refreshAll();
  }

  async function refreshAll() {
    try { await Promise.all([loadStats(), loadList()]); }
    catch (err) { if (err.message !== 'Session ended') toast(err.message, true); }
  }

  // Stage counts double as quick filters
  async function loadStats() {
    const res = await api('/api/requests/stats/summary');
    const box = $('stats');
    box.replaceChildren();
    const make = (key, label, value) => {
      const active = $('filter-status').value === key;
      const card = el('button', {
        class: 'stat' + (active ? ' active' : ''),
        attrs: { type: 'button', 'aria-pressed': active ? 'true' : 'false' }
      },
        el('div', { class: 'stat-num', text: String(value) }),
        el('div', { class: 'stat-label', text: label }));
      card.addEventListener('click', () => {
        $('filter-status').value = key;
        state.page = 1;
        refreshAll();
      });
      return card;
    };
    box.appendChild(make('', 'Total', res.data.total));
    Object.keys(STATUSES).forEach((k) => {
      box.appendChild(make(k, STATUSES[k], res.data[k] != null ? res.data[k] : 0));
    });
  }

  function badge(status) {
    return el('span', { class: `badge s-${status}`, text: STATUSES[status] || status });
  }

  async function loadList() {
    const params = new URLSearchParams({ page: String(state.page), limit: '20' });
    if ($('filter-status').value) params.set('status', $('filter-status').value);
    if ($('filter-category').value) params.set('category', $('filter-category').value);
    if ($('filter-type').value) params.set('type', $('filter-type').value);
    if ($('q').value.trim()) params.set('q', $('q').value.trim());

    const res = await api('/api/requests?' + params.toString());
    state.pages = res.pages || 1;

    const body = $('rows');
    body.replaceChildren();
    $('empty').hidden = res.data.length > 0;

    res.data.forEach((r) => {
      const sub = [r.funder, r.fastTrack ? 'Fast-tracked' : ''].filter(Boolean).join(' · ');
      const tr = el('tr', { attrs: { tabindex: '0' } },
        el('td', { text: fmtDate(r.createdAt) }),
        el('td', {}, el('strong', { text: r.organisation }), el('div', { class: 'sub', text: sub })),
        el('td', {}, el('div', { text: r.contactName }), el('div', { class: 'sub', text: r.email })),
        el('td', {}, el('div', { text: TYPES[r.type] || r.type }), el('div', { class: 'sub', text: CATEGORIES[r.category] || '' })),
        el('td', {}, badge(r.status)));
      tr.addEventListener('click', () => openDetail(r._id));
      tr.addEventListener('keydown', (e) => { if (e.key === 'Enter') openDetail(r._id); });
      body.appendChild(tr);
    });

    $('page-info').textContent = `Page ${res.page} of ${state.pages} · ${res.total} request${res.total === 1 ? '' : 's'}`;
    $('prev').disabled = state.page <= 1;
    $('next').disabled = state.page >= state.pages;
  }

  function waLink(phone) {
    let d = String(phone || '').replace(/\D/g, '');
    if (d.length < 8) return null;
    if (d.startsWith('0')) d = '234' + d.slice(1);
    return 'https://wa.me/' + d;
  }

  function row(label, content) {
    if (content == null || content === '') return document.createDocumentFragment();
    const value = el('div', { class: 'f-value' });
    if (typeof content === 'string') value.textContent = content;
    else value.appendChild(content);
    return el('div', { class: 'f' }, el('div', { class: 'f-label', text: label }), value);
  }

  function link(text, href) {
    const a = el('a', { text });
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener';
    return a;
  }

  async function openDetail(id) {
    try {
      const res = await api(`/api/requests/${id}`);
      renderDetail(res.data);
      $('drawer').hidden = false;
      $('backdrop').hidden = false;
      document.body.classList.add('no-scroll');
    } catch (err) {
      if (err.message !== 'Session ended') toast(err.message, true);
    }
  }

  function closeDrawer() {
    $('drawer').hidden = true;
    $('backdrop').hidden = true;
    document.body.classList.remove('no-scroll');
  }

  function renderDetail(r) {
    const body = $('d-body');
    body.replaceChildren();
    $('d-title').textContent = r.organisation;

    // Stage
    const statusBox = el('div', { class: 'f' }, el('div', { class: 'f-label', text: 'Stage' }));
    if (canEdit()) {
      const sel = el('select', { class: 'status-select' });
      Object.entries(STATUSES).forEach(([v, l]) => {
        const o = el('option', { text: l, attrs: { value: v } });
        if (v === r.status) o.selected = true;
        sel.appendChild(o);
      });
      sel.addEventListener('change', async () => {
        sel.disabled = true;
        try {
          await api(`/api/requests/${r._id}`, { method: 'PATCH', body: JSON.stringify({ status: sel.value }) });
          r.status = sel.value;
          toast('Stage updated');
          refreshAll();
        } catch (err) {
          sel.value = r.status;
          if (err.message !== 'Session ended') toast(err.message, true);
        } finally {
          sel.disabled = false;
        }
      });
      statusBox.appendChild(sel);
    } else {
      statusBox.appendChild(badge(r.status));
    }
    body.appendChild(statusBox);

    // Fast-track: the readiness check is waived
    if (canEdit()) {
      const ft = el('input', { attrs: { type: 'checkbox', id: 'd-fast' } });
      ft.checked = !!r.fastTrack;
      ft.addEventListener('change', async () => {
        ft.disabled = true;
        try {
          await api(`/api/requests/${r._id}`, { method: 'PATCH', body: JSON.stringify({ fastTrack: ft.checked }) });
          r.fastTrack = ft.checked;
          toast(ft.checked ? 'Marked as fast-tracked' : 'Fast-track removed');
          refreshAll();
        } catch (err) {
          ft.checked = !!r.fastTrack;
          if (err.message !== 'Session ended') toast(err.message, true);
        } finally {
          ft.disabled = false;
        }
      });
      body.appendChild(el('div', { class: 'f' },
        el('label', { class: 'check-inline', attrs: { for: 'd-fast' } },
          ft, el('span', { text: 'Fast-tracked: readiness check waived' }))));
    } else if (r.fastTrack) {
      body.appendChild(row('Fast-tracked', 'Yes, readiness check waived'));
    }

    // Contact
    const emailA = el('a', { text: r.email });
    emailA.href = 'mailto:' + r.email;
    body.appendChild(row('Contact name', r.contactName));
    body.appendChild(row('Email', emailA));

    if (r.phone) {
      const phoneBox = el('span', { text: r.phone + ' ' });
      const wa = waLink(r.phone);
      if (wa) phoneBox.appendChild(link('WhatsApp', wa));
      body.appendChild(row('Phone', phoneBox));
    }

    body.appendChild(row('Service', TYPES[r.type] || r.type));
    body.appendChild(row('Category', CATEGORIES[r.category] || r.category));
    body.appendChild(row('Sector', r.sector));
    body.appendChild(row('Location', r.location));
    body.appendChild(row('Funder', r.funder));
    body.appendChild(row('Call for proposals', r.cfpTitle));
    if (r.cfpLink) {
      body.appendChild(row('Call link', /^https?:\/\//i.test(r.cfpLink) ? link(r.cfpLink, r.cfpLink) : r.cfpLink));
    }
    if (r.cfpDeadline) body.appendChild(row('Deadline', fmtDay(r.cfpDeadline)));

    // Organisation profile
    const p = r.profile || {};
    Object.keys(PROFILE_LABELS).forEach((key) => {
      if (p[key] != null && p[key] !== '') {
        body.appendChild(row(PROFILE_LABELS[key], PROFILE_VALUES[p[key]] || String(p[key])));
      }
    });

    // Answers specific to the service
    (r.details || []).forEach((d) => {
      body.appendChild(el('div', { class: 'f' },
        el('div', { class: 'f-label', text: d.label }),
        el('div', { class: 'f-value pre', text: d.value })));
    });

    if (r.message) {
      body.appendChild(el('div', { class: 'f' },
        el('div', { class: 'f-label', text: 'Message' }),
        el('div', { class: 'f-value pre', text: r.message })));
    }

    body.appendChild(row('Received', fmtDate(r.createdAt)));
    if (r.consentAt) body.appendChild(row('Consent given', fmtDate(r.consentAt)));

    // Notes
    const notesWrap = el('div', { class: 'notes' }, el('h3', { text: 'Internal notes' }));
    const notesList = el('div');
    const drawNotes = (notes) => {
      notesList.replaceChildren();
      if (!notes || !notes.length) {
        notesList.appendChild(el('p', { class: 'muted', text: 'No notes yet.' }));
        return;
      }
      notes.forEach((n) => {
        notesList.appendChild(el('div', { class: 'note' },
          el('div', { class: 'note-meta', text: `${(n.author && n.author.name) || 'Unknown'} · ${fmtDate(n.createdAt)}` }),
          el('div', { class: 'pre', text: n.text })));
      });
    };
    drawNotes(r.internalNotes);
    notesWrap.appendChild(notesList);

    if (canEdit()) {
      const ta = el('textarea', { attrs: { rows: '3', maxlength: '2000', placeholder: 'Add a note...' } });
      const addBtn = el('button', { class: 'btn primary', text: 'Add note', attrs: { type: 'button' } });
      addBtn.addEventListener('click', async () => {
        const text = ta.value.trim();
        if (!text) return;
        addBtn.disabled = true;
        try {
          const res = await api(`/api/requests/${r._id}/notes`, { method: 'POST', body: JSON.stringify({ text }) });
          drawNotes(res.data);
          ta.value = '';
        } catch (err) {
          if (err.message !== 'Session ended') toast(err.message, true);
        } finally {
          addBtn.disabled = false;
        }
      });
      notesWrap.appendChild(ta);
      notesWrap.appendChild(addBtn);
    }
    body.appendChild(notesWrap);

    // Delete (admin only)
    if (isAdmin()) {
      const del = el('button', { class: 'btn danger', text: 'Delete request', attrs: { type: 'button' } });
      del.addEventListener('click', async () => {
        if (!confirm('Delete this request permanently? This cannot be undone.')) return;
        try {
          await api(`/api/requests/${r._id}`, { method: 'DELETE' });
          closeDrawer();
          toast('Request deleted');
          refreshAll();
        } catch (err) {
          if (err.message !== 'Session ended') toast(err.message, true);
        }
      });
      body.appendChild(el('div', { class: 'danger-zone' }, del));
    }
  }

  // ── Events ─────────────────────────────────────
  $('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button');
    $('login-error').textContent = '';
    btn.disabled = true;
    try {
      const res = await api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: $('login-email').value.trim(), password: $('login-password').value })
      });
      token = res.token;
      user = res.data;
      sessionStorage.setItem(TOKEN_KEY, token);
      sessionStorage.setItem(USER_KEY, JSON.stringify(user));
      $('login-password').value = '';
      showApp();
    } catch (err) {
      $('login-error').textContent = err.message;
    } finally {
      btn.disabled = false;
    }
  });

  $('logout').addEventListener('click', () => signOut(''));
  $('refresh').addEventListener('click', refreshAll);
  ['filter-status', 'filter-category', 'filter-type'].forEach((id) => {
    $(id).addEventListener('change', () => { state.page = 1; refreshAll(); });
  });
  $('q').addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => { state.page = 1; refreshAll(); }, 350);
  });
  $('prev').addEventListener('click', () => { if (state.page > 1) { state.page -= 1; refreshAll(); } });
  $('next').addEventListener('click', () => { if (state.page < state.pages) { state.page += 1; refreshAll(); } });
  $('d-close').addEventListener('click', closeDrawer);
  $('backdrop').addEventListener('click', closeDrawer);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });

  if (token && user) showApp();
  else showLogin('');
})();