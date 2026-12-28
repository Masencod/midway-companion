export interface RoundCell {
  avg: string;
  iqr: string;
  hq: string;
}

export type RoundMetricKey =
  | 'damage'
  | 'physical'
  | 'magical'
  | 'kills'
  | 'damageTaken'
  | 'deaths'
  | 'goldEarned';

export interface ItemValueEntry {
  icon: string;
  itemId: string;
  itemName: string;
  buyFirst: number | null;
  buyFirstTone: 'positive' | 'negative' | 'neutral' | 'empty';
  ownBy31: number | null;
  ownBy31Tone: 'positive' | 'negative' | 'neutral' | 'empty';
}

export interface NpcChoice {
  label: string;
  action: 'Take' | 'Skip' | 'Even' | 'Few runs';
  delta: number | null;
}

export interface NpcStrategyCard {
  id: string;
  name: string;
  choices: NpcChoice[];
}

export interface StartingSouvenir {
  rank: number;
  name: string;
  runs: number | null;
  icon: string;
  overallWr: number | null;
  overallDelta: number | null;
  overallTone: 'positive' | 'negative' | 'neutral' | 'empty';
  hqWr: number | null;
  hqDelta: number | null;
  hqTone: 'positive' | 'negative' | 'neutral' | 'empty';
  coreItems: string[];
  coreItemIds: string[];
  augmentChase: string;
  augmentChaseId: string | null;
  augmentChaseKind: 'ability' | 'souvenir' | null;
  augmentChaseIcon: string | null;
}

export interface SouvenirPair {
  names: string[];
  icon: string;
  overallWr: number | null;
  hqWr: number | null;
  peakDmg: string;
  medianDmg: string;
}

export interface TopAugment {
  name: string;
  source: string;
  icon: string;
  overallWr: number | null;
  hqWr: number | null;
  pickRate: number | null;
}

export interface AllySynergy {
  hero: string;
  delta: number | null;
  tone: 'positive' | 'negative' | 'neutral' | 'empty';
}

export interface ShopScheduleGroup {
  label: string;
  itemIds: string[];
}

export interface HeroData {
  id: string;
  name: string;
  portrait: string;
  winRate: number;
  totalGames: string;
  deltaSinceDec10: number;
  postUpdateRuns: number;
  survivalAll: (number | null)[];
  survivalHq: (number | null)[];
  roundStats: Record<RoundMetricKey, RoundCell[]>;
  shopStrip: string;
  shopSchedule: ShopScheduleGroup[];
  skillBuildPrimary: {
    meta: string;
    strip: string;
  };
  skillBuildSecondary: {
    meta: string;
    strip: string;
  };
  skillOrderPrimary: string[];
  skillOrderSecondary: string[];
  itemValues: ItemValueEntry[];
  antiques: string[];
  npcStrategy: NpcStrategyCard[];
  souvenirs: StartingSouvenir[];
  souvenirPairs: SouvenirPair[];
  topAugments: TopAugment[];
  bestAllies: AllySynergy[];
  worstAllies: AllySynergy[];
}

export type ActiveTab = 'heroes' | 'playing' | 'blessings' | 'antiques' | 'meta';

/* Liquipedia & Midway Encyclopedia Tooltip Types */

export interface AffixStatTier {
  label: string;
  common?: string | null;
  uncommon?: string | null;
  rare?: string | null;
  legendary?: string | null;
  raw?: string;
}

export interface AugmentWikiInfo {
  id: string;
  name: string;
  targetName: string;
  source?: string;
  description: string;
  parentDescription?: string;
  stats: AffixStatTier[];
}

export interface AbilityWikiInfo {
  id: string;
  heroId: string;
  heroName: string;
  name: string;
  slot: string;
  isInnate: boolean;
  icon: string | null;
  description: string;
  damageType: string;
  cooldown: string | null;
  manaCost: string | null;
  castRange: string | null;
  traits: { label: string; value: string }[];
  scepter: string | null;
  shard: string | null;
  midwayChanges: string[];
  augments: AugmentWikiInfo[];
  wikiUrl: string;
}

export interface HeroBaseStats {
  hp: number;
  mana: number;
  armor: number;
  damageMin: number;
  damageMax: number;
  moveSpeed: number;
  attackRange: number;
  str: number;
  strGain: number;
  agi: number;
  agiGain: number;
  int: number;
  intGain: number;
  bat?: string;
}

export interface HeroWikiInfo {
  id: string;
  name: string;
  wikiUrl: string;
  primaryAttr: 'Strength' | 'Agility' | 'Intelligence' | 'Universal' | string;
  isRanged: boolean;
  isStarter: boolean;
  unlockCostCogs: number;
  requiresChapter2: boolean;
  baseStats: HeroBaseStats;
  innateId: string | null;
  abilityIds: string[];
}

export interface ItemWikiInfo {
  id: string;
  name: string;
  category: 'normal' | 'antique' | 'special' | string;
  cost: number;
  icon: string | null;
  stats: string[];
  description: string;
  lore: string | null;
  cooldown: string | null;
  manaCost: string | null;
  recipeNames: string[];
  recipeCost: number;
  usedIn: string[];
  wikiUrl: string;
}

export interface SouvenirWikiInfo {
  id: string;
  name: string;
  kind: 'exclusive' | 'shared';
  exclusiveHero: string | null;
  cost: number;
  cooldown: string | null;
  manaCost: string | null;
  description: string;
  stats: string[];
  augments: AugmentWikiInfo[];
}

export interface NpcWikiInfo {
  id: string;
  name: string;
  role: string;
  rounds: string;
  choices: Record<string, { title: string; effect: string }>;
  allOptions: { title: string; effect: string }[];
}

export interface BossWikiInfo {
  id: string;
  name: string;
  role: string;
  abilities: { name: string; description: string }[];
}

export interface BlessingWikiInfo {
  key: string;
  name: string;
  cost: number;
  value: number;
  shortStat: string;
  description: string;
}

export interface LiquipediaDataset {
  meta: {
    liquipediaHubUrl: string;
    patchDate: string;
  };
  heroes: Record<string, HeroWikiInfo>;
  abilities: Record<string, AbilityWikiInfo>;
  items: Record<string, ItemWikiInfo>;
  antiqueSlugToItemId: Record<string, string>;
  souvenirs: Record<string, SouvenirWikiInfo>;
  topAugments: Record<string, AugmentWikiInfo>;
  npcs: Record<string, NpcWikiInfo>;
  bosses: Record<string, BossWikiInfo>;
  blessings: Record<string, BlessingWikiInfo>;
}
