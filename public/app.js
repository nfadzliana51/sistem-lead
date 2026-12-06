const form = document.querySelector('#lead-form');
const button = form.querySelector('button');
const feedback = document.querySelector('#feedback');
const listMessage = document.querySelector('#list-message');
const table = document.querySelector('#table-wrap');
const body = document.querySelector('#lead-rows');
const count = document.querySelector('#count');
const columns = ['nama', 'no_lead', 'tarikh', 'sales', 'alamat', 'jenis_rumah', 'terima_kunci', 'bajet', 'sumber'];
const money = new Intl.NumberFormat('ms-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function setDate() {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: 'Asia/Kuala_Lumpur', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  const date = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  form.elements.tarikh.value = [date.year, date.month, date.day].join('-');
}

function showFeedback(message, type) {
  feedback.textContent = message;
  feedback.className = type;
  feedback.hidden = false;
}

async function loadLeads() {
  try {
    const response = await fetch('/api/leads');
    if (!response.ok) throw new Error();
    const leads = await response.json();
    const rows = document.createDocumentFragment();
    for (const lead of leads) {
      const row = document.createElement('tr');
      for (const field of columns) {
        const cell = row.insertCell();
        const value = lead[field];
        cell.className = 'cell-' + field;
        cell.textContent = field === 'bajet' ? 'RM ' + money.format(value)
          : field === 'tarikh' ? value.split('-').reverse().join('/') : value;
      }
      rows.append(row);
    }
    body.replaceChildren(rows);
    count.textContent = leads.length + ' rekod';
    table.hidden = !leads.length;
    listMessage.hidden = Boolean(leads.length);
    listMessage.textContent = 'Belum ada lead. Isi borang di atas untuk menambah rekod pertama.';
  } catch {
    listMessage.textContent = 'Senarai lead tidak dapat dimuatkan. Semak sambungan MySQL.';
    listMessage.hidden = false;
  }
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  button.disabled = true;
  feedback.hidden = true;
  for (const input of form.querySelectorAll('[aria-invalid]')) input.removeAttribute('aria-invalid');
  try {
    const response = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    const result = await response.json();
    if (result.errors) {
      const messages = [];
      for (const [field, message] of Object.entries(result.errors)) {
        const input = form.elements[field];
        input.setAttribute('aria-invalid', 'true');
        messages.push(input.labels[0].firstChild.textContent.trim() + ' — ' + message);
      }
      showFeedback(messages.join(' '), 'error');
      form.querySelector('[aria-invalid]').focus();
    } else if (!response.ok) {
      showFeedback(result.error, 'error');
    } else {
      form.reset();
      setDate();
      showFeedback('Lead berjaya disimpan.', 'success');
      await loadLeads();
    }
  } catch {
    showFeedback('Status simpanan tidak dapat disahkan. Semak senarai lead sebelum mencuba lagi.', 'error');
    await loadLeads();
  } finally {
    button.disabled = false;
  }
});

setDate();
loadLeads();
button.disabled = false;
