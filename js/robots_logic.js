import { G } from './state.js';
import { ROBOTS, SPECIALIZATIONS } from './data.js';

export function getSpecOptions(robotId) {
  return SPECIALIZATIONS[robotId] || [];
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
