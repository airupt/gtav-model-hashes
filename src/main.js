import './style.css';
import { loadModels } from './data.js';
import { search } from './search.js';
import { createList } from './list.js';

const KINDS = ['all', 'vehicle', 'ped', 'prop'];
const LABELS = { all: 'All', vehicle: 'Vehicles', ped: 'Peds', prop: 'Props' };

const input = document.querySelector('#q');
const chips = document.querySelector('#kinds');
const count = document.querySelector('#count');
const toast = document.querySelector('#toast');
const params = new URLSearchParams(location.search);
let kind = KINDS.includes(params.get('t')) ? params.get('t') : 'all';
input.value = params.get('q') ?? '';

let toastTimer;
const list = createList(document.querySelector('#list'), {
  onCopy(text) {
    navigator.clipboard?.writeText(text);
    toast.textContent = `Copied ${text}`;
    toast.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('on'), 1200);
  },
});

function renderChips(rows) {
  chips.replaceChildren(...KINDS.map((k) => {
    const b = document.createElement('button');
    const n = k === 'all' ? rows.length : rows.filter((r) => r.kind === k).length;
    b.textContent = `${LABELS[k]} ${n.toLocaleString('en-US')}`;
    b.className = k === kind ? 'on' : '';
    b.onclick = () => { kind = k; renderChips(rows); update(rows); };
    return b;
  }));
}

function update(rows) {
  const found = search(rows, input.value, kind);
  list.set(found);
  count.textContent = `${found.length.toLocaleString('en-US')} results`;
  const p = new URLSearchParams();
  if (input.value) p.set('q', input.value);
  if (kind !== 'all') p.set('t', kind);
  history.replaceState(null, '', p.size ? `?${p}` : location.pathname);
}

loadModels().then((rows) => {
  document.body.classList.add('ready');
  renderChips(rows);
  update(rows);
  let timer;
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => update(rows), 60); });
  input.focus();
}).catch((err) => {
  count.textContent = `Failed to load data: ${err.message}`;
});
