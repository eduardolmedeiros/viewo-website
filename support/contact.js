(() => {
  const form = document.querySelector('.contact-form');
  if (!form) return;
  const button = form.querySelector('button[type=submit]');
  const status = form.querySelector('[role=status]');
  const text = (key, fallback) => typeof translations !== 'undefined'
    ? translations[document.documentElement.lang]?.[key] || fallback
    : fallback;
  const show = (key, fallback) => { status.textContent = text(key, fallback); };
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    const data = Object.fromEntries(new FormData(form));
    const token = data['cf-turnstile-response'];
    if (!token) { show('formVerify', 'Please complete the verification first.'); return; }
    delete data['cf-turnstile-response'];
    data.token = token;
    data.app = form.dataset.app;
    button.disabled = true;
    form.setAttribute('aria-busy','true');
    show('formSending','Sending…');
    try {
      const response = await fetch('https://support-api.emedeiros.me/api/contact', {
	method: 'POST', headers: {'Content-Type':'application/json'},
	body: JSON.stringify(data), credentials: 'omit'
      });
      const result = await response.json();
      if (response.status === 429) { show('formRate','Too many requests. Please try again in a minute.'); return; }
      if (!response.ok || !result.ok) throw new Error('Submission failed');
      form.reset();
      show('formSent','Message sent. Thank you!');
    } catch {
      show('formFailed','Could not send your message. Please try again or email us directly.');
    } finally {
      button.disabled = false;
      form.removeAttribute('aria-busy');
      window.turnstile?.reset();
    }
  });
  button.disabled = false;
})();
