(() => {
  const form = document.querySelector('.contact-form');
  if (!form) return;
  const button = form.querySelector('button[type=submit]');
  const status = form.querySelector('[role=status]');
  const text = (key, fallback) => typeof translations !== 'undefined'
    ? translations[document.documentElement.lang]?.[key] || fallback
    : fallback;
  const show = (key, fallback) => { status.textContent = text(key, fallback); };

  const maxPhotoBytes = 20 * 1024 * 1024;
  const maxPhotoEdge = 2000;
  const maxPhotoData = 4000000; // Same limit as the support API.
  const photoInput = form.querySelector('.contact-photo input');
  const photoPreview = form.querySelector('.contact-photo-preview');
  const photoPick = form.querySelector('.contact-photo-pick');
  const photoRemove = form.querySelector('.contact-photo-remove');
  const photoError = form.querySelector('.contact-photo-error');
  let photo = null;
  let photoRequest = 0;
  let photoReady = Promise.resolve();

  const setPhoto = next => {
    photo = next;
    photoPreview.hidden = photoRemove.hidden = !next;
    if (next) photoPreview.src = next.url;
    else photoPreview.removeAttribute('src');
    const [add, change] = photoPick.children;
    add.hidden = Boolean(next);
    change.hidden = !next;
  };
  const clearPhoto = () => {
    photoRequest++;
    photoError.textContent = '';
    setPhoto(null);
  };
  // Redrawing keeps the upload small and drops metadata such as the location.
  const preparePhoto = async file => {
    const source = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = source;
      await image.decode();
      const scale = Math.min(1, maxPhotoEdge / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext('2d');
      context.fillStyle = '#fff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const prefix = 'data:image/jpeg;base64,';
      const url = [.85, .7, .5, .3].reduce((found, quality) => found || (data =>
        data.startsWith(prefix) && data.length - prefix.length <= maxPhotoData ? data : '')(canvas.toDataURL('image/jpeg', quality)), '');
      if (!url) throw new Error('Image encoding failed');
      return { url, name: `${file.name.replace(/\.[^.]*$/, '').slice(0, 80) || 'photo'}.jpg` };
    } finally {
      URL.revokeObjectURL(source);
    }
  };
  const choosePhoto = async file => {
    const request = ++photoRequest;
    photoError.textContent = '';
    if (file.size > maxPhotoBytes) {
      photoError.textContent = text('formPhotoLarge','This image is too large. Choose one up to 20 MB.');
      return;
    }
    try {
      const next = await preparePhoto(file);
      if (request === photoRequest) setPhoto(next);
    } catch {
      if (request === photoRequest) photoError.textContent = text('formPhotoInvalid','Could not open this image. Try a JPEG or PNG.');
    }
  };
  photoPick.addEventListener('click', () => photoInput.click());
  photoInput.addEventListener('change', () => {
    const file = photoInput.files[0];
    photoInput.value = '';
    if (file) photoReady = choosePhoto(file);
  });
  photoRemove.addEventListener('click', () => { clearPhoto(); photoPick.focus(); });
  form.addEventListener('reset', clearPhoto);

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    const data = Object.fromEntries(new FormData(form));
    const token = data['cf-turnstile-response'];
    if (!token) { show('formVerify', 'Please complete the verification first.'); return; }
    delete data['cf-turnstile-response'];
    data.token = token;
    data.app = form.dataset.app;
    button.disabled = photoPick.disabled = photoRemove.disabled = true;
    form.setAttribute('aria-busy','true');
    show('formSending','Sending…');
    try {
      await photoReady;
      const sentPhoto = photo;
      if (sentPhoto) data.attachment = { name: sentPhoto.name, type: 'image/jpeg', data: sentPhoto.url.split(',')[1] };
      const response = await fetch('https://support-api.emedeiros.me/api/contact', {
	method: 'POST', headers: {'Content-Type':'application/json'},
	body: JSON.stringify(data), credentials: 'omit'
      });
      const result = await response.json();
      if (response.status === 429) { show('formRate','Too many requests. Please try again in a minute.'); return; }
      if (!response.ok || !result.ok) throw new Error('Submission failed');
      form.reset();
      // The API confirms the photo, so a dropped one is never reported as delivered.
      if (sentPhoto && result.attached !== true) show('formSentNoPhoto','Message sent, but the image could not be delivered.');
      else show('formSent','Message sent. Thank you!');
    } catch {
      show('formFailed','Could not send your message. Please try again later.');
    } finally {
      button.disabled = photoPick.disabled = photoRemove.disabled = false;
      form.removeAttribute('aria-busy');
      window.turnstile?.reset();
    }
  });
  button.disabled = photoPick.disabled = false;
})();
