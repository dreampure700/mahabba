const loginCard = document.querySelector('#login-card');
const dashboard = document.querySelector('#dashboard');
const loginForm = document.querySelector('#login-form');
const usernameInput = document.querySelector('#admin-username');
const passwordInput = document.querySelector('#admin-password');
const loginButton = document.querySelector('#login-button');
const loginError = document.querySelector('#login-error');
const dashboardError = document.querySelector('#dashboard-error');
const refreshButton = document.querySelector('#refresh');
const logoutButton = document.querySelector('#logout');
const number = new Intl.NumberFormat('ml-IN');
const SESSION_KEY = 'mahabba-admin-session';
const API_URL = String(window.MAHABBA_APPS_SCRIPT_URL || '').trim();
const delegateSearch = document.querySelector('#delegate-search');
const dashboardView = document.querySelector('#dashboard-view');
const delegatesView = document.querySelector('#delegates-view');
const settingsView = document.querySelector('#settings-view');
const trashCountPill = document.querySelector('#trash-count');
const trashNavBadge = document.querySelector('#trash-nav-badge');
const bottomNav = document.querySelector('#admin-bottom-nav');
const bottomNavItems = [...document.querySelectorAll('.bottom-nav-item')];
let allDelegates = [];
let allTrash = [];
let requestNumber = 0;

function setActiveTab(tab) {
  dashboardView.hidden = tab !== 'dashboard';
  delegatesView.hidden = tab !== 'delegates';
  settingsView.hidden = tab !== 'settings';
  bottomNavItems.forEach(button => {
    const active = button.dataset.tab === tab;
    button.classList.toggle('active', active);
    if (active) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

bottomNavItems.forEach(button => {
  button.addEventListener('click', () => setActiveTab(button.dataset.tab));
});

function showLogin(message = '') {
  loginCard.hidden = false;
  dashboard.hidden = true;
  logoutButton.hidden = true;
  bottomNav.hidden = true;
  document.body.classList.remove('has-bottom-nav');
  loginError.textContent = message;
  loginError.hidden = !message;
  passwordInput.value = '';
}

function beginSession(token) {
  sessionStorage.setItem(SESSION_KEY, token);
  passwordInput.value = '';
  loginCard.hidden = true;
  dashboard.hidden = false;
  logoutButton.hidden = false;
  bottomNav.hidden = false;
  document.body.classList.add('has-bottom-nav');
  setActiveTab('dashboard');
  loadDashboard(token);
}

async function postAppsScript(action, fields = {}) {
  let url;
  try { url = new URL(API_URL); } catch (_) { throw new Error('Apps Script URL is not configured.'); }
  if (url.protocol !== 'https:' || url.hostname !== 'script.google.com' || !/^\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url.pathname) || url.username || url.password || url.search || url.hash) {
    throw new Error('Apps Script URL configuration is invalid.');
  }
  const requestId = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const payload = new URLSearchParams();
  Object.entries({ ...fields, action, requestId }).forEach(([name, value]) => {
    payload.set(name, String(value));
  });
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      body: payload,
      signal: controller.signal,
    });
    const data = await response.json();
    if (!data || data.type !== 'mahabba-admin' || data.requestId !== requestId || data.action !== action) {
      throw new Error('Invalid response from the admin service.');
    }
    return data;
  } catch (error) {
    if (error?.name === 'AbortError') throw new Error('No response from the admin service.');
    throw error;
  } finally {
    window.clearTimeout(timeout);
  }
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

function card(label, value, detail = '', featured = false) {
  return `<article class="stat-card${featured ? ' featured' : ''}"><span class="stat-label">${escapeHtml(label)}</span><strong class="stat-value">${number.format(value || 0)}</strong>${detail ? `<span class="stat-detail">${escapeHtml(detail)}</span>` : ''}</article>`;
}

