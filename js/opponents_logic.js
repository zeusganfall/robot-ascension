import { RANK_NAMES, ARCHETYPES, BASE_OPP_STATS } from './data.js';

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
