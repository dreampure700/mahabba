const form = document.querySelector('#registration-form');
const t = key => window.MahabbaLanguage?.t(key) ?? key;
const success = document.querySelector('#form-success');
const consentError = document.querySelector('.consent-error');
const formStatus = document.querySelector('#form-status');
const submitButton = form.querySelector('.submit-button');
const paymentTitle = document.querySelector('#payment-box .payment-title');
const paymentInstructions = document.querySelector('#payment-instructions');
const upiPayLink = document.querySelector('#upi-pay-link');
const upiIdRow = document.querySelector('#upi-id-row');
const upiIdText = document.querySelector('#upi-id-text');
const copyUpiButton = document.querySelector('#copy-upi');
const paymentPendingNote = document.querySelector('#payment-pending-note');
const utrInput = document.querySelector('#utr-input');
const utrSubmitButton = document.querySelector('#utr-submit');
const utrStatus = document.querySelector('#utr-status');
const whatsappConfirmLink = document.querySelector('#whatsapp-confirm');
const successVenue = document.querySelector('#success-venue');
const successVenueLabel = document.querySelector('#success-venue-label');
const successVenueText = document.querySelector('#success-venue-text');
let lastSubmissionId = '';
let lastRegistrantName = '';
let lastRegistrantPhone = '';
let lastRegistrantSex = '';
const registrationDialog = document.querySelector('#registration-dialog');
const openRegistrationButton = document.querySelector('#open-registration');
const closeRegistrationButton = document.querySelector('#close-registration');
form.elements.formLoadedAt.value = String(Date.now());

function openRegistrationModal() {
  if (registrationDialog.open) return;
  registrationDialog.showModal();
  document.body.classList.add('dialog-open');
}
openRegistrationButton.addEventListener('click', openRegistrationModal);
closeRegistrationButton.addEventListener('click', () => registrationDialog.close());
registrationDialog.addEventListener('click', (event) => {
  if (event.target === registrationDialog) registrationDialog.close();
});
registrationDialog.addEventListener('close', () => {
  document.body.classList.remove('dialog-open');
  openRegistrationButton.focus();
});
const eventStartsAt = new Date('2026-12-27T09:00:00+05:30');
const eventEndsAt = new Date('2026-12-27T16:30:00+05:30');
const formatNumber = value => new Intl.NumberFormat(window.MahabbaLanguage?.code === 'ml' ? 'ml-IN' : 'en-IN', { minimumIntegerDigits: 2, useGrouping: false }).format(value);
const countdown = {
  days: document.querySelector('#days'),
  hours: document.querySelector('#hours'),
  minutes: document.querySelector('#minutes'),
  seconds: document.querySelector('#seconds'),
};
const eventStatus = document.querySelector('#event-status');

function updateCountdown() {
  const now = Date.now();
  if (now >= eventEndsAt.getTime()) {
    Object.values(countdown).forEach((element) => { element.textContent = '00'; });
    eventStatus.textContent = t('eventEnded');
    eventStatus.hidden = false;
    return;
  }
  if (now >= eventStartsAt.getTime()) {
    Object.values(countdown).forEach((element) => { element.textContent = '00'; });
    eventStatus.textContent = t('eventNow');
    eventStatus.hidden = false;
    return;
  }
  const remaining = eventStartsAt.getTime() - now;
  countdown.days.textContent = formatNumber(Math.floor(remaining / 86_400_000));
  countdown.hours.textContent = formatNumber(Math.floor((remaining % 86_400_000) / 3_600_000));
  countdown.minutes.textContent = formatNumber(Math.floor((remaining % 3_600_000) / 60_000));
  countdown.seconds.textContent = formatNumber(Math.floor((remaining % 60_000) / 1_000));
}
updateCountdown();
window.setInterval(updateCountdown, 1000);

