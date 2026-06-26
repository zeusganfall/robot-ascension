import { G, setG } from './state.js';
import { saveGame } from './save.js';
import { renderCareerScreen, show, showRankUpToast } from './ui.js';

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

export function getSpecOptions(robotId) {
  return SPECIALIZATIONS[robotId] || [];
}

export function applySpecialization(spec, robotId) {
  // Apply flat stat bonuses
  if (robotId === 'titan') {
    if (spec.id === 'fortress') {
      G.stats.Defense += 10;
      G.stats.HP += 30;
    } else if (spec.id === 'berserker') {
      G.stats.Attack += 10;
      G.stats.CritChance += 10;
      G.stats.Speed += 4;
    }
  } else if (robotId === 'viper') {
    if (spec.id === 'assassin') {
      G.stats.CritChance += 15;
      G.stats.Attack += 8;
    } else if (spec.id === 'hyperdrive') {
      G.stats.Speed += 14;
      G.stats.Attack += 5;
    }
  } else if (robotId === 'nova') {
    if (spec.id === 'tactical') {
      G.stats.HP += 25;
      G.stats.Attack += 8;
      G.stats.Defense += 8;
      G.stats.Speed += 8;
      G.stats.CritChance += 8;
    } else if (spec.id === 'ai_commander') {
      G.stats.Attack += 8;
      G.stats.Defense += 8;
    }
  }
  G.specialization = spec.id;
}

// Returns the effective skill multiplier given chosen specialization
export function getSkillMultiplier(robotId, specId) {
  if (robotId === 'titan') {
    return specId === 'fortress' ? 1.35 : 1.25; // fortress upgrades Reinforced Plating
  }
  if (robotId === 'nova') {
    if (specId === 'tactical')     return 1.07;
    if (specId === 'ai_commander') return 1.12;
    return 1.05;
  }
  return null; // viper uses overclock which is separate
}

export function getOverclockSurge(specId) {
  // Assassin path upgrades Overclock surge from 40% to 55%
  return specId === 'assassin' ? 0.55 : 0.40;
}

export function isHyperdrive(specId) {
  return specId === 'hyperdrive';
}

export function renderSpecScreen() {
  const robot = G.robot;
  const specs = getSpecOptions(robot.id);

  document.getElementById('spec-intro').innerHTML =
    'You\'ve proven yourself in the lower ranks. Now <span class="spec-robot-name">' + robot.name + '</span> must evolve. ' +
    'Choose a path — this shapes the rest of your run.';

  const grid = document.getElementById('spec-grid');
  grid.innerHTML = '';

  specs.forEach(spec => {
    const card = document.createElement('div');
    card.className = 'spec-card';

    // Resolve CSS variable colors for inline styles
    const accentColor = spec.accentColor;

    const bonusRows = spec.bonuses.map(b => {
      const valText = b.flat !== null
        ? (b.flat > 0 ? '+' : '') + b.flat
        : b.pct;
      return '<div class="spec-bonus-row">' +
        '<div class="spec-bonus-dot" style="background:' + b.color + '"></div>' +
        '<span class="spec-bonus-label">' + b.icon + ' ' + b.label + '</span>' +
        '<span class="spec-bonus-val" style="color:' + b.color + '">' + valText + '</span>' +
      '</div>';
    }).join('');

    card.innerHTML =
      '<div class="spec-card-accent" style="background:' + accentColor + '"></div>' +
      '<span class="spec-icon">' + spec.icon + '</span>' +
      '<div class="spec-name">' + spec.name + '</div>' +
      '<div class="spec-tagline">' + spec.tagline + '</div>' +
      '<div class="spec-bonuses">' + bonusRows + '</div>';

    card.onclick = () => {
      applySpecialization(spec, robot.id);
      saveGame();
      renderCareerScreen();
      show('career');
      setTimeout(() => showRankUpToast('🔓 ' + spec.name + ' path unlocked!'), 300);
    };

    grid.appendChild(card);
  });
}
