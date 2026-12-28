export interface AntiqueMeta {
  id: string;
  name: string;
  gold: number;
  directHeroesCount: number;
  componentOnly?: boolean;
  icon: string;
  recipePill: string;
}

export const ANTIQUES_CATALOG: AntiqueMeta[] = [
  { id: 'vermillion_robe', name: 'Vermillion Robe', gold: 9425, directHeroesCount: 11, icon: 'assets/antiques_named/vermillion_robe.png', recipePill: 'assets/antique_pills/vermillion_robe.png' },
  { id: 'devils_will', name: "Devil's Will", gold: 8500, directHeroesCount: 9, icon: 'assets/antiques_named/devils_will.png', recipePill: 'assets/antique_pills/devils_will.png' },
  { id: 'arcanists_armor', name: "Arcanist's Armor", gold: 8250, directHeroesCount: 15, icon: 'assets/antiques_named/arcanists_armor.png', recipePill: 'assets/antique_pills/arcanists_armor.png' },
  { id: 'apex', name: 'Apex', gold: 7800, directHeroesCount: 31, icon: 'assets/antiques_named/apex.png', recipePill: 'assets/antique_pills/apex.png' },
  { id: 'trident', name: 'Trident', gold: 7000, directHeroesCount: 13, icon: 'assets/antiques_named/trident.png', recipePill: 'assets/antique_pills/trident.png' },
  { id: 'ballista', name: 'Ballista', gold: 6500, directHeroesCount: 12, icon: 'assets/antiques_named/ballista.png', recipePill: 'assets/antique_pills/ballista.png' },
  { id: 'penta_edged_sword', name: 'Penta-Edged Sword', gold: 6500, directHeroesCount: 9, icon: 'assets/antiques_named/penta_edged_sword.png', recipePill: 'assets/antique_pills/penta_edged_sword.png' },
  { id: 'book_of_the_dead', name: 'Book of the Dead', gold: 6450, directHeroesCount: 17, icon: 'assets/antiques_named/book_of_the_dead.png', recipePill: 'assets/antique_pills/book_of_the_dead.png' },
  { id: 'vindicators_axe', name: "Vindicator's Axe", gold: 6250, directHeroesCount: 16, icon: 'assets/antiques_named/vindicators_axe.png', recipePill: 'assets/antique_pills/vindicators_axe.png' },
  { id: 'watchers_gaze', name: "Watcher's Gaze", gold: 5975, directHeroesCount: 13, icon: 'assets/antiques_named/watchers_gaze.png', recipePill: 'assets/antique_pills/watchers_gaze.png' },
  { id: 'trickster_cloak', name: 'Trickster Cloak', gold: 5925, directHeroesCount: 15, icon: 'assets/antiques_named/trickster_cloak.png', recipePill: 'assets/antique_pills/trickster_cloak.png' },
  { id: 'slippers_of_the_abyss', name: 'Slippers of the Abyss', gold: 5800, directHeroesCount: 15, icon: 'assets/antiques_named/slippers_of_the_abyss.png', recipePill: 'assets/antique_pills/slippers_of_the_abyss.png' },
  { id: 'giants_ring', name: "Giant's Ring", gold: 5700, directHeroesCount: 15, icon: 'assets/antiques_named/giants_ring.png', recipePill: 'assets/antique_pills/giants_ring.png' },
  { id: 'telescope', name: 'Telescope', gold: 5675, directHeroesCount: 13, icon: 'assets/antiques_named/telescope.png', recipePill: 'assets/antique_pills/telescope.png' },
  { id: 'elven_tunic', name: 'Elven Tunic', gold: 5500, directHeroesCount: 15, icon: 'assets/antiques_named/elven_tunic.png', recipePill: 'assets/antique_pills/elven_tunic.png' },
  { id: 'wand_of_the_brine', name: 'Wand of the Brine', gold: 5500, directHeroesCount: 14, icon: 'assets/antiques_named/wand_of_the_brine.png', recipePill: 'assets/antique_pills/wand_of_the_brine.png' },
  { id: 'spell_prism', name: 'Spell Prism', gold: 5400, directHeroesCount: 31, icon: 'assets/antiques_named/spell_prism.png', recipePill: 'assets/antique_pills/spell_prism.png' },
  { id: 'treads_of_ermacor', name: 'Treads of Ermacor', gold: 5400, directHeroesCount: 23, icon: 'assets/antiques_named/treads_of_ermacor.png', recipePill: 'assets/antique_pills/treads_of_ermacor.png' },
  { id: 'havoc_hammer', name: 'Havoc Hammer', gold: 5300, directHeroesCount: 12, icon: 'assets/antiques_named/havoc_hammer.png', recipePill: 'assets/antique_pills/havoc_hammer.png' },
  { id: 'paladin_sword', name: 'Paladin Sword', gold: 4950, directHeroesCount: 28, icon: 'assets/antiques_named/paladin_sword.png', recipePill: 'assets/antique_pills/paladin_sword.png' },
  { id: 'force_boots', name: 'Force Boots', gold: 4800, directHeroesCount: 16, icon: 'assets/antiques_named/force_boots.png', recipePill: 'assets/antique_pills/force_boots.png' },
  { id: 'princes_knife', name: "Prince's Knife", gold: 4700, directHeroesCount: 12, icon: 'assets/antiques_named/princes_knife.png', recipePill: 'assets/antique_pills/princes_knife.png' },
  { id: 'timeless_relic', name: 'Timeless Relic', gold: 4650, directHeroesCount: 25, icon: 'assets/antiques_named/timeless_relic.png', recipePill: 'assets/antique_pills/timeless_relic.png' },
  { id: 'khanda', name: 'Khanda', gold: 4600, directHeroesCount: 6, icon: 'assets/antiques_named/khanda.png', recipePill: 'assets/antique_pills/khanda.png' },
  { id: 'minotaur_horn', name: 'Minotaur Horn', gold: 3925, directHeroesCount: 9, icon: 'assets/antiques_named/minotaur_horn.png', recipePill: 'assets/antique_pills/minotaur_horn.png' },
  { id: 'vambrace', name: 'Vambrace', gold: 2000, directHeroesCount: 0, componentOnly: true, icon: 'assets/antiques_named/vambrace.png', recipePill: 'assets/antique_pills/vambrace.png' },
];

