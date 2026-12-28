import { useMemo, useState } from 'react';
import { ANTIQUES_BY_ID, STAGES_LIST } from '../data/strategyData';
import { getItemWiki } from '../data/wiki';
import type { HeroData, RoundMetricKey } from '../types';
import { ArrowRight, Check, Search } from 'lucide-react';
import {
  AbilityTooltip,
  AntiqueTooltip,
  ItemTooltip,
  NpcTooltip,
  SouvenirTooltip,
} from './Tooltips';
import { SkillOrderGrid } from './SkillOrderGrid';

interface PlayingNowViewProps {
  heroes: HeroData[];
  selectedHeroId: string;
  onSelectHero: (id: string) => void;
  ownedAntiques: Set<string>;
  onToggleAntique: (id: string) => void;
  onOpenFullSheet: () => void;
}

const DIFFICULTY_OPTIONS = [
  { id: 'low', label: 'Clown to Jester' },
  { id: 'hq', label: 'Harlequin / PK' },
  { id: 'insanity', label: 'Insanity 5+' },
] as const;

const METRIC_LABELS: { key: RoundMetricKey; label: string }[] = [
  { key: 'damage', label: 'Total damage' },
  { key: 'physical', label: 'Physical' },
  { key: 'magical', label: 'Magical' },
  { key: 'kills', label: 'Kills' },
  { key: 'damageTaken', label: 'Damage taken' },
  { key: 'deaths', label: 'Deaths' },
  { key: 'goldEarned', label: 'Gold earned' },
];

