import { useMemo, useState } from 'react';
import { ANTIQUES_BY_ID, STAGES_LIST } from '../data/strategyData';
import { getAbilityWiki, getHeroWiki, getItemWiki } from '../data/wiki';
import type { HeroData, RoundMetricKey } from '../types';
import { Check, ExternalLink, Play, Search } from 'lucide-react';
import {
  AbilityTooltip,
  AntiqueTooltip,
  AugmentTooltip,
  HeroTooltip,
  ItemTooltip,
  NpcTooltip,
  SouvenirTooltip,
} from './Tooltips';
import { SkillOrderGrid } from './SkillOrderGrid';
import { ShopScheduleGrid } from './ShopScheduleGrid';

interface HeroesViewProps {
  heroes: HeroData[];
  selectedHeroId: string;
  onSelectHero: (id: string) => void;
  ownedAntiques: Set<string>;
  onToggleAntique: (id: string) => void;
  onLaunchPlayingNow: () => void;
}

type RosterSort = 'winRate' | 'delta' | 'antiques' | 'name';
type HeroSubTab = 'build' | 'souvenirs' | 'stats';

const ROUND_METRICS: { key: RoundMetricKey; label: string }[] = [
  { key: 'damage', label: 'Damage' },
  { key: 'physical', label: 'Physical' },
  { key: 'magical', label: 'Magical' },
  { key: 'kills', label: 'Kills' },
  { key: 'damageTaken', label: 'Damage taken' },
  { key: 'deaths', label: 'Deaths' },
  { key: 'goldEarned', label: 'Gold earned' },
];

