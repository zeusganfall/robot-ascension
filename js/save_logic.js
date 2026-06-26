import { G, setG } from './state.js';
import { EQUIPMENT, ROBOTS, RANK_NAMES } from './data.js';
import { makeOpponent } from './opponents_logic.js';

export const SAVE_KEY = 'robot_ascension_save_v1';

export function saveGame() {
  if (!G) return;
  const equipIds = {};
  Object.keys(G.equipment).forEach(cat => {
    equipIds[cat] = G.equipment[cat] ? G.equipment[cat].id : null;
  });
  const payload = {
    robotId:          G.robot.id,
    stats:            { ...G.stats },
    rank:             G.rank,
    wins:             G.wins,
    retries:          G.retries,
    fightInRank:      G.fightInRank,
    rankHistory:      { ...G.rankHistory },
    specialization:   G.specialization || null,
    nextRewardNoEquip: G.nextRewardNoEquip || false,
    equipIds,
    savedAt:          Date.now()
  };
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    const t = document.getElementById('save-toast');
    if (t) {
      t.classList.add('show');
      setTimeout(() => t.classList.remove('show'), 1800);
    }
  } catch (e) {}
}

export function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

export function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
}

export function restoreEquipment(equipIds) {
  const result = { Weapon: null, Armor: null, Mobility: null, Systems: null };
  Object.keys(equipIds).forEach(cat => {
    const id = equipIds[cat];
    if (!id) return;
    const found = (EQUIPMENT[cat] || []).find(it => it.id === id);
    if (found) result[cat] = { ...found, category: cat };
  });
  return result;
}

export function saveLabel(save) {
  const robot = ROBOTS.find(r => r.id === save.robotId);
  const rankName = RANK_NAMES[save.rank] || 'Rank ' + save.rank;
  const name = robot ? robot.name : 'Unknown';

  const ts = save.savedAt;
  const s = Math.floor((Date.now() - ts) / 1000);
  let ago = 'just now';
  if (s < 60)  ago = 'just now';
  else if (s < 3600) ago = Math.floor(s / 60) + 'm ago';
  else if (s < 86400) ago = Math.floor(s / 3600) + 'h ago';
  else ago = Math.floor(s / 86400) + 'd ago';

  return { name, rankName, wins: save.wins, ago };
}
