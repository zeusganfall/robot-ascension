import { G } from './state.js';
import { getSkillMultiplier, getOverclockSurge, isHyperdrive } from './robots.js';
import { show, renderRewardScreen, endGame } from './ui.js';

export function powerScore(s, robot, specId) {
  specId = specId || (G && G.specialization) || null;
  if (robot && robot.id === 'nova') {
    const mult = getSkillMultiplier ? getSkillMultiplier('nova', specId) : 1.05;
    const ns = { HP: s.HP * mult, Attack: s.Attack * mult, Defense: s.Defense * mult, Speed: s.Speed * mult };
    return ns.Attack * 2 + ns.Defense * 1.5 + ns.Speed + ns.HP / 5;
  }
  let def = s.Defense;
  if (robot && robot.id === 'titan') {
    const mult = getSkillMultiplier ? getSkillMultiplier('titan', specId) : 1.25;
    def *= mult;
  }
  return s.Attack * 2 + def * 1.5 + s.Speed + s.HP / 5;
}

export function powerScoreWithSkill(s, robot) {
  let score = s.Attack * 2 + s.Defense * 1.5 + s.Speed + s.HP / 5;
  let activatedSkill = false;
  let skillDetail = '';

  if (robot && robot.id === 'titan') {
    const bonusDef = s.Defense * 0.25;
    score = s.Attack * 2 + (s.Defense + bonusDef) * 1.5 + s.Speed + s.HP / 5;
    activatedSkill = true;
    skillDetail = 'Defense boosted by ' + Math.round(bonusDef) + ' pts (+25%)';
  } else if (robot && robot.id === 'nova') {
    const ns = {
      HP: s.HP * 1.05,
      Attack: s.Attack * 1.05,
      Defense: s.Defense * 1.05,
      Speed: s.Speed * 1.05
    };
    score = ns.Attack * 2 + ns.Defense * 1.5 + ns.Speed + ns.HP / 5;
    activatedSkill = true;
    skillDetail = 'All stats amplified by 5%';
  } else if (robot && robot.id === 'viper') {
    if (Math.random() < 0.20) {
      const bonusAttack = Math.round(s.Attack * 0.40); // 40% bonus attack on overclock
      score = (s.Attack + bonusAttack) * 2 + s.Defense * 1.5 + s.Speed + s.HP / 5;
      activatedSkill = true;
      skillDetail = 'Attack surged by +' + bonusAttack + ' pts (Overclock fired!)';
    }
  }

  return { score, activatedSkill, skillDetail };
}

