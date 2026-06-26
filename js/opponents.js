// Fights required to clear each rank before advancing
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

// ── Phase 5: Opponent Archetypes ──────────────────────────────────────────────
export const ARCHETYPES = {
  Juggernaut: {
    label: 'Juggernaut',
    emoji: '🦾',
    tagline: 'Near-indestructible. Grind it down or lose.',
    badge: { bg: '#e6f1fb', color: '#0c447c', border: '#85b7eb' },
    // Multipliers applied to the base scaled stats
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

// Base stats at Rank 10 (100%). Scaled by rank before archetype multipliers.
export const BASE_OPP_STATS = { HP: 85, Attack: 16, Defense: 11, Speed: 10, CritChance: 8 };

// Stat scaling: Rank 10 = 100%, Rank 5 = 150%, Rank 1 = champion
export function rankScale(rank) {
  if (rank >= 10) return 1.0;
  if (rank <= 2)  return 1.65;
  // linear interpolation between rank 10 (1.0) and rank 2 (1.65)
  return 1.0 + (10 - rank) / 8 * 0.65;
}

export function makeOpponent(rank) {
  if (rank === 1) {
    return {
      name: 'OMEGA PRIME', emoji: '💀', isChamp: true,
      archetype: null, archetypeLabel: 'Champion',
      archetypeBadge: { bg: '#2a0a0a', color: '#f09595', border: '#a32d2d' },
      archetypeTagline: 'The apex predator of the league. Legend Protocol active.',
      stats: { HP: 200, Attack: 38, Defense: 28, Speed: 22, CritChance: 18 }
    };
  }

  const archetypeKeys = Object.keys(ARCHETYPES);
  const key = archetypeKeys[Math.floor(Math.random() * archetypeKeys.length)];
  const arch = ARCHETYPES[key];
  const scale = rankScale(rank);

  const names = {
    Juggernaut: ['Iron Golem', 'Siege Bot', 'Fortress Mech', 'Bulwark Prime', 'Rampart Unit'],
    Assassin:   ['Circuit Reaper', 'Phantom Strike', 'Shadow Protocol', 'Null Blade', 'Wraith-9'],
    Duelist:    ['Combat Wraith', 'Steel Phantom', 'Blade Engine', 'Apex Striker', 'Duel-Core'],
    Artillery:  ['Rail Titan', 'Dread Cannon', 'War Engine', 'Siege Breaker', 'Hellfire Mk-II'],
    Balanced:   ['Battle Titan', 'Apex Predator', 'Unit-7', 'Standard Issue', 'Combat Drone']
  };
  const pool = names[key];
  const name = pool[Math.floor(Math.random() * pool.length)];

  const stats = {};
  Object.keys(BASE_OPP_STATS).forEach(stat => {
    stats[stat] = Math.round(BASE_OPP_STATS[stat] * scale * arch.multipliers[stat]);
  });
  // Floor minimums so nothing is trivially 0
  stats.HP         = Math.max(stats.HP, 20);
  stats.Attack     = Math.max(stats.Attack, 4);
  stats.Defense    = Math.max(stats.Defense, 2);
  stats.Speed      = Math.max(stats.Speed, 3);
  stats.CritChance = Math.max(stats.CritChance, 2);

  return {
    name,
    emoji: arch.emoji,
    archetype: key,
    archetypeLabel: arch.label,
    archetypeBadge: arch.badge,
    archetypeTagline: arch.tagline,
    stats
  };
}
