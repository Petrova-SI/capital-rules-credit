const filters = [...document.querySelectorAll('[data-filter]')];
const events = [...document.querySelectorAll('[data-region]')];
filters.forEach(button => button.addEventListener('click', () => {
  filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
  events.forEach(event => {
    event.hidden = button.dataset.filter !== 'all' && event.dataset.region !== button.dataset.filter;
  });
}));

const search = document.querySelector('#termSearch');
const terms = [...document.querySelectorAll('.term')];
const noTerms = document.querySelector('#noTerms');
search.addEventListener('input', () => {
  const query = search.value.trim().toLowerCase();
  terms.forEach(term => { term.hidden = !term.textContent.toLowerCase().includes(query); });
  noTerms.hidden = terms.some(term => !term.hidden);
});