function renderStats(stats) {
  const total = stats.total || 0;
  const male = stats.sex?.male || 0;
  const female = stats.sex?.female || 0;
  document.querySelector('#stats-grid').innerHTML = [
    card('ആകെ രജിസ്ട്രേഷൻ', total, 'എല്ലാ ദിവസങ്ങളും', true),
    card('ഇന്ന്', stats.today || 0, 'ഇന്നത്തെ തീയതി'),
    card('പണമടച്ചവർ', stats.paidCount || 0, `₹${number.format((stats.paidCount || 0) * 1200)}`),
    card('പണമടയ്ക്കാനുള്ളവർ', stats.pendingCount || 0, 'Pending / UTR'),
    card('പുരുഷൻ', male, `${total ? number.format(Math.round(male * 100 / total)) : '0'}% ആകെ എണ്ണത്തിൽ`),
    card('സ്ത്രീ', female, `${total ? number.format(Math.round(female * 100 / total)) : '0'}% ആകെ എണ്ണത്തിൽ`),
    card('ഈ മാസം', stats.thisMonth || 0, 'രജിസ്ട്രേഷൻ തീയതി പ്രകാരം'),
    card('കഴിഞ്ഞ 7 ദിവസം', stats.last7Days || 0, 'ഇന്ന് ഉൾപ്പെടെ'),
    card('ഒരു ദിവസത്തെ ശരാശരി', stats.averagePerDay || 0, 'ആദ്യ രജിസ്ട്രേഷൻ മുതൽ'),
    card('ഏറ്റവും കൂടുതൽ വന്ന ദിവസം', stats.peakDay?.count || 0, stats.peakDay?.label || 'ഇതുവരെ രജിസ്ട്രേഷൻ ഇല്ല'),
    card('ഇന്നുവരെ ജില്ലകൾ', stats.activeDistricts || 0, 'രജിസ്ട്രേഷൻ ലഭിച്ച ജില്ലകൾ'),
    card('സ്ഥലങ്ങൾ', stats.activePlaces || 0, 'വ്യത്യസ്ത സ്ഥലങ്ങൾ'),
  ].join('');
  renderRankList('#age-list', stats.ageBands || [], 'label', 'count');
  renderRankList('#district-list', stats.districts || [], 'district', 'count', true);
  renderRankList('#place-list', stats.places || [], 'place', 'count');
  renderDaily(stats.daily || []);
  renderDailyHistory(stats.dailyHistory || []);
  allDelegates = Array.isArray(stats.delegates) ? stats.delegates : [];
  allTrash = Array.isArray(stats.trash) ? stats.trash : [];
  renderDelegates(allDelegates);
  renderTrash(allTrash);
  document.querySelector('#updated-at').textContent = `അവസാനം പുതുക്കിയത് · ${stats.updatedAt || 'ഇപ്പോൾ'}`;
}

function renderRankList(selector, rows, labelKey, valueKey, isDistrict = false) {
  const target = document.querySelector(selector);
  if (!rows.length) {
    target.innerHTML = '<p class="stat-detail">ഇതുവരെ രജിസ്ട്രേഷൻ ഇല്ല.</p>';
    return;
  }
  const max = Math.max(1, ...rows.map(row => row[valueKey] || 0));
  target.innerHTML = rows.map((row, index) => {
    const label = escapeHtml(row[labelKey] || 'മറ്റുള്ളവ');
    const value = row[valueKey] || 0;
    const topDistrict = isDistrict && row[labelKey] === 'തൃശ്ശൂർ';
    return `<div class="rank-row${topDistrict ? ' top-district' : ''}"><span class="rank-label">${topDistrict ? '★ ' : ''}${label}</span><span class="rank-track"><span class="rank-fill" style="display:block;width:${Math.max(value ? 5 : 0, value / max * 100)}%"></span></span><strong class="rank-value">${number.format(value)}</strong></div>`;
  }).join('');
}

