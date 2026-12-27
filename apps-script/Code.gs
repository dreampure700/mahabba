const EVENT_DATE = new Date(Date.UTC(2026, 11, 27));
const TIME_ZONE = 'Asia/Kolkata';
const DATA_TAB = 'Mahabba Data';
const TRASH_TAB = 'Trash';
const CAMPAIGN_TAB = 'Campaign';
const WOMEN_CAMPAIGN_TAB = 'Women Campaign';
const HEADERS = ['Submitted At', 'Name', 'Sex', 'Date of Birth', 'Age on Event Day', 'Mobile Number', 'WhatsApp Number', 'District', 'Place', 'Contact Consent', 'Payment Status', 'Payment UTR', 'Attendance', 'Checked In At', 'Received By', 'Marked By'];
const TRASH_HEADERS = ['Deleted At'].concat(HEADERS);
const CAMPAIGN_HEADERS = ['Contact ID', 'Name', 'Phone', 'WhatsApp', 'Zone', 'Unit', 'WhatsApp Sent', 'Call Made', 'Updated At', 'Designation'];
const DISTRICTS = ['തിരുവനന്തപുരം', 'കൊല്ലം', 'പത്തനംതിട്ട', 'ആലപ്പുഴ', 'കോട്ടയം', 'ഇടുക്കി', 'എറണാകുളം', 'തൃശ്ശൂർ', 'പാലക്കാട്', 'മലപ്പുറം', 'കോഴിക്കോട്', 'വയനാട്', 'കണ്ണൂർ', 'കാസർഗോഡ്'];
const APP_ORIGIN = 'https://mahabbatsr.vercel.app';
const ADMIN_SESSION_SECONDS = 3600;
const PASSWORD_HASH_ROUNDS = 400;
const SCOPED_HASH_ROUNDS = 120;
const LEGACY_HASH_ROUNDS = 10000;

function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({ ok: false, error: 'POST required.' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const form = e.parameter || {};
  const action = clean_(form.action || 'register', 40);
  const requestId = clean_(form.requestId, 80);
  if (action === 'adminLogin') return adminLogin_(form, requestId);
  if (action === 'adminStats') return adminStats_(form, requestId);
  if (action === 'adminLogout') return adminLogout_(form, requestId);
  if (action === 'deleteDelegate') return deleteDelegate_(form, requestId);
  if (action === 'restoreDelegate') return restoreDelegate_(form, requestId);
  if (action === 'purgeDelegate') return purgeDelegate_(form, requestId);
  if (action === 'updatePaymentStatus') return updatePaymentStatus_(form, requestId);
  if (action === 'updateAttendance') return updateAttendance_(form, requestId);
  if (action === 'spotRegister') return spotRegister_(form, requestId);
  if (action === 'importCampaign') return importCampaign_(form, requestId);
  if (action === 'updateCampaignStatus') return updateCampaignStatus_(form, requestId);
  if (action === 'saveCampaignTemplate') return saveCampaignTemplate_(form, requestId);
  if (action === 'clearCampaign') return clearCampaign_(form, requestId);
  if (action === 'saveScopedUser') return saveScopedUser_(form, requestId);
  if (action === 'generateScopedUsers') return generateScopedUsers_(form, requestId);
  if (action === 'removeScopedUser') return removeScopedUser_(form, requestId);
  if (action === 'submitUtr') return submitUtr_(form);
  if (action === 'register') return registerSubmission_(form);
  return adminResponse_({ action: action || 'unknown', ok: false, requestId: requestId, error: 'Unknown request.' });
}

function adminLogin_(form, requestId) {
  const username = normalizeUsername_(form.username);
  const password = String(form.password || '');
  const cache = CacheService.getScriptCache();
  const attemptKey = 'login-attempts:' + digestText_(username || 'unknown');
  const attempts = Number(cache.get(attemptKey) || 0);
  if (attempts >= 8) {
    return adminResponse_({ action: 'adminLogin', ok: false, requestId: requestId, error: 'Too many attempts. Try again later.' });
  }
  if (password.length < 8 || password.length > 256) {
    cache.put(attemptKey, String(attempts + 1), 900);
    return adminResponse_({ action: 'adminLogin', ok: false, requestId: requestId, error: 'Invalid username or password.' });
  }

  const users = readAdminUsers_();
  const stored = users[username];
  const salt = stored && stored.salt ? String(stored.salt) : 'mahabba-dummy-salt';
  const expectedHash = stored && stored.hash ? String(stored.hash) : 'invalid-admin-hash';
  const rounds = stored && Number(stored.rounds) > 0 ? Number(stored.rounds) : LEGACY_HASH_ROUNDS;
  const actualHash = passwordHash_(password, salt, rounds);
  const valid = Boolean(stored && stored.active !== false && constantTimeEquals_(actualHash, expectedHash));
  if (!valid) {
    cache.put(attemptKey, String(attempts + 1), 900);
    return adminResponse_({ action: 'adminLogin', ok: false, requestId: requestId, error: 'Invalid username or password.' });
  }

  if (rounds !== PASSWORD_HASH_ROUNDS) {
    users[username] = Object.assign({}, stored, {
      salt: salt,
      hash: passwordHash_(password, salt, PASSWORD_HASH_ROUNDS),
      rounds: PASSWORD_HASH_ROUNDS,
      active: true
    });
    PropertiesService.getScriptProperties().setProperty('MAHABBA_ADMIN_USERS', JSON.stringify(users));
  }

  cache.remove(attemptKey);
  const token = Utilities.getUuid() + Utilities.getUuid();
  CacheService.getScriptCache().put('admin-session:' + digestText_(token), username, ADMIN_SESSION_SECONDS);
  return adminResponse_({ action: 'adminLogin', ok: true, requestId: requestId, sessionToken: token, scope: getUserScope_(username) });
}

function adminStats_(form, requestId) {
  const auth = requireAdmin_(form, 'adminStats', requestId, true);
  if (auth.errorResponse) return auth.errorResponse;
  try {
    return adminResponse_({ action: 'adminStats', ok: true, requestId: requestId, stats: getStatsForScope_(auth.scope) });
  } catch (_) {
    return adminResponse_({ action: 'adminStats', ok: false, requestId: requestId, error: 'Could not load dashboard data.' });
  }
}

function adminLogout_(form, requestId) {
  const token = String(form.sessionToken || '');
  if (token) CacheService.getScriptCache().remove('admin-session:' + digestText_(token));
  return adminResponse_({ action: 'adminLogout', ok: true, requestId: requestId });
}

function getAdminSession_(token) {
  token = String(token || '');
  if (token.length < 50 || token.length > 100) return '';
  return CacheService.getScriptCache().get('admin-session:' + digestText_(token)) || '';
}

function isAdminEnabled_(username) {
  const user = readAdminUsers_()[username];
  return Boolean(user && user.active !== false && user.salt && user.hash);
}

function getUserScope_(username) {
  const user = readAdminUsers_()[username] || {};
  const role = (user.role === 'zone' || user.role === 'unit' || user.role === 'campaign' || user.role === 'women') ? user.role : 'admin';
  return {
    role: role,
    zone: role === 'zone' || role === 'unit' ? String(user.zone || '') : '',
    unit: role === 'unit' ? String(user.unit || '') : ''
  };
}

function listScopedUsers_() {
  const users = readAdminUsers_();
  return Object.keys(users).filter(name => {
    const u = users[name];
    return u && u.active !== false && (u.role === 'women' || u.role === 'campaign' || u.role === 'zone' || u.role === 'unit');
  }).map(name => ({
    username: name,
    role: users[name].role,
    zone: String(users[name].zone || ''),
    unit: String(users[name].unit || '')
  })).sort((a, b) => a.role.localeCompare(b.role) || a.zone.localeCompare(b.zone) || a.unit.localeCompare(b.unit));
}

function getStatsForScope_(scope) {
  if (scope && scope.role === 'women') {
    const props = PropertiesService.getScriptProperties();
    return {
      scope: scope,
      campaign: readCampaignItems_(womenCampaignSheet_(), 'WM'),
      campaignTemplate: props.getProperty('MAHABBA_WOMEN_CAMPAIGN_TEMPLATE') || props.getProperty('MAHABBA_CAMPAIGN_TEMPLATE') || '',
      updatedAt: Utilities.formatDate(new Date(), TIME_ZONE, 'dd MMM yyyy, hh:mm a')
    };
  }
  if (scope && (scope.role === 'campaign' || scope.role === 'zone' || scope.role === 'unit')) {
    const all = readCampaignItems_(campaignSheet_(), 'CP');
    const filtered = scope.role === 'campaign' ? all : all.filter(item => {
      if (item.zone !== scope.zone) return false;
      if (scope.role === 'unit' && item.unit !== scope.unit) return false;
      return true;
    });
    return {
      scope: scope,
      campaign: filtered,
      campaignTemplate: PropertiesService.getScriptProperties().getProperty('MAHABBA_CAMPAIGN_TEMPLATE') || '',
      updatedAt: Utilities.formatDate(new Date(), TIME_ZONE, 'dd MMM yyyy, hh:mm a')
    };
  }
  const full = getStats_();
  full.scope = { role: 'admin', zone: '', unit: '' };
  full.scopedUsers = listScopedUsers_();
  full.womenCampaign = readCampaignItems_(womenCampaignSheet_(), 'WM');
  full.womenCampaignTemplate = PropertiesService.getScriptProperties().getProperty('MAHABBA_WOMEN_CAMPAIGN_TEMPLATE') || '';
  return full;
}

function registerSubmission_(form) {
  const submissionId = clean_(form.submissionId, 80);
  try {
    if (clean_(form.website, 120)) throw new Error('Rejected automated submission');
    const loadedAt = Number(form.formLoadedAt || 0);
    if (loadedAt && Date.now() - loadedAt < 1800) throw new Error('Submitted too quickly');
    const name = clean_(form.name, 120);
    const sex = String(form.sex || '').toLowerCase();
    const dob = String(form.dob || '');
    const phone = clean_(form.phone, 30);
    const district = clean_(form.district, 40);
    const place = clean_(form.place, 100);
    const consent = form.consent === 'on';
    const whatsapp = form.sameWhatsapp === 'on' ? phone : clean_(form.whatsapp, 30);
    const validPhone = value => /^[+0-9() -]{7,20}$/.test(value) && value.replace(/\D/g, '').length >= 7;
    if (name.length < 2 || !['male', 'female'].includes(sex) || !/^\d{4}-\d{2}-\d{2}$/.test(dob) || !validPhone(phone) || !validPhone(whatsapp) || !DISTRICTS.includes(district) || place.length < 2 || !consent) {
      throw new Error('Invalid registration data');
    }
    const birthDate = new Date(dob + 'T00:00:00Z');
    if (isNaN(birthDate.getTime()) || birthDate.toISOString().slice(0, 10) !== dob) throw new Error('Invalid birth date');
    const age = ageOn_(birthDate, EVENT_DATE);
    if (age < (sex === 'female' ? 18 : 21)) throw new Error('Age requirement not met');
    const cache = CacheService.getScriptCache();
    if (submissionId && cache.get('submission:' + submissionId)) {
      return registrationResponse_({ type: 'mahabba-registration', ok: true, submissionId: submissionId });
    }
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      if (submissionId && cache.get('submission:' + submissionId)) {
        return registrationResponse_({ type: 'mahabba-registration', ok: true, submissionId: submissionId });
      }
      const sheet = dataSheet_();
      const submittedAt = new Date();
      const rowValues = [submittedAt, safeCell_(name), sex, dob, age, safeCell_(phone), safeCell_(whatsapp), district, safeCell_(place), 'Yes', 'Pending', ''];
      sheet.appendRow(rowValues);
      if (submissionId) {
        cache.put('submission:' + submissionId, 'saved', 21600);
        cache.put('submission-key:' + submissionId, delegateRowKey_(rowValues, 0), 21600);
      }
    } finally {
      lock.releaseLock();
    }
    return registrationResponse_({ type: 'mahabba-registration', ok: true, submissionId: submissionId });
  } catch (error) {
    return registrationResponse_({ type: 'mahabba-registration', ok: false, submissionId: submissionId });
  }
}

