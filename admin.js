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
const delegatePaymentFilter = document.querySelector('#delegate-payment-filter');
const dashboardView = document.querySelector('#dashboard-view');
const checkinView = document.querySelector('#checkin-view');
const delegatesView = document.querySelector('#delegates-view');
const checkinSummary = document.querySelector('#checkin-summary');
const checkinSearch = document.querySelector('#checkin-search');
const checkinVenueFilter = document.querySelector('#checkin-venue-filter');
const checkinFilter = document.querySelector('#checkin-filter');
const checkinReceiver = document.querySelector('#checkin-receiver');
const checkinCards = document.querySelector('#checkin-cards');
const checkinStatusMsg = document.querySelector('#checkin-status-msg');
const openSpotModalBtn = document.querySelector('#open-spot-modal');
const spotModal = document.querySelector('#spot-modal');
const closeSpotModalBtn = document.querySelector('#close-spot-modal');
const spotForm = document.querySelector('#spot-form');
const spotError = document.querySelector('#spot-error');
const spotSubmitBtn = document.querySelector('#spot-submit-btn');
const campaignView = document.querySelector('#campaign-view');
const settingsView = document.querySelector('#settings-view');
const trashCountPill = document.querySelector('#trash-count');
const trashNavBadge = document.querySelector('#trash-nav-badge');
const campaignSummary = document.querySelector('#campaign-summary');
const campaignTemplateInput = document.querySelector('#campaign-template');
const saveCampaignTemplateBtn = document.querySelector('#save-campaign-template');
const campaignStatusText = document.querySelector('#campaign-status-text');
const campaignCsvInput = document.querySelector('#campaign-csv-input');
const clearCampaignBtn = document.querySelector('#clear-campaign-btn');
const campaignZoneFilter = document.querySelector('#campaign-zone-filter');
const campaignUnitFilter = document.querySelector('#campaign-unit-filter');
const campaignStatusFilter = document.querySelector('#campaign-status-filter');
const campaignSearch = document.querySelector('#campaign-search');
const campaignIdRange = document.querySelector('#campaign-id-range');
const clearCampaignFiltersBtn = document.querySelector('#clear-campaign-filters');
const campaignPageSize = document.querySelector('#campaign-page-size');
const campaignPagination = document.querySelector('#campaign-pagination');
const campaignGroups = document.querySelector('#campaign-groups');
const adminCampaignSwitcher = document.querySelector('#admin-campaign-switcher');
const switcherBtns = [...document.querySelectorAll('#admin-campaign-switcher .switcher-btn')];
let allWomenCampaign = [];
let adminCampaignDataset = 'org';
let womenCampaignTemplate = '';
let orgCampaignTemplate = '';
let campaignPage = 1;
const campaignHeaderActions = document.querySelector('#campaign-header-actions');
const campaignTemplateBox = document.querySelector('#campaign-template-box');
const campaignScopePill = document.querySelector('#campaign-scope-pill');
const generateScopedUsersBtn = document.querySelector('#generate-scoped-users-btn');
const downloadGeneratedCsvBtn = document.querySelector('#download-generated-csv');
const generatedCredentialsBox = document.querySelector('#generated-credentials-box');
const scopedUserForm = document.querySelector('#scoped-user-form');
const scopedRoleSelect = document.querySelector('#scoped-role-select');
const scopedZoneSelect = document.querySelector('#scoped-zone-select');
const scopedUnitSelect = document.querySelector('#scoped-unit-select');
const scopedUsernameInput = document.querySelector('#scoped-username');
const scopedPasswordInput = document.querySelector('#scoped-password');
const saveScopedUserBtn = document.querySelector('#save-scoped-user-btn');
const scopedUserStatus = document.querySelector('#scoped-user-status');
const scopedUsersList = document.querySelector('#scoped-users-list');
const DEFAULT_CAMPAIGN_TEMPLATE = 'അസ്സലാമു അലൈക്കും,\nപ്രിയപ്പെട്ട {name}.\n\nആരോഗ്യകരവും സമാധാനപൂർണ്ണവുമായ ഒരു കുടുംബജീവിതത്തിന് മികച്ച ദിശാബോധം അനിവാര്യമായ ഒരു കാലഘട്ടത്തിലൂടെയാണ് നാം കടന്നുപോകുന്നത്. വിവാഹിതരാകാൻ പോകുന്ന യുവതീ യുവാക്കൾക്ക് ഇസ്‌ലാമിക മൂല്യങ്ങളിലും പ്രായോഗിക അറിവുകളിലും ഊന്നിയ ശരിയായ മാർഗ്ഗനിർദ്ദേശം എത്തിക്കുക എന്നത് ഇന്നത്തെ ഏറ്റവും വലിയ ആവശ്യകതകളിൽ ഒന്നാണ്.\n\nഈ ലക്ഷ്യത്തോടെ *വിസ്ഡം യൂത്ത് തൃശൂർ ജില്ലാ കമ്മിറ്റി* സംഘടിപ്പിക്കുന്ന പ്രത്യേക ശില്പശാലയാണ്:\n\n✿ *മഹബ്ബ — Pre-Marital Workshop* ✿\n\n📅 *തീയതി:* 2026 ഡിസംബർ 27 (ഞായർ)\n⏰ *സമയം:* രാവിലെ 9:00 – വൈകിട്ട് 4:30\n📍 *വേദി (ജെൻസ്):* Ambilikala Arcade, M.G. Road, തൃശ്ശൂർ\n📍 *വേദി (ലേഡീസ്):* JMA Conference Hall, പൂത്തോൾ, തൃശ്ശൂർ\n👥 *പങ്കെടുക്കാവുന്നവർ:* വിവാഹിതരാകാൻ പോകുന്ന യുവതീ യുവാക്കൾ\n💳 *രജിസ്ട്രേഷൻ ഫീസ്:* ₹1,200\n\nനമ്മുടെ യൂണിറ്റിലും പരിസരങ്ങളിലും നമുക്കറിയാവുന്ന വിവാഹിതരാകാൻ പോകുന്ന യുവതീ യുവാക്കളിലേക്കും അവരുടെ രക്ഷിതാക്കളിലേക്കും ഈ സുവർണ്ണാവസരം എത്തിക്കുവാൻ അങ്ങയുടെ സജീവ ഇടപെടലും സഹകരണവും അഭ്യർത്ഥിക്കുന്നു.\n\n🔗 *രജിസ്ട്രേഷൻ ലിങ്ക്:*\nhttps://mahabbatsr.vercel.app\n\nസസ്നേഹം,\n*വിസ്ഡം യൂത്ത്*\n*തൃശൂർ ജില്ലാ*';
const bottomNav = document.querySelector('#admin-bottom-nav');
const bottomNavItems = [...document.querySelectorAll('.bottom-nav-item')];
let allDelegates = [];
let allTrash = [];
let allCampaign = [];
let allScopedUsers = [];
let lastGeneratedLogins = [];
let currentScope = { role: 'admin', zone: '', unit: '' };
let activeTab = 'dashboard';
let requestNumber = 0;