function clearError(input) {
  input.closest('.field')?.classList.remove('invalid');
  const message = input.closest('.field')?.querySelector('.field-error');
  if (message) message.textContent = '';
}
form.querySelectorAll('.field input').forEach((input) => {
  input.addEventListener('input', () => clearError(input));
  input.addEventListener('change', () => clearError(input));
});
form.elements.consent.addEventListener('change', () => { consentError.textContent = ''; });

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  let valid = true;
  form.querySelectorAll('.field input').forEach((input) => {
    clearError(input);
    if ((input.required || input.value.trim()) && !input.checkValidity()) {
      valid = false;
      input.closest('.field').classList.add('invalid');
      const label = input.closest('.field').childNodes[0].textContent.trim();
      const message = input.validity.typeMismatch ? t('invalidEmail')
        : input.validity.tooShort ? t('moreDetails')
        : t('requiredField').replace('{field}', label);
      input.closest('.field').querySelector('.field-error').textContent = message;
    }
  });
  if (!form.elements.consent.checked) {
    consentError.textContent = t('consentRequired');
    valid = false;
  }
  if (!valid) {
    form.querySelector('.field.invalid input')?.focus();
    return;
  }
  const endpoint = String(window.MAHABBA_APPS_SCRIPT_URL || '').trim();
  if (!endpoint) {
    formStatus.textContent = t('registrationUnavailable');
    formStatus.hidden = false;
    return;
  }
  formStatus.hidden = true;
  form.elements.formLoadedAt.value = form.elements.formLoadedAt.value || String(Date.now());
  const submissionId = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const payload = new URLSearchParams(new FormData(form));
  payload.set('submissionId', submissionId);

  submitButton.disabled = true;
  submitButton.textContent = t('sending');
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      body: payload,
      signal: controller.signal,
    });
    const data = await response.json();
    if (!response.ok || !data?.ok || data.submissionId !== submissionId) {
      throw new Error('Submission failed');
    }
    lastSubmissionId = submissionId;
    lastRegistrantName = form.elements.name.value.trim();
    lastRegistrantPhone = form.elements.phone.value.trim();
    lastRegistrantSex = form.elements.sex.value;
    setupPaymentActions();
    form.classList.add('is-submitted');
    success.hidden = false;
    success.querySelector('strong').focus?.();
  } catch (_) {
    formStatus.textContent = t('submissionFailed');
    formStatus.hidden = false;
  } finally {
    window.clearTimeout(timeout);
    submitButton.disabled = false;
    submitButton.textContent = t('submitRegistration');
  }
});

function setupPaymentActions() {
  if (successVenue && (lastRegistrantSex === 'female' || lastRegistrantSex === 'male')) {
    const isFemale = lastRegistrantSex === 'female';
    successVenue.className = `success-venue ${isFemale ? 'ladies' : 'gents'}`;
    successVenueLabel.textContent = t(isFemale ? 'ladiesVenueLabel' : 'gentsVenueLabel');
    successVenueText.textContent = t(isFemale ? 'ladiesVenueText' : 'gentsVenueText');
    successVenue.href = isFemale
      ? 'https://www.google.com/maps/dir/?api=1&destination=JMA+Conference+Hall,+Near+Salafi+Masjid,+Poothole,+Thrissur'
      : 'https://www.google.com/maps/dir/?api=1&destination=Ambilikala+Arcade,+Kottappuram+Bridge,+M.+G.+Road,+Thrissur';
    successVenue.hidden = false;
  }
  const cfg = window.MAHABBA_PAYMENT_CONFIG || {};
  const configuredAmount = Number(cfg.amount);
  const amount = Number.isFinite(configuredAmount) && configuredAmount > 0 ? configuredAmount : 1200;
  const amountText = new Intl.NumberFormat(window.MahabbaLanguage?.code === 'ml' ? 'ml-IN' : 'en-IN', {
    style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0,
  }).format(amount);
  const upiId = String(cfg.upiId || '').trim();
  const upiName = String(cfg.upiName || 'Mahabba Workshop').trim();
  const waRaw = String(cfg.whatsappNumber || '').replace(/\D/g, '');
  const waDigits = waRaw.length === 10 ? `91${waRaw}` : waRaw;

  if (upiId) {
    const note = `Mahabba Workshop - ${lastRegistrantName || 'Registration'}`.slice(0, 60);
    const params = new URLSearchParams({ pa: upiId, pn: upiName, cu: 'INR', tn: note });
    upiPayLink.href = `upi://pay?${params.toString()}`;
    upiPayLink.textContent = t('payViaUpi').replace('{amount}', amountText);
    upiPayLink.hidden = false;
    upiIdText.textContent = upiId;
    upiIdRow.hidden = false;
    paymentPendingNote.hidden = true;
  } else {
    upiPayLink.hidden = true;
    upiIdRow.hidden = true;
    paymentPendingNote.hidden = false;
  }
  if (paymentTitle) paymentTitle.textContent = t('payFeeTitle').replace('{amount}', amountText);
  if (paymentInstructions) paymentInstructions.textContent = t('paymentInstructions').replace('{amount}', amountText);

  if (waDigits.length >= 7) {
    const utrVal = utrInput.value.trim();
    const lines = [
      `Assalamu alaikum, I registered for Mahabba Workshop (Fee: ₹${amount}).`,
      `Name: ${lastRegistrantName}`,
      `Mobile: ${lastRegistrantPhone}`,
      utrVal ? `UTR / Ref: ${utrVal}` : '',
    ].filter(Boolean).join('\n');
    whatsappConfirmLink.href = `https://wa.me/${waDigits}?text=${encodeURIComponent(lines)}`;
    whatsappConfirmLink.hidden = false;
  } else {
    whatsappConfirmLink.hidden = true;
  }
}

