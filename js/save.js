import { G, setG } from './state.js';
import { EQUIPMENT } from './equipment.js';
import { ROBOTS } from './robots.js';
import { RANK_NAMES, makeOpponent } from './opponents.js';
import { renderSelectScreen, renderCareerScreen, show } from './ui.js';

export const SAVE_KEY = 'robot_ascension_save_v1';

export function saveGame() {
  if (!G) return;
  // Store only serialisable data — resolve equipment items to their ids so we
  // can reconstruct them from EQUIPMENT on load (avoids stale object refs).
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
    flashSaveToast();
  } catch (e) {
    // localStorage unavailable — silently continue
  }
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

export function flashSaveToast() {
  const t = document.getElementById('save-toast');
  if (!t) return;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 1800);
}

export function saveLabel(save) {
  const robot = ROBOTS.find(r => r.id === save.robotId);
  const rankName = RANK_NAMES[save.rank] || 'Rank ' + save.rank;
  const name = robot ? robot.name : 'Unknown';
  const ago = timeSince(save.savedAt);
  return { name, rankName, wins: save.wins, ago };
}

export function timeSince(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60)  return 'just now';
  if (s < 3600) return Math.floor(s / 60) + 'm ago';
  if (s < 86400) return Math.floor(s / 3600) + 'h ago';
  return Math.floor(s / 86400) + 'd ago';
}

export function resumeSave(save) {
  const robot = ROBOTS.find(r => r.id === save.robotId);
  if (!robot) { clearSave(); renderSelectScreen(); return; }
  const equipment = restoreEquipment(save.equipIds || {});

  // Recompute stats from base + equipment (equipment stats are already baked
  // into save.stats, so we just restore directly)
  const newG = {
    robot,
    stats:            { ...save.stats },
    rank:             save.rank,
    wins:             save.wins,
    retries:          save.retries ?? 1,
    fightInRank:      save.fightInRank ?? 0,
    rankHistory:      { ...(save.rankHistory || {}) },
    specialization:   save.specialization || null,
    nextRewardNoEquip: save.nextRewardNoEquip || false,
    equipment
  };
  newG.opponent = makeOpponent(newG.rank);
  setG(newG);
  renderCareerScreen();
  show('career');
}
