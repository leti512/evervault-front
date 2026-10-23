import './style.css';

const TEAM_ID = import.meta.env.VITE_EVERVAULT_TEAM_ID;
const APP_ID = import.meta.env.VITE_EVERVAULT_APP_ID;
const CHECKOUT_URL = import.meta.env.VITE_CHECKOUT_URL || 'https://my-api.com/checkout';

const statusEl = document.getElementById('status');
const encryptForm = document.getElementById('encrypt-form');
const plainTextInput = document.getElementById('plain-text');
const encryptOutput = document.getElementById('encrypt-output');
const cardOutput = document.getElementById('card-output');
const payButton = document.getElementById('pay-button');

function setStatus(message, type = 'info') {
  statusEl.textContent = message;
  statusEl.dataset.type = type;
}

async function handleSubmit(card) {
  // Pass the encrypted card data to your backend
  try {
    const response = await fetch(CHECKOUT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        number: card.values.card.number,
        expiry: card.values.card.expiry,
        cvc: card.values.card.cvc,
      }),
    });
    cardOutput.textContent = `Checkout: ${response.status} ${response.statusText}`;
  } catch (error) {
    cardOutput.textContent = `Error en checkout: ${error.message}`;
  }
}

function init() {
  if (typeof window.Evervault === 'undefined') {
    setStatus('No se pudo cargar el script de Evervault (js.evervault.com/v2).', 'error');
    return;
  }

  if (!TEAM_ID || !APP_ID) {
    setStatus(
      'Script cargado. Define VITE_EVERVAULT_TEAM_ID y VITE_EVERVAULT_APP_ID en .env para usarlo.',
      'warning',
    );
    encryptForm.querySelector('button').disabled = true;
    payButton.disabled = true;
    return;
  }

  const evervault = new window.Evervault(TEAM_ID, APP_ID);
  setStatus('Evervault inicializado correctamente.', 'success');

  encryptForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      const encrypted = await evervault.encrypt(plainTextInput.value);
      encryptOutput.textContent = encrypted;
    } catch (error) {
      encryptOutput.textContent = `Error: ${error.message}`;
    }
  });

  const card = evervault.ui.card();
  card.on('change', (payload) => {
    cardOutput.textContent = JSON.stringify(payload.card, null, 2);
  });
  card.mount('#card-form');

  payButton.addEventListener('click', () => handleSubmit(card));
}

init();
