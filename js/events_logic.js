import { G } from './state.js';
import { EQUIPMENT, BLACK_MARKET_ITEMS, BLACK_MARKET_DRAWBACKS } from './data.js';
import { statDesc } from './equipment_logic.js';
import { equipItem } from './ui_logic.js';

export function generateEvents() {
  const sponsorCats = Object.keys(EQUIPMENT);
  const sponsorCat  = sponsorCats[Math.floor(Math.random() * sponsorCats.length)];
  const sponsorPool = EQUIPMENT[sponsorCat];
  const sponsorItem = { ...sponsorPool[Math.floor(Math.random() * sponsorPool.length)], category: sponsorCat };

  const bmItem = { ...BLACK_MARKET_ITEMS[Math.floor(Math.random() * BLACK_MARKET_ITEMS.length)] };
  const bmDrawback = BLACK_MARKET_DRAWBACKS[Math.floor(Math.random() * BLACK_MARKET_DRAWBACKS.length)];

  const trainStats = ['HP', 'Attack', 'Defense', 'Speed', 'CritChance'];
  const trainGains = [...trainStats].sort(() => Math.random() - 0.5).slice(0, 2).map(stat => ({
    stat, gain: stat === 'HP' ? 20 : stat === 'CritChance' ? 6 : 5
  }));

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
