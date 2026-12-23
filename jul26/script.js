const form = document.querySelector('form');
const input = form.querySelector('input');
const eye = document.querySelector('#eye');
const submit = form.querySelector('[type=submit]');
const message = form.querySelector('[role=status]');
const card = document.querySelector('#card');
const images = [...card.querySelectorAll('img')];

eye.onclick = () => {
  const show = input.type === 'password';
  input.type = show ? 'text' : 'password';
  eye.setAttribute('aria-pressed', show);
  input.focus();
};

function bytes(base64) {
  return Uint8Array.from(atob(base64), char => char.charCodeAt(0));
}

async function unlock(word) {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(word),
    'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({
    name: 'PBKDF2', hash: 'SHA-256', salt: bytes(sealedCard.salt), iterations: sealedCard.iterations
  }, material, {name: 'AES-GCM', length: 256}, false, ['decrypt']);

  for (const [i, image] of images.entries()) {
    // Each face starts with a 12-byte IV, followed by ciphertext and the GCM tag.
    const data = bytes(sealedCard.faces[i]);
    const jpeg = await crypto.subtle.decrypt({name: 'AES-GCM', iv: data.subarray(0, 12)},
      key, data.subarray(12));
    image.src = URL.createObjectURL(new Blob([jpeg], {type:'image/jpeg'}));
    await image.decode();
  }
}

form.onsubmit = async event => {
  event.preventDefault();
  if (submit.disabled) return;
  submit.disabled = true;
  message.textContent = 'Åpner kortet …';
  try {
    await unlock(input.value.trim().toLowerCase());
    input.value = '';
    form.hidden = true;
    card.parentElement.hidden = false;
    card.focus({preventScroll:true});
  } catch (error) {
    message.textContent = error.name === 'OperationError'
      ? 'Det var ikke riktig juleord. Prøv igjen!'
      : 'Kunne ikke åpne kortet. Prøv en annen nettleser.';
    input.select();
  } finally {
    submit.disabled = false;
  }
};

card.onclick = () => {
  const back = card.classList.toggle('back');
  images[0].setAttribute('aria-hidden', back);
  images[1].setAttribute('aria-hidden', !back);
};
