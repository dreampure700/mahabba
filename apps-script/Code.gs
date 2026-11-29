const EVENT_DATE = new Date(Date.UTC(2026, 11, 27));
const TIME_ZONE = 'Asia/Kolkata';
const DATA_TAB = 'Mahabba Data';
const HEADERS = ['Submitted At', 'Name', 'Sex', 'Date of Birth', 'Age on Event Day', 'Mobile Number', 'WhatsApp Number', 'District', 'Place', 'Contact Consent'];
const DISTRICTS = ['തിരുവനന്തപുരം', 'കൊല്ലം', 'പത്തനംതിട്ട', 'ആലപ്പുഴ', 'കോട്ടയം', 'ഇടുക്കി', 'എറണാകുളം', 'തൃശ്ശൂർ', 'പാലക്കാട്', 'മലപ്പുറം', 'കോഴിക്കോട്', 'വയനാട്', 'കണ്ണൂർ', 'കാസർഗോഡ്'];

function doGet(e) {
  const callback = String(e.parameter.callback || '');
  const key = String(e.parameter.key || '');
  const expectedKey = PropertiesService.getScriptProperties().getProperty('MAHABBA_ADMIN_KEY');
  let result;
  if (!expectedKey || key !== expectedKey) {
    result = { ok: false, code: 'UNAUTHORIZED', error: 'അഡ്മിൻ പാസ്‌കോഡ് ശരിയല്ല.' };
  } else if (e.parameter.action !== 'stats') {
    result = { ok: false, error: 'അജ്ഞാത അഭ്യർത്ഥന.' };
  } else {
    try {
      result = { ok: true, stats: getStats_() };
    } catch (error) {
      result = { ok: false, error: 'Google Sheet ഡാറ്റ വായിക്കാൻ കഴിഞ്ഞില്ല.' };
    }
  }
  const json = JSON.stringify(result).replace(/</g, '\\u003c');
  if (/^mahabbaCb[a-f0-9]+$/.test(callback)) {
    return ContentService.createTextOutput(callback + '(' + json + ');').setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const form = e.parameter || {};
  const submissionId = clean_(form.submissionId, 80);
  try {
    const name = clean_(form.name, 120);
    const sex = String(form.sex || '').toLowerCase();
    const dob = String(form.dob || '');
    const phone = clean_(form.phone, 30);
    const district = clean_(form.district, 40);
    const place = clean_(form.place, 100);
    const consent = form.consent === 'on';
    const whatsapp = form.sameWhatsapp === 'on' ? phone : clean_(form.whatsapp, 30);
    if (name.length < 2 || !['male', 'female'].includes(sex) || !/^\d{4}-\d{2}-\d{2}$/.test(dob) || !phone || !whatsapp || !DISTRICTS.includes(district) || place.length < 2 || !consent) {
      throw new Error('Invalid registration data');
    }
    const age = ageOn_(new Date(dob + 'T00:00:00Z'), EVENT_DATE);
    if (age < (sex === 'female' ? 18 : 21)) throw new Error('Age requirement not met');
    if (submissionId) {
      const cache = CacheService.getScriptCache();
      if (cache.get('submission:' + submissionId)) return responsePage_({ type: 'mahabba-registration', ok: true, submissionId: submissionId });
    }
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const sheet = dataSheet_();
      sheet.appendRow([new Date(), safeCell_(name), sex, dob, age, safeCell_(phone), safeCell_(whatsapp), district, safeCell_(place), 'Yes']);
      if (submissionId) CacheService.getScriptCache().put('submission:' + submissionId, 'saved', 21600);
    } finally {
      lock.releaseLock();
    }
    return responsePage_({ type: 'mahabba-registration', ok: true, submissionId: submissionId });
  } catch (error) {
    return responsePage_({ type: 'mahabba-registration', ok: false, submissionId: submissionId });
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
  let male = 0, female = 0, todayCount = 0, monthCount = 0, last7Days = 0;
  const dayStart = new Date(today + 'T00:00:00+05:30');
  const weekStart = new Date(dayStart.getTime() - 6 * 86400000);
  rows.forEach(row => {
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
  });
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
    activeDistricts: Object.values(districtMap).filter(count => count > 0).length,
    activePlaces: Object.keys(placeMap).length,
    ageBands: Object.keys(ageMap).map(label => ({ label: label, count: ageMap[label] })),
    districts: districts, places: places, daily: daily, dailyHistory: dailyHistory,
    averagePerDay: elapsedDays ? Math.round(total / elapsedDays * 10) / 10 : 0,
    peakDay: peak ? { date: peak, label: Utilities.formatDate(new Date(peak + 'T00:00:00+05:30'), TIME_ZONE, 'dd MMM yyyy'), count: dailyMap[peak] } : null,
    updatedAt: Utilities.formatDate(new Date(), TIME_ZONE, 'dd MMM yyyy, hh:mm a')
  };
}

function dataSheet_() {
  const properties = PropertiesService.getScriptProperties();
  const sheetId = properties.getProperty('MAHABBA_SHEET_ID') || '1ZPv-ZoHZexq3-ja82iF3xZ23l_BaOg2QSypXtpECbCs';
  const spreadsheet = SpreadsheetApp.openById(sheetId);
  let sheet = spreadsheet.getSheetByName(DATA_TAB);
  if (!sheet) sheet = spreadsheet.insertSheet(DATA_TAB);
  if (sheet.getLastRow() === 0) sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  return sheet;
}

function responsePage_(data) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  const html = '<!doctype html><meta charset="utf-8"><script>parent.postMessage(' + json + ',"*");</script>';
  return HtmlService.createHtmlOutput(html).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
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