document.addEventListener('mahabba-language-change', () => {
  if (lastSubmissionId && !success.hidden) setupPaymentActions();
});

copyUpiButton?.addEventListener('click', async () => {
  const upiId = upiIdText?.textContent?.trim();
  if (!upiId) return;
  try {
    await navigator.clipboard.writeText(upiId);
    copyUpiButton.textContent = t('copiedUpi');
    window.setTimeout(() => { copyUpiButton.textContent = t('copyUpi'); }, 2000);
  } catch (_) {}
});

utrSubmitButton?.addEventListener('click', async () => {
  const utr = utrInput.value.trim().replace(/\s+/g, '');
  if (!/^[A-Za-z0-9_-]{6,40}$/.test(utr)) {
    utrStatus.textContent = t('utrInvalid');
    utrStatus.className = 'utr-status error';
    return;
  }
  const endpoint = String(window.MAHABBA_APPS_SCRIPT_URL || '').trim();
  if (!endpoint || !lastSubmissionId) {
    utrStatus.textContent = t('utrFailed');
    utrStatus.className = 'utr-status error';
    return;
  }
  utrSubmitButton.disabled = true;
  utrSubmitButton.textContent = t('savingUtr');
  utrStatus.textContent = '';
  try {
    const payload = new URLSearchParams({ action: 'submitUtr', submissionId: lastSubmissionId, utr });
    const response = await fetch(endpoint, { method: 'POST', body: payload });
    const data = await response.json();
    if (!response.ok || !data?.ok) throw new Error('UTR save failed');
    utrStatus.textContent = t('utrSaved');
    utrStatus.className = 'utr-status ok';
    setupPaymentActions();
  } catch (_) {
    utrStatus.textContent = t('utrFailed');
    utrStatus.className = 'utr-status error';
  } finally {
    utrSubmitButton.disabled = false;
    utrSubmitButton.textContent = t('saveUtr');
  }
});

const petalField = document.querySelector('.petal-field');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
function releasePetal() {
  if (reducedMotion.matches || document.hidden) return;
  const petal = document.createElement('span');
  const isLeaf = Math.random() < 0.42;
  petal.className = isLeaf ? 'petal petal-leaf' : 'petal';
  if (isLeaf) {
    petal.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13.5 2.5C7.6 2.5 3 7.1 3 13c5.9 0 10.5-4.6 10.5-10.5Z"/></svg>';
  } else {
    petal.textContent = ['✿', '❀'][Math.floor(Math.random() * 2)];
  }
  petal.style.left = `${Math.random() * 100}vw`;
  petal.style.fontSize = `${8 + Math.random() * 7}px`;
  petal.style.setProperty('--drift', `${Math.round(Math.random() * 90 - 45)}px`);
  petal.style.animationDuration = `${11 + Math.random() * 8}s`;
  petalField.append(petal);
  petal.addEventListener('animationend', () => petal.remove(), { once: true });
}
if (!reducedMotion.matches) {
  window.setInterval(releasePetal, 1800);
  releasePetal();
}



