import { G, setG } from './state.js';
import { ROBOTS, SPECIALIZATIONS, RANK_FIGHTS, RANK_NAMES, SLOT_ICONS, REWARDS } from './data.js';
import { saveGame, loadSave, clearSave, saveLabel, restoreEquipment } from './save_logic.js';
import { applySpecialization, getSpecOptions } from './robots_logic.js';
import { makeOpponent } from './opponents_logic.js';
import { statDesc, pickEquipmentRewards } from './equipment_logic.js';
import { powerScore, simulateBattle } from './battle_logic.js';
import { rollForEvent } from './events_logic.js';
import { equipItem } from './ui_logic.js';

export function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('screen-' + id).classList.add('active');
}

export function renderSelectScreen() {
  const saveBanner = document.getElementById('save-banner');
  const existingSave = loadSave();
  if (existingSave) {
    const { name, rankName, wins, ago } = saveLabel(existingSave);
    saveBanner.innerHTML = `
      <div class="save-banner">
        <div class="save-banner-icon">💾</div>
        <div class="save-banner-info">
          <div class="save-banner-title">${name} — ${rankName}</div>
          <div class="save-banner-sub">${wins} wins · saved ${ago}</div>
        </div>
        <div class="save-banner-actions">
          <button class="save-banner-btn" id="btn-delete-save">Discard</button>
          <button class="save-banner-btn primary" id="btn-continue-save">Continue</button>
        </div>
      </div>`;
    document.getElementById('btn-continue-save').onclick = () => resumeSave(existingSave);
    document.getElementById('btn-delete-save').onclick = () => {
      clearSave();
      saveBanner.innerHTML = '';
    };
  } else {
    saveBanner.innerHTML = '';
  }

  const grid = document.getElementById('robot-grid');
  grid.innerHTML = '';
  let sel = null;

  ROBOTS.forEach(r => {
    const card = document.createElement('div');
    card.className = 'robot-card';
    card.innerHTML = `
      <div class="robot-avatar" style="background:${r.bg}">${r.emoji}</div>
      <div class="robot-name">${r.name}</div>
      <div class="robot-tagline">${r.tagline}</div>
      ${Object.entries(r.stats).map(([k,v]) =>
        `<div class="stat-row"><span class="stat-label">${k}</span><span class="stat-val">${v}</span></div>`
      ).join('')}
      <div class="tag-row">
        ${r.strengths.map(s => `<span class="tag tag-str">${s}</span>`).join('')}
        ${r.weaknesses.map(s => `<span class="tag tag-weak">${s}</span>`).join('')}
      </div>`;

    card.addEventListener('click', () => {
      document.querySelectorAll('.robot-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      sel = r;
    });
    grid.appendChild(card);
  });

  document.getElementById('btn-start').onclick = () => {
    if (!sel) { alert('Select a robot first.'); return; }
    const newG = { robot: sel, stats: { ...sel.stats }, rank: 10, wins: 0, retries: 1,
          equipment: { Weapon: null, Armor: null, Mobility: null, Systems: null },
          fightInRank: 0,
          rankHistory: {},
          specialization: null,
          nextRewardNoEquip: false
        };
    newG.opponent = makeOpponent(newG.rank);
    setG(newG);
    saveGame();
    renderCareerScreen();
    show('career');
  };
}

export function resumeSave(save) {
  const robot = ROBOTS.find(r => r.id === save.robotId);
  if (!robot) { clearSave(); renderSelectScreen(); return; }
  const equipment = restoreEquipment(save.equipIds || {});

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

export function toggleLeagueOverview() {
  const body = document.getElementById('league-overview-body');
  const arrow = document.getElementById('league-overview-arrow');
  const open = body.classList.toggle('open');
  arrow.classList.toggle('open', open);
}

export function renderActiveSpecCard() {
  if (!G.specialization) return '';
  const specs = getSpecOptions(G.robot.id);
  const spec = specs.find(s => s.id === G.specialization);
  if (!spec) return '';

  const bonusSummary = spec.bonuses.map(b => {
    const val = b.flat !== null ? ((b.flat > 0 ? '+' : '') + b.flat + ' ' + b.label) : (b.label + ': ' + b.pct);
    return val;
  }).join(' · ');

  const accent = spec.accentColor;

  return `<div class="spec-active-card" style="background:${spec.cardBg.replace('var(--bg-info)', '#e6f1fb').replace('var(--bg-danger)', '#fcebeb').replace('var(--bg-success)', '#eaf3de').replace('#e0f4fb','#e0f4fb').replace('#eeedfe','#eeedfe')};border-color:${accent}20;margin-bottom:1rem;">
    <div style="position:absolute;top:0;left:0;right:0;height:2px;background:${accent};border-radius:99px 99px 0 0"></div>
    <div class="spec-active-card-icon">${spec.icon}</div>
    <div style="flex:1;">
      <div class="spec-active-card-label" style="color:${accent}">Specialization Path</div>
      <div class="spec-active-card-name" style="color:${accent}">${spec.name}</div>
      <div class="spec-active-card-desc" style="color:${accent}">${bonusSummary}</div>
    </div>
  </div>`;
}

export function renderCareerScreen() {
  const rank = G.rank;
  const fightsNeeded = RANK_FIGHTS[rank];
  const fightsDone = G.fightInRank;
  const rankName = RANK_NAMES[rank];
  const isChamp = rank === 1;

  document.getElementById('rank-banner-wrap').innerHTML = `
    <div class="rank-banner">
      <div class="rank-banner-badge${isChamp ? ' champ' : ''}">${isChamp ? '👑' : rank}</div>
      <div class="rank-banner-info">
        <div class="rank-banner-title">${rankName}</div>
        <div class="rank-banner-sub">
          ${isChamp ? 'Champion Fight — one battle decides all' : `Fight ${fightsDone + 1} of ${fightsNeeded} to advance`}
        </div>
      </div>
    </div>`;

  const progressWrap = document.getElementById('fight-progress-wrap');
  if (!isChamp) {
    let pips = '';
    for (let i = 0; i < fightsNeeded; i++) {
      const cls = i < fightsDone ? 'won' : i === fightsDone ? 'active' : '';
      pips += `<div class="fight-pip ${cls}"></div>`;
    }
    progressWrap.innerHTML = `
      <div class="fight-progress-header">
        <span class="fight-progress-label">Rank ${rank} progress</span>
        <span class="fight-progress-count">${fightsDone} / ${fightsNeeded} wins</span>
      </div>
      <div class="fight-pips">${pips}</div>`;
  } else {
    progressWrap.innerHTML = '';
  }

  const rows = document.getElementById('league-rank-rows');
  rows.innerHTML = '';
  for (let r = 10; r >= 1; r--) {
    const rName = RANK_NAMES[r];
    const rFights = RANK_FIGHTS[r];
    const isDone = r > rank || (r === rank && G.fightInRank >= rFights && r !== 1);
    const isActive = r === rank;
    const isLocked = r < rank;
    const isChampRow = r === 1;

    let rowCls = 'league-rank-row';
    if (isDone)   rowCls += ' rank-done';
    else if (isActive) rowCls += ' rank-active';
    else if (isLocked) rowCls += ' rank-locked';
    if (isChampRow && isActive) rowCls += ' rank-champ';

    const winsInThisRank = r > rank ? (G.rankHistory[r] || RANK_FIGHTS[r]) : (r === rank ? fightsDone : 0);

    let pips = '';
    if (!isChampRow) {
      for (let i = 0; i < rFights; i++) {
        const pipCls = i < winsInThisRank ? 'league-pip won' : (isActive && i === winsInThisRank ? 'league-pip active' : 'league-pip');
        pips += `<div class="${pipCls}"></div>`;
      }
    } else {
      pips = isDone ? '<div class="league-pip won"></div>' : (isActive ? '<div class="league-pip active"></div>' : '<div class="league-pip"></div>');
    }

    rows.innerHTML += `
      <div class="${rowCls}">
        <div class="league-rank-badge">${isChampRow ? '👑' : r}</div>
        <div class="league-rank-name">${rName}</div>
        <div class="league-rank-pips">${pips}</div>
      </div>`;
  }

  document.getElementById('career-name').textContent = G.robot.name;
  document.getElementById('career-wins').textContent = G.wins + ' W';

  const skillIcons = { titan: '🦾', viper: '⚡', nova: '🌟' };
  document.getElementById('career-skill-card').innerHTML = `
    <div class="skill-card">
      <div class="skill-card-icon">${skillIcons[G.robot.id]}</div>
      <div>
        <div class="skill-card-label">Passive Skill</div>
        <div class="skill-card-name">${G.robot.skill}</div>
        <div class="skill-card-desc">${G.robot.skillDesc}</div>
      </div>
    </div>
    ${renderActiveSpecCard()}`;

  document.getElementById('career-stats').innerHTML = Object.entries(G.stats).map(([k,v]) =>
    `<div class="stat-chip"><div class="stat-chip-label">${k}</div><div class="stat-chip-val">${Math.round(v)}</div></div>`
  ).join('');

  const equipEl = document.getElementById('career-equip');
  equipEl.innerHTML = Object.keys(G.equipment).map(cat => {
    const item = G.equipment[cat];
    return `<div class="equip-slot${item ? '' : ' empty'}">
      <div class="equip-slot-icon">${item ? item.icon : SLOT_ICONS[cat]}</div>
      <div class="equip-slot-text">
        <div class="equip-slot-cat">${cat}</div>
        <div class="equip-slot-name">${item ? item.name : 'Empty'}</div>
        ${item ? `<div class="equip-slot-stat">${statDesc(item.stats)}</div>` : ''}
      </div></div>`;
  }).join('');

  const opp = G.opponent;
  const badge = opp.archetypeBadge || {};
  const badgeStyle = badge.bg ? `background:${badge.bg};color:${badge.color};border:1px solid ${badge.border};` : '';
  document.getElementById('opponent-card').innerHTML = `
    <div class="opp-header">
      <div class="opp-avatar" style="background:${badge.bg || 'var(--bg-danger)'}">${opp.emoji}</div>
      <div style="flex:1;min-width:0;">
        <div class="opp-name">${opp.name}</div>
        <div class="opp-rank">${opp.isChamp ? '⚠️ Champion — Final Fight' : `Rank ${rank} Defender · Fight ${fightsDone + 1}/${fightsNeeded}`}</div>
        ${opp.archetypeLabel ? `<div style="margin-top:5px;"><span class="tag" style="${badgeStyle}font-size:10px;padding:2px 8px;">${opp.archetypeLabel}</span></div>` : ''}
      </div>
    </div>
    ${opp.archetypeTagline ? `<div style="font-size:11px;color:var(--text-secondary);margin-bottom:8px;font-style:italic;">${opp.archetypeTagline}</div>` : ''}
    ${Object.entries(opp.stats).map(([k,v]) =>
      `<div class="stat-row"><span class="stat-label">${k}</span><span class="stat-val">${v}</span></div>`
    ).join('')}`;

  const ps = powerScore(G.stats, G.robot);
  const es = powerScore(opp.stats, null);
  const chance = Math.round(ps / (ps + es) * 100);
  document.getElementById('power-wrap').innerHTML = `
    <div class="power-bar-wrap">
      <div class="power-label"><span>Win probability</span><span>${chance}%</span></div>
      <div class="power-bar"><div class="power-fill" style="width:${chance}%"></div></div>
    </div>`;

  document.getElementById('btn-fight').onclick = runBattle;
}

export function runBattle() {
  const opp = G.opponent;
  document.getElementById('battle-p-name').textContent = G.robot.name;
  document.getElementById('battle-e-name').textContent = opp.archetypeLabel ? opp.name + ' [' + opp.archetypeLabel + ']' : opp.name;

  const result = simulateBattle(G.stats, G.robot, opp.stats);
  result.isChamp = opp.isChamp;
  const playerWon = result.playerWon;

  updateHPDisplay(G.stats.HP, G.stats.HP, opp.stats.HP, opp.stats.HP);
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

export function updateHPDisplay(pHP, pMaxHP, eHP, eMaxHP) {
  document.getElementById('battle-p-hp').textContent = pHP + ' / ' + pMaxHP;
  document.getElementById('battle-e-hp').textContent = eHP + ' / ' + eMaxHP;
  document.getElementById('bar-p').style.width = Math.round(pHP / pMaxHP * 100) + '%';
  document.getElementById('bar-e').style.width = Math.round(eHP / eMaxHP * 100) + '%';
}

export async function playBattleLog(result) {
  const el = document.getElementById('battle-log');
  el.innerHTML = '';
  const DELAYS = { round: 500, skill: 300, 'skill-trigger': 400, hit: 280, crit: 380, win: 200, loss: 200 };

  for (const entry of result.log) {
    const html = entryToHTML(entry);
    if (!html) continue;
    const line = document.createElement('span');
    line.innerHTML = html;
    line.style.opacity = '0';
    line.style.transition = 'opacity 0.18s';
    if (el.innerHTML) el.appendChild(document.createElement('br'));
    el.appendChild(line);
    requestAnimationFrame(() => { line.style.opacity = '1'; });
    el.scrollTop = el.scrollHeight;
    if ((entry.type === 'hit' || entry.type === 'crit') && entry.pHP !== undefined) {
      updateHPDisplay(entry.pHP, result.playerMaxHP, entry.eHP, result.enemyMaxHP);
    }
    const delayMs = DELAYS[entry.type] || 300;
    await new Promise(r => setTimeout(r, delayMs));
  }

  const win = result.playerWon;
  const btn = document.getElementById('btn-battle-continue');
  btn.style.display = 'block';
  btn.className = 'btn ' + (win ? 'btn-success' : 'btn-danger');
  btn.textContent = win ? (result.isChamp ? 'You are Champion!' : 'Claim Reward') : 'See Result';
}

function entryToHTML(entry) {
  if (entry.type === 'round')         return '<span class="log-round">— ' + entry.text + ' —</span>';
  if (entry.type === 'skill')         return '<span class="log-skill">' + entry.text + '</span>';
  if (entry.type === 'skill-trigger') return '<span class="log-skill-trigger">' + entry.text + '</span>';
  if (entry.type === 'crit')          return '<span class="log-crit">💥 ' + entry.attacker + ' lands a CRITICAL HIT for ' + entry.dmg + ' dmg!</span>';
  if (entry.type === 'hit')           return '<span class="log-hit">' + entry.attacker + ' attacks for ' + entry.dmg + ' dmg</span>';
  if (entry.type === 'win')           return '<br><span class="log-win">' + entry.text + '</span>';
  if (entry.type === 'loss')          return '<br><span class="log-loss">' + entry.text + '</span>';
  return '';
}

export function switchRewardTab(tab) {
  document.querySelectorAll('.reward-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
  document.getElementById('reward-panel-stat').style.display = tab === 'stat' ? '' : 'none';
  document.getElementById('reward-panel-equip').style.display = tab === 'equip' ? '' : 'none';
}

export function renderRewardScreen() {
  const fightsNeeded = RANK_FIGHTS[G.rank];
  const fightsDone = G.fightInRank + 1;
  const remaining = fightsNeeded - fightsDone;
  const subText = remaining > 0 ? `Fight ${fightsDone}/${fightsNeeded} won — ${remaining} more to advance` : 'All fights cleared — rank up after reward!';
  document.getElementById('reward-sub').textContent = subText;

  const noEquip = !!G.nextRewardNoEquip;
  if (noEquip) G.nextRewardNoEquip = false;

  const tabsEl = document.getElementById('reward-tabs');
  tabsEl.style.display = noEquip ? 'none' : '';
  switchRewardTab('stat');

  renderBuildSummary();
  const body = document.getElementById('build-summary-body');
  const arrow = document.getElementById('build-arrow');
  if (body) body.classList.add('open');
  if (arrow) arrow.classList.add('open');

  const grid = document.getElementById('reward-grid');
  grid.innerHTML = '';
  REWARDS.forEach(r => {
    const statKey = { hp: 'HP', atk: 'Attack', def: 'Defense', spd: 'Speed' }[r.id];
    const current = Math.round(G.stats[statKey] || 0);
    const projected = r.id === 'hp' ? current + 15 : current + 4;
    const btn = document.createElement('div');
    btn.className = 'reward-btn';
    btn.innerHTML = `
      <div class="reward-icon">${r.icon}</div>
      <div class="reward-name">${r.label}</div>
      <div class="reward-desc">${r.desc}</div>
      <div class="stat-after">${statKey}: ${current} → <span class="stat-after-val">${projected}</span></div>`;
    btn.onclick = () => {
      r.apply(G.stats);
      advanceAfterReward();
    };
    grid.appendChild(btn);
  });

  const picks = pickEquipmentRewards(3);
  const choicesEl = document.getElementById('equip-choices');
  choicesEl.innerHTML = '';
  picks.forEach(item => {
    const existing = G.equipment[item.category];
    const btn = document.createElement('div');
    btn.className = 'equip-item-btn';
    btn.innerHTML = `
      <div class="reward-icon">${item.icon}</div>
      <div class="equip-item-info">
        <div class="equip-item-cat">${item.category}</div>
        <div class="equip-item-name">${item.name}</div>
        <div class="equip-item-stat">${statDesc(item.stats)}</div>
        ${existing ? `<div class="equip-replacing">Replaces: ${existing.name} (${statDesc(existing.stats)})</div>` : '<div class="equip-replacing">Empty slot</div>'}
        <div class="equip-diff">${equipDiffHTML(item)}</div>
      </div>`;
    btn.onclick = () => {
      equipItem(item);
      advanceAfterReward();
    };
    choicesEl.appendChild(btn);
  });
}

function equipDiffHTML(newItem) {
  const existing = G.equipment[newItem.category];
  const netDelta = { ...newItem.stats };
  if (existing) {
    Object.entries(existing.stats).forEach(([k, v]) => { netDelta[k] = (netDelta[k] || 0) - v; });
    Object.entries(existing.stats).forEach(([k, v]) => { if (newItem.stats[k] === undefined) netDelta[k] = (netDelta[k] || 0) - v; });
  }
  return Object.entries(netDelta).filter(([, v]) => v !== 0).map(([k, v]) => {
    const cls = v > 0 ? 'equip-diff-pos' : 'equip-diff-neg';
    return `<span class="${cls}">${v > 0 ? '▲' : '▼'} ${Math.abs(v)} ${k}</span>`;
  }).join('  ') || '<span class="equip-diff-neu">No net change</span>';
}

function renderBuildSummary() {
  document.getElementById('build-stats').innerHTML = Object.entries(G.stats).map(([k, v]) =>
    `<div class="build-stat-chip"><div class="build-stat-label">${k}</div><div class="build-stat-val">${Math.round(v)}</div></div>`
  ).join('');

  document.getElementById('build-equip').innerHTML = Object.keys(G.equipment).map(cat => {
    const item = G.equipment[cat];
    return `<div class="build-equip-chip${item ? '' : ' empty'}">
      <div class="build-equip-icon">${item ? item.icon : SLOT_ICONS[cat]}</div>
      <div class="build-equip-info">
        <div class="build-equip-cat">${cat}</div>
        <div class="build-equip-name">${item ? item.name : 'Empty'}</div>
      </div></div>`;
  }).join('');
}

export function toggleBuildSummary() {
  const body = document.getElementById('build-summary-body');
  const arrow = document.getElementById('build-arrow');
  const open = body.classList.toggle('open');
  arrow.classList.toggle('open', open);
}

function advanceAfterReward() {
  G.fightInRank++;
  const fightsNeeded = RANK_FIGHTS[G.rank];

  if (G.fightInRank >= fightsNeeded) {
    G.rankHistory[G.rank] = G.fightInRank;
    const clearedRank = G.rank;
    G.rank--;
    G.fightInRank = 0;
    if (G.rank < 1) { endGame(true); return; }
    G.opponent = makeOpponent(G.rank);
    saveGame();

    if (clearedRank === 8 && !G.specialization) {
      renderCareerScreen();
      renderSpecScreen();
      show('spec');
    } else {
      const evt = rollForEvent();
      if (evt) {
        flashEventToast(`${evt.icon} ${evt.title}!`);
        renderEventScreen(evt, () => {
          renderCareerScreen();
          show('career');
          setTimeout(() => showRankUpToast(`⬆ Rank Up — ${RANK_NAMES[G.rank]}!`), 300);
        });
      } else {
        renderCareerScreen();
        show('career');
        setTimeout(() => showRankUpToast(`⬆ Rank Up — ${RANK_NAMES[G.rank]}!`), 300);
      }
    }
  } else {
    G.opponent = makeOpponent(G.rank);
    saveGame();
    const evt = rollForEvent();
    if (evt) {
      flashEventToast(`${evt.icon} ${evt.title}!`);
      renderEventScreen(evt, () => {
        renderCareerScreen();
        show('career');
      });
    } else {
      renderCareerScreen();
      show('career');
    }
  }
}

export function showRankUpToast(text) {
  const t = document.getElementById('rank-up-toast');
  t.textContent = text;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
}

export function flashEventToast(text) {
  const t = document.getElementById('event-toast');
  if (!t) return;
  t.textContent = text;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
}

export function renderEventScreen(event, onDone) {
  document.getElementById('event-sub').textContent = event.eyebrow;
  document.getElementById('event-header-wrap').innerHTML = `
    <div class="event-header ${event.headerClass}">
      <div class="event-header-eyebrow">${event.eyebrow}</div>
      <span class="event-header-icon">${event.icon}</span>
      <div class="event-header-name">${event.title}</div>
      <div class="event-header-tagline">${event.tagline}</div>
      <div class="event-header-accent"></div>
    </div>`;

  const conseqRows = event.consequences.map(c =>
    `<div class="event-consequence-row">
      <div class="event-consequence-dot ${c.dot}"></div>
      <span>${c.text}</span>
    </div>`
  ).join('');
  document.getElementById('event-consequence-wrap').innerHTML = `
    <div class="event-consequence ${event.consequenceClass}">
      <div class="event-consequence-label">What happens</div>
      <div class="event-consequence-rows">${conseqRows}</div>
    </div>`;

  const choicesEl = document.getElementById('event-choices');
  choicesEl.innerHTML = '';
  event.choices.forEach(choice => {
    const btn = document.createElement('div');
    btn.className = 'event-choice-btn ' + (choice.id === 'accept' ? 'accept' : 'decline');
    const tagsHTML = (choice.tags || []).map(t => `<span class="event-choice-tag ${t.cls}">${t.text}</span>`).join(' ');
    btn.innerHTML = `
      <div class="event-choice-icon">${choice.icon}</div>
      <div class="event-choice-body">
        <div class="event-choice-label">${choice.label}</div>
        <div class="event-choice-desc">${choice.desc}</div>
        ${tagsHTML ? `<div style="margin-top:6px;">${tagsHTML}</div>` : ''}
      </div>`;
    btn.onclick = () => { choice.apply(); saveGame(); onDone(); };
    choicesEl.appendChild(btn);
  });

  const skipBtn = document.getElementById('event-skip-btn');
  if (skipBtn) {
    if (event.skippable && event.choices.length > 1) {
      skipBtn.style.display = '';
      skipBtn.onclick = () => onDone();
    } else {
      skipBtn.style.display = 'none';
    }
  }
  show('event');
}

export function renderSpecScreen() {
  const robot = G.robot;
  const specs = getSpecOptions(robot.id);

  document.getElementById('spec-intro').innerHTML =
    `You've proven yourself in the lower ranks. Now <span class="spec-robot-name">${robot.name}</span> must evolve. Choose a path — this shapes the rest of your run.`;

  const grid = document.getElementById('spec-grid');
  grid.innerHTML = '';

  specs.forEach(spec => {
    const card = document.createElement('div');
    card.className = 'spec-card';
    const accentColor = spec.accentColor;
    const bonusRows = spec.bonuses.map(b => {
      const valText = b.flat !== null ? (b.flat > 0 ? '+' : '') + b.flat : b.pct;
      return `<div class="spec-bonus-row">
        <div class="spec-bonus-dot" style="background:${b.color}"></div>
        <span class="spec-bonus-label">${b.icon} ${b.label}</span>
        <span class="spec-bonus-val" style="color:${b.color}">${valText}</span>
      </div>`;
    }).join('');

    card.innerHTML = `
      <div class="spec-card-accent" style="background:${accentColor}"></div>
      <span class="spec-icon">${spec.icon}</span>
      <div class="spec-name">${spec.name}</div>
      <div class="spec-tagline">${spec.tagline}</div>
      <div class="spec-bonuses">${bonusRows}</div>`;

    card.onclick = () => {
      applySpecialization(spec, robot.id);
      saveGame();
      renderCareerScreen();
      show('career');
      setTimeout(() => showRankUpToast(`🔓 ${spec.name} path unlocked!`), 300);
    };
    grid.appendChild(card);
  });
}

export function endGame(victory) {
  clearSave();
  document.getElementById('end-icon').textContent = victory ? '🏆' : '💥';
  document.getElementById('end-title').textContent = victory ? 'Champion!' : 'Defeated';
  document.getElementById('end-sub').textContent = victory
    ? G.robot.name + ' conquers the league after ' + G.wins + ' victories. Legendary.'
    : G.robot.name + ' was eliminated at ' + RANK_NAMES[G.rank] + ' (Rank ' + G.rank + ').';

  const retryWrap = document.getElementById('end-retry-wrap');
  retryWrap.innerHTML = '';

  if (!victory && G.retries > 0) {
    const retryBtn = document.createElement('button');
    retryBtn.className = 'btn btn-primary';
    retryBtn.textContent = 'Retry Fight (' + G.retries + ' left)';
    retryBtn.onclick = () => {
      G.retries--;
      saveGame();
      renderCareerScreen();
      show('career');
    };
    retryWrap.appendChild(retryBtn);
  }

  document.getElementById('btn-restart').onclick = () => {
    clearSave();
    renderSelectScreen();
    show('select');
  };
  show('end');
}

window.toggleLeagueOverview = toggleLeagueOverview;
window.toggleBuildSummary = toggleBuildSummary;
window.switchRewardTab = switchRewardTab;
