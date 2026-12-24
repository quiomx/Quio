(() => {
  'use strict';
  const root = document.getElementById('calculadora');
  if (!root) return;
  const customers = root.querySelector('#impact-clientes');
  const price = root.querySelector('#impact-precio');
  const status = root.querySelector('#impact-error');
  const whatsapp = root.querySelector('#impact-whatsapp');
  const money = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 2, minimumFractionDigits: 0 });
  const number = new Intl.NumberFormat('es-MX');
  const rates = [5, 10, 20];
  const baseContact = 'https://wa.me/526621997803?text=';
  const genericMessage = '¡Hola! Quiero saber cómo QUIO Reactiva puede ayudar a mi negocio a recuperar oportunidades de venta.';
  function valid(field) {
    return field.value.trim() !== '' && Number.isFinite(field.valueAsNumber) && field.validity.valid;
  }
  function update() {
    const customerOk = valid(customers);
    const priceOk = valid(price);
    customers.setAttribute('aria-invalid', String(!customerOk));
    price.setAttribute('aria-invalid', String(!priceOk));
    const ok = customerOk && priceOk;
    status.textContent = ok ? '' : 'Ingresa una cantidad válida en ambos campos.';
    for (const rate of rates) {
      const amount = root.querySelector('[data-impact-amount="' + rate + '"]');
      const count = root.querySelector('[data-impact-count="' + rate + '"]');
      if (!ok) {
        amount.textContent = '—';
        count.textContent = 'Servicios estimados: —';
        continue;
      }
      // Show whole completed services, rounding down conservatively.
      const recovered = Math.floor(customers.valueAsNumber * rate / 100);
      amount.textContent = money.format(recovered * price.valueAsNumber);
      count.textContent = number.format(recovered) + (recovered === 1 ? ' servicio recuperado' : ' servicios recuperados');
    }
    const message = ok
      ? genericMessage + ' En la calculadora ingresé ' + number.format(customers.valueAsNumber) +
        ' clientes pendientes este mes y un servicio promedio de ' + money.format(price.valueAsNumber) + ' MXN. ¿Podemos revisar mi caso?'
      : genericMessage;
    whatsapp.href = baseContact + encodeURIComponent(message);
  }
  customers.addEventListener('input', update);
  price.addEventListener('input', update);
  root.querySelector('.impact-inputs').hidden = false;
  root.querySelector('.impact-results').hidden = false;
  update();
})();