export const ANTIQUES_BY_ID: Record<string, AntiqueMeta> = Object.fromEntries(
  ANTIQUES_CATALOG.map((a) => [a.id, a])
);

export interface BlessingNode {
  track: string;
  tier: number;
  name: string;
  cost: number;
  isTrap?: boolean;
  note?: string;
}

export interface BlessingTrack {
  id: string;
  name: string;
  nodes: BlessingNode[];
}

export const BLESSING_TRACKS: BlessingTrack[] = [
  {
    id: 'power',
    name: 'Power',
    nodes: [
      { track: 'power', tier: 1, name: 'Attributes', cost: 1, note: 'Core opener: immediate raw stats for early waves.' },
      { track: 'power', tier: 2, name: 'Attributes', cost: 1, note: 'Core opener: compounds primary damage and survival.' },
      { track: 'power', tier: 3, name: 'All Attributes', cost: 1, note: 'Core opener: +1.0% win rate at just 3 points.' },
      { track: 'power', tier: 4, name: 'Starting Augment', cost: 3, note: 'Unlocks your starting augment right from Stage 1-1.' },
      { track: 'power', tier: 5, name: 'Attributes', cost: 2, note: 'Extra stats toward the Power 7 spike.' },
      { track: 'power', tier: 6, name: 'Starting Augment Upgrade', cost: 2, note: 'Upgrades your starter augment rarity.' },
      { track: 'power', tier: 7, name: 'All Attributes', cost: 2, note: 'Completes the +4.0% win rate core build with Shop 1-4.' },
      { track: 'power', tier: 8, name: 'Starting Augment Upgrade', cost: 6, isTrap: true, note: 'Trap node: 6 pts loses win rate relative to building other chains.' },
    ],
  },
  {
    id: 'resources',
    name: 'Resources',
    nodes: [
      { track: 'resources', tier: 1, name: 'Vitality', cost: 1, note: 'Cheap max HP buffer right after Power 7.' },
      { track: 'resources', tier: 2, name: 'Energy', cost: 1, note: 'Cheap mana sustain for Stage 1 spellcasting.' },
      { track: 'resources', tier: 3, name: 'Potent Potions', cost: 1, note: 'Filler only at very high point totals.' },
      { track: 'resources', tier: 4, name: 'Extra Life', cost: 3, note: 'Neutral once controlling for player skill; winning runs rarely die.' },
      { track: 'resources', tier: 5, name: 'Potent Potions', cost: 2 },
      { track: 'resources', tier: 6, name: 'Energy', cost: 2 },
      { track: 'resources', tier: 7, name: 'Vitality', cost: 2 },
      { track: 'resources', tier: 8, name: 'Extra Max Life', cost: 6, note: 'Controlled within-player impact is ~0. High difficulty deaths cost too much to rely on extra lives.' },
    ],
  },
  {
    id: 'attack',
    name: 'Attack',
    nodes: [
      { track: 'attack', tier: 1, name: 'Attack Damage', cost: 1 },
      { track: 'attack', tier: 2, name: 'Attack Speed', cost: 1 },
      { track: 'attack', tier: 3, name: 'Attack Damage', cost: 1 },
      { track: 'attack', tier: 4, name: 'Attack Range', cost: 3 },
      { track: 'attack', tier: 5, name: 'Attack Speed', cost: 2 },
      { track: 'attack', tier: 6, name: 'Attack Damage', cost: 2 },
      { track: 'attack', tier: 7, name: 'Greater Attack Speed', cost: 2 },
      { track: 'attack', tier: 8, name: 'Lifesteal', cost: 6, note: 'Best high-point capstone: early sustain without spending gold.' },
    ],
  },
  {
    id: 'spells',
    name: 'Spells',
    nodes: [
      { track: 'spells', tier: 1, name: 'Cast Range', cost: 1 },
      { track: 'spells', tier: 2, name: 'Spell Amplification', cost: 1 },
      { track: 'spells', tier: 3, name: 'Cast Range', cost: 1 },
      { track: 'spells', tier: 4, name: 'Cooldown Reduction', cost: 3, note: 'Strong tier-4 milestone once Power 7 and Shop 4 are complete.' },
      { track: 'spells', tier: 5, name: 'Spell Amplification', cost: 2 },
      { track: 'spells', tier: 6, name: 'Area of Effect', cost: 4 },
      { track: 'spells', tier: 7, name: 'Spell Amplification', cost: 2 },
      { track: 'spells', tier: 8, name: 'Spell Lifesteal', cost: 6 },
    ],
  },
  {
    id: 'survival',
    name: 'Survival',
    nodes: [
      { track: 'survival', tier: 1, name: 'Magic Resistance', cost: 1, note: 'Low priority; Survival 1-4 ranks among the worst spaces on the tree.' },
      { track: 'survival', tier: 2, name: 'Swiftness', cost: 1 },
      { track: 'survival', tier: 3, name: 'Armor', cost: 1 },
      { track: 'survival', tier: 4, name: 'Evasion', cost: 3, isTrap: true, note: 'Trap node: underperforms compared to offense and economy chains.' },
      { track: 'survival', tier: 5, name: 'Swiftness', cost: 2, isTrap: true },
      { track: 'survival', tier: 6, name: 'Magic Resistance', cost: 2, isTrap: true },
      { track: 'survival', tier: 7, name: 'Swiftness', cost: 2, isTrap: true },
      { track: 'survival', tier: 8, name: 'Greater Swiftness', cost: 6, isTrap: true },
    ],
  },
  {
    id: 'shop',
    name: 'Shop',
    nodes: [
      { track: 'shop', tier: 1, name: 'Starting Gold', cost: 1, note: 'Weak on its own; only invest when you can reach Shop 4.' },
      { track: 'shop', tier: 2, name: 'Cheaper Rerolls', cost: 1, note: 'Negligible solo value since early rerolling is bad.' },
      { track: 'shop', tier: 3, name: 'Starting Gold', cost: 1 },
      { track: 'shop', tier: 4, name: 'Extra Limited Offer', cost: 3, note: 'Huge power spike: early Aghanim Shards, Scepters, and 2x souvenir offers.' },
      { track: 'shop', tier: 5, name: 'Free Reroll', cost: 2, isTrap: true, note: 'Trap zone: Shop 5-8 never tests positive on average.' },
      { track: 'shop', tier: 6, name: 'Starting Gold', cost: 2, isTrap: true },
      { track: 'shop', tier: 7, name: 'Free Reroll', cost: 2, isTrap: true },
      { track: 'shop', tier: 8, name: 'Extra Shop Slot', cost: 6, isTrap: true, note: 'Still beats Fortune 8 for legendary hunting (3.55 vs 3.15/run), yet worse than core stats.' },
    ],
  },
  {
    id: 'discounts',
    name: 'Discounts',
    nodes: [
      { track: 'discounts', tier: 1, name: 'Bigger Discounts', cost: 1, note: 'Good cheap filler after core 44 pts.' },
      { track: 'discounts', tier: 2, name: 'Cheaper Augments', cost: 1, note: 'Good cheap filler at 46+ pts.' },
      { track: 'discounts', tier: 3, name: 'Bigger Discounts', cost: 1 },
      { track: 'discounts', tier: 4, name: 'Cheaper Lives', cost: 3 },
      { track: 'discounts', tier: 5, name: 'Cheaper Augments', cost: 2 },
      { track: 'discounts', tier: 6, name: 'Bigger Discounts', cost: 2 },
      { track: 'discounts', tier: 7, name: 'Cheaper Augments', cost: 2 },
      { track: 'discounts', tier: 8, name: 'More Discounts', cost: 6 },
    ],
  },
  {
    id: 'fortune',
    name: 'Fortune',
    nodes: [
      { track: 'fortune', tier: 1, name: 'Lucky Charm', cost: 1, note: 'Most over-bought trap by beginners. Adds +4 hidden luck (0% legendary gain).' },
      { track: 'fortune', tier: 2, name: 'Lucky Charm', cost: 1, note: 'Only shifts Common augments toward Uncommon/Rare.' },
      { track: 'fortune', tier: 3, name: 'Lucky Charm', cost: 1 },
      { track: 'fortune', tier: 4, name: 'Legendary Augments', cost: 3, note: 'Low priority after Power 7 + Shop 4. Raises legendary odds from 3.3% to 4.1% (not 2x).' },
      { track: 'fortune', tier: 5, name: 'Lucky Charm', cost: 2, isTrap: true, note: 'Complete scam: Fortune 5-7 add zero legendary augments.' },
      { track: 'fortune', tier: 6, name: 'Lucky Charm', cost: 2, isTrap: true },
      { track: 'fortune', tier: 7, name: 'Lucky Charm', cost: 2, isTrap: true },
      { track: 'fortune', tier: 8, name: 'Extra Augments', cost: 6, isTrap: true, note: '12 pts for ~1 extra legendary per run. Fortune 8 players win ~3% fewer runs.' },
    ],
  },
];