function setActiveTab(tab) {
  const effectiveTab = currentScope.role === 'admin' ? tab : 'campaign';
  activeTab = effectiveTab;
  dashboardView.hidden = effectiveTab !== 'dashboard';
  if (checkinView) checkinView.hidden = effectiveTab !== 'checkin';
  delegatesView.hidden = effectiveTab !== 'delegates';
  campaignView.hidden = effectiveTab !== 'campaign';
  settingsView.hidden = effectiveTab !== 'settings';
  bottomNavItems.forEach(button => {
    const active = button.dataset.tab === effectiveTab;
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
  bottomNav.hidden = true;
  document.body.classList.remove('has-bottom-nav');
  activeTab = 'dashboard';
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
  const timeoutMs = action === 'importCampaign' || action === 'generateScopedUsers' ? 60000 : 20000;
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs);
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

function applyScopeUi(scope) {
  currentScope = scope && (scope.role === 'women' || scope.role === 'campaign' || scope.role === 'zone' || scope.role === 'unit')
    ? { role: scope.role, zone: scope.zone || '', unit: scope.unit || '' }
    : { role: 'admin', zone: '', unit: '' };
  const isAdmin = currentScope.role === 'admin';
  const isWomen = currentScope.role === 'women';
  const showingWomen = isWomen || (isAdmin && adminCampaignDataset === 'women');
  bottomNav.hidden = !isAdmin;
  document.body.classList.toggle('has-bottom-nav', isAdmin);
  if (adminCampaignSwitcher) adminCampaignSwitcher.hidden = !isAdmin;
  if (campaignHeaderActions) campaignHeaderActions.hidden = !(isAdmin || isWomen);
  if (campaignTemplateBox) campaignTemplateBox.hidden = !(isAdmin || isWomen);
  if (campaignZoneFilter) campaignZoneFilter.hidden = currentScope.role === 'zone' || currentScope.role === 'unit';
  if (campaignUnitFilter) campaignUnitFilter.hidden = currentScope.role === 'unit';
  if (campaignSearch) campaignSearch.placeholder = showingWomen ? 'WM001, പേര്, ഫോൺ, യൂണിറ്റ്…' : 'CP001, പേര്, ഫോൺ, യൂണിറ്റ്…';
  if (campaignIdRange) campaignIdRange.placeholder = showingWomen ? 'Range: WM030 to 50' : 'Range: CP030 to 50';
  if (campaignScopePill) {
    if (isWomen) {
      campaignScopePill.textContent = 'Women Campaign (WM001…)';
      campaignScopePill.hidden = false;
    } else if (currentScope.role === 'campaign') {
      campaignScopePill.textContent = 'Campaign Only · All Contacts';
      campaignScopePill.hidden = false;
    } else if (currentScope.role === 'zone') {
      campaignScopePill.textContent = `Zone: ${currentScope.zone}`;
      campaignScopePill.hidden = false;
    } else if (currentScope.role === 'unit') {
      campaignScopePill.textContent = `${currentScope.zone} · ${currentScope.unit}`;
      campaignScopePill.hidden = false;
    } else {
      campaignScopePill.hidden = true;
    }
  }
  setActiveTab(isAdmin ? activeTab : 'campaign');
}

function getActiveCampaignList() {
  if (currentScope.role === 'admin' && adminCampaignDataset === 'women') return allWomenCampaign;
  return allCampaign;
}

function getActiveDatasetKey() {
  return (currentScope.role === 'women' || (currentScope.role === 'admin' && adminCampaignDataset === 'women')) ? 'women' : 'org';
}

function renderStats(stats) {
  applyScopeUi(stats.scope);
  allCampaign = Array.isArray(stats.campaign) ? stats.campaign : [];
  if (currentScope.role === 'admin') {
    allWomenCampaign = Array.isArray(stats.womenCampaign) ? stats.womenCampaign : [];
    orgCampaignTemplate = stats.campaignTemplate || DEFAULT_CAMPAIGN_TEMPLATE;
    womenCampaignTemplate = stats.womenCampaignTemplate || stats.campaignTemplate || DEFAULT_CAMPAIGN_TEMPLATE;
  } else {
    orgCampaignTemplate = stats.campaignTemplate || DEFAULT_CAMPAIGN_TEMPLATE;
    womenCampaignTemplate = stats.campaignTemplate || DEFAULT_CAMPAIGN_TEMPLATE;
  }
  if (campaignTemplateInput && !campaignTemplateInput.dataset.dirty) {
    campaignTemplateInput.value = getActiveDatasetKey() === 'women' ? womenCampaignTemplate : orgCampaignTemplate;
  }
  if (currentScope.role === 'admin') {
    const total = stats.total || 0;
    const male = stats.sex?.male || 0;
    const female = stats.sex?.female || 0;
    const orgWa = allCampaign.filter(c => c.whatsappSent).length;
    const orgCall = allCampaign.filter(c => c.callMade).length;
    const wmWa = allWomenCampaign.filter(c => c.whatsappSent).length;
    const wmCall = allWomenCampaign.filter(c => c.callMade).length;
    document.querySelector('#stats-grid').innerHTML = [
      card('ആകെ രജിസ്ട്രേഷൻ', total, 'എല്ലാ ദിവസങ്ങളും', true),
      card('ഇന്ന്', stats.today || 0, 'ഇന്നത്തെ തീയതി'),
      card('Paid', stats.paidCount || 0, `₹${number.format((stats.paidCount || 0) * 1200)} · പണമടച്ചവർ`),
      card('Not Paid', stats.pendingCount || 0, 'പണമടയ്ക്കാനുള്ളവർ'),
      card('Org Campaign (WA)', orgWa, `${allCampaign.length} ൽ ${orgWa} · Call: ${orgCall}`),
      card('Women Campaign (WA)', wmWa, `${allWomenCampaign.length} ൽ ${wmWa} · Call: ${wmCall}`),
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
    allScopedUsers = Array.isArray(stats.scopedUsers) ? stats.scopedUsers : [];
    renderDelegates(allDelegates);
    renderCheckin(allDelegates);
    renderTrash(allTrash);
    syncScopedUserSelects();
    renderScopedUsers();
  }
  syncCampaignFilters();
  renderCampaign();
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
  const raw = String(phone || '').trim();
  let cleaned = raw.replace(/[^+\d]/g, '');
  if (!cleaned.startsWith('+') && (/^(91|971)\s/.test(raw) || (cleaned.length === 12 && /^(91|971)/.test(cleaned)))) {
    cleaned = `+${cleaned}`;
  }
  return cleaned.replace(/\D/g, '').length >= 7 ? cleaned : '';
}

function sanitizeWhatsapp(phone) {
  let digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 10) digits = `91${digits}`;
  return digits.length >= 7 ? digits : '';
}

const ICONS = {
  male: '<svg class="gender-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="14" r="5"></circle><path d="M14 10l6-6M15 4h5v5"></path></svg>',
  female: '<svg class="gender-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="5"></circle><path d="M12 14v7M9 18h6"></path></svg>',
  pin: '<svg class="meta-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s6-5.7 6-11a6 6 0 1 0-12 0c0 5.3 6 11 6 11Z"></path><circle cx="12" cy="10" r="2.2"></circle></svg>',
  calendar: '<svg class="meta-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"></rect><path d="M16 3v4M8 3v4M3 10h18"></path></svg>',
  clock: '<svg class="meta-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 7.5V12l3 2"></path></svg>',
  phone: '<svg class="btn-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.4 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"></path></svg>',
  whatsapp: '<svg class="btn-icon wa-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5A8.5 8.5 0 0 1 7.7 19.1L4 20l1-3.6A8.5 8.5 0 1 1 20 11.5Z"></path><path d="M9.5 8.8c.2-.4.4-.4.6-.4h.5c.2 0 .4.1.5.4l.7 1.7c.1.2.1.5-.1.7l-.5.6c.5.9 1.3 1.7 2.2 2.2l.6-.5c.2-.2.5-.2.7-.1l1.7.7c.3.1.4.3.4.5v.5c0 .2 0 .4-.4.6-.4.3-1.4.6-2.7.2-1.6-.6-3.4-2.1-4.5-3.8-1-1.6-1-2.7-.7-3.4Z"></path></svg>',
  check: '<svg class="btn-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 9.5 17 19 7.5"></path></svg>',
  undo: '<svg class="btn-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5"></path><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"></path></svg>',
  trash: '<svg class="btn-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"></path></svg>',
  utr: '<svg class="meta-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"></rect><path d="M3 10h18M7 15h4"></path></svg>',
};

function formatDob(dob) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dob || '').trim());
  if (!match) return dob || '-';
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return isNaN(date.getTime()) ? dob : date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

const duplicateAlert = document.querySelector('#duplicate-alert');

function showCheckinStatus(text, isError = false) {
  if (!checkinStatusMsg) return;
  checkinStatusMsg.textContent = text;
  checkinStatusMsg.classList.toggle('is-error', isError);
  checkinStatusMsg.hidden = !text;
}