function renderDaily(rows) {
  const max = Math.max(1, ...rows.map(day => day.count || 0));
  document.querySelector('#daily-chart').innerHTML = rows.map(day => {
    const height = day.count ? Math.max(7, day.count / max * 100) : 3;
    const count = Number(day.count) || 0;
    return `<div class="daily-item" title="${escapeHtml(day.label)}: ${count}"><span class="daily-count">${number.format(count)}</span><div class="daily-bar-wrap"><span class="daily-bar${day.today ? ' today' : ''}" style="height:${height}%"></span></div><span class="daily-label">${escapeHtml(day.dayLabel)}</span></div>`;
  }).join('');
}

function renderDailyHistory(rows) {
  const target = document.querySelector('#daily-history');
  if (!rows.length) {
    target.innerHTML = '<p class="stat-detail">ഇതുവരെ രജിസ്ട്രേഷൻ ഇല്ല.</p>';
    return;
  }
  target.innerHTML = rows.map(day => `<div class="history-row"><span>${escapeHtml(day.label)}</span><strong>${number.format(day.count)}</strong></div>`).join('');
}

function sanitizeTel(phone) {
  const cleaned = String(phone || '').replace(/[^+\d]/g, '');
  return cleaned.replace(/\D/g, '').length >= 7 ? cleaned : '';
}

function sanitizeWhatsapp(phone) {
  let digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 10) digits = `91${digits}`;
  return digits.length >= 7 ? digits : '';
}

function renderDelegates(rows) {
  const target = document.querySelector('#delegate-cards');
  const query = String(delegateSearch?.value || '').trim().toLowerCase();
  const filtered = query ? rows.filter(item => [item.name, item.place, item.district, item.phone, item.whatsapp]
    .some(field => String(field || '').toLowerCase().includes(query))) : rows;
  if (!filtered.length) {
    target.innerHTML = '<p class="stat-detail">രജിസ്ട്രേഷൻ വിവരങ്ങൾ ലഭ്യമല്ല.</p>';
    return;
  }
  target.innerHTML = filtered.map(item => {
    const sexLabel = item.sex === 'female' ? 'സ്ത്രീ' : item.sex === 'male' ? 'പുരുഷൻ' : '-';
    const telHref = sanitizeTel(item.phone);
    const waDigits = sanitizeWhatsapp(item.whatsapp || item.phone);
    const callButton = telHref
      ? `<a class="delegate-action call-action" href="tel:${escapeHtml(telHref)}">📞 Call · ${escapeHtml(item.phone)}</a>`
      : '';
    const waButton = waDigits
      ? `<a class="delegate-action whatsapp-action" href="https://wa.me/${escapeHtml(waDigits)}" target="_blank" rel="noopener noreferrer">💬 WhatsApp</a>`
      : '';
    const paymentStatus = item.paymentStatus === 'Paid' ? 'Paid' : item.paymentStatus === 'UTR Submitted' ? 'UTR Submitted' : 'Pending';
    const paymentClass = paymentStatus === 'Paid' ? 'paid' : paymentStatus === 'UTR Submitted' ? 'utr' : 'pending';
    const paymentLabel = paymentStatus === 'Paid' ? '✓ Paid' : paymentStatus === 'UTR Submitted' ? 'UTR ലഭിച്ചു' : 'Pending';
    const nextPaymentStatus = paymentStatus === 'Paid' ? 'Pending' : 'Paid';
    const paymentButton = item.rowKey
      ? `<button type="button" class="delegate-action ${paymentStatus === 'Paid' ? 'pending-toggle-action' : 'paid-toggle-action'}" data-action="updatePaymentStatus" data-payment="${nextPaymentStatus}" data-key="${escapeHtml(item.rowKey)}" data-row="${Number(item.rowNumber) || 0}" data-name="${escapeHtml(item.name)}">${paymentStatus === 'Paid' ? '↺ Mark Pending' : '✓ Mark Paid'}</button>`
      : '';
    const deleteButton = item.rowKey
      ? `<button type="button" class="delegate-action delete-action" data-action="deleteDelegate" data-key="${escapeHtml(item.rowKey)}" data-row="${Number(item.rowNumber) || 0}" data-name="${escapeHtml(item.name)}">🗑 ഡിലീറ്റ്</button>`
      : '';
    const utrLine = item.paymentUtr ? `<p class="delegate-sub">UTR: <code>${escapeHtml(item.paymentUtr)}</code></p>` : '';
    return `<article class="delegate-card">
      <div class="delegate-card-top">
        <strong class="delegate-name">${escapeHtml(item.name)}</strong>
        <div class="delegate-badges">
          <span class="payment-pill ${paymentClass}">${paymentLabel}</span>
          <span class="delegate-badge">${sexLabel} · ${number.format(item.age || 0)} വയസ്സ്</span>
        </div>
      </div>
      <p class="delegate-meta">${escapeHtml(item.district)} · ${escapeHtml(item.place)}</p>
      <p class="delegate-sub">ജനനത്തീയതി: ${escapeHtml(item.dob || '-')} · ${escapeHtml(item.submittedAt || '')}</p>
      ${utrLine}
      <div class="delegate-actions">${callButton}${waButton}${paymentButton}${deleteButton}</div>
    </article>`;
  }).join('');
}