export interface BlessingChainStep {
  track: string;
  fromTier: number;
  toTier: number;
  cost: number;
  label: string;
  reason: string;
  phase: 'core' | 'secondary' | 'filler';
}

// Regression-backed purchase sequence matching thewondercow's Blessing Planner verbatim:
// Core first (only once each chunk fits whole): Power 1-3 (3), Shop 1-4 (6), Power 4-7 (9),
// then Resources 1-2 (2), Fortune 1-4 (6), Spells 1-4 (6), Attack 1-7 (12), Discounts 1-2 (2), Attack 8 (6),
// then Spells 5-8, Discounts 3-8, Resources 3-8.
export const OPTIMAL_BLESSING_ORDER: BlessingChainStep[] = [
  { track: 'power', fromTier: 1, toTier: 3, cost: 3, label: 'Power 1-3', reason: 'Immediate raw stats (+1.0% win rate over peers).', phase: 'core' },
  { track: 'shop', fromTier: 1, toTier: 4, cost: 6, label: 'Shop 1-4', reason: 'Unlocks Extra Limited Offer (early Shards, Scepters, 2x souvenirs). Wait until all 6 pts fit.', phase: 'core' },
  { track: 'power', fromTier: 4, toTier: 7, cost: 9, label: 'Power 4-7', reason: 'Starting Augment + upgrade + raw stats. Reaches ~+4.0% win rate advantage.', phase: 'core' },
  { track: 'resources', fromTier: 1, toTier: 2, cost: 2, label: 'Resources 1-2', reason: 'Cheap early Vitality and Energy buffer.', phase: 'secondary' },
  { track: 'fortune', fromTier: 1, toTier: 4, cost: 6, label: 'Fortune 1-4', reason: 'Modest legendary boost (3.3% to 4.1%) once core power is locked.', phase: 'secondary' },
  { track: 'spells', fromTier: 1, toTier: 4, cost: 6, label: 'Spells 1-4', reason: 'Cooldown Reduction milestone (+0.5% combined with Fortune 1-4).', phase: 'secondary' },
  { track: 'attack', fromTier: 1, toTier: 7, cost: 12, label: 'Attack 1-7', reason: 'Sustained DPS scaling toward Lifesteal capstone.', phase: 'secondary' },
  { track: 'discounts', fromTier: 1, toTier: 2, cost: 2, label: 'Discounts 1-2', reason: 'Efficient 2-pt gold savings at 46 total points.', phase: 'filler' },
  { track: 'attack', fromTier: 8, toTier: 8, cost: 6, label: 'Attack 8', reason: 'Early Lifesteal sustain across all stages.', phase: 'filler' },
  { track: 'discounts', fromTier: 3, toTier: 4, cost: 4, label: 'Discounts 3-4', reason: 'Cheaper lives and bigger discounts.', phase: 'filler' },
  { track: 'spells', fromTier: 5, toTier: 8, cost: 14, label: 'Spells 5-8', reason: 'Spell Amp, AoE, and Spell Lifesteal.', phase: 'filler' },
  { track: 'discounts', fromTier: 5, toTier: 8, cost: 12, label: 'Discounts 5-8', reason: 'Endgame discount filler (strictly better than trap nodes).', phase: 'filler' },
  { track: 'resources', fromTier: 3, toTier: 8, cost: 16, label: 'Resources 3-8', reason: 'Remaining neutral survivability once all positive chains finish.', phase: 'filler' },
];

