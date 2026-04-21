
document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('[data-demo-form]');
  if(form){
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const result = document.querySelector('[data-form-result]');
      if(result){
        result.textContent = 'Дякуємо! Це демонстраційна форма без надсилання на сервер. Ваші дані залишаються лише в браузері.';
      }
      form.reset();
    });
  }
});