function renderCheckin(rows) {
  if (!checkinCards || !checkinSummary) return;
  const total = rows.length;
  const presentCount = rows.filter(r => r.attendance === 'Present').length;
  const maleTotal = rows.filter(r => r.sex === 'male').length;
  const malePresent = rows.filter(r => r.sex === 'male' && r.attendance === 'Present').length;
  const femaleTotal = rows.filter(r => r.sex === 'female').length;
  const femalePresent = rows.filter(r => r.sex === 'female' && r.attendance === 'Present').length;
  const pendingArrival = total - presentCount;
  const notPaidCount = rows.filter(r => r.paymentStatus !== 'Paid').length;
  const isDirectPay = r => r.paymentStatus === 'Paid' && (
    /^(spot|spot admission)$/i.test(String(r.paymentUtr || '').trim()) ||
    /^27\s+dec\s+2026/i.test(String(r.submittedAt || '').trim())
  );
  const onlineCount = rows.filter(r => r.paymentStatus === 'Paid' && !isDirectPay(r)).length;
  const directRows = rows.filter(isDirectPay);
  const directCount = directRows.length;
  const munawwarDirect = directRows.filter(r => r.receivedBy === 'MUNAWWAR').length;
  const shahanaDirect = directRows.filter(r => r.receivedBy !== 'MUNAWWAR').length;
  checkinSummary.innerHTML = [
    card('Present', presentCount, `${total ? Math.round(presentCount * 100 / total) : 0}% · Not Paid: ${notPaidCount}`, true),
    card('Gents Venue', malePresent, `${maleTotal} ൽ ${malePresent} · Ambilikala`),
    card('Ladies Venue', femalePresent, `${femaleTotal} ൽ ${femalePresent} · JMA Hall`),
    card('Ramshad Online', onlineCount, `₹${number.format(onlineCount * 1200)} · Before 27 Dec`),
    card('Direct Received', directCount, `₹${number.format(directCount * 1200)} · Today`),
    card('Direct · MUNAWWAR', munawwarDirect, `₹${number.format(munawwarDirect * 1200)}`),
    card('Direct · SHAHANA', shahanaDirect, `₹${number.format(shahanaDirect * 1200)}`),
  ].join('');

  const query = String(checkinSearch?.value || '').trim().toLowerCase();
  const venue = checkinVenueFilter?.value || 'all';
  const mode = checkinFilter?.value || 'all';
  const filtered = rows.filter(item => {
    const isPresent = item.attendance === 'Present';
    const isPaid = item.paymentStatus === 'Paid';
    if (venue !== 'all' && item.sex !== venue) return false;
    if (mode === 'pendingArrival' && isPresent) return false;
    if (mode === 'present' && !isPresent) return false;
    if (mode === 'notPaid' && isPaid) return false;
    if (query && ![item.name, item.phone, item.whatsapp, item.place, item.district]
      .some(f => String(f || '').toLowerCase().includes(query))) return false;
    return true;
  });

  if (!filtered.length) {
    checkinCards.innerHTML = '<p class="stat-detail">മാച്ച് ചെയ്യുന്ന ഡെലിഗേറ്റ് കണ്ടെത്തിയില്ല. പുതിയ ആളാണെങ്കിൽ മുകളിലെ <strong>+ സ്പോട്ട്</strong> ബട്ടൺ ഉപയോഗിക്കുക.</p>';
    return;
  }

  checkinCards.innerHTML = filtered.map(item => {
    const isPresent = item.attendance === 'Present';
    const isPaid = item.paymentStatus === 'Paid';
    const isFemale = item.sex === 'female';
    const regNum = Number(item.rowNumber) > 1 ? String(Number(item.rowNumber) - 1).padStart(3, '0') : '';
    const regId = regNum ? `MHB-${regNum}` : '';
    const sexLabel = isFemale ? 'സ്ത്രീ' : 'പുരുഷൻ';
    const receiverLabel = isPaid ? (item.receivedBy || 'RAMSHAD') : '';
    const isDirect = isDirectPay(item);
    const directReceiver = item.receivedBy === 'MUNAWWAR' ? 'MUNAWWAR' : 'SHAHANA';
    const payPill = isPaid
      ? `<span class="payment-pill paid">${isDirect ? `✓ Direct · ${escapeHtml(directReceiver)}` : '✓ Ramshad Online'}</span>`
      : '<span class="payment-pill pending">Not Paid · ₹1,200</span>';
    let actions = '';
    if (isPresent) {
      const bySuffix = item.markedBy ? ` · ${escapeHtml(item.markedBy)}` : '';
      actions = `<span class="checkin-present-pill">✓ Present${item.checkedInAt ? ` · ${escapeHtml(item.checkedInAt)}` : ''}${bySuffix}</span>`
        + `<button type="button" class="checkin-undo-btn" data-checkin-action="undo" data-key="${escapeHtml(item.rowKey)}" data-row="${Number(item.rowNumber) || 0}" data-name="${escapeHtml(item.name)}">Undo</button>`;
    } else if (isPaid) {
      actions = `<button type="button" class="checkin-go-btn" data-checkin-action="present" data-key="${escapeHtml(item.rowKey)}" data-row="${Number(item.rowNumber) || 0}" data-name="${escapeHtml(item.name)}">✓ Check-in</button>`;
    } else {
      actions = `<button type="button" class="checkin-pay-btn" data-checkin-action="payAndPresent" data-key="${escapeHtml(item.rowKey)}" data-row="${Number(item.rowNumber) || 0}" data-name="${escapeHtml(item.name)}">₹1,200 വാങ്ങി &amp; Check-in</button>`;
    }
    return `<article class="checkin-card${isPresent ? ' is-present' : !isPaid ? ' is-unpaid' : ''}${isFemale ? ' is-female' : ' is-male'}">
      <div class="checkin-info">
        <div class="checkin-title">
          ${regId ? `<span class="cp-badge">${escapeHtml(regId)}</span>` : ''}
          <strong>${escapeHtml(item.name)}</strong>
        </div>
        <div class="checkin-meta">${escapeHtml(sexLabel)} · ${escapeHtml(item.place || item.district || '')} · ${escapeHtml(item.phone || '')}</div>
        <div class="checkin-pills">${payPill}</div>
      </div>
      <div class="checkin-actions">${actions}</div>
    </article>`;
  }).join('');
}

checkinSearch?.addEventListener('input', () => renderCheckin(allDelegates));
checkinVenueFilter?.addEventListener('change', () => {
  document.querySelectorAll('#checkin-section-tabs .switcher-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.venue === (checkinVenueFilter.value || 'all'));
  });
  renderCheckin(allDelegates);
});
checkinFilter?.addEventListener('change', () => renderCheckin(allDelegates));
document.querySelector('#checkin-section-tabs')?.addEventListener('click', event => {
  const btn = event.target.closest('button[data-venue]');
  if (!btn || !checkinVenueFilter) return;
  checkinVenueFilter.value = btn.dataset.venue;
  document.querySelectorAll('#checkin-section-tabs .switcher-btn').forEach(b => {
    b.classList.toggle('active', b === btn);
  });
  renderCheckin(allDelegates);
});

checkinCards?.addEventListener('click', async event => {
  const btn = event.target.closest('button[data-checkin-action]');
  if (!btn) return;
  const token = sessionStorage.getItem(SESSION_KEY);
  const action = btn.dataset.checkinAction;
  const rowKey = btn.dataset.key;
  const rowNumber = btn.dataset.row;
  const name = btn.dataset.name || '';
  if (!token || !rowKey) return;
  const origText = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'സേവ് ചെയ്യുന്നു…';
  try {
    const isUndo = action === 'undo';
    const markPaid = action === 'payAndPresent';
    const receivedBy = checkinReceiver?.value || 'RAMSHAD';
    const result = await postAppsScript('updateAttendance', {
      sessionToken: token,
      rowKey,
      rowNumber,
      attendance: isUndo ? '' : 'Present',
      markPaid: markPaid ? 'true' : 'false',
      receivedBy,
      markedBy: receivedBy,
    });
    if (!result?.ok) throw new Error(result?.error || 'സേവ് ചെയ്യാൻ കഴിഞ്ഞില്ല.');
    if (result.stats) renderStats(result.stats);
    showCheckinStatus(isUndo ? `${name} — അറ്റൻഡൻസ് മാറ്റി.` : markPaid ? `${name} — ₹1,200 Paid (${receivedBy}) & Present ആയി!` : `${name} — Present (${receivedBy}) ആയി!`);
  } catch (err) {
    btn.disabled = false;
    btn.textContent = origText;
    showCheckinStatus(err.message || 'പിശക് സംഭവിച്ചു.', true);
  }
});

openSpotModalBtn?.addEventListener('click', () => {
  if (spotError) spotError.hidden = true;
  spotForm?.reset();
  const dist = document.querySelector('#spot-district');
  if (dist) dist.value = 'തൃശ്ശൂർ';
  if (typeof spotModal?.showModal === 'function') spotModal.showModal();
  else spotModal?.setAttribute('open', '');
  document.querySelector('#spot-name')?.focus();
});

closeSpotModalBtn?.addEventListener('click', () => {
  if (typeof spotModal?.close === 'function') spotModal.close();
  else spotModal?.removeAttribute('open');
});

spotForm?.addEventListener('submit', async event => {
  event.preventDefault();
  const token = sessionStorage.getItem(SESSION_KEY);
  if (!token) return;
  const name = document.querySelector('#spot-name')?.value.trim() || '';
  const sex = document.querySelector('#spot-sex')?.value || 'male';
  const phone = document.querySelector('#spot-phone')?.value.trim() || '';
  const place = document.querySelector('#spot-place')?.value.trim() || '';
  const district = document.querySelector('#spot-district')?.value.trim() || 'തൃശ്ശൂർ';
  const paid = Boolean(document.querySelector('#spot-paid')?.checked);
  const present = Boolean(document.querySelector('#spot-present')?.checked);
  const receivedBy = document.querySelector('#spot-receiver')?.value || checkinReceiver?.value || 'RAMSHAD';
  if (!name || !phone) return;
  if (spotError) spotError.hidden = true;
  if (spotSubmitBtn) { spotSubmitBtn.disabled = true; spotSubmitBtn.textContent = 'സേവ് ചെയ്യുന്നു…'; }
  try {
    const result = await postAppsScript('spotRegister', {
      sessionToken: token,
      name,
      sex,
      phone,
      whatsapp: phone,
      place,
      district,
      paid: paid ? 'true' : 'false',
      present: present ? 'true' : 'false',
      receivedBy,
    });
    if (!result?.ok) throw new Error(result?.error || 'സേവ് ചെയ്യാൻ കഴിഞ്ഞില്ല.');
    if (result.stats) renderStats(result.stats);
    if (typeof spotModal?.close === 'function') spotModal.close();
    else spotModal?.removeAttribute('open');
    showCheckinStatus(`${name} — സ്പോട്ട് അഡ്മിഷൻ സേവ് ചെയ്തു${present ? ' (Present)' : ''}!`);
  } catch (err) {
    if (spotError) { spotError.textContent = err.message || 'പിശക് സംഭവിച്ചു.'; spotError.hidden = false; }
  } finally {
    if (spotSubmitBtn) { spotSubmitBtn.disabled = false; spotSubmitBtn.textContent = 'സേവ് & Check-in'; }
  }
});

