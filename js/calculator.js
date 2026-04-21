
const currencySymbols = {
  UAH: '₴',
  USD: '$',
  EUR: '€'
};

const limits = {
  amount: { min: 50000, max: 10000000, step: 10000 },
  term: { min: 6, max: 120, step: 1 },
  rate: { min: 3, max: 35, step: 0.1 }
};

function syncControls(numberInput, rangeInput){
  if(!numberInput || !rangeInput) return;
  const updateBoth = (value) => {
    numberInput.value = value;
    rangeInput.value = value;
  };
  numberInput.addEventListener('input', () => updateBoth(numberInput.value));
  rangeInput.addEventListener('input', () => updateBoth(rangeInput.value));
}

function formatMoney(value, currency){
  return new Intl.NumberFormat('uk-UA', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2
  }).format(value);
}

function calculateAnnuityPayment(principal, annualRate, months){
  const monthlyRate = annualRate / 100 / 12;
  if(monthlyRate === 0) return principal / months;
  return principal * (monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
}

function buildSchedule(principal, annualRate, months, monthlyPayment){
  const schedule = [];
  let balance = principal;
  const monthlyRate = annualRate / 100 / 12;

  for(let i = 1; i <= months; i++){
    const interestPayment = monthlyRate === 0 ? 0 : balance * monthlyRate;
    let principalPayment = monthlyPayment - interestPayment;

    if(i === months){
      principalPayment = balance;
    }

    const totalPayment = principalPayment + interestPayment;
    balance = Math.max(0, balance - principalPayment);

    schedule.push({
      month: i,
      payment: totalPayment,
      principal: principalPayment,
      interest: interestPayment,
      balance
    });
  }
  return schedule;
}

function renderSchedule(tableBody, schedule, currency){
  tableBody.innerHTML = schedule.map(row => `
    <tr>
      <td>${row.month}</td>
      <td>${formatMoney(row.payment, currency)}</td>
      <td>${formatMoney(row.principal, currency)}</td>
      <td>${formatMoney(row.interest, currency)}</td>
      <td>${formatMoney(row.balance, currency)}</td>
    </tr>
  `).join('');
}

function renderPreview(previewEl, amount, term, rate, currency){
  if(!previewEl) return;
  previewEl.textContent = `Розрахунок: ${formatMoney(amount, currency)} на ${term} міс. під ${rate}% річних`;
}

document.addEventListener('DOMContentLoaded', () => {
  const amountInput = document.getElementById('amount');
  const amountRange = document.getElementById('amountRange');
  const termInput = document.getElementById('term');
  const termRange = document.getElementById('termRange');
  const rateInput = document.getElementById('rate');
  const rateRange = document.getElementById('rateRange');
  const currencyInput = document.getElementById('currency');
  const form = document.getElementById('creditForm');

  if(!form) return;

  syncControls(amountInput, amountRange);
  syncControls(termInput, termRange);
  syncControls(rateInput, rateRange);

  const monthlyPaymentEl = document.getElementById('monthlyPayment');
  const overpaymentEl = document.getElementById('overpayment');
  const totalPaymentEl = document.getElementById('totalPayment');
  const firstLastPaymentEl = document.getElementById('firstLastPayment');
  const scheduleTableBody = document.getElementById('scheduleBody');
  const calcPreview = document.getElementById('calcPreview');

  function recalculate(){
    const amount = Number(amountInput.value);
    const term = Number(termInput.value);
    const rate = Number(rateInput.value);
    const currency = currencyInput.value;

    const monthlyPayment = calculateAnnuityPayment(amount, rate, term);
    const totalPayment = monthlyPayment * term;
    const overpayment = totalPayment - amount;
    const schedule = buildSchedule(amount, rate, term, monthlyPayment);

    monthlyPaymentEl.textContent = formatMoney(monthlyPayment, currency);
    overpaymentEl.textContent = formatMoney(overpayment, currency);
    totalPaymentEl.textContent = formatMoney(totalPayment, currency);

    const firstPayment = schedule[0]?.payment || monthlyPayment;
    const lastPayment = schedule[schedule.length - 1]?.payment || monthlyPayment;
    firstLastPaymentEl.textContent = `${formatMoney(firstPayment, currency)} / ${formatMoney(lastPayment, currency)}`;

    renderSchedule(scheduleTableBody, schedule, currency);
    renderPreview(calcPreview, amount, term, rate, currency);
  }

  form.addEventListener('input', recalculate);
  form.addEventListener('submit', (e) => e.preventDefault());

  document.querySelectorAll('[data-example]').forEach(button => {
    button.addEventListener('click', () => {
      const { amount, term, rate, currency } = button.dataset;
      amountInput.value = amount;
      amountRange.value = amount;
      termInput.value = term;
      termRange.value = term;
      rateInput.value = rate;
      rateRange.value = rate;
      currencyInput.value = currency;
      recalculate();
      window.scrollTo({ top: form.offsetTop - 90, behavior: 'smooth' });
    });
  });

  recalculate();
});
