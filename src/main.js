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
const checkoutOutput = document.getElementById('checkout-output');
const stateInput = document.getElementById('state');

function setStatus(message, type = 'info') {
  statusEl.textContent = message;
  statusEl.dataset.type = type;
}

function fourDigitYear(year) {
  const century = String(new Date().getFullYear()).slice(0, 2);
  return `${century}${year ?? ''}`;
}

async function handleSubmit(card) {
  // Pass the encrypted card data to your backend
  try {
    const response = await fetch(CHECKOUT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key-access': '737b9a705944e83085e5ab67cd95914375ca077149b7b718ab81f1c961d56648'
      },
      body: JSON.stringify({
        formData: {
          external_user_id: '26574460',
          code: 'card',
          amount: 10,
          currency: 'USD',
          country: 'SV',
          document: 'ROMA900101H',
          documentType: 'DUI',
          firstname: 'TestSV',
          lastname: 'Test',
          city: 'CDMX',
          postal_code: '70429900',
          fullNumber: '5037373537',
          email: 'SV123456@gmail.com',
          neighborhood: 'Esperanza',
          state: stateInput.value || 'Cuauthemoc',
          street: 'Av. Benito Juarez',
          house_number: 140000,
          client_ip: '201.141.114.78',
          card_number: card.values.card.number,
          exp_month: card.values.card.expiry.month,
          exp_year: fourDigitYear(card.values.card.expiry.year),
          cvv: card.values.card.cvc,
        },
        original_amount: 1,
        idPage: '64da6f17eb1a8829648be034',
        idPspPage: '6973ba41858fd9d439c21ec4',
        idPaymentMethod: '6973bfc3858fd9d439c21ed5',
        idPsp: '4506',
        userId: '26574456',
        integration: 'CRM_PILOT',
      }),
    });
    const rawBody = await response.text();
    let body;
    try {
      body = JSON.parse(rawBody);
    } catch {
      body = rawBody;
    }

    checkoutOutput.textContent = JSON.stringify(
      {
        ok: response.ok,
        status: response.status,
        statusText: response.statusText,
        url: response.url,
        headers: Object.fromEntries(response.headers.entries()),
        body,
      },
      null,
      2,
    );
  } catch (error) {
    checkoutOutput.textContent = `Error en checkout: ${error.message}`;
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