export function PlayingNowView({
  heroes,
  selectedHeroId,
  onSelectHero,
  ownedAntiques,
  onToggleAntique,
  onOpenFullSheet,
}: PlayingNowViewProps) {
  const [difficulty, setDifficulty] = useState<'low' | 'hq' | 'insanity'>('hq');
  const [stageIdx, setStageIdx] = useState<number>(0);
  const [npcQuery, setNpcQuery] = useState<string>('');

  const hero = useMemo(
    () => heroes.find((h) => h.id === selectedHeroId) ?? heroes[0],
    [heroes, selectedHeroId]
  );

  const stageName = STAGES_LIST[stageIdx];

  const stageCoaching = useMemo(() => {
    if (stageIdx <= 2) {
      return {
        reroll: 'Do not reroll in Stage 1 (50g base permanently inflates Stage 2 and Stage 3 shop costs). Save gold for items or 500g+ life replacements.',
        lives: 'Keep team deaths near zero. Never die upgrading a 1-star wave to 2 stars (0.10x death value).',
      };
    }
    if (stageIdx === 3) {
      return {
        reroll: 'Buy clean recipe components before Boss 1. Hold rerolls for Act 2-3 or Stage 3.',
        lives: 'Enter Boss 1 with at least 3 spare team lives (86% survival). Boss 1 kill is worth 1 death on Harlequin/PK, not worth dying on Insanity.',
      };
    }
    if (stageIdx <= 6) {
      return {
        reroll: stageIdx === 6
          ? 'Act 2-3 is the first good reroll window (125g base) if hunting a key Boss 2 power spike.'
          : 'Hold Stage 2 rerolls until Act 2-3 right before Boss 2.',
        lives: difficulty === 'insanity'
          ? 'On Insanity, only 2-star to 3-star upgrades (1.30x) and Boss 2 (1.18x) justify a death. Skip optional Eldritch enemies unless far ahead.'
          : 'On Harlequin/PK, 2-star to 3-star upgrades and Eldritch enemies are worth ~1 death; NPC missions break even.',
      };
    }
    if (stageIdx === 7) {
      return {
        reroll: 'Avoid pinning slots: every unseen non-legendary augment misses +0.2% legendary pity.',
        lives: 'Enter Boss 2 with 3+ spare team lives. Stage 2 Boss is the highest-value fight (worth 2 deaths on Harlequin/PK, 1 death on Insanity).',
      };
    }
    if (stageIdx <= 10) {
      return {
        reroll: stageIdx === 10
          ? 'Act 3-3 is the single best reroll window in the run (200g base, highest item tiers and peak legendary pity).'
          : 'Save your final rerolls for Act 3-3 before Finale.',
        lives: 'Check spare lives now: if your team is below 5 spare lives, buy lives before Finale/Encore.',
      };
    }
    return {
      reroll: 'Final spend: complete component recipes (holding 2 pieces gives 4.2x shop weight for the missing part).',
      lives: 'Critical threshold: teams entering Encore with fewer than 5 spare team lives lose over 90% of runs.',
    };
  }, [stageIdx, difficulty]);

  const filteredNpcs = useMemo(() => {
    const q = npcQuery.trim().toLowerCase();
    if (!q) return hero.npcStrategy;
    return hero.npcStrategy.filter(
      (npc) =>
        npc.name.toLowerCase().includes(q) ||
        npc.choices.some((c) => c.label.toLowerCase().includes(q))
    );
  }, [hero, npcQuery]);

  const topBuyFirstItems = useMemo(() => {
    return [...hero.itemValues]
      .filter((it) => it.buyFirst !== null)
      .sort((a, b) => (b.buyFirst ?? -99) - (a.buyFirst ?? -99))
      .slice(0, 8);
  }, [hero]);

  const unownedDirectAntiques = useMemo(() => {
    return hero.antiques
      .filter((id) => id !== 'vambrace' && !ownedAntiques.has(id))
      .map((id) => ANTIQUES_BY_ID[id])
      .filter(Boolean);
  }, [hero, ownedAntiques]);

  const survAll = hero.survivalAll[stageIdx];
  const survHq = hero.survivalHq[stageIdx];

  return (
    <div className="space-y-8">
      {/* Live Match Context Bar */}
      <div className="rounded-lg bg-[#11161F] border border-white/[0.08] p-5 space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <img
              src={hero.portrait}
              alt={hero.name}
              className="h-14 w-24 rounded-md object-cover border border-white/15 shrink-0"
            />
            <div>
              <h1 className="font-display text-[1.75rem] font-bold tracking-tight text-[#F1F4F9] leading-tight">
                {hero.name} in-match cockpit
              </h1>
              <div className="text-sm-ui text-[#94A3B8] num mt-1">
                {hero.winRate}% win rate ({hero.deltaSinceDec10 >= 0 ? '+' : ''}
                {hero.deltaSinceDec10.toFixed(1)} since Dec 10) · {hero.totalGames} games
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={hero.id}
              onChange={(e) => onSelectHero(e.target.value)}
              aria-label="Choose active hero"
              className="rounded-md bg-[#090C11] border border-white/[0.14] px-3 py-2 text-sm-ui font-medium text-[#F1F4F9] focus:border-[#E5A93C] focus:outline-none"
            >
              {heroes.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name} ({h.winRate}%)
                </option>
              ))}
            </select>

            <div className="inline-flex max-w-full overflow-x-auto thin-scroll rounded-md bg-[#090C11] p-0.5 border border-white/[0.1]" role="tablist" aria-label="Difficulty tier">
              {DIFFICULTY_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={difficulty === opt.id}
                  onClick={() => setDifficulty(opt.id)}
                  className={`whitespace-nowrap px-2.5 py-1.5 text-sm-ui rounded transition-[color,background-color] duration-150 ${
                    difficulty === opt.id
                      ? 'bg-[#E5A93C] text-[#090C11] font-semibold'
                      : 'text-[#94A3B8] hover:text-[#F1F4F9]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onOpenFullSheet}
              className="inline-flex items-center gap-1.5 text-sm-ui font-medium text-[#4DA6FF] hover:text-[#F1F4F9] transition-[color] duration-150"
            >
              Full hero sheet
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Stage Selector Strip */}
        <div className="border-t border-white/[0.06] pt-4 space-y-2">
          <div className="flex items-center justify-between text-sm-ui">
            <span className="font-medium text-[#94A3B8]">Current stage</span>
            <span className="num text-[#94A3B8]">
              Stage survival: <strong className="text-[#F1F4F9]">{survAll !== null ? `${survAll}%` : 'N/A'}</strong> all runs
              {survHq !== null && (
                <>
                  {' '}· <strong className="text-[#F06868]">{survHq}%</strong> Harlequin+
                </>
              )}
            </span>
          </div>
          <div className="flex gap-1.5 overflow-x-auto thin-scroll pb-1">
            {STAGES_LIST.map((st, idx) => (
              <button
                key={st}
                type="button"
                onClick={() => setStageIdx(idx)}
                className={`num shrink-0 rounded-md px-3 py-1.5 text-sm-ui transition-[color,background-color,border-color] duration-150 border ${
                  stageIdx === idx
                    ? 'bg-[#E5A93C]/20 border-[#E5A93C] text-[#E5A93C] font-semibold'
                    : 'bg-[#090C11] border-white/[0.08] text-[#94A3B8] hover:text-[#F1F4F9] hover:border-white/[0.2]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Primary Two-Column Tactical Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left 7 cols: Skill Build, Top Souvenirs & Augments, Stage Coaching */}
        <div className="lg:col-span-7 space-y-8">
          {/* Skill Build Order */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-heading font-semibold text-[#F1F4F9]">
                Skill leveling order (levels 1 to {hero.skillOrderPrimary.length})
              </h2>
              <span className="text-sm-ui text-[#4DA6FF] num">{hero.skillBuildPrimary.meta}</span>
            </div>
            <div className="rounded-lg bg-[#11161F] border border-white/[0.08] p-4 space-y-4">
              <div>
                <div className="text-sm-ui font-medium text-[#F1F4F9] mb-2">Primary build</div>
                <SkillOrderGrid abilityIds={hero.skillOrderPrimary} />
              </div>
              <div className="border-t border-white/[0.06] pt-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                  <span className="text-sm-ui font-medium text-[#94A3B8]">Secondary build</span>
                  <span className="text-table text-[#94A3B8] num">{hero.skillBuildSecondary.meta}</span>
                </div>
                <SkillOrderGrid abilityIds={hero.skillOrderSecondary} compact />
              </div>
            </div>
          </section>

          {/* Top Starting Souvenirs & Augments to Chase */}
          <section className="space-y-3">
            <h2 className="font-display text-heading font-semibold text-[#F1F4F9]">
              Top starting souvenirs and augments to chase
            </h2>
            <div className="rounded-lg bg-[#11161F] border border-white/[0.08] divide-y divide-white/[0.06]">
              {hero.souvenirs.slice(0, 5).map((s) => (
                <div key={s.rank} className="flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="num text-sm-ui font-semibold text-[#94A3B8] w-4 shrink-0">
                      {s.rank}
                    </span>
                    <SouvenirTooltip name={s.name} className="min-w-0">
                      <div tabIndex={0} className="flex items-center gap-3 min-w-0 cursor-help focus:outline-none group">
                        <img
                          src={s.icon}
                          alt={s.name}
                          className="h-10 w-10 rounded border border-white/10 group-hover:border-[#E5A93C] shrink-0 object-cover transition-[border-color] duration-150"
                        />
                        <div className="min-w-0">
                          <div className="text-body font-semibold text-[#F1F4F9] group-hover:text-[#E5A93C] truncate transition-[color] duration-150">
                            {s.name}
                          </div>
                          <div className="text-table text-[#94A3B8] num">
                            Overall {s.overallWr !== null ? `${s.overallWr}%` : 'N/A'}
                            {s.hqWr !== null && ` · Harlequin+ ${s.hqWr}%`}
                          </div>
                        </div>
                      </div>
                    </SouvenirTooltip>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="flex items-center gap-1">
                      {s.coreItems.slice(0, 3).map((ic, i) => {
                        const cid = s.coreItemIds?.[i];
                        const iw = getItemWiki(cid);
                        return (
                          <ItemTooltip key={i} itemId={cid}>
                            <img
                              src={iw?.icon || ic}
                              alt={iw?.name || 'Core item'}
                              tabIndex={0}
                              className="h-6 w-8 rounded border border-white/10 hover:border-[#E5A93C] object-cover cursor-help focus:outline-none transition-[border-color] duration-150"
                            />
                          </ItemTooltip>
                        );
                      })}
                    </div>
                    {s.augmentChase && (
                      s.augmentChaseKind === 'ability' && s.augmentChaseId ? (
                        <AbilityTooltip abilityId={s.augmentChaseId}>
                          <div tabIndex={0} className="flex items-center gap-1.5 pl-2 border-l border-white/[0.08] max-w-[165px] cursor-help focus:outline-none">
                            {s.augmentChaseIcon && (
                              <img
                                src={s.augmentChaseIcon}
                                alt={s.augmentChase}
                                className="h-7 w-7 rounded border border-white/10 shrink-0"
                              />
                            )}
                            <span className="text-table text-[#E5A93C] hover:underline leading-tight line-clamp-2">
                              {s.augmentChase}
                            </span>
                          </div>
                        </AbilityTooltip>
                      ) : s.augmentChaseKind === 'souvenir' ? (
                        <SouvenirTooltip name={s.augmentChase}>
                          <div tabIndex={0} className="flex items-center gap-1.5 pl-2 border-l border-white/[0.08] max-w-[165px] cursor-help focus:outline-none">
                            {s.augmentChaseIcon && (
                              <img
                                src={s.augmentChaseIcon}
                                alt={s.augmentChase}
                                className="h-7 w-7 rounded border border-white/10 shrink-0"
                              />
                            )}
                            <span className="text-table text-[#E5A93C] hover:underline leading-tight line-clamp-2">
                              {s.augmentChase}
                            </span>
                          </div>
                        </SouvenirTooltip>
                      ) : (
                        <div className="flex items-center gap-1.5 pl-2 border-l border-white/[0.08] max-w-[165px]">
                          {s.augmentChaseIcon && (
                            <img
                              src={s.augmentChaseIcon}
                              alt={s.augmentChase}
                              className="h-7 w-7 rounded border border-white/10 shrink-0"
                            />
                          )}
                          <span className="text-table text-[#E5A93C] leading-tight line-clamp-2">
                            {s.augmentChase}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Top First-Offer Items + Missing Direct Antiques */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <section className="space-y-3">
              <h2 className="font-display text-heading font-semibold text-[#F1F4F9]">
                Highest value first-offer items
              </h2>
              <div className="rounded-lg bg-[#11161F] border border-white/[0.08] p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {topBuyFirstItems.map((it, i) => {
                  const iw = getItemWiki(it.itemId);
                  return (
                    <ItemTooltip key={i} itemId={it.itemId} className="block w-full">
                      <div
                        tabIndex={0}
                        className="flex items-center justify-between gap-2 rounded bg-[#090C11] px-2.5 py-2 border border-white/[0.06] hover:border-[#E5A93C]/55 cursor-help focus:outline-none transition-[border-color] duration-150"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={iw?.icon || it.icon}
                            alt={it.itemName}
                            className="h-6 w-8 rounded object-cover border border-white/10 shrink-0"
                          />
                          <span className="text-table text-[#F1F4F9] truncate">{it.itemName}</span>
                        </div>
                        <span
                          className={`num text-table font-semibold shrink-0 ${
                            (it.buyFirst ?? 0) >= 0 ? 'text-[#4DA6FF]' : 'text-[#F06868]'
                          }`}
                        >
                          {(it.buyFirst ?? 0) >= 0 ? '+' : ''}
                          {it.buyFirst?.toFixed(1)}
                        </span>
                      </div>
                    </ItemTooltip>
                  );
                })}
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-heading font-semibold text-[#F1F4F9]">
                Unowned direct antiques ({unownedDirectAntiques.length})
              </h2>
              <div className="rounded-lg bg-[#11161F] border border-white/[0.08] p-3.5 space-y-2 max-h-[260px] overflow-y-auto thin-scroll">
                {unownedDirectAntiques.length === 0 ? (
                  <p className="text-sm-ui text-[#4DA6FF]">
                    You already own every directly-buyable antique on {hero.name}.
                  </p>
                ) : (
                  unownedDirectAntiques.map((ant) => (
                    <AntiqueTooltip
                      key={ant.id}
                      antiqueSlug={ant.id}
                      directHeroesCount={ant.directHeroesCount}
                      className="block w-full"
                    >
                      <button
                        type="button"
                        onClick={() => onToggleAntique(ant.id)}
                        className="w-full flex items-center justify-between gap-2 rounded bg-[#090C11] px-2.5 py-1.5 border border-white/[0.06] hover:border-[#E5A93C] text-left transition-[border-color] duration-150"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <img src={ant.icon} alt={ant.name} className="h-6 w-8 rounded shrink-0" />
                          <span className="text-sm-ui text-[#F1F4F9] truncate">{ant.name}</span>
                        </div>
                        <span className="num text-table text-[#E5A93C] shrink-0">{ant.gold}g</span>
                      </button>
                    </AntiqueTooltip>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>

        {/* Right 5 cols: Stage Benchmark + Coaching + Instant NPC Lookup */}
        <div className="lg:col-span-5 space-y-8">
          {/* Stage Benchmark & Live Guidance */}
          <section className="rounded-lg bg-[#11161F] border border-white/[0.08] p-5 space-y-4">
            <h2 className="font-display text-heading font-semibold text-[#F1F4F9]">
              Stage {stageName} target pace
            </h2>

            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 border-b border-white/[0.08] pb-4">
              {METRIC_LABELS.map(({ key, label }) => {
                const cell = hero.roundStats[key]?.[stageIdx];
                return (
                  <div key={key} className="flex flex-col">
                    <span className="text-table text-[#94A3B8]">{label}</span>
                    <span className="num text-body font-semibold text-[#F1F4F9]">
                      {cell?.avg || 'N/A'}
                    </span>
                    {cell?.hq && (
                      <span className="num text-table text-[#F06868]">HQ+ {cell.hq}</span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="space-y-3 text-sm-ui text-[#94A3B8]">
              <div>
                <span className="font-semibold text-[#E5A93C]">Shop & rerolls: </span>
                {stageCoaching.reroll}
              </div>
              <div>
                <span className="font-semibold text-[#4DA6FF]">Lives & deaths: </span>
                {stageCoaching.lives}
              </div>
            </div>
          </section>

          {/* Instant NPC Lookup */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-heading font-semibold text-[#F1F4F9]">
                Instant NPC lookup
              </h2>
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
                <input
                  type="text"
                  value={npcQuery}
                  onChange={(e) => setNpcQuery(e.target.value)}
                  placeholder="Type NPC name..."
                  aria-label="Search NPC strategy"
                  className="w-40 rounded-md bg-[#11161F] border border-white/[0.1] pl-8 pr-2.5 py-1 text-sm-ui text-[#F1F4F9] placeholder-[#94A3B8] focus:border-[#E5A93C] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 max-h-[520px] overflow-y-auto thin-scroll pr-1">
              {filteredNpcs.map((npc) => (
                <div
                  key={npc.id}
                  className="rounded-lg bg-[#11161F] border border-white/[0.08] p-3 space-y-2"
                >
                  <NpcTooltip npcId={npc.id} className="block w-full">
                    <div tabIndex={0} className="flex items-center gap-2.5 cursor-help focus:outline-none">
                      <img
                        src={`assets/npcs/${npc.id}.png`}
                        alt={npc.name}
                        className="h-8 w-8 rounded border border-white/10 shrink-0"
                      />
                      <span className="text-sm-ui font-semibold text-[#F1F4F9] hover:text-[#E5A93C] transition-[color] duration-150">
                        {npc.name}
                      </span>
                    </div>
                  </NpcTooltip>
                  <div className="space-y-1">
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
      </div>

      {/* Tiny helper: confirm antique click works smoothly */}
      <span className="sr-only">
        <Check />
      </span>
    </div>
  );
}