function getDuplicateKey(item) {
  const digits = String(item.phone || item.whatsapp || '').replace(/\D/g, '');
  if (digits.length >= 7) return `p:${digits.slice(-10)}`;
  const name = String(item.name || '').trim().toLowerCase().replace(/\s+/g, ' ');
  return name ? `n:${name}` : '';
}

duplicateAlert?.addEventListener('click', () => {
  if (!delegatePaymentFilter) return;
  delegatePaymentFilter.value = delegatePaymentFilter.value === 'duplicates' ? '' : 'duplicates';
  renderDelegates(allDelegates);
});

function renderDelegates(rows) {
  const target = document.querySelector('#delegate-cards');
  const query = String(delegateSearch?.value || '').trim().toLowerCase();
  const payFilter = delegatePaymentFilter?.value || '';
  const dupCounts = new Map();
  rows.forEach(item => {
    const key = getDuplicateKey(item);
    if (key) dupCounts.set(key, (dupCounts.get(key) || 0) + 1);
  });
  const duplicateRowsCount = rows.filter(item => {
    const key = getDuplicateKey(item);
    return key && (dupCounts.get(key) || 0) > 1;
  }).length;
  if (duplicateAlert) {
    if (duplicateRowsCount > 0) {
      const showingDups = payFilter === 'duplicates';
      duplicateAlert.textContent = showingDups
        ? `⚠ ${number.format(duplicateRowsCount)} ഡ്യൂപ്ലിക്കേറ്റ് എൻട്രികൾ കാണിക്കുന്നു · എല്ലാം കാണാൻ ക്ലിക്ക് ചെയ്യുക`
        : `⚠ ${number.format(duplicateRowsCount)} ഡ്യൂപ്ലിക്കേറ്റ് എൻട്രികൾ കണ്ടെത്തി · കാണാൻ ക്ലിക്ക് ചെയ്യുക`;
      duplicateAlert.hidden = false;
    } else {
      duplicateAlert.hidden = true;
    }
  }
  const filtered = rows.filter(item => {
    const isPaid = item.paymentStatus === 'Paid';
    const dupKey = getDuplicateKey(item);
    const isDup = dupKey && (dupCounts.get(dupKey) || 0) > 1;
    if (payFilter === 'paid' && !isPaid) return false;
    if (payFilter === 'notPaid' && isPaid) return false;
    if (payFilter === 'duplicates' && !isDup) return false;
    if (query && ![item.name, item.place, item.district, item.phone, item.whatsapp]
      .some(field => String(field || '').toLowerCase().includes(query))) return false;
    return true;
  });
  if (!filtered.length) {
    target.innerHTML = '<p class="stat-detail">രജിസ്ട്രേഷൻ വിവരങ്ങൾ ലഭ്യമല്ല.</p>';
    return;
  }
  target.innerHTML = filtered.map(item => {
    const isFemale = item.sex === 'female';
    const isMale = item.sex === 'male';
    const sexClass = isFemale ? 'is-female' : isMale ? 'is-male' : '';
    const dupKey = getDuplicateKey(item);
    const dupCount = dupKey ? (dupCounts.get(dupKey) || 0) : 0;
    const isDup = dupCount > 1;
    const dupBadge = isDup ? `<span class="duplicate-pill" title="ഡബിൾ എൻട്രി">⚠ Duplicate ×${number.format(dupCount)}</span>` : '';
    const sexLabel = isFemale ? 'സ്ത്രീ' : isMale ? 'പുരുഷൻ' : '-';
    const genderBadgeIcon = isFemale ? `<span class="gender-symbol female" title="സ്ത്രീ">${ICONS.female}</span>` : isMale ? `<span class="gender-symbol male" title="പുരുഷൻ">${ICONS.male}</span>` : '';
    const telHref = sanitizeTel(item.phone);
    const waDigits = sanitizeWhatsapp(item.whatsapp || item.phone);
    const regNum = Number(item.rowNumber) > 1 ? String(Number(item.rowNumber) - 1).padStart(3, '0') : '';
    const regId = regNum ? `MHB-${regNum}` : (item.rowKey || '-');
    const venueLabel = isFemale ? 'ലേഡീസ്' : 'ജെൻസ്';
    const venueAddress = isFemale
      ? 'JMA Conference Hall, Near Salafi Masjid, Poothole, Thrissur'
      : 'Ambilikala Arcade, Kottappuram Bridge, M. G. Road, Thrissur';
    const venueMapLink = isFemale
      ? 'https://www.google.com/maps/dir/?api=1&destination=JMA+Conference+Hall,+Near+Salafi+Masjid,+Poothole,+Thrissur'
      : 'https://www.google.com/maps/dir/?api=1&destination=Ambilikala+Arcade,+Kottappuram+Bridge,+M.+G.+Road,+Thrissur';
    const delegateWaMsg = `അസ്സലാമു അലൈക്കും,\nപ്രിയപ്പെട്ട ${item.name || ''},\n\nവിസ്ഡം യൂത്ത് തൃശ്ശൂർ ജില്ലാ കമ്മിറ്റി സംഘടിപ്പിക്കുന്ന *മഹബ്ബ — Pre-Marital Workshop*-ലേക്കുള്ള താങ്കളുടെ രജിസ്ട്രേഷൻ വിജയകരമായി ലഭിച്ചിരിക്കുന്നു.\n\n📋 *രജിസ്ട്രേഷൻ വിവരങ്ങൾ:*\n• *രജിസ്ട്രേഷൻ ഐഡി:* ${regId}\n• *പേര്:* ${item.name || ''}\n• *സ്ഥലം:* ${item.place || ''}\n• *ഫോൺ നമ്പർ:* ${item.phone || ''}\n\n📅 *തീയതി:* 2026 ഡിസംബർ 27 (ഞായർ)\n⏰ *സമയം:* രാവിലെ 9:00 – വൈകിട്ട് 4:30\n📍 *വേദി (${venueLabel}):* ${venueAddress}\n🗺️ *ലൊക്കേഷൻ ലിങ്ക്:* ${venueMapLink}\n\nപ്രോഗ്രാമുമായി ബന്ധപ്പെട്ട കൂടുതൽ വിവരങ്ങൾക്കും അറിയിപ്പുകൾക്കുമായി താഴെ കാണുന്ന *WhatsApp കമ്മ്യൂണിറ്റിയിൽ* ഉടൻ തന്നെ ജോയിൻ ചെയ്യുക:\n🔗 https://chat.whatsapp.com/GmMNOJZ5S2bLkaEJcdiHM7\n\nസസ്നേഹം,\n*വിസ്ഡം യൂത്ത് തൃശ്ശൂർ ജില്ലാ കമ്മിറ്റി*`;
    const callButton = telHref
      ? `<a class="delegate-action call-action" href="tel:${escapeHtml(telHref)}">${ICONS.phone}<span>${escapeHtml(item.phone)}</span></a>`
      : '';
    const waButton = waDigits
      ? `<a class="delegate-action whatsapp-action" href="https://wa.me/${escapeHtml(waDigits)}?text=${encodeURIComponent(delegateWaMsg)}" target="_blank" rel="noopener noreferrer">${ICONS.whatsapp}<span>WhatsApp</span></a>`
      : '';
    const paymentStatus = item.paymentStatus === 'Paid' ? 'Paid' : item.paymentStatus === 'UTR Submitted' ? 'UTR Submitted' : 'Pending';
    const paymentClass = paymentStatus === 'Paid' ? 'paid' : paymentStatus === 'UTR Submitted' ? 'utr' : 'pending';
    const paymentLabel = paymentStatus === 'Paid' ? '✓ Paid' : paymentStatus === 'UTR Submitted' ? 'Not Paid (UTR)' : 'Not Paid';
    const nextPaymentStatus = paymentStatus === 'Paid' ? 'Pending' : 'Paid';
    const paymentButton = item.rowKey
      ? `<button type="button" class="delegate-action ${paymentStatus === 'Paid' ? 'pending-toggle-action' : 'paid-toggle-action'}" data-action="updatePaymentStatus" data-payment="${nextPaymentStatus}" data-key="${escapeHtml(item.rowKey)}" data-row="${Number(item.rowNumber) || 0}" data-name="${escapeHtml(item.name)}">${paymentStatus === 'Paid' ? ICONS.undo : ICONS.check}<span>${paymentStatus === 'Paid' ? 'Set Not Paid' : 'Mark Paid'}</span></button>`
      : '';
    const deleteButton = item.rowKey
      ? `<button type="button" class="delegate-action delete-action" data-action="deleteDelegate" data-key="${escapeHtml(item.rowKey)}" data-row="${Number(item.rowNumber) || 0}" data-name="${escapeHtml(item.name)}">${ICONS.trash}<span>ഡിലീറ്റ്</span></button>`
      : '';
    const utrLine = item.paymentUtr ? `<span class="meta-chip utr-chip">${ICONS.utr}<span>UTR: <code>${escapeHtml(item.paymentUtr)}</code></span></span>` : '';
    return `<article class="delegate-card ${sexClass}${isDup ? ' is-duplicate' : ''}">
      <div class="delegate-card-top">
        <div class="delegate-identity">
          <strong class="delegate-name">${escapeHtml(item.name)}</strong>${genderBadgeIcon}
        </div>
        <div class="delegate-badges">
          ${dupBadge}
          <span class="payment-pill ${paymentClass}">${paymentLabel}</span>
          <span class="delegate-badge">${sexLabel} · ${number.format(item.age || 0)} വയസ്സ്</span>
        </div>
      </div>
      <div class="delegate-meta-row">
        <span class="meta-chip location-chip">${ICONS.pin}<span>${escapeHtml(item.district)} · ${escapeHtml(item.place)}</span></span>
        <span class="meta-chip dob-chip">${ICONS.calendar}<span>${escapeHtml(formatDob(item.dob))}</span></span>
        <span class="meta-chip time-chip">${ICONS.clock}<span>${escapeHtml(item.submittedAt || '')}</span></span>
        ${utrLine}
      </div>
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
    const isFemale = item.sex === 'female';
    const isMale = item.sex === 'male';
    const sexClass = isFemale ? 'is-female' : isMale ? 'is-male' : '';
    const sexLabel = isFemale ? 'സ്ത്രീ' : isMale ? 'പുരുഷൻ' : '-';
    const genderBadgeIcon = isFemale ? `<span class="gender-symbol female" title="സ്ത്രീ">${ICONS.female}</span>` : isMale ? `<span class="gender-symbol male" title="പുരുഷൻ">${ICONS.male}</span>` : '';
    return `<article class="delegate-card trash-card ${sexClass}">
      <div class="delegate-card-top">
        <div class="delegate-identity">
          <strong class="delegate-name">${escapeHtml(item.name)}</strong>${genderBadgeIcon}
        </div>
        <span class="delegate-badge">${sexLabel} · ${number.format(item.age || 0)} വയസ്സ്</span>
      </div>
      <div class="delegate-meta-row">
        <span class="meta-chip location-chip">${ICONS.pin}<span>${escapeHtml(item.district)} · ${escapeHtml(item.place)}</span></span>
        <span class="meta-chip dob-chip">${ICONS.calendar}<span>${escapeHtml(formatDob(item.dob))}</span></span>
        <span class="meta-chip">${ICONS.phone}<span>${escapeHtml(item.phone)}</span></span>
        <span class="meta-chip time-chip">${ICONS.clock}<span>ഡിലീറ്റ്: ${escapeHtml(item.deletedAt || '-')}</span></span>
      </div>
      <div class="delegate-actions">
        <button type="button" class="delegate-action restore-action" data-action="restoreDelegate" data-key="${escapeHtml(item.rowKey)}" data-row="${Number(item.rowNumber) || 0}" data-name="${escapeHtml(item.name)}">${ICONS.undo}<span>തിരിച്ചെടുക്കുക</span></button>
        <button type="button" class="delegate-action purge-action" data-action="purgeDelegate" data-key="${escapeHtml(item.rowKey)}" data-row="${Number(item.rowNumber) || 0}" data-name="${escapeHtml(item.name)}">${ICONS.trash}<span>സ്ഥിരമായി ഡിലീറ്റ്</span></button>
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
delegatePaymentFilter?.addEventListener('change', () => renderDelegates(allDelegates));

function getCampaignTemplate() {
  return String(campaignTemplateInput?.value || '').trim();
}

function buildCampaignMessage(name) {
  const tpl = getCampaignTemplate();
  if (!tpl) return '';
  const displayName = String(name || '').trim();
  if (/\{name\}/i.test(tpl)) return tpl.replace(/\{name\}/gi, displayName);
  return displayName ? `${displayName},\n\n${tpl}` : tpl;
}

function syncCampaignFilters() {
  if (!campaignZoneFilter || !campaignUnitFilter) return;
  const activeList = getActiveCampaignList();
  const prevZone = campaignZoneFilter.value;
  const prevUnit = campaignUnitFilter.value;
  const zones = [...new Set(activeList.map(c => c.zone || 'Other'))].sort((a, b) => a.localeCompare(b));
  campaignZoneFilter.innerHTML = `<option value="">എല്ലാ സോണുകളും (${zones.length})</option>` +
    zones.map(z => `<option value="${escapeHtml(z)}">${escapeHtml(z)}</option>`).join('');
  campaignZoneFilter.value = zones.includes(prevZone) ? prevZone : '';

  const activeZone = campaignZoneFilter.value;
  const units = [...new Set(activeList.filter(c => !activeZone || c.zone === activeZone).map(c => c.unit || 'General'))].sort((a, b) => a.localeCompare(b));
  campaignUnitFilter.innerHTML = `<option value="">എല്ലാ യൂണിറ്റുകളും (${units.length})</option>` +
    units.map(u => `<option value="${escapeHtml(u)}">${escapeHtml(u)}</option>`).join('');
  campaignUnitFilter.value = units.includes(prevUnit) ? prevUnit : '';
  if (clearCampaignBtn) clearCampaignBtn.hidden = activeList.length === 0;
}

function parseIdRange(value) {
  const nums = (String(value || '').match(/\d+/g) || []).map(Number).filter(n => n > 0);
  if (!nums.length) return { from: 0, to: 0 };
  if (nums.length === 1) return { from: nums[0], to: nums[0] };
  return { from: Math.min(nums[0], nums[1]), to: Math.max(nums[0], nums[1]) };
}

function formatCampaignWhatsapp(phone) {
  let digits = String(phone || '').replace(/\D/g, '');
  if (!digits || digits.length < 7) return '';
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (/^(971|974|966|973|965|968|91)\d{7,11}$/.test(digits)) return digits;
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 9 && digits.startsWith('5')) return `971${digits}`;
  return `91${digits}`;
}

function formatPhoneWithCode(phone) {
  const wa = formatCampaignWhatsapp(phone);
  return wa ? `+${wa}` : String(phone || '').trim();
}

function renderCampaign() {
  if (!campaignGroups || !campaignSummary) return;
  const activeList = getActiveCampaignList();
  const isWomenView = getActiveDatasetKey() === 'women';
  const total = activeList.length;
  const waSentCount = activeList.filter(c => c.whatsappSent).length;
  const callMadeCount = activeList.filter(c => c.callMade).length;
  const zoneCount = new Set(activeList.map(c => c.zone)).size;
  campaignSummary.innerHTML = [
    card(isWomenView ? 'ആകെ (Women)' : 'ആകെ കോൺടാക്റ്റുകൾ', total, `${zoneCount} സോണുകൾ`),
    card('WhatsApp അയച്ചത്', waSentCount, `${total ? Math.round(waSentCount * 100 / total) : 0}%`),
    card('Call ചെയ്തത്', callMadeCount, `${total ? Math.round(callMadeCount * 100 / total) : 0}%`),
  ].join('');

  const zoneVal = campaignZoneFilter?.value || '';
  const unitVal = campaignUnitFilter?.value || '';
  const statusVal = campaignStatusFilter?.value || '';
  const query = String(campaignSearch?.value || '').trim().toLowerCase();
  const { from: fromNum, to: toNum } = parseIdRange(campaignIdRange?.value);

  const filtered = activeList.filter((c, idx) => {
    const idPrefix = isWomenView ? 'WM' : 'CP';
    const cpNum = Number(c.cpNum) || (idx + 1);
    const cpId = c.cpId || `${idPrefix}${String(cpNum).padStart(3, '0')}`;
    if (fromNum > 0 && cpNum < fromNum) return false;
    if (toNum > 0 && cpNum > toNum) return false;
    if (zoneVal && c.zone !== zoneVal) return false;
    if (unitVal && c.unit !== unitVal) return false;
    if (statusVal === 'waPending' && c.whatsappSent) return false;
    if (statusVal === 'waSent' && !c.whatsappSent) return false;
    if (statusVal === 'callPending' && c.callMade) return false;
    if (statusVal === 'callMade' && !c.callMade) return false;
    if (query && ![cpId, c.name, c.phone, c.whatsapp, c.zone, c.unit, c.designation].some(v => String(v || '').toLowerCase().includes(query))) return false;
    return true;
  });

  if (!filtered.length) {
    if (campaignPagination) campaignPagination.hidden = true;
    campaignGroups.innerHTML = total
      ? '<p class="stat-detail">തിരഞ്ഞെടുത്ത ഫിൽറ്ററിൽ കോൺടാക്റ്റുകളൊന്നും ഇല്ല.</p>'
      : '<p class="stat-detail">CSV ഫയൽ അപ്‌ലോഡ് ചെയ്യുമ്പോൾ Zone & Unit ക്രമത്തിൽ കോൺടാക്റ്റുകൾ ഇവിടെ കാണാം.</p>';
    return;
  }

  const perPage = Number(campaignPageSize?.value || 20);
  const totalPages = perPage > 0 ? Math.max(1, Math.ceil(filtered.length / perPage)) : 1;
  if (campaignPage > totalPages) campaignPage = totalPages;
  if (campaignPage < 1) campaignPage = 1;
  const startIdx = perPage > 0 ? (campaignPage - 1) * perPage : 0;
  const pageItems = perPage > 0 ? filtered.slice(startIdx, startIdx + perPage) : filtered;
  renderCampaignPagination(filtered.length, startIdx, pageItems.length, totalPages);

  const byZone = new Map();
  pageItems.forEach(item => {
    const z = item.zone || 'Other';
    const u = item.unit || 'General';
    if (!byZone.has(z)) byZone.set(z, new Map());
    const unitMap = byZone.get(z);
    if (!unitMap.has(u)) unitMap.set(u, []);
    unitMap.get(u).push(item);
  });

  campaignGroups.innerHTML = [...byZone.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([zoneName, unitMap]) => {
    const zoneTotal = [...unitMap.values()].reduce((sum, list) => sum + list.length, 0);
    const unitsHtml = [...unitMap.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([unitName, members]) => {
      const membersHtml = members.map(m => {
        const waDigits = formatCampaignWhatsapp(m.whatsapp || m.phone);
        const callDigits = formatCampaignWhatsapp(m.phone);
        const displayPhone = callDigits ? `+${callDigits}` : m.phone;
        const telHref = callDigits ? `+${callDigits}` : sanitizeTel(m.phone);
        const msg = buildCampaignMessage(m.name);
        const waHref = waDigits ? (msg ? `https://wa.me/${escapeHtml(waDigits)}?text=${encodeURIComponent(msg)}` : `https://wa.me/${escapeHtml(waDigits)}`) : '';
        const callBtn = telHref ? `<a class="delegate-action ${m.callMade ? 'campaign-done-call' : 'call-action'}" href="tel:${escapeHtml(telHref)}" data-auto-field="callMade" data-id="${escapeHtml(m.contactId)}" data-row="${Number(m.rowNumber) || 0}">${ICONS.phone}<span>${m.callMade ? `✓ Called · ${escapeHtml(displayPhone)}` : escapeHtml(displayPhone)}</span></a>` : '';
        const waBtn = waHref ? `<a class="delegate-action ${m.whatsappSent ? 'campaign-done-wa' : 'whatsapp-action'}" href="${waHref}" target="_blank" rel="noopener noreferrer" data-auto-field="whatsappSent" data-id="${escapeHtml(m.contactId)}" data-row="${Number(m.rowNumber) || 0}">${ICONS.whatsapp}<span>${m.whatsappSent ? '✓ WhatsApp Sent' : 'WhatsApp'}</span></a>` : '';
        const statusPills = [
          m.whatsappSent ? `<button type="button" class="status-reset-pill wa" title="അൺമാർക്ക് ചെയ്യാൻ ക്ലിക്ക് ചെയ്യുക" data-campaign-field="whatsappSent" data-value="No" data-id="${escapeHtml(m.contactId)}" data-row="${Number(m.rowNumber) || 0}">✓ WA ✕</button>` : '',
          m.callMade ? `<button type="button" class="status-reset-pill call" title="അൺമാർക്ക് ചെയ്യാൻ ക്ലിക്ക് ചെയ്യുക" data-campaign-field="callMade" data-value="No" data-id="${escapeHtml(m.contactId)}" data-row="${Number(m.rowNumber) || 0}">✓ Call ✕</button>` : '',
        ].filter(Boolean).join('');
        const desigLine = m.designation ? `<p class="campaign-designation">${escapeHtml(m.designation)}</p>` : '';
        const idPrefix = isWomenView ? 'WM' : 'CP';
        const cpLabel = m.cpId || `${idPrefix}${String(m.cpNum || m.rowNumber - 1).padStart(3, '0')}`;
        return `<article class="delegate-card campaign-card${m.whatsappSent && m.callMade ? ' is-done' : ''}">
          <div class="delegate-card-top">
            <div class="delegate-identity">
              <span class="campaign-id-pill">${escapeHtml(cpLabel)}</span>
              <strong class="delegate-name">${escapeHtml(m.name || 'Unnamed')}</strong>
            </div>
            <div class="delegate-badges">${statusPills}<span class="delegate-badge">${escapeHtml(m.unit)}</span></div>
          </div>
          ${desigLine}
          <div class="delegate-actions">${callBtn}${waBtn}</div>
        </article>`;
      }).join('');
      return `<div class="unit-group">
        <div class="unit-header"><strong>${escapeHtml(unitName)}</strong><span>${number.format(members.length)} പേർ</span></div>
        <div class="delegate-grid">${membersHtml}</div>
      </div>`;
    }).join('');
    return `<section class="zone-group">
      <div class="zone-header"><h3>${escapeHtml(zoneName)}</h3><span>${number.format(zoneTotal)} പേർ · ${number.format(unitMap.size)} യൂണിറ്റുകൾ</span></div>
      ${unitsHtml}
    </section>`;
  }).join('');
}

function parseCsvText(text) {
  const clean = String(text || '').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"' && clean[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') inQuotes = false;
      else cell += ch;
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && clean[i + 1] === '\n') i++;
      row.push(cell.trim());
      if (row.some(v => v !== '')) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  row.push(cell.trim());
  if (row.some(v => v !== '')) rows.push(row);
  if (rows.length < 2) return [];
  const headers = rows[0].map(h => h.toLowerCase().replace(/[\s_-]+/g, ''));
  const findCol = candidates => {
    for (const c of candidates) {
      const exact = headers.findIndex(h => h === c);
      if (exact >= 0) return exact;
    }
    return headers.findIndex(h => candidates.some(c => h.includes(c)));
  };
  const nameIdx = findCol(['name', 'fullname', 'member', 'delegate', 'പേര്']);
  const phoneIdx = findCol(['phone', 'mobile', 'phonenumber', 'mobilenumber', 'contact', 'number', 'ഫോൺ']);
  const waIdx = findCol(['whatsapp', 'whatsappnumber', 'wa']);
  const zoneIdx = findCol(['zone', 'mandalam', 'area', 'സോൺ', 'മേഖല']);
  const unitIdx = findCol(['unit', 'branch', 'place', 'യൂണിറ്റ്']);
  const wingIdx = findCol(['wing']);
  const desigIdx = findCol(['completedesignation', 'designation']);
  const desigPartIdxs = headers
    .map((h, i) => (/^designation\d+$/.test(h) ? i : -1))
    .filter(i => i >= 0);
  const onlyWomen = getActiveDatasetKey() === 'women';
  return rows.slice(1).filter(cols => {
    if (!onlyWomen || wingIdx < 0) return true;
    return String(cols[wingIdx] || '').trim().toLowerCase() === 'women';
  }).map(cols => {
    const name = nameIdx >= 0 ? cols[nameIdx] || '' : cols[0] || '';
    const phone = phoneIdx >= 0 ? cols[phoneIdx] || '' : cols[1] || '';
    const whatsapp = waIdx >= 0 ? cols[waIdx] || '' : phone;
    const zone = zoneIdx >= 0 ? cols[zoneIdx] || '' : 'Other';
    const unit = unitIdx >= 0 ? cols[unitIdx] || '' : 'General';
    let designation = '';
    if (desigPartIdxs.length && (desigIdx < 0 || headers[desigIdx] === 'designationcount')) {
      designation = desigPartIdxs.map(i => String(cols[i] || '').trim()).filter(Boolean).join(' · ');
    } else if (desigIdx >= 0 && headers[desigIdx] !== 'designationcount') {
      designation = cols[desigIdx] || '';
    }
    return { name, phone, whatsapp, zone, unit, designation };
  }).filter(item => item.name || item.phone);
}

campaignTemplateInput?.addEventListener('input', () => {
  campaignTemplateInput.dataset.dirty = '1';
  localStorage.setItem('mahabba-campaign-template', campaignTemplateInput.value);
  renderCampaign();
});

saveCampaignTemplateBtn?.addEventListener('click', async () => {
  const token = sessionStorage.getItem(SESSION_KEY);
  const template = getCampaignTemplate();
  localStorage.setItem('mahabba-campaign-template', template);
  if (!token) return;
  saveCampaignTemplateBtn.disabled = true;
  campaignStatusText.textContent = 'സേവ് ചെയ്യുന്നു…';
  try {
    const result = await postAppsScript('saveCampaignTemplate', { sessionToken: token, template, dataset: getActiveDatasetKey() });
    if (!result?.ok) throw new Error(result?.error || 'സേവ് ചെയ്യാൻ കഴിഞ്ഞില്ല.');
    delete campaignTemplateInput.dataset.dirty;
    campaignStatusText.textContent = 'ടെംപ്ലേറ്റ് സേവ് ചെയ്തു!';
  } catch (err) {
    campaignStatusText.textContent = err.message || 'പിശക് സംഭവിച്ചു.';
  } finally {
    saveCampaignTemplateBtn.disabled = false;
  }
});

campaignCsvInput?.addEventListener('change', async () => {
  const file = campaignCsvInput.files?.[0];
  campaignCsvInput.value = '';
  if (!file) return;
  const token = sessionStorage.getItem(SESSION_KEY);
  if (!token) return;
  campaignStatusText.textContent = 'CSV വായിക്കുന്നു…';
  try {
    const text = await file.text();
    const parsed = parseCsvText(text);
    if (!parsed.length) throw new Error('CSV-ൽ ശരിയായ വിവരങ്ങളില്ല.');
    const replaceExisting = getActiveCampaignList().length > 0 && window.confirm(`നിലവിൽ ${getActiveCampaignList().length} കോൺടാക്റ്റുകൾ ഉണ്ട്. പുതിയ CSV കൊണ്ട് പഴയവ മാറ്റണോ? (Cancel അമർത്തിയാൽ കൂടെ ചേർക്കും)`);
    campaignStatusText.textContent = `${parsed.length} കോൺടാക്റ്റുകൾ അപ്‌ലോഡ് ചെയ്യുന്നു…`;
    const result = await postAppsScript('importCampaign', {
      sessionToken: token,
      rowsJson: JSON.stringify(parsed),
      replaceExisting: replaceExisting ? 'true' : 'false',
      dataset: getActiveDatasetKey(),
    });
    if (!result?.ok) throw new Error(result?.error || 'അപ്‌ലോഡ് പരാജയപ്പെട്ടു.');
    if (result.stats) renderStats(result.stats);
    campaignStatusText.textContent = `${result.importedCount || parsed.length} കോൺടാക്റ്റുകൾ ചേർത്തു!`;
  } catch (err) {
    campaignStatusText.textContent = err.message || 'CSV അപ്‌ലോഡ് ചെയ്യാൻ കഴിഞ്ഞില്ല.';
  }
});

clearCampaignBtn?.addEventListener('click', async () => {
  const token = sessionStorage.getItem(SESSION_KEY);
  if (!token || !window.confirm('ക്യാമ്പെയ്നിലെ എല്ലാ കോൺടാക്റ്റുകളും നീക്കം ചെയ്യണോ?')) return;
  clearCampaignBtn.disabled = true;
  try {
    const result = await postAppsScript('clearCampaign', { sessionToken: token, dataset: getActiveDatasetKey() });
    if (!result?.ok) throw new Error(result?.error || 'നീക്കം ചെയ്യാൻ കഴിഞ്ഞില്ല.');
    if (result.stats) renderStats(result.stats);
    campaignStatusText.textContent = 'ക്യാമ്പെയ്ൻ ഡാറ്റ ക്ലിയർ ചെയ്തു.';
  } catch (err) {
    campaignStatusText.textContent = err.message || 'പിശക് സംഭവിച്ചു.';
  } finally {
    clearCampaignBtn.disabled = false;
  }
});

function renderCampaignPagination(totalFiltered, startIdx, shownCount, totalPages) {
  if (!campaignPagination) return;
  if (totalPages <= 1) {
    campaignPagination.hidden = true;
    campaignPagination.innerHTML = '';
    return;
  }
  const endNum = startIdx + shownCount;
  const pages = [];
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || (p >= campaignPage - 2 && p <= campaignPage + 2)) {
      pages.push(p);
    } else if (pages[pages.length - 1] !== '...') {
      pages.push('...');
    }
  }
  const pageButtons = pages.map(p => p === '...'
    ? '<span class="page-ellipsis">…</span>'
    : `<button type="button" class="page-btn${p === campaignPage ? ' active' : ''}" data-page="${p}"${p === campaignPage ? ' aria-current="page"' : ''}>${p}</button>`
  ).join('');
  campaignPagination.hidden = false;
  campaignPagination.innerHTML = `<span class="page-info">${startIdx + 1}–${endNum} / ${totalFiltered}</span>
    <div class="page-buttons">
      <button type="button" class="page-btn" data-page="${campaignPage - 1}"${campaignPage <= 1 ? ' disabled' : ''}>←</button>
      ${pageButtons}
      <button type="button" class="page-btn" data-page="${campaignPage + 1}"${campaignPage >= totalPages ? ' disabled' : ''}>→</button>
    </div>`;
}