function renderTrash(rows) {
  const target = document.querySelector('#trash-cards');
  const count = rows.length;
  if (trashCountPill) trashCountPill.textContent = `${number.format(count)} പേർ`;
  if (trashNavBadge) {
    trashNavBadge.textContent = number.format(count);
    trashNavBadge.hidden = count === 0;
  }
  if (!count) {
    target.innerHTML = '<p class="stat-detail">ട്രഷ് നിലവിൽ കാലിയാണ്.</p>';
    return;
  }
  target.innerHTML = rows.map(item => {
    const sexLabel = item.sex === 'female' ? 'സ്ത്രീ' : item.sex === 'male' ? 'പുരുഷൻ' : '-';
    return `<article class="delegate-card trash-card">
      <div class="delegate-card-top">
        <strong class="delegate-name">${escapeHtml(item.name)}</strong>
        <span class="delegate-badge">${sexLabel} · ${number.format(item.age || 0)} വയസ്സ്</span>
      </div>
      <p class="delegate-meta">${escapeHtml(item.district)} · ${escapeHtml(item.place)} · ${escapeHtml(item.phone)}</p>
      <p class="delegate-sub">ഡിലീറ്റ് ചെയ്തത്: ${escapeHtml(item.deletedAt || '-')}</p>
      <div class="delegate-actions">
        <button type="button" class="delegate-action restore-action" data-action="restoreDelegate" data-key="${escapeHtml(item.rowKey)}" data-row="${Number(item.rowNumber) || 0}" data-name="${escapeHtml(item.name)}">↺ തിരിച്ചെടുക്കുക</button>
        <button type="button" class="delegate-action purge-action" data-action="purgeDelegate" data-key="${escapeHtml(item.rowKey)}" data-row="${Number(item.rowNumber) || 0}" data-name="${escapeHtml(item.name)}">✕ സ്ഥിരമായി ഡിലീറ്റ്</button>
      </div>
    </article>`;
  }).join('');
}

async function handleRowAction(button) {
  const action = button.dataset.action;
  const rowKey = button.dataset.key;
  const rowNumber = button.dataset.row;
  const name = button.dataset.name || 'ഈ രജിസ്ട്രേഷൻ';
  const token = sessionStorage.getItem(SESSION_KEY);
  if (!action || !rowKey || !token) return;
  if (action === 'deleteDelegate' && !window.confirm(`${name} എന്ന ആളെ ട്രഷിലേക്ക് മാറ്റണോ?`)) return;
  if (action === 'purgeDelegate' && !window.confirm(`${name} എന്ന ആളെ സ്ഥിരമായി ഡിലീറ്റ് ചെയ്യണോ? ഇത് പിന്നീട് തിരിച്ചെടുക്കാൻ കഴിയില്ല.`)) return;

  button.disabled = true;
  dashboardError.hidden = true;
  try {
    const fields = { sessionToken: token, rowKey, rowNumber };
    if (action === 'updatePaymentStatus') fields.paymentStatus = button.dataset.payment || 'Paid';
    const result = await postAppsScript(action, fields);
    if (!result?.ok) {
      if (result?.code === 'UNAUTHORIZED') {
        sessionStorage.removeItem(SESSION_KEY);
        showLogin('സെഷൻ അവസാനിച്ചു. വീണ്ടും ലോഗിൻ ചെയ്യുക.');
        return;
      }
      throw new Error(result?.error || 'പ്രവർത്തനം പൂർത്തിയാക്കാൻ കഴിഞ്ഞില്ല.');
    }
    if (result.stats) renderStats(result.stats);
  } catch (error) {
    dashboardError.textContent = error.message || 'പ്രവർത്തനം പരാജയപ്പെട്ടു.';
    dashboardError.hidden = false;
    button.disabled = false;
  }
}

