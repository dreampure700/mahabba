const form = document.querySelector('#registration-form');
const success = document.querySelector('#form-success');
const consentError = document.querySelector('.consent-error');
const formStatus = document.querySelector('#form-status');
const submitButton = form.querySelector('.submit-button');
const registrationDialog = document.querySelector('#registration-dialog');
const openRegistrationButton = document.querySelector('#open-registration');
const closeRegistrationButton = document.querySelector('#close-registration');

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
window.setTimeout(openRegistrationModal, 350);

const eventStartsAt = new Date('2026-12-27T09:00:00+05:30');
const eventEndsAt = new Date('2026-12-27T16:00:00+05:30');
const numberFormat = new Intl.NumberFormat('ml-IN', { minimumIntegerDigits: 2, useGrouping: false });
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
    eventStatus.textContent = 'ശില്പശാല സമാപിച്ചു.';
    eventStatus.hidden = false;
    return;
  }
  if (now >= eventStartsAt.getTime()) {
    Object.values(countdown).forEach((element) => { element.textContent = '00'; });
    eventStatus.textContent = 'ശില്പശാല ഇപ്പോൾ നടക്കുന്നു.';
    eventStatus.hidden = false;
    return;
  }
  const remaining = eventStartsAt.getTime() - now;
  countdown.days.textContent = numberFormat.format(Math.floor(remaining / 86_400_000));
  countdown.hours.textContent = numberFormat.format(Math.floor((remaining % 86_400_000) / 3_600_000));
  countdown.minutes.textContent = numberFormat.format(Math.floor((remaining % 3_600_000) / 60_000));
  countdown.seconds.textContent = numberFormat.format(Math.floor((remaining % 60_000) / 1_000));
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

form.addEventListener('submit', (event) => {
  event.preventDefault();
  let valid = true;
  form.querySelectorAll('.field input').forEach((input) => {
    clearError(input);
    if ((input.required || input.value.trim()) && !input.checkValidity()) {
      valid = false;
      input.closest('.field').classList.add('invalid');
      const label = input.closest('.field').childNodes[0].textContent.trim();
      const message = input.validity.typeMismatch ? 'ശരിയായ ഇമെയിൽ വിലാസം നൽകുക.'
        : input.validity.tooShort ? 'കുറച്ചുകൂടി വിവരങ്ങൾ നൽകുക.'
        : `${label} നൽകേണ്ടതാണ്.`;
      input.closest('.field').querySelector('.field-error').textContent = message;
    }
  });
  if (!form.elements.consent.checked) {
    consentError.textContent = 'ബന്ധപ്പെടാനുള്ള സമ്മതം നൽകുക.';
    valid = false;
  }
  if (!valid) {
    form.querySelector('.field.invalid input')?.focus();
    return;
  }
  const endpoint = String(window.MAHABBA_APPS_SCRIPT_URL || '').trim();
  if (!endpoint) {
    formStatus.textContent = 'രജിസ്ട്രേഷൻ സേവനം ഇപ്പോൾ സജ്ജമല്ല. ദയവായി സംഘാടകരെ ബന്ധപ്പെടുക.';
    formStatus.hidden = false;
    return;
  }
  formStatus.hidden = true;
  const submissionId = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  let idField = form.elements.submissionId;
  if (!idField) {
    idField = document.createElement('input');
    idField.type = 'hidden';
    idField.name = 'submissionId';
    form.append(idField);
  }
  idField.value = submissionId;
  let responseFrame = document.querySelector('#registration-response-frame');
  if (!responseFrame) {
    responseFrame = document.createElement('iframe');
    responseFrame.id = 'registration-response-frame';
    responseFrame.name = 'registration-response-frame';
    responseFrame.title = 'രജിസ്ട്രേഷൻ പ്രതികരണം';
    responseFrame.hidden = true;
    document.body.append(responseFrame);
  }
  form.action = endpoint;
  form.method = 'post';
  form.target = responseFrame.name;
  submitButton.disabled = true;
  submitButton.textContent = 'അയയ്ക്കുന്നു…';
  form.submit();
});