// Eligibility and same-number handling for the registration form.
const sameNumberBox = form.elements.sameWhatsapp;
const whatsappNumber = form.elements.whatsapp;
const whatsappNumberField = form.querySelector('.whatsapp-field');
const registrationSex = form.elements.sex;
const registrationDob = form.elements.dob;
function syncWhatsappNumber() {
  const isSame = sameNumberBox.checked;
  whatsappNumberField.hidden = isSame;
  whatsappNumber.disabled = isSame;
  whatsappNumber.required = !isSame;
  if (isSame) clearError(whatsappNumber);
}
sameNumberBox.addEventListener('change', syncWhatsappNumber);
syncWhatsappNumber();

// A waiting service worker exposes an explicit refresh action instead of replacing an open page silently.
const updateBanner = document.querySelector('#update-banner');
const applyUpdateButton = document.querySelector('#apply-update');
const dismissUpdateButton = document.querySelector('#dismiss-update');
let waitingServiceWorker = null;
let reloadAfterUpdate = false;
if ('serviceWorker' in navigator) {
  let hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) {
      hadController = true;
      return;
    }
    if (reloadAfterUpdate) return;
    reloadAfterUpdate = true;
    window.location.reload();
  });

  navigator.serviceWorker.register('/service-worker.js', { updateViaCache: 'none' }).then((registration) => {
    const offerWaitingWorker = () => {
      if (!registration.waiting || !navigator.serviceWorker.controller) return;
      waitingServiceWorker = registration.waiting;
      updateBanner.hidden = false;
    };
    offerWaitingWorker();
    registration.addEventListener('updatefound', () => {
      const installingWorker = registration.installing;
      installingWorker?.addEventListener('statechange', () => {
        if (installingWorker.state === 'installed' && navigator.serviceWorker.controller) offerWaitingWorker();
      });
    });
    const checkForUpdate = () => {
      if (!document.hidden) registration.update().catch(() => {});
    };
    window.addEventListener('focus', checkForUpdate);
    document.addEventListener('visibilitychange', checkForUpdate);
    window.setInterval(() => registration.update().catch(() => {}), 30 * 60 * 1000);
  }).catch((error) => console.error('Mahabba offline app setup failed.', error));
}
applyUpdateButton.addEventListener('click', () => {
  waitingServiceWorker?.postMessage({ type: 'ACTIVATE_UPDATE' });
});
dismissUpdateButton.addEventListener('click', () => { updateBanner.hidden = true; });
registrationSex.addEventListener('change', checkWorkshopAge);
registrationDob.addEventListener('change', checkWorkshopAge);
form.querySelectorAll('.field select').forEach((control) => {
  control.addEventListener('change', () => clearError(control));
});
form.addEventListener('submit', (event) => {
  let valid = true;
  form.querySelectorAll('.field input, .field select').forEach((control) => {
    if (control.disabled) return;
    clearError(control);
    if (control.checkValidity()) return;
    valid = false;
    control.closest('.field').classList.add('invalid');
    const label = control.closest('.field').childNodes[0].textContent.trim();
    const message = control.validity.patternMismatch ? t('validNumber')
      : control.validity.tooShort ? t('moreDetails')
      : t('requiredField').replace('{field}', label);
    control.closest('.field').querySelector('.field-error').textContent = message;
  });
  if (!checkWorkshopAge()) valid = false;
  if (!valid) {
    event.preventDefault();
    event.stopImmediatePropagation();
    form.querySelector('.field.invalid input, .field.invalid select')?.focus();
  }
}, true);


// Keep an age-ineligible value visible after required-field checks run.
function checkWorkshopAge() {
  if (!registrationSex.value || !registrationDob.value || !registrationDob.checkValidity()) return true;
  const born = new Date(registrationDob.value + 'T00:00:00Z');
  const workshopDay = new Date('2026-12-27T00:00:00Z');
  let age = workshopDay.getUTCFullYear() - born.getUTCFullYear();
  if (workshopDay.getUTCMonth() < born.getUTCMonth() ||
      (workshopDay.getUTCMonth() === born.getUTCMonth() && workshopDay.getUTCDate() < born.getUTCDate())) age--;
  const minimumAge = registrationSex.value === 'female' ? 18 : 21;
  if (age >= minimumAge) {
    clearError(registrationDob);
    return true;
  }
  registrationDob.closest('.field').classList.add('invalid');
  registrationDob.closest('.field').querySelector('.field-error').textContent = t(registrationSex.value === 'female' ? 'femaleAgeError' : 'maleAgeError');
  return false;
}