export function computeOptimalBlessingBuild(points: number): {
  selected: Set<string>;
  usedPoints: number;
  summary: { track: string; trackName: string; maxTier: number; cost: number }[];
  estimatedWrGain: number;
  ciLow: number;
  ciHigh: number;
} {
  const clamped = Math.max(0, Math.min(80, Math.floor(points)));
  let remaining = clamped;
  const maxTierByTrack: Record<string, number> = {};
  const trackById = Object.fromEntries(BLESSING_TRACKS.map((t) => [t.id, t]));

  // Pass 1: Buy complete high-value chunks in exact priority order when they fit whole
  // Special handling for 0..8 points: Power 1-3 first; if 4..8 pts (can't fit full Shop 1-4 yet), put into Power 4 / Resources 1-2!
  for (const step of OPTIMAL_BLESSING_ORDER) {
    const current = maxTierByTrack[step.track] ?? 0;
    if (current >= step.toTier) continue;
    if (remaining >= step.cost) {
      maxTierByTrack[step.track] = step.toTier;
      remaining -= step.cost;
    }
  }

  // Pass 2: Spend any leftover points greedily on next affordable non-trap node along the optimal priority tracks
  const safeOrder = ['power', 'resources', 'attack', 'spells', 'discounts', 'fortune', 'shop'];
  let changed = true;
  while (remaining > 0 && changed) {
    changed = false;
    for (const tid of safeOrder) {
      const track = trackById[tid];
      const cur = maxTierByTrack[tid] ?? 0;
      const nextNode = track.nodes[cur];
      if (!nextNode || nextNode.isTrap) continue;
      // Don't partially enter Shop 1-3 unless we're out of better single-point nodes (Wait: if Power 1-3 done and total pts < 9, Power 4 or Resources 1-2 are preferred!)
      if (tid === 'shop' && cur < 3 && remaining < (6 - cur)) continue;
      if (nextNode.cost <= remaining) {
        maxTierByTrack[tid] = nextNode.tier;
        remaining -= nextNode.cost;
        changed = true;
        break;
      }
    }
  }

  const selected = new Set<string>();
  const summary: { track: string; trackName: string; maxTier: number; cost: number }[] = [];
  for (const track of BLESSING_TRACKS) {
    const maxT = maxTierByTrack[track.id] ?? 0;
    if (maxT > 0) {
      let cost = 0;
      for (let t = 1; t <= maxT; t++) {
        selected.add(`${track.id}:${t}`);
        cost += track.nodes[t - 1].cost;
      }
      summary.push({ track: track.id, trackName: track.name, maxTier: maxT, cost });
    }
  }

  // Curve from slides 27-29 & 39: 0->0, 3->+1.0, 9->+2.1, 18->+4.0, 24->+4.4, 32->+4.7, 46->+5.0, 50+->+5.1
  const curve: [number, number][] = [
    [0, 0.0],
    [3, 1.0],
    [9, 2.1],
    [18, 4.0],
    [24, 4.4],
    [32, 4.7],
    [46, 5.0],
    [60, 5.1],
    [80, 5.1],
  ];
  let wr = 0;
  for (let i = 0; i < curve.length - 1; i++) {
    const [x0, y0] = curve[i];
    const [x1, y1] = curve[i + 1];
    if (clamped >= x0 && clamped <= x1) {
      wr = y0 + ((clamped - x0) / (x1 - x0)) * (y1 - y0);
      break;
    }
  }
  const rounded = Math.round(wr * 10) / 10;
  return {
    selected,
    usedPoints: clamped - remaining,
    summary,
    estimatedWrGain: rounded,
    ciLow: Math.max(0, Math.round((rounded * 0.76) * 10) / 10),
    ciHigh: Math.round((rounded * 1.24) * 10) / 10,
  };
}