campaignPagination?.addEventListener('click', event => {
  const btn = event.target.closest('button[data-page]');
  if (!btn || btn.disabled) return;
  campaignPage = Number(btn.dataset.page) || 1;
  renderCampaign();
  campaignGroups?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

campaignZoneFilter?.addEventListener('change', () => { campaignPage = 1; syncCampaignFilters(); renderCampaign(); });
campaignUnitFilter?.addEventListener('change', () => { campaignPage = 1; renderCampaign(); });
campaignStatusFilter?.addEventListener('change', () => { campaignPage = 1; renderCampaign(); });
campaignSearch?.addEventListener('input', () => { campaignPage = 1; renderCampaign(); });
campaignIdRange?.addEventListener('input', () => { campaignPage = 1; renderCampaign(); });
clearCampaignFiltersBtn?.addEventListener('click', () => {
  if (campaignZoneFilter) campaignZoneFilter.value = '';
  syncCampaignFilters();
  if (campaignUnitFilter) campaignUnitFilter.value = '';
  if (campaignStatusFilter) campaignStatusFilter.value = '';
  if (campaignSearch) campaignSearch.value = '';
  if (campaignIdRange) campaignIdRange.value = '';
  campaignPage = 1;
  renderCampaign();
});
campaignPageSize?.addEventListener('change', () => { campaignPage = 1; renderCampaign(); });
switcherBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    adminCampaignDataset = btn.dataset.dataset === 'women' ? 'women' : 'org';
    switcherBtns.forEach(b => b.classList.toggle('active', b === btn));
    campaignPage = 1;
    if (campaignTemplateInput) {
      delete campaignTemplateInput.dataset.dirty;
      campaignTemplateInput.value = adminCampaignDataset === 'women' ? womenCampaignTemplate : orgCampaignTemplate;
    }
    applyScopeUi(currentScope);
    syncCampaignFilters();
    renderCampaign();
  });
});

