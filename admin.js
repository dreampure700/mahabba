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
const responseFrame = document.createElement('iframe');
responseFrame.name = 'mahabba-admin-response';
responseFrame.title = 'Admin service response';
responseFrame.hidden = true;
document.body.append(responseFrame);
const pendingRequests = new Map();
let requestNumber = 0;

function showLogin(message = '') {
  loginCard.hidden = false;
  dashboard.hidden = true;
  logoutButton.hidden = true;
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
  loadDashboard(token);
}

function postAppsScript(action, fields = {}) {
  return new Promise((resolve, reject) => {
    let url;
    try { url = new URL(API_URL); } catch (_) { reject(new Error('Apps Script URL is not configured.')); return; }
    if (url.protocol !== 'https:' || url.hostname !== 'script.google.com' || !/^\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url.pathname) || url.username || url.password || url.search || url.hash) {
      reject(new Error('Apps Script URL configuration is invalid.'));
      return;
    }
    const requestId = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const form = document.createElement('form');
    form.method = 'post';
    form.action = API_URL;
    form.target = responseFrame.name;
    form.hidden = true;
    const values = { ...fields, action, requestId };
    Object.entries(values).forEach(([name, value]) => {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = name;
      input.value = String(value);
      form.append(input);
    });
    const timeout = window.setTimeout(() => finish(new Error('No response from the admin service.')), 20000);
    function finish(error, data) {
      window.clearTimeout(timeout);
      pendingRequests.delete(requestId);
      form.remove();
      error ? reject(error) : resolve(data);
    }
    pendingRequests.set(requestId, { finish, action });
    document.body.append(form);
    form.submit();
  });
}

function isFromFrame(source, frameWindow) {
  let current = source;
  for (let i = 0; i < 4 && current; i++) {
    if (current === frameWindow) return true;
    if (current === current.parent) break;
    current = current.parent;
  }
  return false;
}

window.addEventListener('message', event => {
  if (!isFromFrame(event.source, responseFrame.contentWindow)) return;
  if (event.origin !== 'https://script.google.com' && event.origin !== 'https://script.googleusercontent.com') return;
  const data = event.data;
  if (!data || data.type !== 'mahabba-admin' || typeof data.requestId !== 'string') return;
  const pending = pendingRequests.get(data.requestId);
  if (!pending || pending.action !== data.action) return;
  pending.finish(null, data);
});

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