export function HeroesView({
  heroes,
  selectedHeroId,
  onSelectHero,
  ownedAntiques,
  onToggleAntique,
  onLaunchPlayingNow,
}: HeroesViewProps) {
  const [rosterSearch, setRosterSearch] = useState('');
  const [rosterSort, setRosterSort] = useState<RosterSort>('winRate');
  const [subTab, setSubTab] = useState<HeroSubTab>('build');

  // Build sub-tab filters
  const [itemSort, setItemSort] = useState<'buyFirst' | 'ownBy31'>('buyFirst');
  const [itemSearch, setItemSearch] = useState('');
  const [npcFilter, setNpcFilter] = useState<'all' | 'take' | 'skip'>('all');
  const [npcSearch, setNpcSearch] = useState('');

  // Souvenirs sub-tab sort
  const [souvSort, setSouvSort] = useState<'rank' | 'overall' | 'hq'>('rank');

  // Stage stats hover & density
  const [hoveredStage, setHoveredStage] = useState<number | null>(null);
  const [compactTable, setCompactTable] = useState(false);

  const heroMap = useMemo(
    () => Object.fromEntries(heroes.map((h) => [h.id, h])),
    [heroes]
  );

  const hero = useMemo(
    () => heroMap[selectedHeroId] ?? heroes[0],
    [heroMap, selectedHeroId, heroes]
  );

  const sortedRoster = useMemo(() => {
    const q = rosterSearch.trim().toLowerCase();
    const list = heroes.filter((h) => !q || h.name.toLowerCase().includes(q));
    return [...list].sort((a, b) => {
      if (rosterSort === 'winRate') return b.winRate - a.winRate || b.deltaSinceDec10 - a.deltaSinceDec10;
      if (rosterSort === 'delta') return b.deltaSinceDec10 - a.deltaSinceDec10;
      if (rosterSort === 'antiques') {
        const ac = a.antiques.filter((x) => x !== 'vambrace').length;
        const bc = b.antiques.filter((x) => x !== 'vambrace').length;
        return bc - ac || b.winRate - a.winRate;
      }
      return a.name.localeCompare(b.name);
    });
  }, [heroes, rosterSearch, rosterSort]);

  const sortedItems = useMemo(() => {
    const q = itemSearch.trim().toLowerCase();
    return [...hero.itemValues]
      .filter((it) => !q || (it.itemName || '').toLowerCase().includes(q))
      .sort((a, b) => {
        const av = itemSort === 'buyFirst' ? (a.buyFirst ?? -999) : (a.ownBy31 ?? -999);
        const bv = itemSort === 'buyFirst' ? (b.buyFirst ?? -999) : (b.ownBy31 ?? -999);
        return bv - av;
      });
  }, [hero, itemSort, itemSearch]);

  const heroWiki = useMemo(() => getHeroWiki(hero.id), [hero.id]);
  const heroInnate = useMemo(() => getAbilityWiki(heroWiki?.innateId), [heroWiki]);
  const heroAbilities = useMemo(
    () =>
      (heroWiki?.abilityIds ?? [])
        .map((id) => getAbilityWiki(id))
        .filter((a): a is NonNullable<typeof a> => Boolean(a)),
    [heroWiki]
  );

  const filteredNpcs = useMemo(() => {
    const q = npcSearch.trim().toLowerCase();
    return hero.npcStrategy.filter((npc) => {
      if (q) {
        const match =
          npc.name.toLowerCase().includes(q) ||
          npc.choices.some((c) => c.label.toLowerCase().includes(q));
        if (!match) return false;
      }
      if (npcFilter === 'take') return npc.choices.some((c) => c.action === 'Take');
      if (npcFilter === 'skip') return npc.choices.some((c) => c.action === 'Skip');
      return true;
    });
  }, [hero, npcSearch, npcFilter]);

  const sortedSouvenirs = useMemo(() => {
    return [...hero.souvenirs].sort((a, b) => {
      if (souvSort === 'overall') return (b.overallWr ?? -1) - (a.overallWr ?? -1);
      if (souvSort === 'hq') return (b.hqWr ?? -1) - (a.hqWr ?? -1);
      return a.rank - b.rank;
    });
  }, [hero, souvSort]);

  // Direct antiques count (excluding Vambrace)
  const directAntiqueCount = hero.antiques.filter((id) => id !== 'vambrace').length;

  // Survival SVG chart geometry
  const svgW = 860;
  const svgH = 240;
  const pL = 42;
  const pR = 26;
  const pT = 20;
  const pB = 34;
  const plotW = svgW - pL - pR;
  const plotH = svgH - pT - pB;
  const stageX = (i: number) => pL + (i / (STAGES_LIST.length - 1)) * plotW;
  const pctY = (p: number) => pT + ((100 - p) / 100) * plotH;

  const buildSvgPath = (vals: (number | null)[]) => {
    let d = '';
    vals.forEach((v, i) => {
      if (v === null) return;
      d += `${d === '' ? 'M' : 'L'} ${stageX(i).toFixed(1)} ${pctY(v).toFixed(1)} `;
    });
    return d.trim();
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
      {/* Left Rail: Filterable 31-Hero Roster */}
      <aside className="lg:col-span-3 lg:sticky lg:top-[76px] rounded-lg bg-[#11161F] border border-white/[0.08] overflow-hidden">
        <div className="p-3.5 border-b border-white/[0.08] space-y-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={rosterSearch}
              onChange={(e) => setRosterSearch(e.target.value)}
              placeholder="Filter 31 heroes..."
              aria-label="Filter hero roster"
              className="w-full rounded-md bg-[#090C11] border border-white/[0.1] pl-9 pr-3 py-1.5 text-sm-ui text-[#F1F4F9] placeholder-[#94A3B8] focus:border-[#E5A93C] focus:outline-none"
            />
          </div>
          <div className="flex items-center justify-between gap-2 text-sm-ui">
            <label htmlFor="roster-sort" className="text-[#94A3B8]">
              Sort roster
            </label>
            <select
              id="roster-sort"
              value={rosterSort}
              onChange={(e) => setRosterSort(e.target.value as RosterSort)}
              className="rounded bg-[#090C11] border border-white/[0.1] px-2 py-1 text-sm-ui text-[#F1F4F9] focus:border-[#E5A93C] focus:outline-none"
            >
              <option value="winRate">Win rate</option>
              <option value="delta">Dec 10 trend</option>
              <option value="antiques">Direct antiques</option>
              <option value="name">Alphabetical</option>
            </select>
          </div>
        </div>

        {/* Desktop vertical list / Mobile horizontal scroll strip */}
        <div className="flex lg:flex-col overflow-x-auto lg:overflow-y-auto lg:max-h-[calc(100vh-195px)] thin-scroll divide-x lg:divide-x-0 lg:divide-y divide-white/[0.05]">
          {sortedRoster.map((h) => {
            const active = h.id === hero.id;
            const directN = h.antiques.filter((a) => a !== 'vambrace').length;
            return (
              <HeroTooltip key={h.id} heroId={h.id} className="block shrink-0 lg:shrink lg:w-full">
                <button
                  type="button"
                  onClick={() => onSelectHero(h.id)}
                  className={`flex shrink-0 lg:shrink items-center gap-3 px-3.5 py-2.5 text-left transition-[background-color,border-color] duration-150 min-w-[205px] lg:min-w-0 w-full ${
                    active
                      ? 'bg-[#E5A93C]/14 border-l-2 border-l-[#E5A93C]'
                      : 'hover:bg-white/[0.03] border-l-2 border-l-transparent'
                  }`}
                >
                  <img
                    src={h.portrait}
                    alt={h.name}
                    className="h-9 w-16 rounded object-cover border border-white/10 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm-ui font-semibold text-[#F1F4F9]">
                      {h.name}
                    </div>
                    <div className="num text-sm-ui text-[#94A3B8] flex items-center gap-2">
                      <span className="font-semibold text-[#F1F4F9]">{h.winRate}%</span>
                      <span className={h.deltaSinceDec10 >= 0 ? 'text-[#4DA6FF]' : 'text-[#F06868]'}>
                        {h.deltaSinceDec10 >= 0 ? '+' : ''}
                        {h.deltaSinceDec10.toFixed(1)}
                      </span>
                      <span className="text-[#94A3B8]/80">{directN} ant</span>
                    </div>
                  </div>
                </button>
              </HeroTooltip>
            );
          })}
        </div>
      </aside>

      {/* Right Main Pane: Active Hero Cheat Sheet */}
      <div className="lg:col-span-9 space-y-6 min-w-0">
        {/* Hero Header & Allies Bar */}
        <section className="rounded-lg bg-[#11161F] border border-white/[0.08] p-5 space-y-5">
          <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex items-start sm:items-center gap-4">
              <img
                src={hero.portrait}
                alt={hero.name}
                className="h-16 w-28 rounded-md object-cover border border-white/15 shrink-0"
              />
              <div className="space-y-1">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h1 className="font-display text-[1.75rem] font-bold tracking-tight text-[#F1F4F9] leading-tight">
                    {hero.name}
                  </h1>
                  {heroWiki && (
                    <span className="text-sm-ui text-[#94A3B8]">
                      <span
                        className={`font-semibold ${
                          heroWiki.primaryAttr === 'Strength'
                            ? 'text-[#F06868]'
                            : heroWiki.primaryAttr === 'Agility'
                              ? 'text-[#4ADE80]'
                              : heroWiki.primaryAttr === 'Intelligence'
                                ? 'text-[#4DA6FF]'
                                : 'text-[#E5A93C]'
                        }`}
                      >
                        {heroWiki.primaryAttr}
                      </span>
                      {' · '}
                      {heroWiki.isRanged ? 'Ranged' : 'Melee'}
                    </span>
                  )}
                  {heroWiki && (
                    <a
                      href={heroWiki.wikiUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-sm-ui text-[#4DA6FF] hover:underline"
                    >
                      Liquipedia
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
                <div className="num flex flex-wrap items-center gap-x-3 gap-y-1 text-sm-ui text-[#94A3B8]">
                  <span>
                    <strong className="text-[#F1F4F9]">{hero.winRate}%</strong> win rate over {hero.totalGames} games
                  </span>
                  <span className={hero.deltaSinceDec10 >= 0 ? 'text-[#4DA6FF] font-semibold' : 'text-[#F06868] font-semibold'}>
                    {hero.deltaSinceDec10 >= 0 ? '+' : ''}
                    {hero.deltaSinceDec10.toFixed(1)} since Dec 10
                  </span>
                  <span>{hero.postUpdateRuns.toLocaleString()} post-update runs</span>
                  <span>{directAntiqueCount} direct antiques</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onLaunchPlayingNow}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[#E5A93C] px-4 py-2 text-sm-ui font-semibold text-[#090C11] hover:bg-[#EEB954] transition-[background-color] duration-150 shrink-0 self-start xl:self-center"
            >
              <Play className="h-4 w-4 fill-current" />
              Open in-match cockpit
            </button>
          </div>

          {/* Hero Innate, Abilities & Base Stats Strip (Hover for Liquipedia Tooltips) */}
          {heroWiki && (
            <div className="flex flex-col gap-3 border-t border-white/[0.07] pt-4 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                {heroInnate && (
                  <AbilityTooltip abilityId={heroInnate.id}>
                    <div
                      tabIndex={0}
                      className="flex items-center gap-2 rounded bg-[#090C11] border border-[#E5A93C]/35 px-2.5 py-1.5 cursor-help hover:border-[#E5A93C] focus:border-[#E5A93C] focus:outline-none transition-[border-color] duration-150"
                    >
                      {heroInnate.icon && (
                        <img
                          src={heroInnate.icon}
                          alt={heroInnate.name}
                          className="h-6 w-6 rounded-sm object-cover shrink-0"
                        />
                      )}
                      <span className="text-sm-ui text-[#E5A93C] font-medium">
                        Innate: {heroInnate.name}
                      </span>
                    </div>
                  </AbilityTooltip>
                )}
                {heroAbilities.slice(0, 6).map((ab) => (
                  <AbilityTooltip key={ab.id} abilityId={ab.id}>
                    <div
                      tabIndex={0}
                      className="flex items-center gap-1.5 rounded bg-[#090C11] border border-white/[0.08] px-2 py-1.5 cursor-help hover:border-[#E5A93C]/70 focus:border-[#E5A93C] focus:outline-none transition-[border-color] duration-150"
                    >
                      {ab.icon && (
                        <img
                          src={ab.icon}
                          alt={ab.name}
                          className="h-6 w-6 rounded-sm object-cover shrink-0"
                        />
                      )}
                      <span className="text-sm-ui text-[#F1F4F9]">{ab.name}</span>
                    </div>
                  </AbilityTooltip>
                ))}
              </div>
              <div className="num flex flex-wrap items-center gap-x-3 gap-y-1 text-sm-ui text-[#94A3B8] shrink-0">
                <span>
                  <span className="text-[#F06868] font-medium">STR</span> {heroWiki.baseStats.str}
                </span>
                <span>
                  <span className="text-[#4ADE80] font-medium">AGI</span> {heroWiki.baseStats.agi}
                </span>
                <span>
                  <span className="text-[#4DA6FF] font-medium">INT</span> {heroWiki.baseStats.int}
                </span>
                <span>ATK {heroWiki.baseStats.damageMin}-{heroWiki.baseStats.damageMax}</span>
                <span>MS {heroWiki.baseStats.moveSpeed}</span>
              </div>
            </div>
          )}

          {/* Best 3 & Worst 3 Allies */}
          <div className="grid grid-cols-1 gap-4 border-t border-white/[0.07] pt-4 sm:grid-cols-2">
            <div className="space-y-2">
              <div className="text-sm-ui font-medium text-[#4DA6FF]">Best 3 allies</div>
              <div className="grid grid-cols-3 gap-2.5">
                {hero.bestAllies.map((ally, idx) => {
                  const ah = heroMap[ally.hero];
                  return (
                    <HeroTooltip key={`${ally.hero}-${idx}`} heroId={ally.hero} className="block w-full">
                      <button
                        type="button"
                        onClick={() => ah && onSelectHero(ah.id)}
                        className="group w-full text-left rounded bg-[#090C11] border border-white/[0.07] p-1.5 hover:border-[#4DA6FF]/60 transition-[border-color] duration-150"
                      >
                        <img
                          src={`assets/heroes/${ally.hero}.png`}
                          alt={ah?.name ?? ally.hero}
                          className="w-full h-11 rounded-sm object-cover"
                        />
                        <div className="mt-1 flex items-center justify-between gap-1 text-sm-ui">
                          <span className="truncate text-[#F1F4F9] group-hover:text-[#4DA6FF]">
                            {ah?.name ?? ally.hero}
                          </span>
                          <span className="num font-semibold text-[#4DA6FF] shrink-0">
                            {ally.delta !== null ? `+${Math.abs(ally.delta).toFixed(1)}` : ''}
                          </span>
                        </div>
                      </button>
                    </HeroTooltip>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm-ui font-medium text-[#F06868]">Worst 3 allies</div>
              <div className="grid grid-cols-3 gap-2.5">
                {hero.worstAllies.map((ally, idx) => {
                  const ah = heroMap[ally.hero];
                  return (
                    <HeroTooltip key={`${ally.hero}-${idx}`} heroId={ally.hero} className="block w-full">
                      <button
                        type="button"
                        onClick={() => ah && onSelectHero(ah.id)}
                        className="group w-full text-left rounded bg-[#090C11] border border-white/[0.07] p-1.5 hover:border-[#F06868]/60 transition-[border-color] duration-150"
                      >
                        <img
                          src={`assets/heroes/${ally.hero}.png`}
                          alt={ah?.name ?? ally.hero}
                          className="w-full h-11 rounded-sm object-cover"
                        />
                        <div className="mt-1 flex items-center justify-between gap-1 text-sm-ui">
                          <span className="truncate text-[#F1F4F9] group-hover:text-[#F06868]">
                            {ah?.name ?? ally.hero}
                          </span>
                          <span className="num font-semibold text-[#F06868] shrink-0">
                            {ally.delta !== null ? `-${Math.abs(ally.delta).toFixed(1)}` : ''}
                          </span>
                        </div>
                      </button>
                    </HeroTooltip>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Sub-tab Segmented Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
          <div className="inline-flex max-w-full overflow-x-auto thin-scroll rounded-md bg-[#11161F] p-1 border border-white/[0.08]" role="tablist" aria-label="Hero sheet sections">
            {(
              [
                ['build', 'Build, items & NPCs'],
                ['souvenirs', 'Souvenirs & augments'],
                ['stats', 'Stage stats & survival'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={subTab === key}
                onClick={() => setSubTab(key)}
                className={`whitespace-nowrap px-3.5 py-1.5 text-sm-ui rounded transition-[color,background-color] duration-150 ${
                  subTab === key
                    ? 'bg-[#E5A93C] text-[#090C11] font-semibold'
                    : 'text-[#94A3B8] hover:text-[#F1F4F9]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="text-sm-ui text-[#94A3B8]">
            Dec 9 patch telemetry · Blue = positive WR delta, red = negative
          </span>
        </div>

        {/* SUB-TAB 1: BUILD, ITEMS, ANTIQUES & NPCS */}
        {subTab === 'build' && (
          <div className="space-y-8">
            {/* Skill Build + Shop Availability */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
              <section className="xl:col-span-6 space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display text-heading font-semibold text-[#F1F4F9]">
                    Skill build (levels 1 to {hero.skillOrderPrimary.length})
                  </h2>
                  <span className="text-sm-ui text-[#94A3B8]">Hover any level for details</span>
                </div>
                <div className="rounded-lg bg-[#11161F] border border-white/[0.08] p-3.5 space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-baseline justify-between gap-2 text-sm-ui">
                      <span className="font-semibold text-[#F1F4F9]">Primary skill order</span>
                      <span className="num text-[#4DA6FF]">{hero.skillBuildPrimary.meta}</span>
                    </div>
                    <SkillOrderGrid abilityIds={hero.skillOrderPrimary} />
                  </div>
                  <div className="space-y-2 border-t border-white/[0.06] pt-3.5">
                    <div className="flex items-baseline justify-between gap-2 text-sm-ui">
                      <span className="font-medium text-[#94A3B8]">Secondary skill order</span>
                      <span className="num text-sm-ui text-[#94A3B8]">{hero.skillBuildSecondary.meta}</span>
                    </div>
                    <SkillOrderGrid abilityIds={hero.skillOrderSecondary} />
                  </div>
                </div>
              </section>

              <section className="xl:col-span-6 space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display text-heading font-semibold text-[#F1F4F9]">
                    First round items enter the shop
                  </h2>
                  <span className="text-sm-ui text-[#94A3B8]">Hover any item for stats & recipe</span>
                </div>
                <ShopScheduleGrid groups={hero.shopSchedule} />
              </section>
            </div>

            {/* Interactive Item Value Table */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-heading font-semibold text-[#F1F4F9]">
                    Item value (win-rate points)
                  </h2>
                  <p className="text-sm-ui text-[#94A3B8]">
                    Compare buying an item the first time it appears versus owning it by Stage 3-1. Hover any item for full Liquipedia stats.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
                    <input
                      type="text"
                      value={itemSearch}
                      onChange={(e) => setItemSearch(e.target.value)}
                      placeholder="Filter item name..."
                      aria-label="Filter items by name"
                      className="w-40 rounded-md bg-[#11161F] border border-white/[0.1] pl-8 pr-2.5 py-1 text-sm-ui text-[#F1F4F9] placeholder-[#94A3B8] focus:border-[#E5A93C] focus:outline-none"
                    />
                  </div>
                  <div className="inline-flex rounded-md bg-[#11161F] p-0.5 border border-white/[0.08]" role="tablist">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={itemSort === 'buyFirst'}
                      onClick={() => setItemSort('buyFirst')}
                      className={`px-3 py-1 text-sm-ui rounded transition-[color,background-color] duration-150 ${
                        itemSort === 'buyFirst'
                          ? 'bg-[#E5A93C] text-[#090C11] font-semibold'
                          : 'text-[#94A3B8] hover:text-[#F1F4F9]'
                      }`}
                    >
                      Sort by first offer
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={itemSort === 'ownBy31'}
                      onClick={() => setItemSort('ownBy31')}
                      className={`px-3 py-1 text-sm-ui rounded transition-[color,background-color] duration-150 ${
                        itemSort === 'ownBy31'
                          ? 'bg-[#E5A93C] text-[#090C11] font-semibold'
                          : 'text-[#94A3B8] hover:text-[#F1F4F9]'
                      }`}
                    >
                      Sort by own by 3-1
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
                {sortedItems.map((it, idx) => {
                  const iw = getItemWiki(it.itemId);
                  const renderBar = (val: number | null) => {
                    if (val === null) return <span className="text-table text-[#94A3B8]/50">N/A</span>;
                    const clamped = Math.max(-10, Math.min(10, val));
                    const widthPct = (Math.abs(clamped) / 10) * 50;
                    const isPos = val >= 0;
                    return (
                      <div className="flex items-center gap-2 flex-1">
                        <div className="relative h-2 flex-1 rounded-full bg-[#090C11] overflow-hidden">
                          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/15" />
                          <div
                            className={`absolute top-0 bottom-0 rounded-full ${
                              isPos ? 'bg-[#4DA6FF]' : 'bg-[#F06868]'
                            }`}
                            style={
                              isPos
                                ? { left: '50%', width: `${widthPct}%` }
                                : { right: '50%', width: `${widthPct}%` }
                            }
                          />
                        </div>
                        <span
                          className={`num text-table font-semibold w-10 text-right shrink-0 ${
                            isPos ? 'text-[#4DA6FF]' : 'text-[#F06868]'
                          }`}
                        >
                          {isPos ? '+' : ''}
                          {val.toFixed(1)}
                        </span>
                      </div>
                    );
                  };

                  return (
                    <ItemTooltip key={`${it.icon}-${idx}`} itemId={it.itemId} className="block w-full">
                      <div
                        tabIndex={0}
                        className="rounded-md bg-[#11161F] border border-white/[0.07] hover:border-[#E5A93C]/55 focus:border-[#E5A93C] focus:outline-none px-3 py-2 space-y-1.5 cursor-help transition-[border-color] duration-150"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={iw?.icon || it.icon}
                              alt={it.itemName}
                              className="h-6 w-8 rounded-sm object-cover border border-white/10 shrink-0"
                            />
                            <span className="text-sm-ui font-medium text-[#F1F4F9] truncate">
                              {it.itemName}
                            </span>
                          </div>
                          {iw && iw.cost > 0 && (
                            <span className="num text-table text-[#E5A93C] shrink-0">
                              {iw.cost.toLocaleString()}g
                            </span>
                          )}
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-table text-[#94A3B8] w-11 shrink-0">1st</span>
                            {renderBar(it.buyFirst)}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-table text-[#94A3B8] w-11 shrink-0">By 3-1</span>
                            {renderBar(it.ownBy31)}
                          </div>
                        </div>
                      </div>
                    </ItemTooltip>
                  );
                })}
              </div>
            </section>

            {/* Available Antiques on This Hero */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-heading font-semibold text-[#F1F4F9]">
                  Available antiques ({hero.antiques.length} recipes)
                </h2>
                <span className="text-sm-ui text-[#94A3B8]">
                  Hover for full stats and recipe · Click to check off in your Antique Tracker
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {hero.antiques.map((antId) => {
                  const ant = ANTIQUES_BY_ID[antId];
                  if (!ant) return null;
                  const owned = ownedAntiques.has(ant.id);
                  return (
                    <AntiqueTooltip
                      key={ant.id}
                      antiqueSlug={ant.id}
                      directHeroesCount={ant.directHeroesCount}
                      componentOnly={ant.componentOnly}
                      className="block w-full"
                    >
                      <button
                        type="button"
                        onClick={() => onToggleAntique(ant.id)}
                        className={`flex w-full flex-col gap-1.5 rounded-lg border p-2.5 text-left transition-[border-color,background-color] duration-150 ${
                          owned
                            ? 'bg-[#E5A93C]/12 border-[#E5A93C]'
                            : 'bg-[#11161F] border-white/[0.08] hover:border-white/[0.24]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 w-full">
                          <span className="text-sm-ui font-semibold text-[#F1F4F9] truncate">
                            {ant.name}
                          </span>
                          <span className="inline-flex items-center gap-1 num text-table shrink-0">
                            <span className="text-[#E5A93C]">{ant.gold.toLocaleString()}g</span>
                            {owned && <Check className="h-3.5 w-3.5 text-[#E5A93C]" />}
                          </span>
                        </div>
                        <img
                          src={ant.recipePill}
                          alt={`${ant.name} recipe`}
                          className="h-8 w-auto self-start rounded border border-white/[0.06]"
                        />
                      </button>
                    </AntiqueTooltip>
                  );
                })}
              </div>
            </section>

            {/* NPC Strategy (16 NPCs) */}
            <section className="space-y-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display text-heading font-semibold text-[#F1F4F9]">
                    NPC strategy (all 16 encounters)
                  </h2>
                  <p className="text-sm-ui text-[#94A3B8]">
                    Hover any NPC or choice row for exact in-game rewards, costs, and spawn rounds.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
                    <input
                      type="text"
                      value={npcSearch}
                      onChange={(e) => setNpcSearch(e.target.value)}
                      placeholder="Find NPC or option..."
                      aria-label="Find NPC"
                      className="w-44 rounded-md bg-[#11161F] border border-white/[0.1] pl-8 pr-2.5 py-1 text-sm-ui text-[#F1F4F9] placeholder-[#94A3B8] focus:border-[#E5A93C] focus:outline-none"
                    />
                  </div>
                  <div className="inline-flex rounded-md bg-[#11161F] p-0.5 border border-white/[0.08]" role="tablist">
                    {(
                      [
                        ['all', 'All'],
                        ['take', 'Has take'],
                        ['skip', 'Has skip'],
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={npcFilter === key}
                        onClick={() => setNpcFilter(key)}
                        className={`px-2.5 py-1 text-table rounded transition-[color,background-color] duration-150 ${
                          npcFilter === key
                            ? 'bg-[#E5A93C] text-[#090C11] font-semibold'
                            : 'text-[#94A3B8] hover:text-[#F1F4F9]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {filteredNpcs.map((npc) => (
                  <div
                    key={npc.id}
                    className="rounded-lg bg-[#11161F] border border-white/[0.08] p-3.5 space-y-2.5"
                  >
                    <NpcTooltip npcId={npc.id} className="block w-full">
                      <div tabIndex={0} className="flex items-center gap-2.5 cursor-help focus:outline-none">
                        <img
                          src={`assets/npcs/${npc.id}.png`}
                          alt={npc.name}
                          className="h-9 w-9 rounded border border-white/10 shrink-0"
                        />
                        <span className="text-body font-semibold text-[#F1F4F9] hover:text-[#E5A93C] transition-[color] duration-150">
                          {npc.name}
                        </span>
                      </div>
                    </NpcTooltip>
                    <div className="space-y-1.5 border-t border-white/[0.06] pt-2">
                      {npc.choices.map((ch, idx) => (
                        <NpcTooltip key={idx} npcId={npc.id} choiceLabel={ch.label} className="block w-full">
                          <div
                            tabIndex={0}
                            className="flex items-center justify-between gap-2 text-table rounded px-1 -mx-1 py-0.5 hover:bg-white/[0.04] cursor-help focus:outline-none transition-[background-color] duration-150"
                          >
                            <span className="text-[#94A3B8] truncate">{ch.label}</span>
                            <span
                              className={`num font-semibold shrink-0 ${
                                ch.action === 'Take'
                                  ? 'text-[#4DA6FF]'
                                  : ch.action === 'Skip'
                                    ? 'text-[#F06868]'
                                    : 'text-[#94A3B8]'
                              }`}
                            >
                              {ch.action === 'Few runs'
                                ? 'Few runs'
                                : `${ch.action} ${
                                    ch.delta !== null
                                      ? `${ch.delta >= 0 ? '+' : ''}${ch.delta.toFixed(1)}`
                                      : ''
                                  }`}
                            </span>
                          </div>
                        </NpcTooltip>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* SUB-TAB 2: STARTING SOUVENIRS, PAIRS & AUGMENTS */}
        {subTab === 'souvenirs' && (
          <div className="space-y-8">
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-heading font-semibold text-[#F1F4F9]">
                  Starting souvenirs (top {hero.souvenirs.length})
                </h2>
                <div className="inline-flex rounded-md bg-[#11161F] p-0.5 border border-white/[0.08]" role="tablist">
                  {(
                    [
                      ['rank', 'Slide rank'],
                      ['overall', 'Overall WR'],
                      ['hq', 'Harlequin+ WR'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={souvSort === key}
                      onClick={() => setSouvSort(key)}
                      className={`px-3 py-1 text-table rounded transition-[color,background-color] duration-150 ${
                        souvSort === key
                          ? 'bg-[#E5A93C] text-[#090C11] font-semibold'
                          : 'text-[#94A3B8] hover:text-[#F1F4F9]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto thin-scroll rounded-lg border border-white/[0.08] bg-[#11161F]">
                <table className="w-full min-w-[740px] border-collapse">
                  <thead>
                    <tr className="border-b border-white/[0.08] bg-[#0D1118] text-left text-table font-semibold text-[#94A3B8]">
                      <th className="py-2.5 pl-4 pr-2 w-10">#</th>
                      <th className="px-2 py-2.5">Souvenir</th>
                      <th className="px-2 py-2.5 text-right">Overall</th>
                      <th className="px-2 py-2.5 text-right">Harlequin+</th>
                      <th className="px-2 py-2.5">Core items</th>
                      <th className="py-2.5 pl-2 pr-4">Augment to chase</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {sortedSouvenirs.map((s) => (
                      <tr key={s.rank} className="hover:bg-white/[0.02]">
                        <td className="py-2.5 pl-4 pr-2 num text-sm-ui text-[#94A3B8]">
                          {s.rank}
                        </td>
                        <td className="px-2 py-2.5">
                          <SouvenirTooltip name={s.name}>
                            <div tabIndex={0} className="flex items-center gap-3 cursor-help focus:outline-none group">
                              <img
                                src={s.icon}
                                alt={s.name}
                                className="h-10 w-10 rounded border border-white/10 group-hover:border-[#E5A93C] shrink-0 transition-[border-color] duration-150"
                              />
                              <div>
                                <div className="text-body font-semibold text-[#F1F4F9] group-hover:text-[#E5A93C] transition-[color] duration-150">
                                  {s.name}
                                </div>
                                {s.runs !== null && (
                                  <div className="num text-table text-[#94A3B8]">
                                    {s.runs.toLocaleString()} runs
                                  </div>
                                )}
                              </div>
                            </div>
                          </SouvenirTooltip>
                        </td>
                        <td className="px-2 py-2.5 text-right num">
                          <div className="text-sm-ui font-semibold text-[#F1F4F9]">
                            {s.overallWr !== null ? `${s.overallWr}%` : 'N/A'}
                          </div>
                          {s.overallDelta !== null && (
                            <div
                              className={`text-table ${
                                s.overallTone === 'negative' || s.overallDelta < 0
                                  ? 'text-[#F06868]'
                                  : 'text-[#4DA6FF]'
                              }`}
                            >
                              {s.overallDelta >= 0 ? '+' : ''}
                              {s.overallDelta.toFixed(1)}
                            </div>
                          )}
                        </td>
                        <td className="px-2 py-2.5 text-right num">
                          <div className="text-sm-ui font-semibold text-[#F1F4F9]">
                            {s.hqWr !== null ? `${s.hqWr}%` : 'N/A'}
                          </div>
                          {s.hqDelta !== null && (
                            <div
                              className={`text-table ${
                                s.hqTone === 'negative' || s.hqDelta < 0
                                  ? 'text-[#F06868]'
                                  : 'text-[#4DA6FF]'
                              }`}
                            >
                              {s.hqDelta >= 0 ? '+' : ''}
                              {s.hqDelta.toFixed(1)}
                            </div>
                          )}
                        </td>
                        <td className="px-2 py-2.5">
                          <div className="flex items-center gap-1.5">
                            {s.coreItems.map((ic, idx) => {
                              const cid = s.coreItemIds?.[idx];
                              const iw = getItemWiki(cid);
                              return (
                                <ItemTooltip key={idx} itemId={cid}>
                                  <img
                                    src={iw?.icon || ic}
                                    alt={iw?.name || 'Core item'}
                                    tabIndex={0}
                                    className="h-7 w-9 rounded-sm border border-white/10 hover:border-[#E5A93C] object-cover cursor-help transition-[border-color] duration-150 focus:outline-none"
                                  />
                                </ItemTooltip>
                              );
                            })}
                          </div>
                        </td>
                        <td className="py-2.5 pl-2 pr-4">
                          {s.augmentChase ? (
                            s.augmentChaseKind === 'ability' && s.augmentChaseId ? (
                              <AbilityTooltip abilityId={s.augmentChaseId}>
                                <div tabIndex={0} className="flex items-center gap-2 cursor-help focus:outline-none">
                                  {s.augmentChaseIcon && (
                                    <img
                                      src={s.augmentChaseIcon}
                                      alt={s.augmentChase}
                                      className="h-8 w-8 rounded border border-white/10 shrink-0"
                                    />
                                  )}
                                  <span className="text-sm-ui text-[#E5A93C] hover:underline leading-snug">
                                    {s.augmentChase}
                                  </span>
                                </div>
                              </AbilityTooltip>
                            ) : s.augmentChaseKind === 'souvenir' ? (
                              <SouvenirTooltip name={s.augmentChase}>
                                <div tabIndex={0} className="flex items-center gap-2 cursor-help focus:outline-none">
                                  {s.augmentChaseIcon && (
                                    <img
                                      src={s.augmentChaseIcon}
                                      alt={s.augmentChase}
                                      className="h-8 w-8 rounded border border-white/10 shrink-0"
                                    />
                                  )}
                                  <span className="text-sm-ui text-[#E5A93C] hover:underline leading-snug">
                                    {s.augmentChase}
                                  </span>
                                </div>
                              </SouvenirTooltip>
                            ) : (
                              <div className="flex items-center gap-2">
                                {s.augmentChaseIcon && (
                                  <img
                                    src={s.augmentChaseIcon}
                                    alt={s.augmentChase}
                                    className="h-8 w-8 rounded border border-white/10 shrink-0"
                                  />
                                )}
                                <span className="text-sm-ui text-[#E5A93C] leading-snug">
                                  {s.augmentChase}
                                </span>
                              </div>
                            )
                          ) : (
                            <span className="text-sm-ui text-[#94A3B8]/60">None</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Top 5 Souvenir Pairs + Top 5 Augments */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
              <section className="space-y-3">
                <h2 className="font-display text-heading font-semibold text-[#F1F4F9]">
                  Top 5 souvenir pairs
                </h2>
                <div className="rounded-lg border border-white/[0.08] bg-[#11161F] divide-y divide-white/[0.06]">
                  {hero.souvenirPairs.map((pair, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-3 p-3.5">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={pair.icon}
                          alt={pair.names.join(' + ')}
                          className="h-10 w-20 rounded border border-white/10 object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-sm-ui font-semibold text-[#F1F4F9] leading-snug flex flex-wrap items-center gap-1">
                            {pair.names.map((nm, ni) => (
                              <span key={ni} className="inline-flex items-center gap-1">
                                <SouvenirTooltip name={nm}>
                                  <span
                                    tabIndex={0}
                                    className="cursor-help hover:text-[#E5A93C] underline-offset-2 hover:underline focus:outline-none transition-[color] duration-150"
                                  >
                                    {nm}
                                  </span>
                                </SouvenirTooltip>
                                {ni < pair.names.length - 1 && (
                                  <span className="text-[#94A3B8]">+</span>
                                )}
                              </span>
                            ))}
                          </div>
                          <div className="num text-table text-[#94A3B8]">
                            Peak {pair.peakDmg || 'N/A'} · Median {pair.medianDmg || 'N/A'}
                          </div>
                        </div>
                      </div>
                      <div className="text-right num shrink-0">
                        <div className="text-sm-ui font-semibold text-[#4DA6FF]">
                          {pair.overallWr !== null ? `${pair.overallWr}%` : 'N/A'}
                        </div>
                        <div className="text-table text-[#F06868]">
                          HQ+ {pair.hqWr !== null ? `${pair.hqWr}%` : 'N/A'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-3">
                <h2 className="font-display text-heading font-semibold text-[#F1F4F9]">
                  Top 5 augments
                </h2>
                <div className="rounded-lg border border-white/[0.08] bg-[#11161F] divide-y divide-white/[0.06]">
                  {hero.topAugments.map((aug, idx) => (
                    <AugmentTooltip
                      key={idx}
                      heroId={hero.id}
                      source={aug.source}
                      name={aug.name}
                      className="block w-full"
                    >
                      <div
                        tabIndex={0}
                        className="flex items-center justify-between gap-3 p-3.5 hover:bg-white/[0.02] cursor-help focus:outline-none transition-[background-color] duration-150"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={aug.icon}
                            alt={aug.name}
                            className="h-10 w-10 rounded border border-white/10 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="text-sm-ui font-semibold text-[#F1F4F9] truncate">
                              {aug.name}
                            </div>
                            <div className="text-table text-[#94A3B8] truncate">
                              {aug.source}
                            </div>
                          </div>
                        </div>
                        <div className="text-right num shrink-0">
                          <div className="text-sm-ui font-semibold text-[#4DA6FF]">
                            {aug.overallWr !== null ? `${aug.overallWr}%` : 'N/A'}
                          </div>
                          <div className="text-table text-[#94A3B8]">
                            HQ+ {aug.hqWr !== null ? `${aug.hqWr}%` : 'N/A'}
                            {aug.pickRate !== null ? ` · ${aug.pickRate}% pick` : ''}
                          </div>
                        </div>
                      </div>
                    </AugmentTooltip>
                  ))}
                </div>
              </section>
            </div>
          </div>
        )}

        {/* SUB-TAB 3: STAGE STATS & SURVIVAL CURVE */}
        {subTab === 'stats' && (
          <div className="space-y-8">
            <section className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-heading font-semibold text-[#F1F4F9]">
                  Survival curve across all 14 stages
                </h2>
                <div className="flex items-center gap-5 text-sm-ui text-[#94A3B8]">
                  <span className="inline-flex items-center gap-2 text-[#F1F4F9]">
                    <span className="h-0.5 w-4 border-t-2 border-dashed border-[#F1F4F9]" />
                    All runs
                  </span>
                  <span className="inline-flex items-center gap-2 text-[#F1F4F9]">
                    <span className="h-0.5 w-4 bg-[#F06868]" />
                    Harlequin+
                  </span>
                </div>
              </div>

              <div className="rounded-lg border border-white/[0.08] bg-[#11161F] p-4">
                <svg
                  viewBox={`0 0 ${svgW} ${svgH}`}
                  className="w-full h-auto"
                  role="img"
                  aria-label={`${hero.name} survival curve across all 14 stages`}
                >
                  {[0, 25, 50, 75, 100].map((pct) => (
                    <g key={pct}>
                      <line
                        x1={pL}
                        y1={pctY(pct)}
                        x2={svgW - pR}
                        y2={pctY(pct)}
                        stroke="rgba(255,255,255,0.07)"
                        strokeDasharray="3 3"
                      />
                      <text x={pL - 8} y={pctY(pct) + 4} textAnchor="end" fill="#94A3B8" fontSize="11">
                        {pct}%
                      </text>
                    </g>
                  ))}

                  <path
                    d={buildSvgPath(hero.survivalAll)}
                    fill="none"
                    stroke="#F1F4F9"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                  />
                  <path
                    d={buildSvgPath(hero.survivalHq)}
                    fill="none"
                    stroke="#F06868"
                    strokeWidth="2.5"
                  />

                  {STAGES_LIST.map((st, i) => {
                    const aVal = hero.survivalAll[i];
                    const hVal = hero.survivalHq[i];
                    const isHov = hoveredStage === i;
                    return (
                      <g
                        key={st}
                        onMouseEnter={() => setHoveredStage(i)}
                        onMouseLeave={() => setHoveredStage(null)}
                        className="cursor-pointer"
                      >
                        {isHov && (
                          <line
                            x1={stageX(i)}
                            y1={pT}
                            x2={stageX(i)}
                            y2={svgH - pB}
                            stroke="rgba(229,169,60,0.4)"
                            strokeWidth="1.5"
                          />
                        )}
                        {aVal !== null && (
                          <circle
                            cx={stageX(i)}
                            cy={pctY(aVal)}
                            r={isHov ? 5 : 3.5}
                            fill="#F1F4F9"
                          />
                        )}
                        {hVal !== null && (
                          <circle
                            cx={stageX(i)}
                            cy={pctY(hVal)}
                            r={isHov ? 5 : 3.5}
                            fill="#F06868"
                          />
                        )}
                        <text
                          x={stageX(i)}
                          y={svgH - 10}
                          textAnchor="middle"
                          fill={isHov ? '#E5A93C' : '#94A3B8'}
                          fontSize="11"
                          fontWeight={isHov ? 600 : 400}
                        >
                          {st}
                        </text>
                        {/* Wider invisible hover strip */}
                        <rect
                          x={stageX(i) - 24}
                          y={pT}
                          width={48}
                          height={plotH}
                          fill="transparent"
                        />
                      </g>
                    );
                  })}
                </svg>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm-ui text-[#94A3B8] border-t border-white/[0.06] pt-2.5 num">
                  {hoveredStage !== null ? (
                    <span className="text-[#F1F4F9]">
                      <strong className="text-[#E5A93C]">{STAGES_LIST[hoveredStage]}</strong>: All runs{' '}
                      <strong>{hero.survivalAll[hoveredStage] ?? 'N/A'}%</strong> · Harlequin+{' '}
                      <strong className="text-[#F06868]">{hero.survivalHq[hoveredStage] ?? 'N/A'}%</strong>
                    </span>
                  ) : (
                    <span>Hover any stage point to inspect exact survival percentages.</span>
                  )}
                  <span>
                    Encore survival: {hero.survivalAll[12] ?? 'N/A'}% all runs / {hero.survivalHq[12] ?? 'N/A'}% Harlequin+
                  </span>
                </div>
              </div>
            </section>

            {/* 14-Stage Benchmark Table */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-heading font-semibold text-[#F1F4F9]">
                  Per-round benchmark table
                </h2>
                <label className="inline-flex items-center gap-2 text-sm-ui text-[#94A3B8] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={compactTable}
                    onChange={(e) => setCompactTable(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#E5A93C]"
                  />
                  Compact averages only
                </label>
              </div>

              <div className="overflow-x-auto thin-scroll rounded-lg border border-white/[0.08] bg-[#11161F]">
                <table className="w-full min-w-[1040px] border-collapse">
                  <thead>
                    <tr className="border-b border-white/[0.08] bg-[#0D1118] text-table font-semibold text-[#94A3B8]">
                      <th className="sticky left-0 z-10 bg-[#0D1118] py-2.5 pl-4 pr-3 text-left w-32 border-r border-white/[0.06]">
                        Metric
                      </th>
                      {STAGES_LIST.map((st) => (
                        <th key={st} className="px-2 py-2.5 text-center num">
                          {st}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06] num">
                    {ROUND_METRICS.map(({ key, label }) => (
                      <tr key={key} className="hover:bg-white/[0.02]">
                        <td className="sticky left-0 z-10 bg-[#11161F] py-2.5 pl-4 pr-3 text-sm-ui font-semibold text-[#F1F4F9] border-r border-white/[0.06]">
                          {label}
                        </td>
                        {STAGES_LIST.map((st, ci) => {
                          const cell = hero.roundStats[key]?.[ci];
                          return (
                            <td key={st} className="px-2 py-2 text-center align-top">
                              <div className="text-table font-semibold text-[#F1F4F9]">
                                {cell?.avg || '-'}
                              </div>
                              {!compactTable && cell?.iqr && (
                                <div className="text-table text-[#94A3B8] leading-tight mt-0.5">
                                  {cell.iqr}
                                </div>
                              )}
                              {!compactTable && cell?.hq && (
                                <div className="text-table text-[#F06868] leading-tight mt-0.5">
                                  {cell.hq}
                                </div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-table text-[#94A3B8]">
                Each cell displays: Average (top), 25th to 75th percentile range (middle), and Harlequin+ average / median (red bottom).
              </p>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
