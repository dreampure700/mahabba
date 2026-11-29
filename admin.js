const loginCard = document.querySelector('#login-card');
const dashboard = document.querySelector('#dashboard');
const loginForm = document.querySelector('#login-form');
const apiUrlInput = document.querySelector('#api-url');
const keyInput = document.querySelector('#admin-key');
const loginError = document.querySelector('#login-error');
const dashboardError = document.querySelector('#dashboard-error');
const refreshButton = document.querySelector('#refresh');
const logoutButton = document.querySelector('#logout');
const number = new Intl.NumberFormat('ml-IN');
const API_URL_KEY = 'mahabba-admin-api-url';
const API_SECRET_KEY = 'mahabba-admin-api-secret';
let requestNumber = 0;

apiUrlInput.value = localStorage.getItem(API_URL_KEY) || '';

function showLogin(message = '') {
  loginCard.hidden = false;
  dashboard.hidden = true;
  logoutButton.hidden = true;
  loginError.textContent = message;
  loginError.hidden = !message;
  keyInput.value = '';
}

function beginSession(apiUrl, secret) {
  sessionStorage.setItem(API_SECRET_KEY, secret);
  localStorage.setItem(API_URL_KEY, apiUrl);
  apiUrlInput.value = apiUrl;
  loginCard.hidden = true;
  dashboard.hidden = false;
  logoutButton.hidden = false;
  loadDashboard(apiUrl, secret);
}

function jsonp(apiUrl, secret) {
  return new Promise((resolve, reject) => {
    const callbackName = `mahabbaCb${Math.random().toString(16).slice(2)}`;
    const script = document.createElement('script');
    const timeout = window.setTimeout(() => finish(new Error('സർവറിൽ നിന്ന് മറുപടി ലഭിച്ചില്ല.')), 12000);
    function finish(error, data) {
      window.clearTimeout(timeout);
      delete window[callbackName];
      script.remove();
      error ? reject(error) : resolve(data);
    }
    window[callbackName] = data => finish(null, data);
    script.onerror = () => finish(new Error('Apps Script URL പരിശോധിക്കുക.'));
    const url = new URL(apiUrl);
    url.searchParams.set('action', 'stats');
    url.searchParams.set('key', secret);
    url.searchParams.set('callback', callbackName);
    url.searchParams.set('_', String(Date.now()));
    script.src = url.toString();
    document.head.append(script);
  });
}

function card(label, value, detail = '', featured = false) {
  return `<article class="stat-card${featured ? ' featured' : ''}"><span class="stat-label">${label}</span><strong class="stat-value">${number.format(value || 0)}</strong>${detail ? `<span class="stat-detail">${detail}</span>` : ''}</article>`;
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
    const label = String(row[labelKey] || 'മറ്റുള്ളവ').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
    const value = row[valueKey] || 0;
    const topDistrict = isDistrict && row[labelKey] === 'തൃശ്ശൂർ';
    return `<div class="rank-row${topDistrict ? ' top-district' : ''}"><span class="rank-label">${topDistrict ? '★ ' : ''}${label}</span><span class="rank-track"><span class="rank-fill" style="display:block;width:${Math.max(value ? 5 : 0, value / max * 100)}%"></span></span><strong class="rank-value">${number.format(value)}</strong></div>`;
  }).join('');
}

function renderDaily(rows) {
  const max = Math.max(1, ...rows.map(day => day.count || 0));
  document.querySelector('#daily-chart').innerHTML = rows.map(day => {
    const height = day.count ? Math.max(7, day.count / max * 100) : 3;
    return `<div class="daily-item" title="${day.label}: ${day.count}"><span class="daily-count">${number.format(day.count || 0)}</span><div class="daily-bar-wrap"><span class="daily-bar${day.today ? ' today' : ''}" style="height:${height}%"></span></div><span class="daily-label">${day.dayLabel}</span></div>`;
  }).join('');
}

function renderDailyHistory(rows) {
  const target = document.querySelector('#daily-history');
  if (!rows.length) {
    target.innerHTML = '<p class="stat-detail">ഇതുവരെ രജിസ്ട്രേഷൻ ഇല്ല.</p>';
    return;
  }
  target.innerHTML = rows.map(day => `<div class="history-row"><span>${day.label}</span><strong>${number.format(day.count)}</strong></div>`).join('');
}

async function loadDashboard(apiUrl, secret) {
  refreshButton.disabled = true;
  refreshButton.innerHTML = '↻ <span>ലോഡ് ചെയ്യുന്നു</span>';
  dashboardError.hidden = true;
  const currentRequest = ++requestNumber;
  try {
    const url = new URL(apiUrl);
    if (url.protocol !== 'https:' || !url.pathname.endsWith('/exec')) throw new Error('ശരിയായ HTTPS Apps Script /exec URL നൽകുക.');
    const result = await jsonp(apiUrl, secret);
    if (currentRequest !== requestNumber) return;
    if (!result?.ok) {
      if (result?.code === 'UNAUTHORIZED') {
        sessionStorage.removeItem(API_SECRET_KEY);
        showLogin('പാസ്‌കോഡ് ശരിയല്ല. വീണ്ടും നൽകുക.');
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
  const apiUrl = apiUrlInput.value.trim();
  const secret = keyInput.value.trim();
  if (!apiUrl || !secret) return;
  beginSession(apiUrl, secret);
});
refreshButton.addEventListener('click', () => {
  const secret = sessionStorage.getItem(API_SECRET_KEY);
  const apiUrl = localStorage.getItem(API_URL_KEY);
  if (secret && apiUrl) loadDashboard(apiUrl, secret);
});
logoutButton.addEventListener('click', () => {
  sessionStorage.removeItem(API_SECRET_KEY);
  showLogin();
});

if (window.MAHABBA_APPS_SCRIPT_URL) apiUrlInput.value = window.MAHABBA_APPS_SCRIPT_URL;
const savedSecret = sessionStorage.getItem(API_SECRET_KEY);
if (savedSecret && (window.MAHABBA_APPS_SCRIPT_URL || localStorage.getItem(API_URL_KEY))) {
  beginSession(window.MAHABBA_APPS_SCRIPT_URL || localStorage.getItem(API_URL_KEY), savedSecret);
}
