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

const film = document.querySelector('#research-film');
const chapters = Array.from(document.querySelectorAll('[data-seek]'));
chapters.forEach(button => button.addEventListener('click', () => {
  const jump = () => {
    film.currentTime = Number(button.dataset.seek);
    film.play().catch(() => film.focus());
  };
  if (film.readyState >= 1) jump();
  else {
    film.addEventListener('loadedmetadata', jump, {once: true});
    film.load();
  }
}));
film.addEventListener('timeupdate', () => {
  const active = chapters.filter(button => Number(button.dataset.seek) <= film.currentTime).pop();
  chapters.forEach(button => {
    if (button === active) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
  });
});
