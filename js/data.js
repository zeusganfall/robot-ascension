export const ROBOTS = [
  {
    id: 'titan',
    name: 'Titan Mk-I',
    emoji: '🦾',
    bg: '#e6f1fb',
    tagline: 'Armored powerhouse built for endurance.',
    skill: 'Reinforced Plating',
    skillDesc: '+25% Defense bonus applied during every fight',
    strengths: ['High HP', 'High Defense'],
    weaknesses: ['Low Speed'],
    stats: { HP: 140, Attack: 20, Defense: 22, Speed: 9, CritChance: 5 }
  },
  {
    id: 'viper',
    name: 'Viper-X',
    emoji: '⚡',
    bg: '#faece7',
    tagline: 'Lightning-fast striker with lethal precision.',
    skill: 'Overclock',
    skillDesc: '20% chance to surge Attack by +40% each battle — not guaranteed',
    strengths: ['High Speed', 'High Crit'],
    weaknesses: ['Low Defense'],
    stats: { HP: 95, Attack: 27, Defense: 11, Speed: 24, CritChance: 22 }
  },
  {
    id: 'nova',
    name: 'Nova-7',
    emoji: '🌟',
    bg: '#eeedfe',
    tagline: 'Adaptive combat AI — strong in all roles.',
    skill: 'Adaptive Systems',
    skillDesc: '+5% to all stats applied during every fight',
    strengths: ['Balanced', 'Versatile'],
    weaknesses: ['No specialty'],
    stats: { HP: 115, Attack: 22, Defense: 17, Speed: 17, CritChance: 12 }
  }
];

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

export const REWARDS = [
  { id: 'hp',  label: '+15 HP',     desc: 'Increase maximum HP',    icon: '❤️',  apply: s => s.HP += 15 },
  { id: 'atk', label: '+4 Attack',  desc: 'Boost offensive power',  icon: '⚔️',  apply: s => s.Attack += 4 },
  { id: 'def', label: '+4 Defense', desc: 'Strengthen armor',       icon: '🛡️',  apply: s => s.Defense += 4 },
  { id: 'spd', label: '+4 Speed',   desc: 'Improve reaction time',  icon: '💨',  apply: s => s.Speed += 4 }
];

export const RANK_FIGHTS = {
  10: 3, 9: 3, 8: 4, 7: 4, 6: 5, 5: 5, 4: 5, 3: 5, 2: 3, 1: 1
};

export const RANK_NAMES = {
  10: 'Bronze Circuit',   9: 'Iron League',
  8:  'Steel Division',   7: 'Chrome Conference',
  6:  'Titanium Series',  5: 'Platinum Zone',
  4:  'Diamond Circuit',  3: 'Obsidian League',
  2:  'Apex Division',    1: 'Championship'
};

export const ARCHETYPES = {
  Juggernaut: {
    label: 'Juggernaut',
    emoji: '🦾',
    tagline: 'Near-indestructible. Grind it down or lose.',
    badge: { bg: '#e6f1fb', color: '#0c447c', border: '#85b7eb' },
    multipliers: { HP: 1.9, Attack: 0.85, Defense: 1.8, Speed: 0.7, CritChance: 0.6 }
  },
  Assassin: {
    label: 'Assassin',
    emoji: '⚡',
    tagline: 'Blink and it\'s over. Speed and crits kill.',
    badge: { bg: '#faece7', color: '#7c2a0c', border: '#f0a080' },
    multipliers: { HP: 0.8, Attack: 1.05, Defense: 0.7, Speed: 1.9, CritChance: 2.2 }
  },
  Duelist: {
    label: 'Duelist',
    emoji: '⚔️',
    tagline: 'Relentless aggression. Pure offensive output.',
    badge: { bg: '#faeeda', color: '#6b3a00', border: '#e8c070' },
    multipliers: { HP: 1.0, Attack: 1.8, Defense: 0.9, Speed: 1.1, CritChance: 1.0 }
  },
  Artillery: {
    label: 'Artillery',
    emoji: '🔫',
    tagline: 'Devastating firepower. Glass cannon — hit it fast.',
    badge: { bg: '#fcebeb', color: '#791f1f', border: '#f09595' },
    multipliers: { HP: 0.85, Attack: 2.1, Defense: 0.5, Speed: 0.8, CritChance: 0.9 }
  },
  Balanced: {
    label: 'Balanced',
    emoji: '🤖',
    tagline: 'No obvious weaknesses. No obvious openings.',
    badge: { bg: '#eeedfe', color: '#3c3489', border: '#c4c0f5' },
    multipliers: { HP: 1.0, Attack: 1.0, Defense: 1.0, Speed: 1.0, CritChance: 1.0 }
  }
};

export const BLACK_MARKET_ITEMS = [
  { id: 'omega_edge',     name: 'Omega Edge',      icon: '🌑', category: 'Weapon',   stats: { Attack: 18, Speed: -5 } },
  { id: 'quantum_shield', name: 'Quantum Shield',   icon: '🔮', category: 'Armor',    stats: { Defense: 20, HP: -20 } },
  { id: 'ghost_drive',    name: 'Ghost Drive',      icon: '👻', category: 'Mobility', stats: { Speed: 18, Defense: -6 } },
  { id: 'death_protocol', name: 'Death Protocol',   icon: '💀', category: 'Systems',  stats: { CritChance: 28, HP: -25 } },
  { id: 'war_chassis',    name: 'War Chassis',      icon: '⚙️', category: 'Armor',    stats: { Defense: 12, Attack: 8, Speed: -4 } },
  { id: 'arc_lance',      name: 'Arc Lance',        icon: '⚡', category: 'Weapon',   stats: { Attack: 14, CritChance: 12, Defense: -4 } },
];