document.querySelector('#delegate-cards')?.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (button) handleRowAction(button);
});
document.querySelector('#trash-cards')?.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (button) handleRowAction(button);
});

delegateSearch?.addEventListener('input', () => renderDelegates(allDelegates));

async function loadDashboard(token) {
  refreshButton.disabled = true;
  refreshButton.innerHTML = '↻ <span>ലോഡ് ചെയ്യുന്നു</span>';
  dashboardError.hidden = true;
  const currentRequest = ++requestNumber;
  try {
    if (!API_URL) throw new Error('Apps Script വിലാസം ക്രമീകരിച്ചിട്ടില്ല.');
    const result = await postAppsScript('adminStats', { sessionToken: token });
    if (currentRequest !== requestNumber) return;
    if (!result?.ok) {
      if (result?.code === 'UNAUTHORIZED') {
        sessionStorage.removeItem(SESSION_KEY);
        showLogin('സെഷൻ അവസാനിച്ചു. വീണ്ടും ലോഗിൻ ചെയ്യുക.');
        return;
      }
      throw new Error(result?.error || 'ഡാറ്റ ലഭിച്ചില്ല.');
    }
    renderStats(result.stats);
  } catch (error) {
    if (currentRequest === requestNumber) {
      dashboardError.textContent = error.message || 'ഡാറ്റ ലോഡ് ചെയ്യാൻ കഴിഞ്ഞില്ല.';
      dashboardError.hidden = false;
    }
  } finally {
    if (currentRequest === requestNumber) {
      refreshButton.disabled = false;
      refreshButton.innerHTML = '↻ <span>പുതുക്കുക</span>';
    }
  }
}

loginForm.addEventListener('submit', event => {
  event.preventDefault();
  const username = usernameInput.value.trim();
  const password = passwordInput.value;
  if (!API_URL) {
    showLogin('അഡ്മിൻ സർവർ ക്രമീകരണം ലഭിച്ചില്ല.');
    return;
  }
  if (!username || !password) return;
  loginError.hidden = true;
  loginButton.disabled = true;
  loginButton.textContent = 'Checking…';
  postAppsScript('adminLogin', { username, password }).then(result => {
    if (!result?.ok || !result.sessionToken) {
      loginError.textContent = result?.error || 'Username or password was not accepted.';
      loginError.hidden = false;
      passwordInput.value = '';
      return;
    }
    beginSession(result.sessionToken);
  }).catch(error => {
    loginError.textContent = error.message || 'Could not reach the admin service.';
    loginError.hidden = false;
    passwordInput.value = '';
  }).finally(() => {
    loginButton.disabled = false;
    loginButton.innerHTML = 'Log in <span aria-hidden="true">→</span>';
  });
});
refreshButton.addEventListener('click', () => {
  const token = sessionStorage.getItem(SESSION_KEY);
  if (token && API_URL) loadDashboard(token);
});
logoutButton.addEventListener('click', () => {
  const token = sessionStorage.getItem(SESSION_KEY);
  if (token && API_URL) postAppsScript('adminLogout', { sessionToken: token }).catch(() => {});
  sessionStorage.removeItem(SESSION_KEY);
  showLogin();
});

const savedToken = sessionStorage.getItem(SESSION_KEY);
if (savedToken && API_URL) beginSession(savedToken);