window.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || data.type !== 'mahabba-registration' || data.submissionId !== form.elements.submissionId?.value) return;
  submitButton.disabled = false;
  submitButton.innerHTML = 'രജിസ്ട്രേഷൻ അയയ്ക്കുക <span aria-hidden="true">→</span>';
  if (data.ok) {
    success.hidden = false;
    success.querySelector('strong').focus?.();
  } else {
    formStatus.textContent = 'രജിസ്ട്രേഷൻ അയയ്ക്കാൻ കഴിഞ്ഞില്ല. നമ്പറുകളും വിവരങ്ങളും പരിശോധിച്ച് വീണ്ടും ശ്രമിക്കുക.';
    formStatus.hidden = false;
  }
});

document.querySelector('.edit-registration').addEventListener('click', () => {
  success.hidden = true;
  form.elements.name.focus();
});

const petalField = document.querySelector('.petal-field');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
function releasePetal() {
  if (reducedMotion.matches || document.hidden) return;
  const petal = document.createElement('span');
  petal.className = 'petal';
  petal.textContent = ['✿', '❀'][Math.floor(Math.random() * 2)];
  petal.style.left = `${Math.random() * 100}vw`;
  petal.style.fontSize = `${8 + Math.random() * 7}px`;
  petal.style.setProperty('--drift', `${Math.round(Math.random() * 90 - 45)}px`);
  petal.style.animationDuration = `${11 + Math.random() * 8}s`;
  petalField.append(petal);
  petal.addEventListener('animationend', () => petal.remove(), { once: true });
}
if (!reducedMotion.matches) {
  window.setInterval(releasePetal, 2400);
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
function checkWorkshopAge() {
  clearError(registrationDob);
  if (!registrationSex.value || !registrationDob.value || !registrationDob.checkValidity()) return true;
  const born = new Date(registrationDob.value + 'T00:00:00Z');
  const workshopDay = new Date('2026-12-27T00:00:00Z');
  let age = workshopDay.getUTCFullYear() - born.getUTCFullYear();
  if (workshopDay.getUTCMonth() < born.getUTCMonth() ||
      (workshopDay.getUTCMonth() === born.getUTCMonth() && workshopDay.getUTCDate() < born.getUTCDate())) age--;
  const minimumAge = registrationSex.value === 'female' ? 18 : 21;
  if (age >= minimumAge) return true;
  registrationDob.closest('.field').classList.add('invalid');
  registrationDob.closest('.field').querySelector('.field-error').textContent = registrationSex.value === 'female'
    ? '2026 ഡിസംബർ 27-ന് 18 വയസ്സ് പൂർത്തിയായിരിക്കണം.'
    : '2026 ഡിസംബർ 27-ന് 21 വയസ്സ് പൂർത്തിയായിരിക്കണം.';
  return false;
}

// Install prompt for browsers that support an in-page install action.
const installButton = document.querySelector('#install-app');
const installHelpDialog = document.querySelector('#install-help-dialog');
const closeInstallHelpButton = document.querySelector('#close-install-help');
let deferredInstallPrompt = null;
const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
if (isStandalone) installButton.hidden = true;
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  if (!isStandalone) installButton.hidden = false;
});
installButton.addEventListener('click', async () => {
  if (!deferredInstallPrompt) {
    installHelpDialog.showModal();
    return;
  }
  deferredInstallPrompt.prompt();
  const choice = await deferredInstallPrompt.userChoice;
  if (choice.outcome === 'accepted') installButton.hidden = true;
  deferredInstallPrompt = null;
});
closeInstallHelpButton.addEventListener('click', () => installHelpDialog.close());
installHelpDialog.addEventListener('click', (event) => {
  if (event.target === installHelpDialog) installHelpDialog.close();
});
window.addEventListener('appinstalled', () => {
  installButton.hidden = true;
  deferredInstallPrompt = null;
});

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
    const message = control.validity.patternMismatch ? 'ശരിയായ നമ്പർ നൽകുക.'
      : control.validity.tooShort ? 'കുറച്ചുകൂടി വിവരങ്ങൾ നൽകുക.'
      : label + ' നൽകേണ്ടതാണ്.';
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
  registrationDob.closest('.field').querySelector('.field-error').textContent = registrationSex.value === 'female'
    ? '2026 ഡിസംബർ 27-ന് 18 വയസ്സ് പൂർത്തിയായിരിക്കണം.'
    : '2026 ഡിസംബർ 27-ന് 21 വയസ്സ് പൂർത്തിയായിരിക്കണം.';
  return false;
}
