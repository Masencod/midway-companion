import { useMemo, useRef, useState } from 'react';
import { ANTIQUES_CATALOG } from '../data/strategyData';
import { formatRecipeLine, getAntiqueItemWiki } from '../data/wiki';
import type { HeroData } from '../types';
import { Check, Download, RotateCcw, Search, Upload } from 'lucide-react';
import { AntiqueTooltip, HeroTooltip } from './Tooltips';

interface AntiqueTrackerViewProps {
  heroes: HeroData[];
  ownedAntiques: Set<string>;
  onToggleAntique: (id: string) => void;
  onReplaceOwned: (ids: string[]) => void;
  onOpenHero: (heroId: string) => void;
}

export function AntiqueTrackerView({
  heroes,
  ownedAntiques,
  onToggleAntique,
  onReplaceOwned,
  onOpenHero,
}: AntiqueTrackerViewProps) {
  const [query, setQuery] = useState('');
  const [hideOwned, setHideOwned] = useState(false);
  const [heroFilter, setHeroFilter] = useState<string>('all');
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const heroMap = useMemo(
    () => Object.fromEntries(heroes.map((h) => [h.id, h])),
    [heroes]
  );

  // Map antiqueId -> list of hero slugs that can directly buy it (Vambrace is component-only)
  const antiqueToHeroes = useMemo(() => {
    const map: Record<string, HeroData[]> = {};
    for (const ant of ANTIQUES_CATALOG) {
      map[ant.id] = [];
    }
    for (const hero of heroes) {
      for (const antId of hero.antiques) {
        if (antId === 'vambrace') continue;
        if (map[antId]) map[antId].push(hero);
      }
    }
    return map;
  }, [heroes]);

  // Rank heroes by remaining unowned directly-buyable antiques
  const recommendedHeroes = useMemo(() => {
    return heroes
      .map((hero) => {
        const direct = hero.antiques.filter((id) => id !== 'vambrace');
        const unowned = direct.filter((id) => !ownedAntiques.has(id));
        return { hero, totalDirect: direct.length, unownedCount: unowned.length, unownedIds: unowned };
      })
      .sort((a, b) => b.unownedCount - a.unownedCount || b.hero.winRate - a.hero.winRate);
  }, [heroes, ownedAntiques]);

  const filteredAntiques = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ANTIQUES_CATALOG.filter((ant) => {
      if (hideOwned && ownedAntiques.has(ant.id)) return false;
      if (heroFilter !== 'all') {
        const h = heroMap[heroFilter];
        if (!h || !h.antiques.includes(ant.id)) return false;
      }
      if (!q) return true;
      if (ant.name.toLowerCase().includes(q)) return true;
      const eligible = antiqueToHeroes[ant.id] ?? [];
      return eligible.some((h) => h.name.toLowerCase().includes(q));
    });
  }, [query, hideOwned, heroFilter, ownedAntiques, heroMap, antiqueToHeroes]);

  const ownedCount = ownedAntiques.size;
  const achTarget = 22;
  const achPct = Math.min(100, Math.round((ownedCount / achTarget) * 100));

  const handleExport = () => {
    const payload = JSON.stringify(
      { version: 1, ownedAntiques: Array.from(ownedAntiques).sort() },
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'midway-antiques-progress.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (file: File) => {
    setImportError(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const list: unknown = Array.isArray(parsed) ? parsed : parsed?.ownedAntiques;
        if (!Array.isArray(list)) {
          setImportError('Invalid JSON format. Expected an array of antique IDs.');
          return;
        }
        const validSet = new Set(ANTIQUES_CATALOG.map((a) => a.id));
        const cleaned = list.filter((x): x is string => typeof x === 'string' && validSet.has(x));
        onReplaceOwned(cleaned);
      } catch {
        setImportError('Could not read JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-8">
      {/* Header + Progress Summary */}
      <div className="flex flex-col gap-6 border-b border-white/[0.08] pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-display text-[1.75rem] font-bold tracking-tight text-[#F1F4F9]">
            Antique collection tracker
          </h1>
          <p className="text-body text-[#94A3B8]">
            Check off the antiques you have purchased across runs. The hero recommender automatically recalculates which hero unlocks the most remaining antiques in a single match (22 of 26 completes the achievement).
          </p>
        </div>

        <div className="min-w-[260px] rounded-lg bg-[#11161F] border border-white/[0.08] px-5 py-4 space-y-2.5">
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-sm-ui text-[#94A3B8]">Collection progress</span>
            <span className="font-display num text-heading font-bold text-[#E5A93C]">
              {ownedCount} / 26
            </span>
          </div>
          <div className="h-2 rounded-full bg-[#090C11] overflow-hidden">
            <div
              className={`h-full rounded-full transition-[width] duration-200 ${
                ownedCount >= achTarget ? 'bg-[#4DA6FF]' : 'bg-[#E5A93C]'
              }`}
              style={{ width: `${achPct}%` }}
            />
          </div>
          <div className="text-sm-ui text-[#94A3B8] num">
            {ownedCount >= achTarget
              ? '22-antique achievement unlocked.'
              : `${achTarget - ownedCount} more needed for the 22-antique achievement.`}
          </div>
        </div>
      </div>

      {/* Next Best Heroes to Play */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-heading font-semibold text-[#F1F4F9]">
            Best heroes to play next for missing antiques
          </h2>
          <span className="text-sm-ui text-[#94A3B8]">
            Click a hero to filter the recipe list below (excludes component-only Vambrace)
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {recommendedHeroes.slice(0, 6).map(({ hero, unownedCount, totalDirect }) => {
            const isActive = heroFilter === hero.id;
            return (
              <HeroTooltip key={hero.id} heroId={hero.id} className="block w-full">
                <button
                  type="button"
                  onClick={() => setHeroFilter(isActive ? 'all' : hero.id)}
                  className={`group flex w-full flex-col rounded-lg border p-3 text-left transition-[background-color,border-color] duration-150 ${
                    isActive
                      ? 'bg-[#E5A93C]/14 border-[#E5A93C]'
                      : 'bg-[#11161F] border-white/[0.08] hover:border-white/[0.22] hover:bg-[#171E2A]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <img
                      src={hero.portrait}
                      alt={hero.name}
                      className="h-9 w-16 rounded object-cover shrink-0 border border-white/10"
                    />
                    <div className="min-w-0">
                      <div className="font-display num text-heading font-bold text-[#E5A93C] leading-none">
                        {unownedCount}
                      </div>
                      <div className="text-table text-[#94A3B8] mt-0.5">missing</div>
                    </div>
                  </div>
                  <div className="mt-2.5 truncate text-sm-ui font-semibold text-[#F1F4F9]">
                    {hero.name}
                  </div>
                  <div className="text-table text-[#94A3B8] num">
                    {totalDirect} direct · {hero.winRate}% WR
                  </div>
                </button>
              </HeroTooltip>
            );
          })}
        </div>
      </section>

      {/* Toolbar: Search, Hero Filter, Hide Owned, Import/Export */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter antique or hero..."
                aria-label="Filter antiques"
                className="w-56 rounded-md bg-[#11161F] border border-white/[0.1] pl-9 pr-3 py-2 text-sm-ui text-[#F1F4F9] placeholder-[#94A3B8] focus:border-[#E5A93C] focus:outline-none"
              />
            </div>

            <select
              value={heroFilter}
              onChange={(e) => setHeroFilter(e.target.value)}
              aria-label="Filter by hero"
              className="rounded-md bg-[#11161F] border border-white/[0.1] px-3 py-2 text-sm-ui text-[#F1F4F9] focus:border-[#E5A93C] focus:outline-none"
            >
              <option value="all">All 31 heroes</option>
              {recommendedHeroes.map(({ hero, unownedCount }) => (
                <option key={hero.id} value={hero.id}>
                  {hero.name} ({unownedCount} missing)
                </option>
              ))}
            </select>

            <label className="inline-flex items-center gap-2 text-sm-ui text-[#94A3B8] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={hideOwned}
                onChange={(e) => setHideOwned(e.target.checked)}
                className="h-4 w-4 rounded accent-[#E5A93C]"
              />
              Hide owned
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#11161F] border border-white/[0.1] px-3 py-1.5 text-sm-ui text-[#F1F4F9] hover:border-white/[0.25] transition-[border-color] duration-150"
            >
              <Download className="h-3.5 w-3.5 text-[#94A3B8]" />
              Export
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#11161F] border border-white/[0.1] px-3 py-1.5 text-sm-ui text-[#F1F4F9] hover:border-white/[0.25] transition-[border-color] duration-150"
            >
              <Upload className="h-3.5 w-3.5 text-[#94A3B8]" />
              Import
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleImportFile(file);
                e.target.value = '';
              }}
            />
            {ownedCount > 0 && (
              <button
                type="button"
                onClick={() => onReplaceOwned([])}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#11161F] border border-white/[0.1] px-3 py-1.5 text-sm-ui text-[#F06868] hover:border-[#F06868]/50 transition-[border-color] duration-150"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        {importError && (
          <div className="text-sm-ui text-[#F06868]">{importError}</div>
        )}

        {/* Antiques Checklist Table */}
        <div className="overflow-x-auto thin-scroll rounded-lg border border-white/[0.08] bg-[#11161F]">
          <table className="w-full min-w-[740px] border-collapse">
            <thead>
              <tr className="border-b border-white/[0.08] bg-[#0D1118] text-left text-table font-semibold text-[#94A3B8]">
                <th className="py-2.5 pl-4 pr-2 w-12">Own</th>
                <th className="px-2 py-2.5">Antique</th>
                <th className="px-2 py-2.5 text-right">Gold</th>
                <th className="px-2 py-2.5">Official recipe</th>
                <th className="py-2.5 pl-2 pr-4">Eligible heroes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {filteredAntiques.map((ant) => {
                const isOwned = ownedAntiques.has(ant.id);
                const eligible = antiqueToHeroes[ant.id] ?? [];
                return (
                  <tr
                    key={ant.id}
                    className={`transition-[background-color] duration-150 ${
                      isOwned ? 'bg-[#4DA6FF]/[0.04]' : 'hover:bg-white/[0.02]'
                    }`}
                  >
                    <td className="py-2.5 pl-4 pr-2">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={isOwned}
                        aria-label={`Mark ${ant.name} as owned`}
                        onClick={() => onToggleAntique(ant.id)}
                        className={`flex h-6 w-6 items-center justify-center rounded border transition-[background-color,border-color] duration-150 ${
                          isOwned
                            ? 'bg-[#E5A93C] border-[#E5A93C] text-[#090C11]'
                            : 'bg-[#090C11] border-white/20 hover:border-[#E5A93C]'
                        }`}
                      >
                        {isOwned && <Check className="h-4 w-4 stroke-[2.5]" />}
                      </button>
                    </td>
                    <td className="px-2 py-2.5">
                      <AntiqueTooltip
                        antiqueSlug={ant.id}
                        directHeroesCount={ant.directHeroesCount}
                        componentOnly={ant.componentOnly}
                      >
                        <div tabIndex={0} className="flex items-center gap-3 cursor-help focus:outline-none group">
                          <img
                            src={ant.icon}
                            alt={ant.name}
                            className="h-8 w-11 rounded object-cover border border-white/10 group-hover:border-[#E5A93C] shrink-0 transition-[border-color] duration-150"
                          />
                          <div>
                            <div className={`text-body font-semibold transition-[color] duration-150 ${isOwned ? 'text-[#94A3B8] line-through' : 'text-[#F1F4F9] group-hover:text-[#E5A93C]'}`}>
                              {ant.name}
                            </div>
                            <div className="text-table text-[#94A3B8]">
                              {ant.componentOnly
                                ? 'Component craft only (all 31 heroes)'
                                : `${ant.directHeroesCount} of 31 heroes direct`}
                            </div>
                          </div>
                        </div>
                      </AntiqueTooltip>
                    </td>
                    <td className="px-2 py-2.5 text-right num text-sm-ui font-semibold text-[#E5A93C] whitespace-nowrap">
                      {ant.gold.toLocaleString()}g
                    </td>
                    <td className="px-2 py-2.5">
                      {(() => {
                        const iw = getAntiqueItemWiki(ant.id);
                        const recText = iw ? formatRecipeLine(iw) : null;
                        return (
                          <AntiqueTooltip
                            antiqueSlug={ant.id}
                            directHeroesCount={ant.directHeroesCount}
                            componentOnly={ant.componentOnly}
                          >
                            <div className="space-y-1 cursor-help">
                              <img
                                src={ant.recipePill}
                                alt={`${ant.name} recipe`}
                                className="h-8 w-auto rounded border border-white/[0.08]"
                              />
                              {recText && (
                                <div className="text-table text-[#94A3B8] leading-tight max-w-[230px]">
                                  {recText}
                                </div>
                              )}
                            </div>
                          </AntiqueTooltip>
                        );
                      })()}
                    </td>
                    <td className="py-2.5 pl-2 pr-4">
                      {ant.componentOnly ? (
                        <span className="text-sm-ui text-[#94A3B8]">
                          Crafted from components on any hero (never directly rolled in shop)
                        </span>
                      ) : (
                        <div className="flex flex-wrap gap-x-2 gap-y-1 text-table text-[#94A3B8]">
                          {eligible.slice(0, 10).map((h) => (
                            <HeroTooltip key={h.id} heroId={h.id}>
                              <button
                                type="button"
                                onClick={() => onOpenHero(h.id)}
                                className="hover:text-[#E5A93C] transition-[color] duration-150 underline-offset-2 hover:underline"
                              >
                                {h.name}
                              </button>
                            </HeroTooltip>
                          ))}
                          {eligible.length > 10 && (
                            <span className="text-[#94A3B8]/80">
                              +{eligible.length - 10} more
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filteredAntiques.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-body text-[#94A3B8]">
                    No antiques match your current filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