campaignGroups?.addEventListener('click', async event => {
  const autoLink = event.target.closest('a[data-auto-field]');
  if (autoLink) {
    const token = sessionStorage.getItem(SESSION_KEY);
    const contactId = autoLink.dataset.id;
    const rowNumber = autoLink.dataset.row;
    const field = autoLink.dataset.autoField;
    const contact = getActiveCampaignList().find(c => c.contactId === contactId);
    if (!token || !contactId || !field || (contact && contact[field])) return;
    if (contact) contact[field] = true;
    autoLink.classList.remove('call-action', 'whatsapp-action');
    autoLink.classList.add(field === 'callMade' ? 'campaign-done-call' : 'campaign-done-wa');
    const labelSpan = autoLink.querySelector('span');
    if (labelSpan) {
      labelSpan.textContent = field === 'callMade' ? `✓ Called · ${contact?.phone || ''}` : '✓ WhatsApp Sent';
    }
    postAppsScript('updateCampaignStatus', { sessionToken: token, contactId, rowNumber, field, value: 'Yes', dataset: getActiveDatasetKey() })
      .then(result => {
        if (result?.ok && result.stats) renderStats(result.stats);
      })
      .catch(() => {});
    return;
  }

  const button = event.target.closest('button[data-campaign-field]');
  if (!button) return;
  const token = sessionStorage.getItem(SESSION_KEY);
  if (!token) return;
  const contactId = button.dataset.id;
  const rowNumber = button.dataset.row;
  const field = button.dataset.campaignField;
  const value = button.dataset.value;
  button.disabled = true;
  try {
    const result = await postAppsScript('updateCampaignStatus', { sessionToken: token, contactId, rowNumber, field, value, dataset: getActiveDatasetKey() });
    if (!result?.ok) {
      if (result?.code === 'UNAUTHORIZED') { sessionStorage.removeItem(SESSION_KEY); showLogin('സെഷൻ അവസാനിച്ചു. വീണ്ടും ലോഗിൻ ചെയ്യുക.'); return; }
      throw new Error(result?.error || 'അപ്‌ഡേറ്റ് ചെയ്യാൻ കഴിഞ്ഞില്ല.');
    }
    if (result.stats) renderStats(result.stats);
  } catch (err) {
    dashboardError.textContent = err.message || 'അപ്‌ഡേറ്റ് ചെയ്യാൻ കഴിഞ്ഞില്ല.';
    dashboardError.hidden = false;
    button.disabled = false;
  }
});

