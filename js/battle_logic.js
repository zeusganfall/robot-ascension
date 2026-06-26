import { G } from './state.js';
import { getSkillMultiplier, getOverclockSurge, isHyperdrive } from './robots_logic.js';

export function powerScore(s, robot, specId) {
  specId = specId || (G && G.specialization) || null;
  if (robot && robot.id === 'nova') {
    const mult = getSkillMultiplier('nova', specId);
    const ns = { HP: s.HP * mult, Attack: s.Attack * mult, Defense: s.Defense * mult, Speed: s.Speed * mult };
    return ns.Attack * 2 + ns.Defense * 1.5 + ns.Speed + ns.HP / 5;
  }
  let def = s.Defense;
  if (robot && robot.id === 'titan') {
    const mult = getSkillMultiplier('titan', specId);
    def *= mult;
  }
  return s.Attack * 2 + def * 1.5 + s.Speed + s.HP / 5;
}

export function simulateBattle(playerStats, playerRobot, oppStats) {
  const specId = G.specialization || null;

  let pAtk = playerStats.Attack;
  let pDef = playerStats.Defense;
  let pSpd = playerStats.Speed;
  let pCrit = playerStats.CritChance;
  let pHP = playerStats.HP;

  if (playerRobot.id === 'titan') {
    const mult = getSkillMultiplier('titan', specId);
    pDef = Math.round(pDef * mult);
  } else if (playerRobot.id === 'nova') {
    const mult = getSkillMultiplier('nova', specId);
    pAtk   = Math.round(pAtk   * mult);
    pDef   = Math.round(pDef   * mult);
    pSpd   = Math.round(pSpd   * mult);
    pCrit  = Math.round(pCrit  * mult);
    pHP    = Math.round(pHP    * mult);
  }

  let overclockFired = false;
  if (playerRobot.id === 'viper' && Math.random() < 0.20) {
    const surgeRate = getOverclockSurge(specId);
    const bonus = Math.round(pAtk * surgeRate);
    pAtk += bonus;
    overclockFired = true;
  }

  const alwaysFirst = playerRobot.id === 'viper' && isHyperdrive(specId);

  const p = { name: playerRobot.name, atk: pAtk, def: pDef, spd: pSpd, crit: pCrit, hp: pHP, maxHP: pHP };
  const e = { name: oppStats.name || 'Enemy', atk: oppStats.Attack, def: oppStats.Defense,
               spd: oppStats.Speed, crit: oppStats.CritChance, hp: oppStats.HP, maxHP: oppStats.HP };

  const log = [];
  const MAX_ROUNDS = 60;

  if (playerRobot.id === 'titan') {
    const mult = getSkillMultiplier('titan', specId);
    const pctLabel = Math.round((mult - 1) * 100) + '%';
    log.push({ type: 'skill', text: '◈ Reinforced Plating — Defense boosted to ' + pDef + ' (+' + pctLabel + ')' });
  } else if (playerRobot.id === 'nova') {
    const mult = getSkillMultiplier('nova', specId);
    const pctLabel = Math.round((mult - 1) * 100) + '%';
    log.push({ type: 'skill', text: '◈ Adaptive Systems — all stats amplified +' + pctLabel });
  } else if (overclockFired) {
    const surgeRate = getOverclockSurge(specId);
    log.push({ type: 'skill-trigger', text: '⚡ Overclock fires — Attack surged to ' + pAtk + '! (+' + Math.round(surgeRate * 100) + '%)' });
  } else if (playerRobot.id === 'viper') {
    log.push({ type: 'skill', text: '◇ Overclock on standby — did not fire' });
  }

  if (alwaysFirst) {
    log.push({ type: 'skill', text: '◈ Hyperdrive — always strikes first' });
  }

  for (let round = 1; round <= MAX_ROUNDS; round++) {
    let first, second;
    if (alwaysFirst) {
      [first, second] = [p, e];
    } else {
      [first, second] = p.spd >= e.spd ? [p, e] : [e, p];
    }

    log.push({ type: 'round', text: 'Round ' + round });

    let dmg1 = Math.max(1, first.atk - second.def / 2);
    const crit1 = Math.random() * 100 < first.crit;
    if (crit1) dmg1 = Math.round(dmg1 * 2);
    dmg1 = Math.round(dmg1);
    second.hp -= dmg1;
    log.push({ type: crit1 ? 'crit' : 'hit', attacker: first.name, defender: second.name, dmg: dmg1, crit: crit1,
      pHP: Math.max(0, p.hp), eHP: Math.max(0, e.hp) });
    if (second.hp <= 0) { second.hp = 0; break; }

    let dmg2 = Math.max(1, second.atk - first.def / 2);
    const crit2 = Math.random() * 100 < second.crit;
    if (crit2) dmg2 = Math.round(dmg2 * 2);
    dmg2 = Math.round(dmg2);
    first.hp -= dmg2;
    log.push({ type: crit2 ? 'crit' : 'hit', attacker: second.name, defender: first.name, dmg: dmg2, crit: crit2,
      pHP: Math.max(0, p.hp), eHP: Math.max(0, e.hp) });
    if (first.hp <= 0) { first.hp = 0; break; }
  }

  const playerWon = p.hp > 0;
  log.push({ type: playerWon ? 'win' : 'loss',
    text: playerWon
      ? '✓ ' + p.name + ' wins! (' + Math.max(0,p.hp) + ' HP remaining)'
      : '✗ ' + p.name + ' has been defeated.' });

  return { log, playerWon, playerFinalHP: Math.max(0, p.hp), playerMaxHP: p.maxHP, enemyFinalHP: Math.max(0, e.hp), enemyMaxHP: e.maxHP };
}
