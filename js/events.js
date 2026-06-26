import { G } from './state.js';
import { EQUIPMENT, statDesc } from './equipment.js';
import { equipItem, show } from './ui.js';
import { saveGame } from './save.js';

// Rare equipment items only available through Black Market
export const BLACK_MARKET_ITEMS = [
  { id: 'omega_edge',     name: 'Omega Edge',      icon: '🌑', category: 'Weapon',   stats: { Attack: 18, Speed: -5 } },
  { id: 'quantum_shield', name: 'Quantum Shield',   icon: '🔮', category: 'Armor',    stats: { Defense: 20, HP: -20 } },
  { id: 'ghost_drive',    name: 'Ghost Drive',      icon: '👻', category: 'Mobility', stats: { Speed: 18, Defense: -6 } },
  { id: 'death_protocol', name: 'Death Protocol',   icon: '💀', category: 'Systems',  stats: { CritChance: 28, HP: -25 } },
  { id: 'war_chassis',    name: 'War Chassis',      icon: '⚙️', category: 'Armor',    stats: { Defense: 12, Attack: 8, Speed: -4 } },
  { id: 'arc_lance',      name: 'Arc Lance',        icon: '⚡', category: 'Weapon',   stats: { Attack: 14, CritChance: 12, Defense: -4 } },
];

// Random drawbacks for Black Market
export const BLACK_MARKET_DRAWBACKS = [
  { label: 'HP drain',       apply: s => { s.HP = Math.max(10, s.HP - 20); },       desc: '−20 HP' },
  { label: 'Speed penalty',  apply: s => { s.Speed = Math.max(2, s.Speed - 5); },   desc: '−5 Speed' },
  { label: 'Defense penalty',apply: s => { s.Defense = Math.max(2, s.Defense - 6); },desc: '−6 Defense' },
  { label: 'Crit glitch',    apply: s => { s.CritChance = Math.max(1, s.CritChance - 8); }, desc: '−8 Crit Chance' },
];

export function generateEvents() {
  // ── Sponsor Offer ──────────────────────────────────────────────────────────
  const sponsorCats = Object.keys(EQUIPMENT);
  const sponsorCat  = sponsorCats[Math.floor(Math.random() * sponsorCats.length)];
  const sponsorPool = EQUIPMENT[sponsorCat];
  const sponsorItem = { ...sponsorPool[Math.floor(Math.random() * sponsorPool.length)], category: sponsorCat };

  // ── Black Market ──────────────────────────────────────────────────────────
  const bmItem = { ...BLACK_MARKET_ITEMS[Math.floor(Math.random() * BLACK_MARKET_ITEMS.length)] };
  const bmDrawback = BLACK_MARKET_DRAWBACKS[Math.floor(Math.random() * BLACK_MARKET_DRAWBACKS.length)];

  // ── Training Camp ─────────────────────────────────────────────────────────
  const trainStats = ['HP', 'Attack', 'Defense', 'Speed', 'CritChance'];
  const trainGains = [...trainStats].sort(() => Math.random() - 0.5).slice(0, 2).map(stat => ({
    stat, gain: stat === 'HP' ? 20 : stat === 'CritChance' ? 6 : 5
  }));

  // ── Repair Facility ───────────────────────────────────────────────────────
  const repairGain = 30;

  return [
    {
      id: 'sponsor', type: 'sponsor',
      title: 'Sponsor Offer', icon: '🤝',
      tagline: 'A league sponsor wants to back your next fight — for a price.',
      item: sponsorItem, skippable: true,
      headerClass: 'event-sponsor', eyebrow: 'Corporate Sponsor',
      consequenceClass: 'mixed',
      consequences: [
        { dot: 'pos', text: 'Receive ' + sponsorItem.name + ' (' + statDesc(sponsorItem.stats) + ') immediately' },
        { dot: 'neg', text: 'Next reward only offers stat upgrades — no equipment choice' },
      ],
      choices: [
        {
          id: 'accept', icon: '✅', label: 'Accept the deal',
          desc: 'Take ' + sponsorItem.name + ' right now. Your next reward will skip equipment.',
          tags: [{ cls: 'gain', text: sponsorItem.name }, { cls: 'cost', text: 'No equip next reward' }],
          apply: () => { equipItem(sponsorItem); G.nextRewardNoEquip = true; }
        },
        {
          id: 'decline', icon: '❌', label: 'Decline',
          desc: 'Keep your options open. No equipment now, but your next reward is unaffected.',
          tags: [{ cls: 'neutral', text: 'No change' }], apply: () => {}
        }
      ]
    },

    {
      id: 'blackmarket', type: 'blackmarket',
      title: 'Black Market', icon: '🕶️',
      tagline: 'Underground tech, no questions asked. Rare power — with a hidden cost.',
      item: bmItem, drawback: bmDrawback, skippable: true,
      headerClass: 'event-blackmarket', eyebrow: 'Underground Contact',
      consequenceClass: 'mixed',
      consequences: [
        { dot: 'pos', text: 'Equip rare ' + bmItem.name + ' (' + statDesc(bmItem.stats) + ')' },
        { dot: 'neg', text: 'Suffer drawback: ' + bmDrawback.desc + ' (applied immediately)' },
      ],
      choices: [
        {
          id: 'accept', icon: '🤜', label: 'Make the trade',
          desc: 'Take the ' + bmItem.name + ' and accept the ' + bmDrawback.desc + ' penalty.',
          tags: [{ cls: 'gain', text: bmItem.name }, { cls: 'cost', text: bmDrawback.desc }],
          apply: () => { equipItem(bmItem); bmDrawback.apply(G.stats); }
        },
        {
          id: 'decline', icon: '🚶', label: 'Walk away',
          desc: 'Black market deals are risky. Leave with your stats intact.',
          tags: [{ cls: 'neutral', text: 'No change' }], apply: () => {}
        }
      ]
    },

    {
      id: 'training', type: 'training',
      title: 'Training Camp', icon: '🏋️',
      tagline: 'A legendary engineer offers an intensive session between fights.',
      gains: trainGains, skippable: false,
      headerClass: 'event-training', eyebrow: 'Free Upgrade',
      consequenceClass: 'good',
      consequences: trainGains.map(g => ({ dot: 'pos', text: '+' + g.gain + ' ' + g.stat + ' (permanent)' })),
      choices: [
        {
          id: 'accept', icon: '💪', label: 'Enter the camp',
          desc: 'Spend the downtime training. Gains: ' + trainGains.map(g => '+' + g.gain + ' ' + g.stat).join(', ') + '.',
          tags: trainGains.map(g => ({ cls: 'gain', text: '+' + g.gain + ' ' + g.stat })),
          apply: () => { trainGains.forEach(g => { G.stats[g.stat] = (G.stats[g.stat] || 0) + g.gain; }); }
        }
      ]
    },

    {
      id: 'repair', type: 'repair',
      title: 'Repair Facility', icon: '🔧',
      tagline: 'League technicians offer a full structural overhaul between rounds.',
      repairGain: 30, skippable: false,
      headerClass: 'event-repair', eyebrow: 'Free Service',
      consequenceClass: 'info',
      consequences: [
        { dot: 'pos', text: '+30 max HP (permanent frame reinforcement)' },
        { dot: 'neu', text: 'No downside — purely structural' },
      ],
      choices: [
        {
          id: 'accept', icon: '🔩', label: 'Enter the repair bay',
          desc: 'Allow the technicians to reinforce your chassis. Permanently gain 30 HP.',
          tags: [{ cls: 'gain', text: '+30 HP' }],
          apply: () => { G.stats.HP += 30; }
        }
      ]
    }
  ];
}