export function simulateBattle(playerStats, playerRobot, oppStats) {
  const specId = G.specialization || null;

  // Apply Titan's passive Defense bonus permanently for the fight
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

  // Viper Overclock: 20% chance to surge Attack (surge % scales with spec)
  let overclockFired = false;
  if (playerRobot.id === 'viper' && Math.random() < 0.20) {
    const surgeRate = getOverclockSurge(specId);
    const bonus = Math.round(pAtk * surgeRate);
    pAtk += bonus;
    overclockFired = true;
  }

  // Hyperdrive: always moves first (guaranteed speed tie-break)
  const alwaysFirst = playerRobot.id === 'viper' && isHyperdrive(specId);

  const p = { name: playerRobot.name, atk: pAtk, def: pDef, spd: pSpd, crit: pCrit, hp: pHP, maxHP: pHP };
  const e = { name: oppStats.name || 'Enemy', atk: oppStats.Attack, def: oppStats.Defense,
               spd: oppStats.Speed, crit: oppStats.CritChance, hp: oppStats.HP, maxHP: oppStats.HP };

  const log = [];
  const MAX_ROUNDS = 60;

  // Skill activation preamble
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
    // Determine who attacks first each round
    let first, second;
    if (alwaysFirst) {
      [first, second] = [p, e];
    } else {
      [first, second] = p.spd >= e.spd ? [p, e] : [e, p];
    }

    log.push({ type: 'round', text: 'Round ' + round });

    // First attacker strikes
    let dmg1 = Math.max(1, first.atk - second.def / 2);
    const crit1 = Math.random() * 100 < first.crit;
    if (crit1) dmg1 = Math.round(dmg1 * 2);
    dmg1 = Math.round(dmg1);
    second.hp -= dmg1;
    log.push({ type: crit1 ? 'crit' : 'hit', attacker: first.name, defender: second.name, dmg: dmg1, crit: crit1,
      pHP: Math.max(0, p.hp), eHP: Math.max(0, e.hp) });
    if (second.hp <= 0) { second.hp = 0; break; }

    // Second attacker strikes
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

export function entryToHTML(entry) {
  if (entry.type === 'round')         return '<span class="log-round">— ' + entry.text + ' —</span>';
  if (entry.type === 'skill')         return '<span class="log-skill">' + entry.text + '</span>';
  if (entry.type === 'skill-trigger') return '<span class="log-skill-trigger">' + entry.text + '</span>';
  if (entry.type === 'crit')          return '<span class="log-crit">💥 ' + entry.attacker + ' lands a CRITICAL HIT for ' + entry.dmg + ' dmg!</span>';
  if (entry.type === 'hit')           return '<span class="log-hit">' + entry.attacker + ' attacks for ' + entry.dmg + ' dmg</span>';
  if (entry.type === 'win')           return '<br><span class="log-win">' + entry.text + '</span>';
  if (entry.type === 'loss')          return '<br><span class="log-loss">' + entry.text + '</span>';
  return '';
}

export function updateHPDisplay(pHP, pMaxHP, eHP, eMaxHP) {
  document.getElementById('battle-p-hp').textContent = pHP + ' / ' + pMaxHP;
  document.getElementById('battle-e-hp').textContent = eHP + ' / ' + eMaxHP;
  document.getElementById('bar-p').style.width = Math.round(pHP / pMaxHP * 100) + '%';
  document.getElementById('bar-e').style.width = Math.round(eHP / eMaxHP * 100) + '%';
}

export function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

export async function playBattleLog(result) {
  const el = document.getElementById('battle-log');
  el.innerHTML = '';

  const DELAYS = { round: 500, skill: 300, 'skill-trigger': 400, hit: 280, crit: 380, win: 200, loss: 200 };

  for (const entry of result.log) {
    const html = entryToHTML(entry);
    if (!html) continue;

    // Append new line
    const line = document.createElement('span');
    line.innerHTML = html;
    line.style.opacity = '0';
    line.style.transition = 'opacity 0.18s';
    if (el.innerHTML) el.appendChild(document.createElement('br'));
    el.appendChild(line);
    requestAnimationFrame(() => { line.style.opacity = '1'; });
    el.scrollTop = el.scrollHeight;

    // Update HP bars live on attack entries
    if ((entry.type === 'hit' || entry.type === 'crit') && entry.pHP !== undefined) {
      updateHPDisplay(entry.pHP, result.playerMaxHP, entry.eHP, result.enemyMaxHP);
    }

    await delay(DELAYS[entry.type] || 300);
  }

  // Show continue button after playback finishes
  const win = result.playerWon;
  const btn = document.getElementById('btn-battle-continue');
  btn.style.display = 'block';
  btn.className = 'btn ' + (win ? 'btn-success' : 'btn-danger');
  btn.textContent = win ? (result.isChamp ? 'You are Champion!' : 'Claim Reward') : 'See Result';
}

export function runBattle() {
  const opp = G.opponent;

  document.getElementById('battle-p-name').textContent = G.robot.name;
  document.getElementById('battle-e-name').textContent = opp.archetypeLabel
    ? opp.name + ' [' + opp.archetypeLabel + ']'
    : opp.name;

  const result = simulateBattle(G.stats, G.robot, opp.stats);
  result.isChamp = opp.isChamp;
  const playerWon = result.playerWon;

  // Set HP bars to full at fight start
  updateHPDisplay(G.stats.HP, G.stats.HP, opp.stats.HP, opp.stats.HP);
  document.getElementById('battle-p-hp').textContent = G.stats.HP + ' / ' + G.stats.HP;
  document.getElementById('battle-e-hp').textContent = opp.stats.HP + ' / ' + opp.stats.HP;
  document.getElementById('btn-battle-continue').style.display = 'none';

  document.getElementById('btn-battle-continue').onclick = () => {
    if (playerWon) {
      if (opp.isChamp) { endGame(true); return; }
      G.wins++;
      renderRewardScreen();
      show('reward');
    } else {
      endGame(false);
    }
  };

  show('battle');
  playBattleLog(result);
}