export const DIFFICULTY_SCALING = [
  { tier: 'Clown', short: 'Clown', hpBonusPct: 0, dmgBonusPct: 0, eldritchPerRun: 5.9, eldritchShopPct: 0, rawWr: null, avgUpgradePts: null, avgRank: 'All ranks', tooltip: 'Baseline mode. Cooldowns refresh after stages and Shrines heal to full.' },
  { tier: 'Joker', short: 'Joker', hpBonusPct: 9, dmgBonusPct: 6, eldritchPerRun: 7.4, eldritchShopPct: 0, rawWr: null, avgUpgradePts: null, avgRank: 'All ranks', tooltip: 'Cooldowns no longer refresh after stages and Shrines do not heal to full.' },
  { tier: 'Jester', short: 'Jester', hpBonusPct: 18, dmgBonusPct: 12, eldritchPerRun: 8.8, eldritchShopPct: 27.3, rawWr: 35.6, avgUpgradePts: 19.2, avgRank: 'Legend 1', tooltip: 'Eldritch augments enter the shop at a flat ~27.4% rate across all higher tiers.' },
  { tier: 'Harlequin', short: 'Harlequin', hpBonusPct: 27, dmgBonusPct: 18, eldritchPerRun: 10.2, eldritchShopPct: 27.4, rawWr: 21.7, avgUpgradePts: 25.0, avgRank: 'Legend 3', tooltip: 'Cogliacci is stronger and Bosses gain Eldritch modifiers at 50% HP. Last tier that changes optimal strategy.' },
  { tier: 'Puppet King', short: 'Puppet K.', hpBonusPct: 36, dmgBonusPct: 24, eldritchPerRun: 11.7, eldritchShopPct: 27.5, rawWr: 25.6, avgUpgradePts: 34.0, avgRank: 'Legend 5', tooltip: 'Tooltip claims 2x Eldritch enemies (measured vs Clown, only +15% over Harlequin). Higher raw WR is player selection bias.' },
  { tier: 'Insanity 5', short: 'Ins. 5', hpBonusPct: 39, dmgBonusPct: 26, eldritchPerRun: 13.1, eldritchShopPct: 27.5, rawWr: 20.1, avgUpgradePts: 38.2, avgRank: 'Ancient 1', tooltip: 'Linear scaling begins: +3% base enemy HP and +2% base enemy damage per Insanity tier.' },
  { tier: 'Insanity 6', short: 'Ins. 6', hpBonusPct: 42, dmgBonusPct: 28, eldritchPerRun: 14.5, eldritchShopPct: 27.3, rawWr: 20.1, avgUpgradePts: 38.2, avgRank: 'Ancient 1', tooltip: 'Boss HP scaling (+6% base/tier post-Dec 17 patch) overtakes normal enemy HP scaling around Insanity 6.' },
  { tier: 'Insanity 7', short: 'Ins. 7', hpBonusPct: 45, dmgBonusPct: 30, eldritchPerRun: 16.4, eldritchShopPct: 27.6, rawWr: 20.1, avgUpgradePts: 38.2, avgRank: 'Ancient 1', tooltip: 'Controlled for draft, MMR, and blessing points, Insanity is -28.3 win-rate points harder than Harlequin.' },
  { tier: 'Insanity 8', short: 'Ins. 8', hpBonusPct: 48, dmgBonusPct: 32, eldritchPerRun: 18.0, eldritchShopPct: 27.4, rawWr: 20.1, avgUpgradePts: 38.2, avgRank: 'Ancient 1', tooltip: '+1 to +2 optional Eldritch enemies per tier; avoid fighting them unless ahead.' },
  { tier: 'Insanity 9', short: 'Ins. 9', hpBonusPct: 51, dmgBonusPct: 34, eldritchPerRun: 19.5, eldritchShopPct: 27.4, rawWr: 20.1, avgUpgradePts: 38.2, avgRank: 'Ancient 1', tooltip: 'Sven Automaton would need Insanity 32 to equal Clown Puppet King HP.' },
];