export function rollForEvent() {
  if (Math.random() >= 0.20) return null;
  const events = generateEvents();
  return events[Math.floor(Math.random() * events.length)];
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

  document.getElementById('event-header-wrap').innerHTML =
    '<div class="event-header ' + event.headerClass + '">' +
      '<div class="event-header-eyebrow">' + event.eyebrow + '</div>' +
      '<span class="event-header-icon">' + event.icon + '</span>' +
      '<div class="event-header-name">' + event.title + '</div>' +
      '<div class="event-header-tagline">' + event.tagline + '</div>' +
      '<div class="event-header-accent"></div>' +
    '</div>';

  const conseqRows = event.consequences.map(c =>
    '<div class="event-consequence-row">' +
      '<div class="event-consequence-dot ' + c.dot + '"></div>' +
      '<span>' + c.text + '</span>' +
    '</div>'
  ).join('');
  document.getElementById('event-consequence-wrap').innerHTML =
    '<div class="event-consequence ' + event.consequenceClass + '">' +
      '<div class="event-consequence-label">What happens</div>' +
      '<div class="event-consequence-rows">' + conseqRows + '</div>' +
    '</div>';

  const choicesEl = document.getElementById('event-choices');
  choicesEl.innerHTML = '';
  event.choices.forEach(choice => {
    const btn = document.createElement('div');
    btn.className = 'event-choice-btn ' + (choice.id === 'accept' ? 'accept' : 'decline');
    const tagsHTML = (choice.tags || []).map(t =>
      '<span class="event-choice-tag ' + t.cls + '">' + t.text + '</span>'
    ).join(' ');
    btn.innerHTML =
      '<div class="event-choice-icon">' + choice.icon + '</div>' +
      '<div class="event-choice-body">' +
        '<div class="event-choice-label">' + choice.label + '</div>' +
        '<div class="event-choice-desc">' + choice.desc + '</div>' +
        (tagsHTML ? '<div style="margin-top:6px;">' + tagsHTML + '</div>' : '') +
      '</div>';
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
