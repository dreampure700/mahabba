const form = document.querySelector('#registration-form');
const success = document.querySelector('#form-success');
const editButton = document.querySelector('.edit-registration');
const formatError = document.querySelector('.format-error');
const consentError = document.querySelector('.consent-error');
const musicToggle = document.querySelector('.music-toggle');
const musicPanel = document.querySelector('#music-panel');
const musicFrame = musicPanel.querySelector('iframe');
const musicClose = document.querySelector('.music-close');

function clearError(input) {
  input.closest('.field')?.classList.remove('invalid');
  const error = input.closest('.field')?.querySelector('.field-error');
  if (error) error.textContent = '';
}

form.querySelectorAll('.field input, .field textarea').forEach((input) => {
  input.addEventListener('input', () => clearError(input));
  input.addEventListener('change', () => clearError(input));
});
form.querySelectorAll('input[name="format"]').forEach((radio) => {
  radio.addEventListener('change', () => { formatError.textContent = ''; });
});
form.elements.consent.addEventListener('change', () => { consentError.textContent = ''; });

form.addEventListener('submit', (event) => {
  event.preventDefault();
  let valid = true;
  form.querySelectorAll('.field input[required]').forEach((input) => {
    clearError(input);
    if (!input.checkValidity()) {
      valid = false;
      input.closest('.field').classList.add('invalid');
      const message = input.validity.typeMismatch ? 'Please enter a valid email address.'
        : input.validity.tooShort ? 'Please enter a little more detail.'
        : `${input.labels[0].childNodes[0].textContent.trim()} is required.`;
      input.closest('.field').querySelector('.field-error').textContent = message;
    }
  });
  if (!form.querySelector('input[name="format"]:checked')) {
    formatError.textContent = 'Please choose how you would like to join.';
    valid = false;
  }
  if (!form.elements.consent.checked) {
    consentError.textContent = 'Please agree so the team can contact you.';
    valid = false;
  }
  if (!valid) {
    form.querySelector('.field.invalid input')?.focus() || form.querySelector('input[name="format"]')?.focus();
    return;
  }
  success.hidden = false;
  success.querySelector('strong').focus?.();
});

editButton.addEventListener('click', () => {
  success.hidden = true;
  form.querySelector('[name="name"]').focus();
});

function closeMusic() {
  musicPanel.hidden = true;
  musicToggle.setAttribute('aria-expanded', 'false');
  musicFrame.src = '';
}
musicToggle.addEventListener('click', () => {
  const opening = musicPanel.hidden;
  musicPanel.hidden = !opening;
  musicToggle.setAttribute('aria-expanded', String(opening));
  if (opening) {
    musicFrame.src = musicFrame.dataset.src;
    musicClose.focus();
  } else closeMusic();
});
musicClose.addEventListener('click', closeMusic);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !musicPanel.hidden) {
    closeMusic();
    musicToggle.focus();
  }
});

const petalField = document.querySelector('.petal-field');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
function releasePetal() {
  if (reducedMotion.matches || document.hidden) return;
  const petal = document.createElement('span');
  petal.className = 'petal';
  petal.textContent = ['✿', '❀', '✾'][Math.floor(Math.random() * 3)];
  petal.style.left = `${Math.random() * 100}vw`;
  petal.style.fontSize = `${10 + Math.random() * 10}px`;
  petal.style.setProperty('--drift', `${Math.round(Math.random() * 140 - 70)}px`);
  petal.style.animationDuration = `${8 + Math.random() * 7}s`;
  petalField.append(petal);
  petal.addEventListener('animationend', () => petal.remove(), { once: true });
}
if (!reducedMotion.matches) {
  window.setInterval(releasePetal, 1100);
  releasePetal();
}