export const BOSS_HP_PER_INSANITY = [
  { boss: 'Lifestealer Automaton', hpGain: 860 },
  { boss: 'Pugna Automaton', hpGain: 1282 },
  { boss: 'Tidehunter Automaton', hpGain: 1539 },
  { boss: 'Sven Automaton', hpGain: 3078 },
  { boss: 'Tiny Automaton', hpGain: 3410 },
  { boss: 'Enigma Automaton', hpGain: 3470 },
];

export const DEATH_VALUE_DATA = [
  { objective: 'Stage 2 Boss kill', harlequinPk: 2.05, insanity: 1.18, hqVerdict: 'Worth 2 deaths', insVerdict: 'Worth 1 death' },
  { objective: 'Stage 1 Boss kill', harlequinPk: 1.50, insanity: 0.83, hqVerdict: 'Worth 1 death', insVerdict: 'Not worth dying' },
  { objective: 'Upgrade 2 stars to 3 stars', harlequinPk: 1.45, insanity: 1.30, hqVerdict: 'Worth 1 death', insVerdict: 'Worth 1 death' },
  { objective: 'Kill 1 Eldritch enemy', harlequinPk: 1.40, insanity: 1.10, hqVerdict: 'Worth 1 death', insVerdict: 'Break-even' },
  { objective: 'Average NPC mission', harlequinPk: 1.07, insanity: 0.92, hqVerdict: 'Break-even', insVerdict: 'Not worth dying' },
  { objective: 'Upgrade 1 star to 2 stars', harlequinPk: 0.10, insanity: 0.03, hqVerdict: 'Never die for it', insVerdict: 'Never die for it' },
];

