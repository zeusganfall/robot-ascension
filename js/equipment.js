export const EQUIPMENT = {
  Weapon: [
    { id: 'plasma_blade',  name: 'Plasma Blade',    icon: '🗡️',  stats: { Attack: 10 } },
    { id: 'rail_cannon',   name: 'Rail Cannon',     icon: '🔫',  stats: { Attack: 14, Speed: -3 } },
    { id: 'shock_fist',    name: 'Shock Fist',      icon: '👊',  stats: { Attack: 8, CritChance: 8 } },
    { id: 'void_lance',    name: 'Void Lance',      icon: '⚡',  stats: { Attack: 11, Defense: -2 } },
  ],
  Armor: [
    { id: 'titanium_plating', name: 'Titanium Plating', icon: '🛡️', stats: { Defense: 14 } },
    { id: 'nano_repair',      name: 'Nano Repair',      icon: '💉', stats: { HP: 40 } },
    { id: 'ablative_shell',   name: 'Ablative Shell',   icon: '🔩', stats: { Defense: 9, HP: 15 } },
    { id: 'reactive_plating', name: 'Reactive Plating', icon: '🪬', stats: { Defense: 11, Speed: -2 } },
  ],
  Mobility: [
    { id: 'thrusters',    name: 'Thrusters',      icon: '🚀', stats: { Speed: 12 } },
    { id: 'gyro_core',    name: 'Gyro Core',       icon: '🌀', stats: { Speed: 8, Defense: 4 } },
    { id: 'dash_module',  name: 'Dash Module',     icon: '💨', stats: { Speed: 6, CritChance: 8 } },
  ],
  Systems: [
    { id: 'targeting_ai', name: 'Targeting AI',    icon: '🎯', stats: { CritChance: 18 } },
    { id: 'overcharge',   name: 'Overcharge Core', icon: '⚙️', stats: { Attack: 6, CritChance: 10 } },
    { id: 'battle_comp',  name: 'Battle Computer', icon: '🖥️', stats: { Attack: 4, Defense: 4, Speed: 4 } },
  ]
};

export const SLOT_ICONS = { Weapon: '🗡️', Armor: '🛡️', Mobility: '🚀', Systems: '⚙️' };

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

export const REWARDS = [
  { id: 'hp',  label: '+15 HP',     desc: 'Increase maximum HP',    icon: '❤️',  apply: s => s.HP += 15 },
  { id: 'atk', label: '+4 Attack',  desc: 'Boost offensive power',  icon: '⚔️',  apply: s => s.Attack += 4 },
  { id: 'def', label: '+4 Defense', desc: 'Strengthen armor',       icon: '🛡️',  apply: s => s.Defense += 4 },
  { id: 'spd', label: '+4 Speed',   desc: 'Improve reaction time',  icon: '💨',  apply: s => s.Speed += 4 }
];