export const SLOT_ICONS = { Weapon: '🗡️', Armor: '🛡️', Mobility: '🚀', Systems: '⚙️' };

export const BASE_OPP_STATS = { HP: 85, Attack: 16, Defense: 11, Speed: 10, CritChance: 8 };

export const SPECIALIZATIONS = {
  titan: [
    {
      id: 'fortress',
      name: 'Fortress',
      icon: '🏰',
      tagline: 'An immovable wall. The longer the fight, the more punishing your defense becomes.',
      accentColor: '#185fa5',
      cardBorder: 'var(--border-info)',
      cardBg: 'var(--bg-info)',
      textColor: 'var(--text-info)',
      bonuses: [
        { label: 'Defense', flat: 10, pct: null, icon: '🛡️', color: '#185fa5' },
        { label: 'HP',      flat: 30, pct: null, icon: '❤️', color: '#3b8a3b' },
        { label: 'Reinforced Plating bonus', flat: null, pct: '+35% Defense (up from +25%)', icon: '⬆️', color: '#7b76c5' }
      ]
    },
    {
      id: 'berserker',
      name: 'Berserker',
      icon: '🔥',
      tagline: 'Throw the armor aside. Overwhelming force ends fights before they begin.',
      accentColor: '#c04000',
      cardBorder: 'var(--border-danger)',
      cardBg: 'var(--bg-danger)',
      textColor: 'var(--text-danger)',
      bonuses: [
        { label: 'Attack',     flat: 10, pct: null, icon: '⚔️', color: '#c04000' },
        { label: 'CritChance', flat: 10, pct: null, icon: '💥', color: '#c45c00' },
        { label: 'Speed',      flat: 4,  pct: null, icon: '💨', color: '#888' }
      ]
    }
  ],
  viper: [
    {
      id: 'assassin',
      name: 'Assassin',
      icon: '🎯',
      tagline: 'One moment of distraction is all you need. Maximize crits, end it instantly.',
      accentColor: '#7c2a0c',
      cardBorder: '#f0a080',
      cardBg: '#faece7',
      textColor: '#7c2a0c',
      bonuses: [
        { label: 'CritChance', flat: 15, pct: null, icon: '💥', color: '#c45c00' },
        { label: 'Attack',     flat: 8,  pct: null, icon: '⚔️', color: '#c04000' },
        { label: 'Overclock Attack surge', flat: null, pct: '+55% (up from +40%)', icon: '⬆️', color: '#7b76c5' }
      ]
    },
    {
      id: 'hyperdrive',
      name: 'Hyperdrive',
      icon: '🚀',
      tagline: 'Move so fast the enemy can\'t respond. Strike twice before they blink.',
      accentColor: '#0a5c7c',
      cardBorder: '#80c8f0',
      cardBg: '#e0f4fb',
      textColor: '#0a5c7c',
      bonuses: [
        { label: 'Speed',  flat: 14, pct: null, icon: '💨', color: '#0a5c7c' },
        { label: 'Attack', flat: 5,  pct: null, icon: '⚔️', color: '#c04000' },
        { label: 'Always moves first', flat: null, pct: 'Speed tie-break guaranteed', icon: '⚡', color: '#0a5c7c' }
      ]
    }
  ],
  nova: [
    {
      id: 'tactical',
      name: 'Tactical',
      icon: '🧠',
      tagline: 'Every stat elevated. Relentless, adaptable, impossible to counter.',
      accentColor: '#3c3489',
      cardBorder: 'var(--border-secondary)',
      cardBg: '#eeedfe',
      textColor: '#3c3489',
      bonuses: [
        { label: 'All stats', flat: null, pct: '+8 each (HP +25)', icon: '📈', color: '#3c3489' },
        { label: 'Adaptive Systems bonus', flat: null, pct: '+7% all stats (up from +5%)', icon: '⬆️', color: '#7b76c5' }
      ]
    },
    {
      id: 'ai_commander',
      name: 'AI Commander',
      icon: '🤖',
      tagline: 'The machine mind perfected. Push Adaptive Systems to its absolute limit.',
      accentColor: '#275022',
      cardBorder: 'var(--border-success)',
      cardBg: 'var(--bg-success)',
      textColor: 'var(--text-success)',
      bonuses: [
        { label: 'Attack',  flat: 8,  pct: null, icon: '⚔️', color: '#c04000' },
        { label: 'Defense', flat: 8,  pct: null, icon: '🛡️', color: '#185fa5' },
        { label: 'Adaptive Systems bonus', flat: null, pct: '+12% all stats (up from +5%)', icon: '⬆️', color: '#7b76c5' }
      ]
    }
  ]
};

export const BLACK_MARKET_DRAWBACKS = [
  { label: 'HP drain',       apply: s => { s.HP = Math.max(10, s.HP - 20); },       desc: '−20 HP' },
  { label: 'Speed penalty',  apply: s => { s.Speed = Math.max(2, s.Speed - 5); },   desc: '−5 Speed' },
  { label: 'Defense penalty',apply: s => { s.Defense = Math.max(2, s.Defense - 6); },desc: '−6 Defense' },
  { label: 'Crit glitch',    apply: s => { s.CritChance = Math.max(1, s.CritChance - 8); }, desc: '−8 Crit Chance' },
];
