import { EQUIPMENT } from './data.js';

export function statDesc(stats) {
  return Object.entries(stats)
    .map(([k, v]) => (v > 0 ? '+' : '') + v + ' ' + k)
    .join(', ');
}

export function pickEquipmentRewards(count = 3) {
  const cats = Object.keys(EQUIPMENT);
  const pool = [];
  cats.forEach(cat => EQUIPMENT[cat].forEach(item => pool.push({ ...item, category: cat })));
  const shuffled = pool.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}
