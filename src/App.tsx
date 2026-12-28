import { useEffect, useMemo, useRef, useState } from 'react';
import heroesRaw from './data/heroesData.json';
import type { ActiveTab, HeroData } from './types';
import { HeroesView } from './components/HeroesView';
import { PlayingNowView } from './components/PlayingNowView';
import { BlessingPlannerView } from './components/BlessingPlannerView';
import { AntiqueTrackerView } from './components/AntiqueTrackerView';
import { MetaGuideView } from './components/MetaGuideView';
import { Search } from 'lucide-react';

const HEROES = heroesRaw as HeroData[];
const STORAGE_KEY = 'midway_antiques_owned_v1';

const NAV_TABS: { id: ActiveTab; label: string }[] = [
  { id: 'heroes', label: 'Heroes' },
  { id: 'playing', label: 'Playing now' },
  { id: 'blessings', label: 'Blessings' },
  { id: 'antiques', label: 'Antiques' },
  { id: 'meta', label: 'Meta & math' },
];

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('heroes');
  const [selectedHeroId, setSelectedHeroId] = useState<string>('legion_commander');
  const [quickQuery, setQuickQuery] = useState('');
  const [quickOpen, setQuickOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const [ownedAntiques, setOwnedAntiques] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return new Set(parsed);
      }
    } catch {
      // ignore storage errors
    }
    return new Set<string>();
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(ownedAntiques)));
    } catch {
      // ignore storage errors
    }
  }, [ownedAntiques]);

  // Global "/" shortcut focuses quick hero jump
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setQuickOpen(false);
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const quickMatches = useMemo(() => {
    const q = quickQuery.trim().toLowerCase();
    if (!q) return HEROES.slice(0, 8);
    return HEROES.filter((h) => h.name.toLowerCase().includes(q)).slice(0, 8);
  }, [quickQuery]);

  const handleToggleAntique = (id: string) => {
    setOwnedAntiques((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleReplaceOwned = (ids: string[]) => {
    setOwnedAntiques(new Set(ids));
  };

  const handleSelectHeroGlobal = (id: string, switchToHeroes = true) => {
    setSelectedHeroId(id);
    if (switchToHeroes && activeTab !== 'playing') {
      setActiveTab('heroes');
    }
    setQuickQuery('');
    setQuickOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#090C11] text-[#F1F4F9]">
      {/* Compact Single-Line Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#090C11]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 h-14">
          {/* Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('heroes')}
            className="flex items-center gap-2.5 text-left shrink-0 focus:outline-none"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <polygon
                points="12,2 21,7.2 21,16.8 12,22 3,16.8 3,7.2"
                stroke="#E5A93C"
                strokeWidth="1.75"
                fill="rgba(229,169,60,0.14)"
              />
              <polygon points="12,6.5 16.5,12 12,17.5 7.5,12" fill="#E5A93C" />
            </svg>
            <span className="font-display text-[1.125rem] font-bold tracking-tight text-[#F1F4F9]">
              Midway Companion
            </span>
          </button>

          {/* Desktop Navigation Segmented Tabs */}
          <nav
            className="hidden md:flex items-center rounded-md bg-[#11161F] p-0.5 border border-white/[0.08]"
            aria-label="Primary sections"
          >
            {NAV_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-1.5 text-sm-ui rounded transition-[color,background-color] duration-150 whitespace-nowrap ${
                    active
                      ? 'bg-[#E5A93C] text-[#090C11] font-semibold'
                      : 'text-[#94A3B8] hover:text-[#F1F4F9]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Quick Hero Jump (/) */}
          <div className="relative shrink-0">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
            <input
              ref={searchInputRef}
              type="text"
              value={quickQuery}
              onFocus={() => setQuickOpen(true)}
              onBlur={() => setTimeout(() => setQuickOpen(false), 160)}
              onChange={(e) => {
                setQuickQuery(e.target.value);
                setQuickOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && quickMatches[0]) {
                  handleSelectHeroGlobal(quickMatches[0].id);
                  searchInputRef.current?.blur();
                }
              }}
              placeholder="Jump hero ( / )"
              aria-label="Quick jump to hero"
              className="w-36 sm:w-48 rounded-md bg-[#11161F] border border-white/[0.1] pl-8 pr-3 py-1.5 text-sm-ui text-[#F1F4F9] placeholder-[#94A3B8] focus:border-[#E5A93C] focus:outline-none"
            />
            {quickOpen && (
              <div className="absolute right-0 mt-1.5 w-64 rounded-lg border border-white/[0.12] bg-[#11161F] shadow-2xl overflow-hidden z-50">
                {quickMatches.length === 0 ? (
                  <div className="px-3 py-2.5 text-sm-ui text-[#94A3B8]">No matching hero</div>
                ) : (
                  quickMatches.map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelectHeroGlobal(h.id);
                      }}
                      className="flex w-full items-center gap-2.5 px-3 py-2 text-left hover:bg-[#171E2A] transition-[background-color] duration-100"
                    >
                      <img
                        src={h.portrait}
                        alt={h.name}
                        className="h-7 w-12 rounded-sm object-cover shrink-0"
                      />
                      <span className="text-sm-ui font-medium text-[#F1F4F9] truncate flex-1">
                        {h.name}
                      </span>
                      <span className="num text-table text-[#94A3B8]">{h.winRate}%</span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Mobile Navigation Strip */}
        <nav
          className="flex md:hidden items-center gap-1 overflow-x-auto thin-scroll border-t border-white/[0.06] px-4 py-1.5"
          aria-label="Mobile sections"
        >
          {NAV_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 px-3 py-1 text-sm-ui rounded transition-[color,background-color] duration-150 ${
                  active
                    ? 'bg-[#E5A93C] text-[#090C11] font-semibold'
                    : 'text-[#94A3B8] hover:text-[#F1F4F9]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Live Workspace Main Container */}
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 sm:px-6 py-6">
        {activeTab === 'heroes' && (
          <HeroesView
            heroes={HEROES}
            selectedHeroId={selectedHeroId}
            onSelectHero={setSelectedHeroId}
            ownedAntiques={ownedAntiques}
            onToggleAntique={handleToggleAntique}
            onLaunchPlayingNow={() => setActiveTab('playing')}
          />
        )}

        {activeTab === 'playing' && (
          <PlayingNowView
            heroes={HEROES}
            selectedHeroId={selectedHeroId}
            onSelectHero={setSelectedHeroId}
            ownedAntiques={ownedAntiques}
            onToggleAntique={handleToggleAntique}
            onOpenFullSheet={() => setActiveTab('heroes')}
          />
        )}

        {activeTab === 'blessings' && <BlessingPlannerView />}

        {activeTab === 'antiques' && (
          <AntiqueTrackerView
            heroes={HEROES}
            ownedAntiques={ownedAntiques}
            onToggleAntique={handleToggleAntique}
            onReplaceOwned={handleReplaceOwned}
            onOpenHero={(id) => {
              setSelectedHeroId(id);
              setActiveTab('heroes');
            }}
          />
        )}

        {activeTab === 'meta' && <MetaGuideView />}
      </main>

      {/* Clean Attribution Footer */}
      <footer className="border-t border-white/[0.08] bg-[#0B0F16] py-5">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-4 sm:px-6 sm:flex-row sm:items-center sm:justify-between text-sm-ui text-[#94A3B8]">
          <div>
            Win-rate analytics from thewondercow's Midway of Madness study (859M datapoints, 197,473 games). Hero stats, abilities, items, and tooltips sourced from Dota 2 Liquipedia and Patch 7.42a game data.
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <a
              href="https://liquipedia.net/dota2/Dark_Carnival/Midway_of_Madness"
              target="_blank"
              rel="noreferrer"
              className="text-[#4DA6FF] hover:underline"
            >
              Dota 2 Liquipedia
            </a>
            <a
              href="https://www.youtube.com/watch?v=VjzXnWd2TuE"
              target="_blank"
              rel="noreferrer"
              className="text-[#E5A93C] hover:underline"
            >
              Original YouTube analysis
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
