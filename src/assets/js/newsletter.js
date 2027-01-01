// Sends the subscription to Acumbamail without leaving the page.

const form = document.getElementById('newsletter-form');
const consent = document.getElementById('nl-gdpr');
const message = document.getElementById('nl-message');
const submitButton = document.getElementById('nl-btn');

const showMessage = (text, type) => {
  message.textContent = text;
  message.className = `nl-message ${type}`.trim();
};

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  consent.setAttribute('aria-invalid', String(!consent.checked));
  if (!consent.checked) {
    showMessage('Has d\'acceptar la política de privacitat per continuar.', 'error');
    return;
  }
  submitButton.disabled = true;
  showMessage('', '');
  try {
    // Acumbamail sends no CORS headers, so the answer cannot be read: only a network failure is an error.
    await fetch(form.action, { method: 'POST', body: new FormData(form), mode: 'no-cors' });
    showMessage('Gràcies! Revisa el teu correu per confirmar la subscripció.', 'success');
    form.reset();
  } catch {
    showMessage('Alguna cosa ha anat malament. Torna-ho a intentar.', 'error');
  }
  submitButton.disabled = false;
});
