import liquipediaRaw from './liquipediaData.json';
import type {
  AbilityWikiInfo,
  AugmentWikiInfo,
  BlessingWikiInfo,
  BossWikiInfo,
  HeroWikiInfo,
  ItemWikiInfo,
  LiquipediaDataset,
  NpcWikiInfo,
  SouvenirWikiInfo,
} from '../types';

export const WIKI = liquipediaRaw as unknown as LiquipediaDataset;

export function getHeroWiki(heroId: string): HeroWikiInfo | undefined {
  return WIKI.heroes[heroId];
}

export function getAbilityWiki(abilityId: string | null | undefined): AbilityWikiInfo | undefined {
  if (!abilityId) return undefined;
  return WIKI.abilities[abilityId];
}

export function getItemWiki(itemId: string | null | undefined): ItemWikiInfo | undefined {
  if (!itemId) return undefined;
  return WIKI.items[itemId];
}

export function getAntiqueItemWiki(antiqueSlug: string): ItemWikiInfo | undefined {
  const itemId = WIKI.antiqueSlugToItemId[antiqueSlug];
  return itemId ? WIKI.items[itemId] : undefined;
}

export function getSouvenirWiki(name: string | null | undefined): SouvenirWikiInfo | undefined {
  if (!name) return undefined;
  return WIKI.souvenirs[name];
}

export function getTopAugmentWiki(
  heroId: string,
  source: string,
  name: string
): AugmentWikiInfo | undefined {
  return WIKI.topAugments[`${heroId}|${source}|${name}`];
}

export function getNpcWiki(npcId: string): NpcWikiInfo | undefined {
  return WIKI.npcs[npcId];
}

export function getBlessingWiki(track: string, tier: number): BlessingWikiInfo | undefined {
  return WIKI.blessings[`${track}:${tier}`];
}

const BOSS_NAME_TO_ID: Record<string, string> = {
  'Lifestealer Automaton': 'life_stealer_automaton',
  'Pugna Automaton': 'pugna_automaton',
  'Tidehunter Automaton': 'tidehunter_automaton',
  'Sven Automaton': 'sven_automaton',
};

export function getBossWiki(bossLabel: string): BossWikiInfo | undefined {
  const mapped = BOSS_NAME_TO_ID[bossLabel];
  if (mapped && WIKI.bosses[mapped]) return WIKI.bosses[mapped];
  return WIKI.bosses[bossLabel];
}

export function formatRecipeLine(item: ItemWikiInfo): string | null {
  if (!item.recipeNames || item.recipeNames.length === 0) return null;
  const parts = [...item.recipeNames];
  if (item.recipeCost > 0) {
    parts.push(`${item.recipeCost.toLocaleString()}g recipe`);
  }
  return parts.join(' + ');
}