export const SPARE_LIVES_SURVIVAL = [
  { lives: 0, boss12Pct: 12, encorePct: 1 },
  { lives: 1, boss12Pct: 48, encorePct: 1 },
  { lives: 2, boss12Pct: 72, encorePct: 2 },
  { lives: 3, boss12Pct: 86, encorePct: 5 },
  { lives: 4, boss12Pct: 94, encorePct: 11 },
  { lives: 5, boss12Pct: 97, encorePct: 22 },
  { lives: 6, boss12Pct: 99, encorePct: 38 },
];

export const LEGENDARY_COMPARISON = [
  { build: 'Fortune 4 (4 pts to 6 pts)', perRun: 2.18, note: 'Baseline legendary milestone. Fortune 5-7 stay completely flat at 2.18.' },
  { build: 'Fortune 8 (+12 more pts)', perRun: 3.15, note: 'Only ~1 extra legendary/run via pity escalation. Players win ~3% less overall.' },
  { build: 'Shop 8 (Extra item slot)', perRun: 3.55, note: 'Beats Fortune 8 on legendaries AND adds 2 free rerolls, +1 shop item, and 50g.' },
];

export const SHOP_RNG_MULTIPLIERS = [
  { state: 'Hold 2 recipe components', multiplier: 4.2, note: 'Strongest shop weighting; 54% chance to roll missing piece clean within 3 shops.' },
  { state: 'Hold 1 recipe component', multiplier: 2.9, note: 'Buy clean pieces and skip full-Eldritch recipes instead of buying Fortune.' },
  { state: 'Unowned baseline item', multiplier: 1.0, note: 'Standard unmanipulated shop offer rate.' },
  { state: 'Already completed item', multiplier: 0.5, note: 'Half weight once finished.' },
];

export const STAGES_LIST = [
  '1-1', '1-2', '1-3', 'Boss 1',
  '2-1', '2-2', '2-3', 'Boss 2',
  '3-1', '3-2', '3-3', 'Finale', 'Encore', 'Aghanim',
] as const;

export const REROLL_STAGE_BASE = [
  { stage: 'Stage 1 (Acts 1-1 to 1-3)', baseGold: 50, advice: 'Avoid rerolling. Gold is tight, replacing a life costs 500g+, and every reroll inflates Stage 3 prices.' },
  { stage: 'Stage 2 (Acts 2-1 to 2-3)', baseGold: 125, advice: 'Hold rerolls until Act 2-3 right before Boss 2 if you are hunting a key power spike.' },
  { stage: 'Stage 3 (Acts 3-1 to 3-3)', baseGold: 200, advice: 'Highest value reroll window: biggest item tiers and highest legendary pity odds right before Finale.' },
];
