const questions = [
['What is the main purpose of bank capital?',['To absorb unexpected losses','To set the exchange rate','To guarantee all borrowers a loan'],0,'Capital absorbs losses and supports solvency.'],
['What is the denominator of a risk-based capital ratio?',['Customer deposits','Risk-weighted assets','Net profit'],1,'Risk-weighted assets are the denominator.'],
['A bank has capital of 12 and risk-weighted assets of 100. What is its capital ratio?',['8%','100%','12%'],2,'12 divided by 100 equals 12%.'],
['If capital requirements rise and a bank has little headroom, what may it do?',['Retain more profits or limit risky lending','Automatically increase every loan','Ignore capital requirements'],0,'A constrained bank may increase capital or adjust exposures.'],
['What is a countercyclical capital buffer designed to do?',['Replace the policy interest rate','Build capital in periods of rising systemic risk','Remove all credit risk'],1,'It builds a loss-absorbing cushion that may be released when appropriate.'],
['Does a simultaneous increase in capital adequacy and slowdown in lending prove causation?',['Yes, always','Yes, if both are percentages','No, other factors must be considered'],2,'A descriptive comparison does not establish a causal effect.'],
['Before this project, how familiar were you with bank capital requirements?',['Not familiar','Somewhat familiar','Very familiar'],null],
['Which objective should regulators prioritise?',['Bank resilience','Access to credit','A balance between both','Not sure'],null],
['How likely is tighter capital regulation to restrict loans in the short run?',['Unlikely','Depends on the bank and economy','Likely','Not sure'],null],
['How confident are you in explaining the capital adequacy ratio after exploring this page?',['Not confident','Somewhat confident','Very confident'],null]];

const knowledge = questions.filter(question => question[2] !== null);
const form = document.querySelector('#quizForm');
const questionList = document.querySelector('#questions');
const result = document.querySelector('#quizResult');
const imports = document.querySelector('#imports');
const analysis = document.querySelector('#analysis');

questions.forEach(([prompt, options], index) => {
  const fieldset = document.createElement('fieldset');
  fieldset.innerHTML = `<legend>${index + 1}. ${prompt}</legend>` +
    options.map((option, value) =>
      `<label class="option"><input type="radio" name="q${index}" value="${value}" required>${option}</label>`
    ).join('') +
    (index < knowledge.length ? `<p class="feedback" id="feedback-${index}"></p>` : '');
  questionList.append(fieldset);
});

function score(answers) {
  return knowledge.reduce((total, question, index) => total + Number(answers[index] === question[2]), 0);
}

function downloadResponse(response) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(response)], {type: 'application/json'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = `capital-response-${response.id}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

let responseId;
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const answers = questions.map((_, index) => Number(data.get(`q${index}`)));
  responseId ??= globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  knowledge.forEach(([, , correct, explanation], index) => {
    const verdict = answers[index] === correct ? 'Correct.' : 'Incorrect.';
    document.querySelector(`#feedback-${index}`).textContent = `${verdict} ${explanation}`;
  });
  result.innerHTML = `<h3>Your knowledge score is ${score(answers)} / ${knowledge.length}</h3>
    <p>To take part in the survey, download your anonymous response and send it to the project team.</p>
    <button class="primary" type="button">Download anonymous response</button>`;
  const response = {version: 1, id: responseId, answers};
  result.querySelector('button').addEventListener('click', () => downloadResponse(response));
  result.hidden = false;
  result.scrollIntoView({block: 'nearest'});
});

function clearFeedback() {
  result.hidden = true;
  questionList.querySelectorAll('.feedback').forEach(item => { item.textContent = ''; });
}
form.addEventListener('reset', clearFeedback);
form.addEventListener('change', clearFeedback);

function isValid(response) {
  return response?.version === 1 && typeof response.id === 'string' && response.id.trim() !== '' &&
    Array.isArray(response.answers) && response.answers.length === questions.length &&
    response.answers.every((value, index) =>
      Number.isInteger(value) && value >= 0 && value < questions[index][1].length
    );
}

function renderAnalysis(rows, rejected) {
  if (!rows.length) {
    analysis.textContent = rejected ? `No valid responses. Files rejected: ${rejected}.` : 'No participant responses imported.';
    return;
  }
  const count = rows.length;
  const mean = rows.reduce((total, answers) => total + score(answers), 0) / count;
  const percent = value => `${(100 * value / count).toFixed(1)}%`;
  const optionCount = (question, option) => rows.filter(answers => answers[question] === option).length;
  const correctCounts = knowledge.map((question, index) => optionCount(index, question[2]));
  const lowest = Math.min(...correctCounts);
  const hardest = correctCounts.flatMap((correct, index) => correct === lowest ? [index + 1] : []);

  analysis.innerHTML = `<div class="grid">
    <article class="card"><p class="eyebrow">Responses</p><div class="metric">${count}</div></article>
    <article class="card"><p class="eyebrow">Mean score</p><div class="metric">${mean.toFixed(2)} / ${knowledge.length}</div></article>
    </div><p class="small">Duplicate or invalid files excluded: ${rejected}.</p>
    <p>Lowest correct-response rate: ${percent(lowest)} (question${hardest.length === 1 ? '' : 's'} ${hardest.join(', ')}).
    The results describe the students who responded.</p>`;

  const detail = document.createElement('div');
  detail.className = 'grid';
  detail.innerHTML = questions.map(([prompt, options, correct], index) => {
    const breakdown = correct !== null
      ? `<p>Correct answers: ${correctCounts[index]} of ${count} (${percent(correctCounts[index])}).</p>`
      : options.map((option, optionIndex) => {
        const responses = optionCount(index, optionIndex);
        return `<p>${option} · ${responses} of ${count} (${percent(responses)})</p>
          <div class="track" aria-hidden="true"><div class="fill" style="width:${100 * responses / count}%"></div></div>`;
      }).join('');
    return `<article class="card"><h3>${index + 1}. ${prompt}</h3>${breakdown}</article>`;
  }).join('');
  analysis.append(detail);
}

let importVersion = 0;
imports.addEventListener('change', async () => {
  const version = ++importVersion;
  const rows = new Map();
  let rejected = 0;
  for (const file of imports.files) {
    try {
      const response = JSON.parse(await file.text());
      if (isValid(response) && !rows.has(response.id)) {
        rows.set(response.id, response.answers);
      } else {
        rejected++;
      }
    } catch {
      rejected++;
    }
  }
  if (version === importVersion) renderAnalysis([...rows.values()], rejected);
});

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
