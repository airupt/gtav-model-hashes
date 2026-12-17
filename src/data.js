import { joaat, signed, hex } from './joaat.js';

const DATA_URL = import.meta.env.VITE_DATA_URL ?? 'https://cdn.airupt.dev/gtav/model-hashes/v1/';

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

function row(kind, model, info) {
  const hash = joaat(model);
  const h = hex(hash);
  const s = signed(hash);
  return { kind, model, info, hex: h, signed: s, hay: `${model} ${info} ${h} ${s} ${hash}`.toLowerCase() };
}

export async function loadModels() {
  const index = await fetchJson(`${DATA_URL}index.json?t=${Date.now()}`);
  const d = await fetchJson(DATA_URL + index.models);
  const rows = [];
  const v = d.vehicles;
  for (let i = 0; i < v.model.length; i++) {
    rows.push(row('vehicle', v.model[i], [v.name[i], v.make[i], v.class[i], v.type[i]].filter(Boolean).join(' · ')));
  }
  const p = d.peds;
  for (let i = 0; i < p.model.length; i++) rows.push(row('ped', p.model[i], p.type[i]));
  const o = d.props;
  for (let i = 0; i < o.model.length; i++) rows.push(row('prop', o.model[i], `${d.ytyps[o.ytyp[i]]} · ${o.size[i]} m`));
  return rows;
}