function syncScopedUserSelects() {
  if (!scopedZoneSelect || !scopedUnitSelect) return;
  const prevZone = scopedZoneSelect.value;
  const prevUnit = scopedUnitSelect.value;
  const zones = [...new Set(allCampaign.map(c => c.zone || 'Other'))].sort((a, b) => a.localeCompare(b));
  scopedZoneSelect.innerHTML = '<option value="">സോൺ തിരഞ്ഞെടുക്കുക</option>' +
    zones.map(z => `<option value="${escapeHtml(z)}">${escapeHtml(z)}</option>`).join('');
  scopedZoneSelect.value = zones.includes(prevZone) ? prevZone : '';
  const activeZone = scopedZoneSelect.value;
  const units = [...new Set(allCampaign.filter(c => !activeZone || c.zone === activeZone).map(c => c.unit || 'General'))].sort((a, b) => a.localeCompare(b));
  scopedUnitSelect.innerHTML = '<option value="">യൂണിറ്റ് തിരഞ്ഞെടുക്കുക</option>' +
    units.map(u => `<option value="${escapeHtml(u)}">${escapeHtml(u)}</option>`).join('');
  scopedUnitSelect.value = units.includes(prevUnit) ? prevUnit : '';
  const isCampaignRole = scopedRoleSelect?.value === 'campaign' || scopedRoleSelect?.value === 'women';
  const isUnitRole = scopedRoleSelect?.value === 'unit';
  scopedZoneSelect.hidden = isCampaignRole;
  scopedZoneSelect.required = !isCampaignRole;
  scopedUnitSelect.hidden = !isUnitRole;
  scopedUnitSelect.required = isUnitRole;
}

