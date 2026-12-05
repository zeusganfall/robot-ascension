import { G } from './state.js';

export function equipItem(item) {
  const cat = item.category;
  if (G.equipment[cat]) {
    Object.entries(G.equipment[cat].stats).forEach(([k, v]) => G.stats[k] -= v);
  }
  Object.entries(item.stats).forEach(([k, v]) => G.stats[k] = (G.stats[k] || 0) + v);
  G.equipment[cat] = item;
}