function getStats_() {
  const sheet = dataSheet_();
  const lastRow = sheet.getLastRow();
  const rows = lastRow > 1 ? sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues() : [];
  const today = Utilities.formatDate(new Date(), TIME_ZONE, 'yyyy-MM-dd');
  const month = today.slice(0, 7);
  const dailyMap = {};
  const districtMap = Object.fromEntries(DISTRICTS.map(district => [district, 0]));
  const placeMap = {};
  const ageMap = { '18–20 വയസ്സ്': 0, '21–25 വയസ്സ്': 0, '26–30 വയസ്സ്': 0, '31–35 വയസ്സ്': 0, '36 വയസ്സും മുകളിൽ': 0 };
  const delegates = [];
  let male = 0, female = 0, todayCount = 0, monthCount = 0, last7Days = 0, paidCount = 0, pendingCount = 0, presentCount = 0;
  const dayStart = new Date(today + 'T00:00:00+05:30');
  const weekStart = new Date(dayStart.getTime() - 6 * 86400000);
  rows.forEach((row, index) => {
    const submittedAt = row[0] instanceof Date ? row[0] : new Date(row[0]);
    if (isNaN(submittedAt.getTime())) return;
    const submittedDate = Utilities.formatDate(submittedAt, TIME_ZONE, 'yyyy-MM-dd');
    const sex = String(row[2]).toLowerCase();
    if (sex === 'male') male++;
    if (sex === 'female') female++;
    dailyMap[submittedDate] = (dailyMap[submittedDate] || 0) + 1;
    if (submittedDate === today) todayCount++;
    if (submittedDate.slice(0, 7) === month) monthCount++;
    if (submittedAt >= weekStart && submittedAt < new Date(dayStart.getTime() + 86400000)) last7Days++;
    const district = String(row[7] || '');
    if (Object.prototype.hasOwnProperty.call(districtMap, district)) districtMap[district]++;
    const place = String(row[8] || '').trim();
    if (place) placeMap[place] = (placeMap[place] || 0) + 1;
    const age = Number(row[4]) || ageOn_(new Date(String(row[3]) + 'T00:00:00Z'), EVENT_DATE);
    const ageLabel = age < 21 ? '18–20 വയസ്സ്' : age < 26 ? '21–25 വയസ്സ്' : age < 31 ? '26–30 വയസ്സ്' : age < 36 ? '31–35 വയസ്സ്' : '36 വയസ്സും മുകളിൽ';
    if (ageMap[ageLabel] !== undefined) ageMap[ageLabel]++;
    const dobText = row[3] instanceof Date ? Utilities.formatDate(row[3], TIME_ZONE, 'yyyy-MM-dd') : String(row[3] || '');
    const paymentStatus = String(row[10] || '').trim() || 'Pending';
    const paymentUtr = String(row[11] || '').replace(/^'/, '').trim();
    const attendance = String(row[12] || '').trim();
    const checkedInAtRaw = row[13];
    const checkedInAt = checkedInAtRaw instanceof Date
      ? Utilities.formatDate(checkedInAtRaw, TIME_ZONE, 'hh:mm a')
      : String(checkedInAtRaw || '').replace(/^'/, '').trim();
    const receivedByRaw = String(row[14] || '').replace(/^'/, '').trim().toUpperCase();
    const receivedBy = paymentStatus === 'Paid' ? (receivedByRaw || 'RAMSHAD') : receivedByRaw;
    const markedBy = String(row[15] || '').replace(/^'/, '').trim().toUpperCase();
    if (attendance === 'Present') presentCount++;
    if (paymentStatus === 'Paid') paidCount++;
    else pendingCount++;
    delegates.push({
      rowNumber: index + 2,
      rowKey: delegateRowKey_(row, 0),
      submittedAt: Utilities.formatDate(submittedAt, TIME_ZONE, 'dd MMM yyyy, hh:mm a'),
      name: String(row[1] || '').replace(/^'/, '').trim(),
      sex: sex,
      dob: dobText,
      age: age,
      phone: String(row[5] || '').replace(/^'/, '').trim(),
      whatsapp: String(row[6] || '').replace(/^'/, '').trim(),
      district: district,
      place: place.replace(/^'/, ''),
      paymentStatus: paymentStatus,
      paymentUtr: paymentUtr,
      attendance: attendance,
      checkedInAt: checkedInAt,
      receivedBy: receivedBy,
      markedBy: markedBy
    });
  });
  const trash = readTrashItems_();
  const campaign = readCampaignItems_();
  const campaignTemplate = PropertiesService.getScriptProperties().getProperty('MAHABBA_CAMPAIGN_TEMPLATE') || '';
  const total = male + female;
  const daily = [];
  for (let i = 13; i >= 0; i--) {
    const date = new Date(dayStart.getTime() - i * 86400000);
    const key = Utilities.formatDate(date, TIME_ZONE, 'yyyy-MM-dd');
    daily.push({ label: Utilities.formatDate(date, TIME_ZONE, 'dd MMM yyyy'), dayLabel: Utilities.formatDate(date, TIME_ZONE, 'dd'), count: dailyMap[key] || 0, today: key === today });
  }
  const districts = Object.keys(districtMap).map(district => ({ district: district, count: districtMap[district] }))
    .sort((a, b) => a.district === 'തൃശ്ശൂർ' ? -1 : b.district === 'തൃശ്ശൂർ' ? 1 : b.count - a.count);
  const places = Object.keys(placeMap).map(place => ({ place: place, count: placeMap[place] })).sort((a, b) => b.count - a.count).slice(0, 12);
  const peak = Object.keys(dailyMap).sort((a, b) => dailyMap[b] - dailyMap[a])[0] || '';
  const dailyHistory = Object.keys(dailyMap).sort((a, b) => b.localeCompare(a)).map(key => ({ label: Utilities.formatDate(new Date(key + 'T00:00:00+05:30'), TIME_ZONE, 'dd MMM yyyy'), count: dailyMap[key] }));
  const firstDate = Object.keys(dailyMap).sort()[0];
  const elapsedDays = firstDate ? Math.max(1, Math.floor((dayStart.getTime() - new Date(firstDate + 'T00:00:00+05:30').getTime()) / 86400000) + 1) : 0;
  return {
    total: total, today: todayCount, sex: { male: male, female: female }, thisMonth: monthCount, last7Days: last7Days,
    paidCount: paidCount, pendingCount: pendingCount, presentCount: presentCount,
    activeDistricts: Object.values(districtMap).filter(count => count > 0).length,
    activePlaces: Object.keys(placeMap).length,
    ageBands: Object.keys(ageMap).map(label => ({ label: label, count: ageMap[label] })),
    districts: districts, places: places, daily: daily, dailyHistory: dailyHistory,
    averagePerDay: elapsedDays ? Math.round(total / elapsedDays * 10) / 10 : 0,
    peakDay: peak ? { date: peak, label: Utilities.formatDate(new Date(peak + 'T00:00:00+05:30'), TIME_ZONE, 'dd MMM yyyy'), count: dailyMap[peak] } : null,
    delegates: delegates.reverse(),
    trash: trash,
    campaign: campaign,
    campaignTemplate: campaignTemplate,
    updatedAt: Utilities.formatDate(new Date(), TIME_ZONE, 'dd MMM yyyy, hh:mm a')
  };
}

function readCampaignItems_(targetSheet, idPrefix) {
  const sheet = targetSheet || campaignSheet_();
  const prefix = idPrefix || 'CP';
  const lastRow = sheet.getLastRow();
  const rows = lastRow > 1 ? sheet.getRange(2, 1, lastRow - 1, CAMPAIGN_HEADERS.length).getValues() : [];
  const items = [];
  rows.forEach((row, index) => {
    const contactId = String(row[0] || '').trim();
    const name = String(row[1] || '').replace(/^'/, '').trim();
    const phone = String(row[2] || '').replace(/^'/, '').trim();
    if (!contactId && !name && !phone) return;
    const cpNum = items.length + 1;
    const cpId = prefix + String(cpNum).padStart(3, '0');
    items.push({
      rowNumber: index + 2,
      contactId: contactId || String(index + 2),
      cpId: cpId,
      cpNum: cpNum,
      name: name,
      phone: phone,
      whatsapp: String(row[3] || '').replace(/^'/, '').trim() || phone,
      zone: String(row[4] || '').replace(/^'/, '').trim() || 'Other',
      unit: String(row[5] || '').replace(/^'/, '').trim() || 'General',
      whatsappSent: String(row[6] || '').trim() === 'Yes',
      callMade: String(row[7] || '').trim() === 'Yes',
      updatedAt: row[8] instanceof Date ? Utilities.formatDate(row[8], TIME_ZONE, 'dd MMM, hh:mm a') : String(row[8] || ''),
      designation: String(row[9] || '').replace(/^'/, '').trim()
    });
  });
  return items;
}

function importCampaign_(form, requestId) {
  const auth = requireAdmin_(form, 'importCampaign', requestId, true);
  if (auth.errorResponse) return auth.errorResponse;
  if (auth.scope.role !== 'admin' && auth.scope.role !== 'women') {
    return adminResponse_({ action: 'importCampaign', ok: false, code: 'UNAUTHORIZED', requestId: requestId, error: 'ഈ അനുമതിയില്ല.' });
  }
  let parsed;
  try {
    parsed = JSON.parse(String(form.rowsJson || '[]'));
  } catch (_) {
    return adminResponse_({ action: 'importCampaign', ok: false, requestId: requestId, error: 'CSV ഡാറ്റ വായിക്കാൻ കഴിഞ്ഞില്ല.' });
  }
  if (!Array.isArray(parsed) || !parsed.length) {
    return adminResponse_({ action: 'importCampaign', ok: false, requestId: requestId, error: 'ഇംപോർട്ട് ചെയ്യാൻ വിവരങ്ങളൊന്നും ഇല്ല.' });
  }
  const replaceExisting = form.replaceExisting === 'true';
  const rowsToAppend = [];
  parsed.slice(0, 2000).forEach(entry => {
    if (!entry || typeof entry !== 'object') return;
    const name = clean_(entry.name, 120);
    const phone = clean_(entry.phone, 30);
    const whatsapp = clean_(entry.whatsapp, 30) || phone;
    const zone = clean_(entry.zone, 80) || 'Other';
    const unit = clean_(entry.unit, 80) || 'General';
    const designation = clean_(entry.designation, 160);
    if (!name && !phone) return;
    const id = Utilities.getUuid().replace(/-/g, '').slice(0, 12);
    rowsToAppend.push([id, safeCell_(name), safeCell_(phone), safeCell_(whatsapp), safeCell_(zone), safeCell_(unit), 'No', 'No', '', safeCell_(designation)]);
  });
  if (!rowsToAppend.length) {
    return adminResponse_({ action: 'importCampaign', ok: false, requestId: requestId, error: 'ശരിയായ പേര്/ഫോൺ നമ്പർ കണ്ടെത്താനായില്ല.' });
  }
  const useWomen = auth.scope.role === 'women' || (auth.scope.role === 'admin' && form.dataset === 'women');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = useWomen ? womenCampaignSheet_() : campaignSheet_();
    if (replaceExisting && sheet.getLastRow() > 1) {
      sheet.getRange(2, 1, sheet.getLastRow() - 1, CAMPAIGN_HEADERS.length).clearContent();
    }
    const startRow = replaceExisting ? 2 : Math.max(2, sheet.getLastRow() + 1);
    sheet.getRange(startRow, 1, rowsToAppend.length, CAMPAIGN_HEADERS.length).setValues(rowsToAppend);
    return adminResponse_({ action: 'importCampaign', ok: true, requestId: requestId, importedCount: rowsToAppend.length, stats: getStatsForScope_(auth.scope) });
  } catch (_) {
    return adminResponse_({ action: 'importCampaign', ok: false, requestId: requestId, error: 'CSV സേവ് ചെയ്യാൻ കഴിഞ്ഞില്ല.' });
  } finally {
    lock.releaseLock();
  }
}

function updateCampaignStatus_(form, requestId) {
  const auth = requireAdmin_(form, 'updateCampaignStatus', requestId, true);
  if (auth.errorResponse) return auth.errorResponse;
  const contactId = clean_(form.contactId, 40);
  const preferredRow = Number(form.rowNumber || 0);
  const field = clean_(form.field, 30);
  const value = form.value === 'Yes' ? 'Yes' : 'No';
  const colIndex = field === 'whatsappSent' ? 7 : field === 'callMade' ? 8 : 0;
  if (!contactId || !colIndex) {
    return adminResponse_({ action: 'updateCampaignStatus', ok: false, requestId: requestId, error: 'അസാധുവായ അഭ്യർത്ഥന.' });
  }
  const useWomen = auth.scope.role === 'women' || (auth.scope.role === 'admin' && form.dataset === 'women');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = useWomen ? womenCampaignSheet_() : campaignSheet_();
    const lastRow = sheet.getLastRow();
    let rowIndex = 0;
    if (preferredRow >= 2 && preferredRow <= lastRow && String(sheet.getRange(preferredRow, 1).getValue()).trim() === contactId) {
      rowIndex = preferredRow;
    } else if (lastRow >= 2) {
      const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
      for (let i = 0; i < ids.length; i++) {
        if (String(ids[i][0]).trim() === contactId) { rowIndex = i + 2; break; }
      }
    }
    if (!rowIndex) {
      return adminResponse_({ action: 'updateCampaignStatus', ok: false, requestId: requestId, error: 'കോൺടാക്റ്റ് കണ്ടെത്താനായില്ല.' });
    }
    const rowZone = String(sheet.getRange(rowIndex, 5).getValue() || '').replace(/^'/, '').trim() || 'Other';
    const rowUnit = String(sheet.getRange(rowIndex, 6).getValue() || '').replace(/^'/, '').trim() || 'General';
    if (auth.scope.role === 'zone' && rowZone !== auth.scope.zone) {
      return adminResponse_({ action: 'updateCampaignStatus', ok: false, code: 'UNAUTHORIZED', requestId: requestId });
    }
    if (auth.scope.role === 'unit' && (rowZone !== auth.scope.zone || rowUnit !== auth.scope.unit)) {
      return adminResponse_({ action: 'updateCampaignStatus', ok: false, code: 'UNAUTHORIZED', requestId: requestId });
    }
    sheet.getRange(rowIndex, colIndex).setValue(value);
    sheet.getRange(rowIndex, 9).setValue(new Date());
    return adminResponse_({ action: 'updateCampaignStatus', ok: true, requestId: requestId, stats: getStatsForScope_(auth.scope) });
  } catch (_) {
    return adminResponse_({ action: 'updateCampaignStatus', ok: false, requestId: requestId, error: 'സ്റ്റാറ്റസ് അപ്‌ഡേറ്റ് ചെയ്യാൻ കഴിഞ്ഞില്ല.' });
  } finally {
    lock.releaseLock();
  }
}

function saveCampaignTemplate_(form, requestId) {
  const auth = requireAdmin_(form, 'saveCampaignTemplate', requestId, true);
  if (auth.errorResponse) return auth.errorResponse;
  if (auth.scope.role !== 'admin' && auth.scope.role !== 'women') {
    return adminResponse_({ action: 'saveCampaignTemplate', ok: false, code: 'UNAUTHORIZED', requestId: requestId, error: 'ഈ അനുമതിയില്ല.' });
  }
  const useWomen = auth.scope.role === 'women' || (auth.scope.role === 'admin' && form.dataset === 'women');
  const template = String(form.template || '').trim().slice(0, 1500);
  const propKey = useWomen ? 'MAHABBA_WOMEN_CAMPAIGN_TEMPLATE' : 'MAHABBA_CAMPAIGN_TEMPLATE';
  PropertiesService.getScriptProperties().setProperty(propKey, template);
  return adminResponse_({ action: 'saveCampaignTemplate', ok: true, requestId: requestId, campaignTemplate: template });
}

function clearCampaign_(form, requestId) {
  const auth = requireAdmin_(form, 'clearCampaign', requestId, true);
  if (auth.errorResponse) return auth.errorResponse;
  if (auth.scope.role !== 'admin' && auth.scope.role !== 'women') {
    return adminResponse_({ action: 'clearCampaign', ok: false, code: 'UNAUTHORIZED', requestId: requestId, error: 'ഈ അനുമതിയില്ല.' });
  }
  const useWomen = auth.scope.role === 'women' || (auth.scope.role === 'admin' && form.dataset === 'women');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = useWomen ? womenCampaignSheet_() : campaignSheet_();
    if (sheet.getLastRow() > 1) {
      sheet.deleteRows(2, sheet.getLastRow() - 1);
    }
    return adminResponse_({ action: 'clearCampaign', ok: true, requestId: requestId, stats: getStatsForScope_(auth.scope) });
  } catch (_) {
    return adminResponse_({ action: 'clearCampaign', ok: false, requestId: requestId, error: 'ക്യാമ്പെയ്ൻ ഡാറ്റ നീക്കാൻ കഴിഞ്ഞില്ല.' });
  } finally {
    lock.releaseLock();
  }
}

function readTrashItems_() {
  const sheet = trashSheet_();
  const lastRow = sheet.getLastRow();
  const rows = lastRow > 1 ? sheet.getRange(2, 1, lastRow - 1, TRASH_HEADERS.length).getValues() : [];
  const items = [];
  rows.forEach((row, index) => {
    const deletedAt = row[0] instanceof Date ? row[0] : new Date(row[0]);
    const submittedAt = row[1] instanceof Date ? row[1] : new Date(row[1]);
    const dobText = row[4] instanceof Date ? Utilities.formatDate(row[4], TIME_ZONE, 'yyyy-MM-dd') : String(row[4] || '');
    const age = Number(row[5]) || ageOn_(new Date(dobText + 'T00:00:00Z'), EVENT_DATE);
    items.push({
      rowNumber: index + 2,
      rowKey: delegateRowKey_(row, 1),
      deletedAt: isNaN(deletedAt.getTime()) ? '' : Utilities.formatDate(deletedAt, TIME_ZONE, 'dd MMM yyyy, hh:mm a'),
      submittedAt: isNaN(submittedAt.getTime()) ? '' : Utilities.formatDate(submittedAt, TIME_ZONE, 'dd MMM yyyy, hh:mm a'),
      name: String(row[2] || '').replace(/^'/, '').trim(),
      sex: String(row[3] || '').toLowerCase(),
      dob: dobText,
      age: age,
      phone: String(row[6] || '').replace(/^'/, '').trim(),
      whatsapp: String(row[7] || '').replace(/^'/, '').trim(),
      district: String(row[8] || ''),
      place: String(row[9] || '').replace(/^'/, '').trim(),
      paymentStatus: String(row[11] || '').trim() || 'Pending',
      paymentUtr: String(row[12] || '').replace(/^'/, '').trim()
    });
  });
  return items.reverse();
}

function delegateRowKey_(row, offset) {
  const submitted = row[offset] instanceof Date ? row[offset].getTime() : String(row[offset] || '');
  const name = String(row[offset + 1] || '').replace(/^'/, '').trim();
  const phone = String(row[offset + 5] || '').replace(/^'/, '').trim();
  return digestText_(submitted + '|' + name + '|' + phone);
}

function findRowByKey_(sheet, colCount, offset, targetKey, preferredRow) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2 || !targetKey) return 0;
  if (preferredRow >= 2 && preferredRow <= lastRow) {
    const candidate = sheet.getRange(preferredRow, 1, 1, colCount).getValues()[0];
    if (delegateRowKey_(candidate, offset) === targetKey) return preferredRow;
  }
  const rows = sheet.getRange(2, 1, lastRow - 1, colCount).getValues();
  for (let i = 0; i < rows.length; i++) {
    if (delegateRowKey_(rows[i], offset) === targetKey) return i + 2;
  }
  return 0;
}

function requireAdmin_(form, action, requestId, allowScopedCampaign) {
  const token = String(form.sessionToken || '');
  const username = getAdminSession_(token);
  if (!username || !isAdminEnabled_(username)) {
    if (token) CacheService.getScriptCache().remove('admin-session:' + digestText_(token));
    return { errorResponse: adminResponse_({ action: action, ok: false, code: 'UNAUTHORIZED', requestId: requestId }) };
  }
  const scope = getUserScope_(username);
  if (!allowScopedCampaign && scope.role !== 'admin') {
    return { errorResponse: adminResponse_({ action: action, ok: false, code: 'UNAUTHORIZED', requestId: requestId, error: 'ഈ അനുമതിയില്ല.' }) };
  }
  return { username: username, scope: scope };
}

function saveScopedUser_(form, requestId) {
  const auth = requireAdmin_(form, 'saveScopedUser', requestId);
  if (auth.errorResponse) return auth.errorResponse;
  const role = form.role === 'women' ? 'women' : form.role === 'campaign' ? 'campaign' : form.role === 'zone' ? 'zone' : form.role === 'unit' ? 'unit' : '';
  const zone = (role === 'campaign' || role === 'women') ? '' : clean_(form.zone, 80);
  const unit = role === 'unit' ? clean_(form.unit, 80) : '';
  const username = normalizeUsername_(form.username);
  const password = String(form.password || '');
  if (!role || (role !== 'campaign' && role !== 'women' && !zone) || (role === 'unit' && !unit)) {
    return adminResponse_({ action: 'saveScopedUser', ok: false, requestId: requestId, error: 'സോൺ/യൂണിറ്റ് വിവരങ്ങൾ പൂർണ്ണമല്ല.' });
  }
  if (!/^[a-z0-9._@-]{3,64}$/.test(username)) {
    return adminResponse_({ action: 'saveScopedUser', ok: false, requestId: requestId, error: 'യൂസർനെയിം 3–64 അക്ഷരങ്ങൾ ആയിരിക്കണം (a-z, 0-9, ., _, -, @).' });
  }
  if (password.length < 8 || password.length > 256) {
    return adminResponse_({ action: 'saveScopedUser', ok: false, requestId: requestId, error: 'പാസ്‌വേഡ് കുറഞ്ഞത് 8 അക്ഷരങ്ങൾ വേണം.' });
  }
  const users = readAdminUsers_();
  const existing = users[username];
  if (existing && existing.role !== 'women' && existing.role !== 'campaign' && existing.role !== 'zone' && existing.role !== 'unit') {
    return adminResponse_({ action: 'saveScopedUser', ok: false, requestId: requestId, error: 'പ്രധാന അഡ്മിൻ യൂസർനെയിം മാറ്റാൻ കഴിയില്ല.' });
  }
  const salt = Utilities.getUuid() + Utilities.getUuid();
  users[username] = {
    salt: salt,
    hash: passwordHash_(password, salt, PASSWORD_HASH_ROUNDS),
    rounds: PASSWORD_HASH_ROUNDS,
    active: true,
    role: role,
    zone: zone,
    unit: unit
  };
  PropertiesService.getScriptProperties().setProperty('MAHABBA_ADMIN_USERS', JSON.stringify(users));
  return adminResponse_({ action: 'saveScopedUser', ok: true, requestId: requestId, stats: getStatsForScope_(auth.scope) });
}

function generateScopedUsers_(form, requestId) {
  const auth = requireAdmin_(form, 'generateScopedUsers', requestId);
  if (auth.errorResponse) return auth.errorResponse;
  const overwrite = form.overwrite === 'true';
  const campaign = readCampaignItems_();
  if (!campaign.length) {
    return adminResponse_({ action: 'generateScopedUsers', ok: false, requestId: requestId, error: 'ആദ്യം Campaign-ൽ CSV അപ്‌ലോഡ് ചെയ്യുക.' });
  }
  const users = readAdminUsers_();
  const zones = {};
  const units = {};
  campaign.forEach(item => {
    const z = item.zone || 'Other';
    const u = item.unit || 'General';
    zones[z] = true;
    units[z + '|||' + u] = { zone: z, unit: u };
  });

  const existingScopeKey = {};
  Object.keys(users).forEach(uname => {
    const u = users[uname];
    if (!u || u.active === false) return;
    if (u.role === 'zone') existingScopeKey['zone:' + u.zone] = uname;
    if (u.role === 'unit') existingScopeKey['unit:' + u.zone + '|||' + u.unit] = uname;
  });

  const slug = text => String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 12);
  const titlePart = text => {
    const clean = String(text || '').replace(/[^A-Za-z0-9]/g, '');
    return (clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase()).slice(0, 4) || 'Mhba';
  };
  const makePassword = label => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + ':' + Utilities.getUuid());
    let suffix = '';
    for (let i = 0; i < 3; i++) {
      suffix += chars.charAt((bytes[i] & 0xff) % chars.length);
    }
    return titlePart(label) + '@' + suffix;
  };
  const uniqueUsername = base => {
    let candidate = (base.length >= 3 ? base : base + '01').slice(0, 20);
    let n = 2;
    while (users[candidate] && (!overwrite || (users[candidate].role !== 'zone' && users[candidate].role !== 'unit'))) {
      candidate = base.slice(0, 16) + n;
      n++;
    }
    return candidate;
  };

  const generated = [];
  Object.keys(zones).sort().forEach(zone => {
    const key = 'zone:' + zone;
    if (!overwrite && existingScopeKey[key]) return;
    const base = 'z.' + (slug(zone) || digestText_(zone).slice(0, 6));
    if (overwrite && existingScopeKey[key]) delete users[existingScopeKey[key]];
    const uname = uniqueUsername(base);
    const pwd = makePassword(zone);
    const salt = Utilities.getUuid() + Utilities.getUuid();
    users[uname] = { salt: salt, hash: passwordHash_(pwd, salt, SCOPED_HASH_ROUNDS), rounds: SCOPED_HASH_ROUNDS, active: true, role: 'zone', zone: zone, unit: '' };
    generated.push({ role: 'zone', zone: zone, unit: '', username: uname, password: pwd });
  });

  Object.keys(units).sort().forEach(uKey => {
    const info = units[uKey];
    const key = 'unit:' + info.zone + '|||' + info.unit;
    if (!overwrite && existingScopeKey[key]) return;
    if (overwrite && existingScopeKey[key]) delete users[existingScopeKey[key]];
    let base = slug(info.unit) || digestText_(info.unit).slice(0, 6);
    if (users[base]) {
      base = slug(info.unit).slice(0, 8) + slug(info.zone).slice(0, 3);
    }
    const uname = uniqueUsername(base);
    const pwd = makePassword(info.unit);
    const salt = Utilities.getUuid() + Utilities.getUuid();
    users[uname] = { salt: salt, hash: passwordHash_(pwd, salt, SCOPED_HASH_ROUNDS), rounds: SCOPED_HASH_ROUNDS, active: true, role: 'unit', zone: info.zone, unit: info.unit };
    generated.push({ role: 'unit', zone: info.zone, unit: info.unit, username: uname, password: pwd });
  });

  PropertiesService.getScriptProperties().setProperty('MAHABBA_ADMIN_USERS', JSON.stringify(users));
  return adminResponse_({ action: 'generateScopedUsers', ok: true, requestId: requestId, generated: generated, stats: getStatsForScope_(auth.scope) });
}

function removeScopedUser_(form, requestId) {
  const auth = requireAdmin_(form, 'removeScopedUser', requestId);
  if (auth.errorResponse) return auth.errorResponse;
  const username = normalizeUsername_(form.username);
  const users = readAdminUsers_();
  const target = users[username];
  if (!target || (target.role !== 'women' && target.role !== 'campaign' && target.role !== 'zone' && target.role !== 'unit')) {
    return adminResponse_({ action: 'removeScopedUser', ok: false, requestId: requestId, error: 'ഈ ലോഗിൻ നീക്കം ചെയ്യാൻ കഴിയില്ല.' });
  }
  delete users[username];
  PropertiesService.getScriptProperties().setProperty('MAHABBA_ADMIN_USERS', JSON.stringify(users));
  return adminResponse_({ action: 'removeScopedUser', ok: true, requestId: requestId, stats: getStatsForScope_(auth.scope) });
}

function deleteDelegate_(form, requestId) {
  const auth = requireAdmin_(form, 'deleteDelegate', requestId);
  if (auth.errorResponse) return auth.errorResponse;
  const rowKey = clean_(form.rowKey, 80);
  const preferredRow = Number(form.rowNumber || 0);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const source = dataSheet_();
    const rowIndex = findRowByKey_(source, HEADERS.length, 0, rowKey, preferredRow);
    if (!rowIndex) {
      return adminResponse_({ action: 'deleteDelegate', ok: false, requestId: requestId, error: 'രജിസ്ട്രേഷൻ കണ്ടെത്താനായില്ല.' });
    }
    const values = source.getRange(rowIndex, 1, 1, HEADERS.length).getValues()[0];
    const trash = trashSheet_();
    trash.appendRow([new Date()].concat(values));
    source.deleteRow(rowIndex);
    return adminResponse_({ action: 'deleteDelegate', ok: true, requestId: requestId, stats: getStatsForScope_(auth.scope) });
  } catch (_) {
    return adminResponse_({ action: 'deleteDelegate', ok: false, requestId: requestId, error: 'ട്രഷിലേക്ക് മാറ്റാൻ കഴിഞ്ഞില്ല.' });
  } finally {
    lock.releaseLock();
  }
}

function restoreDelegate_(form, requestId) {
  const auth = requireAdmin_(form, 'restoreDelegate', requestId);
  if (auth.errorResponse) return auth.errorResponse;
  const rowKey = clean_(form.rowKey, 80);
  const preferredRow = Number(form.rowNumber || 0);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const trash = trashSheet_();
    const rowIndex = findRowByKey_(trash, TRASH_HEADERS.length, 1, rowKey, preferredRow);
    if (!rowIndex) {
      return adminResponse_({ action: 'restoreDelegate', ok: false, requestId: requestId, error: 'ട്രഷിൽ ഈ വിവരം കണ്ടെത്താനായില്ല.' });
    }
    const values = trash.getRange(rowIndex, 2, 1, HEADERS.length).getValues()[0];
    const dest = dataSheet_();
    dest.appendRow(values);
    trash.deleteRow(rowIndex);
    return adminResponse_({ action: 'restoreDelegate', ok: true, requestId: requestId, stats: getStatsForScope_(auth.scope) });
  } catch (_) {
    return adminResponse_({ action: 'restoreDelegate', ok: false, requestId: requestId, error: 'തിരിച്ചെടുക്കാൻ കഴിഞ്ഞില്ല.' });
  } finally {
    lock.releaseLock();
  }
}

function submitUtr_(form) {
  const submissionId = clean_(form.submissionId, 80);
  const utr = clean_(form.utr, 40).replace(/\s+/g, '');
  if (!submissionId || !/^[A-Za-z0-9_-]{6,40}$/.test(utr)) {
    return registrationResponse_({ type: 'mahabba-utr', ok: false, submissionId: submissionId });
  }
  const cache = CacheService.getScriptCache();
  const rowKey = cache.get('submission-key:' + submissionId);
  if (!rowKey) {
    return registrationResponse_({ type: 'mahabba-utr', ok: false, submissionId: submissionId });
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = dataSheet_();
    const rowIndex = findRowByKey_(sheet, HEADERS.length, 0, rowKey, 0);
    if (!rowIndex) {
      return registrationResponse_({ type: 'mahabba-utr', ok: false, submissionId: submissionId });
    }
    const currentStatus = String(sheet.getRange(rowIndex, 11).getValue() || '').trim();
    if (currentStatus !== 'Paid') {
      sheet.getRange(rowIndex, 11).setValue('UTR Submitted');
    }
    sheet.getRange(rowIndex, 12).setValue(safeCell_(utr));
    return registrationResponse_({ type: 'mahabba-utr', ok: true, submissionId: submissionId });
  } catch (_) {
    return registrationResponse_({ type: 'mahabba-utr', ok: false, submissionId: submissionId });
  } finally {
    lock.releaseLock();
  }
}

function updatePaymentStatus_(form, requestId) {
  const auth = requireAdmin_(form, 'updatePaymentStatus', requestId);
  if (auth.errorResponse) return auth.errorResponse;
  const rowKey = clean_(form.rowKey, 80);
  const preferredRow = Number(form.rowNumber || 0);
  const nextStatus = clean_(form.paymentStatus, 20) === 'Paid' ? 'Paid' : 'Pending';
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = dataSheet_();
    const rowIndex = findRowByKey_(sheet, HEADERS.length, 0, rowKey, preferredRow);
    if (!rowIndex) {
      return adminResponse_({ action: 'updatePaymentStatus', ok: false, requestId: requestId, error: 'രജിസ്ട്രേഷൻ കണ്ടെത്താനായില്ല.' });
    }
    sheet.getRange(rowIndex, 11).setValue(nextStatus);
    return adminResponse_({ action: 'updatePaymentStatus', ok: true, requestId: requestId, stats: getStatsForScope_(auth.scope) });
  } catch (_) {
    return adminResponse_({ action: 'updatePaymentStatus', ok: false, requestId: requestId, error: 'പേയ്‌മെന്റ് സ്റ്റാറ്റസ് മാറ്റാൻ കഴിഞ്ഞില്ല.' });
  } finally {
    lock.releaseLock();
  }
}

function updateAttendance_(form, requestId) {
  const auth = requireAdmin_(form, 'updateAttendance', requestId);
  if (auth.errorResponse) return auth.errorResponse;
  const rowKey = clean_(form.rowKey, 80);
  const preferredRow = Number(form.rowNumber || 0);
  const present = clean_(form.attendance, 20) === 'Present';
  const markPaid = form.markPaid === 'true';
  const receivedRaw = clean_(form.receivedBy, 20).toUpperCase();
  const receivedBy = (receivedRaw === 'ASLAM' || receivedRaw === 'MUNAWWAR' || receivedRaw === 'SHAHANA') ? receivedRaw : 'RAMSHAD';
  const markedRaw = clean_(form.markedBy, 20).toUpperCase();
  const markedBy = (markedRaw === 'ASLAM' || markedRaw === 'MUNAWWAR' || markedRaw === 'SHAHANA' || markedRaw === 'RAMSHAD') ? markedRaw : receivedBy;
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = dataSheet_();
    const rowIndex = findRowByKey_(sheet, HEADERS.length, 0, rowKey, preferredRow);
    if (!rowIndex) {
      return adminResponse_({ action: 'updateAttendance', ok: false, requestId: requestId, error: 'രജിസ്ട്രേഷൻ കണ്ടെത്താനായില്ല.' });
    }
    const timeLabel = present ? Utilities.formatDate(new Date(), TIME_ZONE, 'hh:mm a') : '';
    if (markPaid) {
      sheet.getRange(rowIndex, 11).setValue('Paid');
      if (!String(sheet.getRange(rowIndex, 12).getValue() || '').trim()) {
        sheet.getRange(rowIndex, 12).setValue('Spot');
      }
      sheet.getRange(rowIndex, 15).setValue(receivedBy);
    }
    sheet.getRange(rowIndex, 13, 1, 2).setValues([[present ? 'Present' : '', timeLabel]]);
    sheet.getRange(rowIndex, 16).setValue(present ? markedBy : '');
    return adminResponse_({ action: 'updateAttendance', ok: true, requestId: requestId, stats: getStatsForScope_(auth.scope) });
  } catch (_) {
    return adminResponse_({ action: 'updateAttendance', ok: false, requestId: requestId, error: 'അറ്റൻഡൻസ് സേവ് ചെയ്യാൻ കഴിഞ്ഞില്ല.' });
  } finally {
    lock.releaseLock();
  }
}

function spotRegister_(form, requestId) {
  const auth = requireAdmin_(form, 'spotRegister', requestId);
  if (auth.errorResponse) return auth.errorResponse;
  const name = clean_(form.name, 120);
  const sex = clean_(form.sex, 12).toLowerCase() === 'female' ? 'female' : 'male';
  const phone = clean_(form.phone, 24);
  const whatsapp = clean_(form.whatsapp, 24) || phone;
  const district = clean_(form.district, 60) || 'തൃശ്ശൂർ';
  const place = clean_(form.place, 120);
  const paid = form.paid !== 'false';
  const present = form.present !== 'false';
  const receivedRaw = clean_(form.receivedBy, 20).toUpperCase();
  const receivedBy = (receivedRaw === 'ASLAM' || receivedRaw === 'MUNAWWAR' || receivedRaw === 'SHAHANA') ? receivedRaw : 'RAMSHAD';
  if (!name || !phone) {
    return adminResponse_({ action: 'spotRegister', ok: false, requestId: requestId, error: 'പേരും മൊബൈൽ നമ്പറും നിർബന്ധമാണ്.' });
  }
  const now = new Date();
  const timeLabel = present ? Utilities.formatDate(now, TIME_ZONE, 'hh:mm a') : '';
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = dataSheet_();
    const rowValues = [
      now,
      "'" + name,
      sex,
      '',
      '',
      "'" + phone,
      "'" + whatsapp,
      district,
      "'" + place,
      'Yes',
      paid ? 'Paid' : 'Pending',
      paid ? 'Spot Admission' : '',
      present ? 'Present' : '',
      timeLabel,
      paid ? receivedBy : '',
      present ? receivedBy : ''
    ];
    sheet.appendRow(rowValues);
    return adminResponse_({ action: 'spotRegister', ok: true, requestId: requestId, stats: getStatsForScope_(auth.scope) });
  } catch (_) {
    return adminResponse_({ action: 'spotRegister', ok: false, requestId: requestId, error: 'സ്പോട്ട് രജിസ്ട്രേഷൻ സേവ് ചെയ്യാൻ കഴിഞ്ഞില്ല.' });
  } finally {
    lock.releaseLock();
  }
}

function purgeDelegate_(form, requestId) {
  const auth = requireAdmin_(form, 'purgeDelegate', requestId);
  if (auth.errorResponse) return auth.errorResponse;
  const rowKey = clean_(form.rowKey, 80);
  const preferredRow = Number(form.rowNumber || 0);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const trash = trashSheet_();
    const rowIndex = findRowByKey_(trash, TRASH_HEADERS.length, 1, rowKey, preferredRow);
    if (!rowIndex) {
      return adminResponse_({ action: 'purgeDelegate', ok: false, requestId: requestId, error: 'ട്രഷിൽ ഈ വിവരം കണ്ടെത്താനായില്ല.' });
    }
    trash.deleteRow(rowIndex);
    return adminResponse_({ action: 'purgeDelegate', ok: true, requestId: requestId, stats: getStatsForScope_(auth.scope) });
  } catch (_) {
    return adminResponse_({ action: 'purgeDelegate', ok: false, requestId: requestId, error: 'സ്ഥിരമായി ഡിലീറ്റ് ചെയ്യാൻ കഴിഞ്ഞില്ല.' });
  } finally {
    lock.releaseLock();
  }
}

function spreadsheet_() {
  return SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById(
    PropertiesService.getScriptProperties().getProperty('MAHABBA_SHEET_ID') || '1ZPv-ZoHZexq3-ja82iF3xZ23l_BaOg2QSypXtpECbCs'
  );
}

function dataSheet_() {
  const spreadsheet = spreadsheet_();
  let sheet = spreadsheet.getSheetByName(DATA_TAB);
  if (!sheet) sheet = spreadsheet.insertSheet(DATA_TAB);
  const cache = CacheService.getScriptCache();
  if (!cache.get('mahabba-sheet-ready')) {
    if (sheet.getLastRow() === 0) sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    cache.put('mahabba-sheet-ready', '1', 21600);
  }
  return sheet;
}

function trashSheet_() {
  const spreadsheet = spreadsheet_();
  let sheet = spreadsheet.getSheetByName(TRASH_TAB);
  if (!sheet) sheet = spreadsheet.insertSheet(TRASH_TAB);
  const cache = CacheService.getScriptCache();
  if (!cache.get('mahabba-trash-ready')) {
    if (sheet.getLastRow() === 0) sheet.getRange(1, 1, 1, TRASH_HEADERS.length).setValues([TRASH_HEADERS]);
    cache.put('mahabba-trash-ready', '1', 21600);
  }
  return sheet;
}

function campaignSheet_() {
  const spreadsheet = spreadsheet_();
  let sheet = spreadsheet.getSheetByName(CAMPAIGN_TAB);
  if (!sheet) sheet = spreadsheet.insertSheet(CAMPAIGN_TAB);
  const cache = CacheService.getScriptCache();
  if (!cache.get('mahabba-campaign-ready')) {
    if (sheet.getLastRow() === 0) sheet.getRange(1, 1, 1, CAMPAIGN_HEADERS.length).setValues([CAMPAIGN_HEADERS]);
    cache.put('mahabba-campaign-ready', '1', 21600);
  }
  return sheet;
}

function womenCampaignSheet_() {
  const spreadsheet = spreadsheet_();
  let sheet = spreadsheet.getSheetByName(WOMEN_CAMPAIGN_TAB);
  if (!sheet) sheet = spreadsheet.insertSheet(WOMEN_CAMPAIGN_TAB);
  const cache = CacheService.getScriptCache();
  if (!cache.get('mahabba-women-campaign-ready')) {
    if (sheet.getLastRow() === 0) sheet.getRange(1, 1, 1, CAMPAIGN_HEADERS.length).setValues([CAMPAIGN_HEADERS]);
    cache.put('mahabba-women-campaign-ready', '1', 21600);
  }
  return sheet;
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Mahabba Admin')
    .addItem('Add / update admin login', 'configureAdminUser')
    .addItem('Remove admin login', 'removeAdminUser')
    .addToUi();
}

function configureAdminUser() {
  const ui = SpreadsheetApp.getUi();
  const usernameResult = ui.prompt('Admin login setup', 'Enter a username (letters, numbers, dot, dash, underscore, or email):', ui.ButtonSet.OK_CANCEL);
  if (usernameResult.getSelectedButton() !== ui.Button.OK) return;
  const username = normalizeUsername_(usernameResult.getResponseText());
  if (!/^[a-z0-9._@-]{3,64}$/.test(username)) {
    ui.alert('Use a username between 3 and 64 characters: letters, numbers, dot, dash, underscore, or @.');
    return;
  }
  const html = HtmlService.createHtmlOutput(adminPasswordDialogHtml_(username)).setWidth(390).setHeight(300);
  ui.showModalDialog(html, 'Set admin password');
}

function saveAdminUser(usernameInput, passwordInput) {
  const username = normalizeUsername_(usernameInput);
  const password = String(passwordInput || '');
  if (!/^[a-z0-9._@-]{3,64}$/.test(username)) throw new Error('Invalid username.');
  if (password.length < 14 || password.length > 256) {
    throw new Error('Choose a password between 14 and 256 characters.');
  }
  const properties = PropertiesService.getScriptProperties();
  const users = readAdminUsers_();
  const salt = Utilities.getUuid() + Utilities.getUuid();
  users[username] = { salt: salt, hash: passwordHash_(password, salt, PASSWORD_HASH_ROUNDS), rounds: PASSWORD_HASH_ROUNDS, active: true };
  properties.setProperty('MAHABBA_ADMIN_USERS', JSON.stringify(users));
  return 'Admin login saved.';
}

function adminPasswordDialogHtml_(username) {
  const safeUsername = JSON.stringify(username).replace(/</g, '\\u003c');
  return '<!doctype html><html><head><base target="_top"><meta charset="utf-8">' +
    '<style>body{font:14px Arial,sans-serif;color:#392d37;padding:8px 14px}label{display:block;margin:12px 0 5px;font-weight:600}input{box-sizing:border-box;width:100%;height:40px;padding:8px 10px;border:1px solid #d8c5cc;border-radius:7px;font-size:15px}button{margin-top:18px;padding:10px 16px;border:0;border-radius:7px;background:#974665;color:#fff;font-weight:700}#status{min-height:20px;color:#974665}</style></head><body>' +
    '<p>Set a private password for <strong id="username"></strong>. Use 14 characters or more.</p>' +
    '<label for="password">Password</label><input id="password" type="password" minlength="14" maxlength="256" autocomplete="new-password" required>' +
    '<button id="save" type="button" onclick="save()">Save admin login</button><p id="status" role="status"></p>' +
    '<script>const username=' + safeUsername + ';document.getElementById("username").textContent=username;function save(){const password=document.getElementById("password").value;const status=document.getElementById("status");const button=document.getElementById("save");if(password.length<14){status.textContent="Password must be at least 14 characters.";return;}button.disabled=true;status.textContent="Saving…";google.script.run.withSuccessHandler(function(){document.getElementById("password").value="";status.textContent="Admin login saved. You can close this window.";}).withFailureHandler(function(error){status.textContent=error.message||"Could not save this login.";button.disabled=false;}).saveAdminUser(username,password);}</script>' +
    '</body></html>';
}

function removeAdminUser() {
  const ui = SpreadsheetApp.getUi();
  const result = ui.prompt('Remove admin login', 'Enter the username to remove:', ui.ButtonSet.OK_CANCEL);
  if (result.getSelectedButton() !== ui.Button.OK) return;
  const username = normalizeUsername_(result.getResponseText());
  const users = readAdminUsers_();
  if (!users[username]) {
    ui.alert('That admin username was not found.');
    return;
  }
  delete users[username];
  PropertiesService.getScriptProperties().setProperty('MAHABBA_ADMIN_USERS', JSON.stringify(users));
  ui.alert('Admin login removed.');
}

function readAdminUsers_() {
  try {
    const users = JSON.parse(PropertiesService.getScriptProperties().getProperty('MAHABBA_ADMIN_USERS') || '{}');
    return users && typeof users === 'object' && !Array.isArray(users) ? users : {};
  } catch (_) {
    return {};
  }
}

function passwordHash_(password, salt, rounds) {
  const totalRounds = Number(rounds) > 0 ? Number(rounds) : PASSWORD_HASH_ROUNDS;
  let digest = String(password) + ':' + String(salt);
  for (let i = 0; i < totalRounds; i++) {
    digest = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(digest, salt, Utilities.Charset.UTF_8));
  }
  return digest;
}

function constantTimeEquals_(left, right) {
  left = String(left);
  right = String(right);
  let mismatch = left.length ^ right.length;
  const length = Math.max(left.length, right.length);
  for (let i = 0; i < length; i++) mismatch |= (left.charCodeAt(i) || 0) ^ (right.charCodeAt(i) || 0);
  return mismatch === 0;
}

function digestText_(value) {
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(value), Utilities.Charset.UTF_8)).replace(/=+$/g, '');
}

function normalizeUsername_(value) {
  return clean_(value, 64).toLowerCase();
}

function adminResponse_(data) {
  data.type = 'mahabba-admin';
  return messageResponse_(data);
}

function registrationResponse_(data) {
  return messageResponse_(data);
}

function messageResponse_(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function ageOn_(birthDate, eventDate) {
  if (isNaN(birthDate.getTime())) return 0;
  let age = eventDate.getUTCFullYear() - birthDate.getUTCFullYear();
  if (eventDate.getUTCMonth() < birthDate.getUTCMonth() ||
      (eventDate.getUTCMonth() === birthDate.getUTCMonth() && eventDate.getUTCDate() < birthDate.getUTCDate())) age--;
  return age;
}

function clean_(value, maxLength) {
  return String(value || '').trim().replace(/[\u0000-\u001f\u007f]/g, '').slice(0, maxLength);
}

function safeCell_(value) {
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}