function renderScopedUsers() {
  if (!scopedUsersList) return;
  if (!allScopedUsers.length) {
    scopedUsersList.innerHTML = '<p class="stat-detail">ഇതുവരെ Campaign/Zone/Unit ലോഗിനുകൾ സൃഷ്ടിച്ചിട്ടില്ല.</p>';
    return;
  }
  scopedUsersList.innerHTML = allScopedUsers.map(u => {
    const scopeLabel = u.role === 'women' ? 'Women Campaign Only (WM001…)' : u.role === 'campaign' ? 'Campaign Only · All Contacts' : u.role === 'zone' ? `Zone · ${u.zone}` : `${u.zone} · ${u.unit}`;
    return `<div class="scoped-user-row">
      <div><strong>${escapeHtml(u.username)}</strong><span>${escapeHtml(scopeLabel)}</span></div>
      <button type="button" class="delegate-action purge-action" data-remove-user="${escapeHtml(u.username)}">✕ നീക്കം</button>
    </div>`;
  }).join('');
}

function renderGeneratedCredentials(rows) {
  lastGeneratedLogins = Array.isArray(rows) ? rows : [];
  if (!generatedCredentialsBox || !downloadGeneratedCsvBtn) return;
  if (!lastGeneratedLogins.length) {
    generatedCredentialsBox.hidden = true;
    downloadGeneratedCsvBtn.hidden = true;
    return;
  }
  downloadGeneratedCsvBtn.hidden = false;
  generatedCredentialsBox.hidden = false;
  generatedCredentialsBox.innerHTML = `<p class="generated-note">ഈ പാസ്‌വേഡുകൾ ഇപ്പോൾ മാത്രം കാണാൻ സാധിക്കും — <strong>CSV ഡൗൺലോഡ്</strong> ചെയ്ത് സൂക്ഷിക്കുക:</p>
    <div class="generated-table-wrap"><table class="generated-table"><thead><tr><th>Role</th><th>Zone</th><th>Unit</th><th>Username</th><th>Password</th></tr></thead><tbody>` +
    lastGeneratedLogins.map(r => `<tr><td>${escapeHtml(r.role)}</td><td>${escapeHtml(r.zone)}</td><td>${escapeHtml(r.unit || '-')}</td><td><code>${escapeHtml(r.username)}</code></td><td><code>${escapeHtml(r.password)}</code></td></tr>`).join('') +
    '</tbody></table></div>';
}

scopedRoleSelect?.addEventListener('change', syncScopedUserSelects);
scopedZoneSelect?.addEventListener('change', () => {
  syncScopedUserSelects();
  if (scopedRoleSelect?.value === 'zone' && scopedZoneSelect.value && !scopedUsernameInput.value.trim()) {
    scopedUsernameInput.value = `z.${scopedZoneSelect.value.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 12)}`;
  }
});
scopedUnitSelect?.addEventListener('change', () => {
  if (scopedRoleSelect?.value === 'unit' && scopedUnitSelect.value) {
    scopedUsernameInput.value = scopedUnitSelect.value.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 12);
  }
});

scopedUserForm?.addEventListener('submit', async event => {
  event.preventDefault();
  const token = sessionStorage.getItem(SESSION_KEY);
  if (!token) return;
  saveScopedUserBtn.disabled = true;
  scopedUserStatus.textContent = 'സേവ് ചെയ്യുന്നു…';
  try {
    const result = await postAppsScript('saveScopedUser', {
      sessionToken: token,
      role: scopedRoleSelect.value,
      zone: scopedZoneSelect.value,
      unit: scopedUnitSelect.value,
      username: scopedUsernameInput.value.trim(),
      password: scopedPasswordInput.value,
    });
    if (!result?.ok) throw new Error(result?.error || 'സേവ് ചെയ്യാൻ കഴിഞ്ഞില്ല.');
    scopedUsernameInput.value = '';
    scopedPasswordInput.value = '';
    if (result.stats) renderStats(result.stats);
    scopedUserStatus.textContent = 'ലോഗിൻ സേവ് ചെയ്തു!';
  } catch (err) {
    scopedUserStatus.textContent = err.message || 'പിശക് സംഭവിച്ചു.';
  } finally {
    saveScopedUserBtn.disabled = false;
  }
});

generateScopedUsersBtn?.addEventListener('click', async () => {
  const token = sessionStorage.getItem(SESSION_KEY);
  if (!token) return;
  const overwrite = allScopedUsers.length > 0 && window.confirm('നിലവിലുള്ള Zone/Unit പാസ്‌വേഡുകൾ കൂടി പുതുക്കണോ? (Cancel അമർത്തിയാൽ പുതിയവയ്ക്ക് മാത്രം സൃഷ്ടിക്കും)');
  generateScopedUsersBtn.disabled = true;
  scopedUserStatus.textContent = 'ലോഗിനുകൾ തയ്യാറാക്കുന്നു…';
  try {
    const result = await postAppsScript('generateScopedUsers', {
      sessionToken: token,
      overwrite: overwrite ? 'true' : 'false',
    });
    if (!result?.ok) throw new Error(result?.error || 'തയ്യാറാക്കാൻ കഴിഞ്ഞില്ല.');
    if (result.stats) renderStats(result.stats);
    renderGeneratedCredentials(result.generated || []);
    scopedUserStatus.textContent = result.generated?.length
      ? `${result.generated.length} ലോഗിനുകൾ തയ്യാറാക്കി! CSV ഡൗൺലോഡ് ചെയ്യുക.`
      : 'എല്ലാ Zone/Unit-കൾക്കും നിലവിൽ ലോഗിൻ ഉണ്ട്.';
  } catch (err) {
    scopedUserStatus.textContent = err.message || 'പിശക് സംഭവിച്ചു.';
  } finally {
    generateScopedUsersBtn.disabled = false;
  }
});

downloadGeneratedCsvBtn?.addEventListener('click', () => {
  if (!lastGeneratedLogins.length) return;
  const csvEsc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = ['Role,Zone,Unit,Username,Password', ...lastGeneratedLogins.map(r => [r.role, r.zone, r.unit || '', r.username, r.password].map(csvEsc).join(','))];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'mahabba-zone-unit-logins.csv';
  a.click();
  URL.revokeObjectURL(url);
});

scopedUsersList?.addEventListener('click', async event => {
  const btn = event.target.closest('button[data-remove-user]');
  if (!btn) return;
  const username = btn.dataset.removeUser;
  const token = sessionStorage.getItem(SESSION_KEY);
  if (!username || !token || !window.confirm(`${username} എന്ന ലോഗിൻ നീക്കം ചെയ്യണോ?`)) return;
  btn.disabled = true;
  try {
    const result = await postAppsScript('removeScopedUser', { sessionToken: token, username });
    if (!result?.ok) throw new Error(result?.error || 'നീക്കം ചെയ്യാൻ കഴിഞ്ഞില്ല.');
    if (result.stats) renderStats(result.stats);
  } catch (err) {
    scopedUserStatus.textContent = err.message || 'പിശക് സംഭവിച്ചു.';
    btn.disabled = false;
  }
});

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
