import { useState } from 'react';
import {
  BOSS_HP_PER_INSANITY,
  DEATH_VALUE_DATA,
  DIFFICULTY_SCALING,
  LEGENDARY_COMPARISON,
  REROLL_STAGE_BASE,
  SHOP_RNG_MULTIPLIERS,
  SPARE_LIVES_SURVIVAL,
} from '../data/strategyData';
import { RichTooltip } from './RichTooltip';
import { BossTooltip } from './Tooltips';

export function MetaGuideView() {
  const [simRerollsS1, setSimRerollsS1] = useState(0);
  const [simRerollsS2, setSimRerollsS2] = useState(1);
  const [simRerollsS3, setSimRerollsS3] = useState(2);
  const [deathDiff, setDeathDiff] = useState<'harlequin' | 'insanity'>('harlequin');

  // Reroll simulator: Stage base (50 / 125 / 200) + permanent per-reroll escalation (+25g/reroll approx model)
  const calcRerollTotals = () => {
    let totalCount = 0;
    let totalGold = 0;
    const stages = [
      { label: 'Stage 1', base: 50, n: simRerollsS1 },
      { label: 'Stage 2', base: 125, n: simRerollsS2 },
      { label: 'Stage 3', base: 200, n: simRerollsS3 },
    ];
    const breakdown = stages.map((st) => {
      let stageGold = 0;
      for (let i = 0; i < st.n; i++) {
        const price = st.base + totalCount * 25;
        stageGold += price;
        totalGold += price;
        totalCount += 1;
      }
      return { ...st, stageGold };
    });
    const nextS3Price = 200 + totalCount * 25;
    return { breakdown, totalGold, totalCount, nextS3Price };
  };

  const sim = calcRerollTotals();

  // Spare Lives SVG chart geometry
  const chartW = 540;
  const chartH = 220;
  const padL = 42;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const toX = (lives: number) => padL + (lives / 6) * plotW;
  const toY = (pct: number) => padT + ((100 - pct) / 100) * plotH;

  const bossPath = SPARE_LIVES_SURVIVAL.map(
    (d, i) => `${i === 0 ? 'M' : 'L'} ${toX(d.lives).toFixed(1)} ${toY(d.boss12Pct).toFixed(1)}`
  ).join(' ');
  const encorePath = SPARE_LIVES_SURVIVAL.map(
    (d, i) => `${i === 0 ? 'M' : 'L'} ${toX(d.lives).toFixed(1)} ${toY(d.encorePct).toFixed(1)}`
  ).join(' ');

  return (
    <div className="space-y-12">
      <div className="max-w-3xl space-y-2 border-b border-white/[0.08] pb-6">
        <h1 className="font-display text-[1.75rem] font-bold tracking-tight text-[#F1F4F9]">
          Meta rules, hidden math, and mythbusting
        </h1>
        <p className="text-body text-[#94A3B8]">
          Every mechanical rule uncovered from 859 million game-end datapoints and 197,473 parsed runs. Use these thresholds to avoid reroll traps, luck myths, and fatal boss fights.
        </p>
      </div>

      {/* 1. Difficulty Scaling & Boss HP */}
      <section className="space-y-5">
        <div className="space-y-1.5">
          <h2 className="font-display text-heading font-semibold text-[#F1F4F9]">
            Difficulty scaling and why Puppet King looks easier than Harlequin
          </h2>
          <p className="text-body text-[#94A3B8] max-w-3xl">
            Raw win rates climb from Harlequin (21.7%) to Puppet King (25.6%) purely because Puppet King lobbies average 34 blessing points and Legend 5 MMR versus 25 points and Legend 3 on Harlequin. Controlled for draft, MMR, and upgrades, Insanity is 28.3 win-rate points harder than Harlequin.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 overflow-x-auto thin-scroll rounded-lg border border-white/[0.08] bg-[#11161F]">
            <table className="w-full min-w-[640px] border-collapse">
              <thead>
                <tr className="border-b border-white/[0.08] bg-[#0D1118] text-left text-table font-semibold text-[#94A3B8]">
                  <th className="py-2.5 pl-4 pr-2">Difficulty</th>
                  <th className="px-2 py-2.5 text-right">Enemy HP</th>
                  <th className="px-2 py-2.5 text-right">Enemy dmg</th>
                  <th className="px-2 py-2.5 text-right">Eldritch/run</th>
                  <th className="px-2 py-2.5 text-right">Shop Eldritch</th>
                  <th className="px-2 py-2.5 text-right">Raw WR</th>
                  <th className="py-2.5 pl-2 pr-4 text-right">Avg pts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] num text-sm-ui">
                {DIFFICULTY_SCALING.map((row) => (
                  <tr key={row.tier} className="hover:bg-white/[0.02]">
                    <td className="py-2.5 pl-4 pr-2 font-medium text-[#F1F4F9]">
                      <RichTooltip
                        maxWidth={320}
                        content={
                          <div className="space-y-1 w-[290px] max-w-full">
                            <div className="font-display text-body font-bold text-[#E5A93C]">
                              {row.tier}
                            </div>
                            <p className="text-table text-[#CBD5E1] leading-snug">{row.tooltip}</p>
                            <div className="text-table text-[#94A3B8] pt-1 border-t border-white/[0.06]">
                              Typical lobby rank: <span className="text-[#F1F4F9]">{row.avgRank}</span>
                            </div>
                          </div>
                        }
                      >
                        <span tabIndex={0} className="cursor-help underline decoration-white/25 underline-offset-4 hover:text-[#E5A93C] hover:decoration-[#E5A93C] focus:outline-none transition-[color] duration-150">
                          {row.tier}
                        </span>
                      </RichTooltip>
                    </td>
                    <td className="px-2 py-2.5 text-right text-[#F06868]">+{row.hpBonusPct}%</td>
                    <td className="px-2 py-2.5 text-right text-[#E5A93C]">+{row.dmgBonusPct}%</td>
                    <td className="px-2 py-2.5 text-right text-[#F1F4F9]">{row.eldritchPerRun.toFixed(1)}</td>
                    <td className="px-2 py-2.5 text-right text-[#94A3B8]">
                      {row.eldritchShopPct > 0 ? `${row.eldritchShopPct.toFixed(1)}%` : '0%'}
                    </td>
                    <td className="px-2 py-2.5 text-right text-[#4DA6FF]">
                      {row.rawWr !== null ? `${row.rawWr.toFixed(1)}%` : 'N/A'}
                    </td>
                    <td className="py-2.5 pl-2 pr-4 text-right text-[#94A3B8]">
                      {row.avgUpgradePts !== null ? row.avgUpgradePts.toFixed(1) : 'N/A'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="lg:col-span-4 rounded-lg border border-white/[0.08] bg-[#11161F] p-5 space-y-4">
            <div>
              <h3 className="font-display text-body font-semibold text-[#F1F4F9]">
                Boss HP gained per Insanity tier
              </h3>
              <p className="text-sm-ui text-[#94A3B8] mt-1">
                Post-Dec 17 scaling (+6% base HP per tier). Sven Automaton would need Insanity 32 to match Clown Puppet King HP.
              </p>
            </div>
            <div className="space-y-3">
              {BOSS_HP_PER_INSANITY.map((item) => {
                const pct = Math.round((item.hpGain / 3470) * 100);
                return (
                  <BossTooltip key={item.boss} bossName={item.boss} hpGain={item.hpGain}>
                    <div tabIndex={0} className="space-y-1 cursor-help focus:outline-none group">
                      <div className="flex items-center justify-between text-sm-ui">
                        <span className="text-[#F1F4F9] group-hover:text-[#E5A93C] transition-[color] duration-150">
                          {item.boss.replace(' Automaton', '')}
                        </span>
                        <span className="num font-semibold text-[#F06868]">
                          +{item.hpGain.toLocaleString()} HP
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#090C11] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#F06868]/80"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </BossTooltip>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Luck, Fortune, Eldritch & Shop RNG */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-2 border-t border-white/[0.08] pt-10">
        <div className="space-y-4">
          <h2 className="font-display text-heading font-semibold text-[#F1F4F9]">
            Hidden luck math and legendary odds
          </h2>
          <p className="text-body text-[#94A3B8]">
            Hidden luck shifts Common augments to Uncommon and Rare by +1% relative per point of luck, with zero impact on Legendary drops. Legendary pity rises by +0.2% per non-legendary augment you view, which is why pinning slots actively lowers your legendary rate.
          </p>

          <div className="rounded-lg border border-white/[0.08] bg-[#11161F] p-5 space-y-4">
            <h3 className="text-body font-semibold text-[#F1F4F9]">
              Average legendaries seen per run
            </h3>
            <div className="space-y-4">
              {LEGENDARY_COMPARISON.map((row) => (
                <div key={row.build} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm-ui">
                    <span className="font-medium text-[#F1F4F9]">{row.build}</span>
                    <span className="num font-semibold text-[#E5A93C]">{row.perRun.toFixed(2)} / run</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#090C11] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        row.build.startsWith('Shop')
                          ? 'bg-[#4DA6FF]'
                          : row.build.startsWith('Fortune 8')
                            ? 'bg-[#F06868]'
                            : 'bg-[#E5A93C]'
                      }`}
                      style={{ width: `${(row.perRun / 4) * 100}%` }}
                    />
                  </div>
                  <p className="text-sm-ui text-[#94A3B8]">{row.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="font-display text-heading font-semibold text-[#F1F4F9]">
            Shop RNG weighting and Eldritch items
          </h2>
          <p className="text-body text-[#94A3B8]">
            Buying an item with a positive bonus plus an Eldritch debuff has a minus 0.01 win-rate effect (statistically zero, so always buy it if the item fits). Full-Eldritch recipes cost under 1% win rate and are easy to dodge by holding clean recipe components.
          </p>

          <div className="rounded-lg border border-white/[0.08] bg-[#11161F] p-5 space-y-4">
            <h3 className="text-body font-semibold text-[#F1F4F9]">
              Relative shop offer probability multiplier
            </h3>
            <div className="space-y-4">
              {SHOP_RNG_MULTIPLIERS.map((row) => (
                <div key={row.state} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm-ui">
                    <span className="font-medium text-[#F1F4F9]">{row.state}</span>
                    <span className="num font-semibold text-[#4DA6FF]">{row.multiplier.toFixed(1)}x</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#090C11] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#4DA6FF]"
                      style={{ width: `${(row.multiplier / 4.5) * 100}%` }}
                    />
                  </div>
                  <p className="text-sm-ui text-[#94A3B8]">{row.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Death Value & Spare Lives Survival */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-2 border-t border-white/[0.08] pt-10">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-heading font-semibold text-[#F1F4F9]">
              When is a death worth the objective?
            </h2>
            <div className="inline-flex rounded-md bg-[#11161F] p-0.5 border border-white/[0.08]" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={deathDiff === 'harlequin'}
                onClick={() => setDeathDiff('harlequin')}
                className={`px-3 py-1 text-sm-ui rounded transition-[color,background-color] duration-150 ${
                  deathDiff === 'harlequin'
                    ? 'bg-[#E5A93C] text-[#090C11] font-semibold'
                    : 'text-[#94A3B8] hover:text-[#F1F4F9]'
                }`}
              >
                Harlequin / PK
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={deathDiff === 'insanity'}
                onClick={() => setDeathDiff('insanity')}
                className={`px-3 py-1 text-sm-ui rounded transition-[color,background-color] duration-150 ${
                  deathDiff === 'insanity'
                    ? 'bg-[#E5A93C] text-[#090C11] font-semibold'
                    : 'text-[#94A3B8] hover:text-[#F1F4F9]'
                }`}
              >
                Insanity
              </button>
            </div>
          </div>
          <p className="text-body text-[#94A3B8]">
            Measured in death-equivalents (values above 1.0x gain win rate even if one teammate dies securing the objective). Never die upgrading a 1-star encounter to 2 stars.
          </p>

          <div className="rounded-lg border border-white/[0.08] bg-[#11161F] p-5 space-y-3.5">
            {DEATH_VALUE_DATA.map((row) => {
              const val = deathDiff === 'harlequin' ? row.harlequinPk : row.insanity;
              const verdict = deathDiff === 'harlequin' ? row.hqVerdict : row.insVerdict;
              const isGood = val >= 1.15;
              const isBad = val < 0.95;
              return (
                <div key={row.objective} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-sm-ui">
                    <span className="font-medium text-[#F1F4F9]">{row.objective}</span>
                    <span className="num">
                      <span className={`font-semibold ${isGood ? 'text-[#4DA6FF]' : isBad ? 'text-[#F06868]' : 'text-[#E5A93C]'}`}>
                        {val.toFixed(2)}x
                      </span>{' '}
                      <span className="text-[#94A3B8]">({verdict})</span>
                    </span>
                  </div>
                  <div className="relative h-2 rounded-full bg-[#090C11]">
                    {/* Break-even 1.0x marker at 45.5% of max 2.2x */}
                    <div
                      className="absolute top-[-3px] bottom-[-3px] w-px bg-white/40 z-10"
                      style={{ left: `${(1 / 2.2) * 100}%` }}
                      title="1.0x break-even line"
                    />
                    <div
                      className={`h-full rounded-full transition-[width] duration-200 ${
                        isGood ? 'bg-[#4DA6FF]' : isBad ? 'bg-[#F06868]' : 'bg-[#E5A93C]'
                      }`}
                      style={{ width: `${Math.min(100, (val / 2.2) * 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
            <div className="pt-1 text-table text-[#94A3B8]">
              Vertical line marks 1.00x break-even (1 player death).
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="font-display text-heading font-semibold text-[#F1F4F9]">
            Spare team lives needed to survive bosses
          </h2>
          <p className="text-body text-[#94A3B8]">
            Enter Boss 1 and Boss 2 with at least 3 spare team lives (86% survival rate). Enter the Encore with at least 5 spare team lives: teams arriving with fewer than 5 spare lives lose over 90% of the time.
          </p>

          <div className="rounded-lg border border-white/[0.08] bg-[#11161F] p-5">
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="w-full h-auto"
              role="img"
              aria-label="Spare team lives versus survival rate for Boss 1 and 2 compared to Encore"
            >
              {[0, 25, 50, 75, 100].map((pct) => (
                <g key={pct}>
                  <line
                    x1={padL}
                    y1={toY(pct)}
                    x2={chartW - padR}
                    y2={toY(pct)}
                    stroke="rgba(255,255,255,0.07)"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={padL - 8}
                    y={toY(pct) + 4}
                    textAnchor="end"
                    fill="#94A3B8"
                    fontSize="11"
                  >
                    {pct}%
                  </text>
                </g>
              ))}

              {SPARE_LIVES_SURVIVAL.map((d) => (
                <text
                  key={d.lives}
                  x={toX(d.lives)}
                  y={chartH - 10}
                  textAnchor="middle"
                  fill="#94A3B8"
                  fontSize="11"
                >
                  {d.lives}
                </text>
              ))}

              <path d={bossPath} fill="none" stroke="#4DA6FF" strokeWidth="2.5" />
              <path d={encorePath} fill="none" stroke="#F06868" strokeWidth="2.5" />

              {SPARE_LIVES_SURVIVAL.map((d) => (
                <g key={d.lives}>
                  <circle cx={toX(d.lives)} cy={toY(d.boss12Pct)} r="4" fill="#4DA6FF" />
                  <circle cx={toX(d.lives)} cy={toY(d.encorePct)} r="4" fill="#F06868" />
                </g>
              ))}
            </svg>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm-ui text-[#94A3B8]">
              <div className="flex items-center gap-5">
                <span className="inline-flex items-center gap-2 text-[#F1F4F9]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#4DA6FF]" />
                  Boss 1 and Boss 2 clear %
                </span>
                <span className="inline-flex items-center gap-2 text-[#F1F4F9]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#F06868]" />
                  Encore clear %
                </span>
              </div>
              <span>X-axis: spare team lives entering fight</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Interactive Reroll Cost & Timing Simulator */}
      <section className="space-y-5 border-t border-white/[0.08] pt-10">
        <div className="space-y-1.5">
          <h2 className="font-display text-heading font-semibold text-[#F1F4F9]">
            Reroll cost escalation and best timing windows
          </h2>
          <p className="text-body text-[#94A3B8] max-w-3xl">
            Every reroll permanently escalates future reroll costs on top of the stage base price (50g in Stage 1, 125g in Stage 2, 200g in Stage 3). Avoid Stage 1 rerolls and spend them in Act 3 of Stage 2 or Stage 3 right before boss spikes.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {REROLL_STAGE_BASE.map((st, idx) => {
              const count = idx === 0 ? simRerollsS1 : idx === 1 ? simRerollsS2 : simRerollsS3;
              const setter = idx === 0 ? setSimRerollsS1 : idx === 1 ? setSimRerollsS2 : setSimRerollsS3;
              return (
                <div key={st.stage} className="rounded-lg border border-white/[0.08] bg-[#11161F] p-4 space-y-3 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="text-body font-semibold text-[#F1F4F9]">{st.stage.split(' (')[0]}</div>
                    <div className="num text-sm-ui text-[#E5A93C] font-semibold">Base {st.baseGold}g</div>
                    <p className="text-sm-ui text-[#94A3B8]">{st.advice}</p>
                  </div>
                  <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between">
                    <span className="text-sm-ui text-[#94A3B8]">Rerolls</span>
                    <div className="inline-flex items-center rounded-md bg-[#090C11] border border-white/[0.08]">
                      <button
                        type="button"
                        onClick={() => setter(Math.max(0, count - 1))}
                        aria-label={`Decrease ${st.stage} rerolls`}
                        className="px-2.5 py-1 text-body text-[#94A3B8] hover:text-[#F1F4F9]"
                      >
                        -
                      </button>
                      <span className="num w-7 text-center text-sm-ui font-semibold text-[#F1F4F9]">{count}</span>
                      <button
                        type="button"
                        onClick={() => setter(Math.min(10, count + 1))}
                        aria-label={`Increase ${st.stage} rerolls`}
                        className="px-2.5 py-1 text-body text-[#94A3B8] hover:text-[#F1F4F9]"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-5 rounded-lg border border-white/[0.08] bg-[#11161F] p-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="text-body font-semibold text-[#F1F4F9]">
                Simulated run reroll tax
              </div>
              <div className="grid grid-cols-2 gap-4 pt-1">
                <div>
                  <div className="text-sm-ui text-[#94A3B8]">Total gold spent</div>
                  <div className="font-display num text-[1.75rem] font-bold text-[#E5A93C]">
                    {sim.totalGold.toLocaleString()}g
                  </div>
                </div>
                <div>
                  <div className="text-sm-ui text-[#94A3B8]">Next Stage 3 reroll</div>
                  <div className="font-display num text-[1.75rem] font-bold text-[#F06868]">
                    {sim.nextS3Price}g
                  </div>
                </div>
              </div>
            </div>
            <p className="text-sm-ui text-[#94A3B8] border-t border-white/[0.06] pt-3">
              {simRerollsS1 > 0
                ? `Those ${simRerollsS1} Stage 1 reroll${simRerollsS1 > 1 ? 's' : ''} permanently inflated every Stage 2 and Stage 3 reroll by +${simRerollsS1 * 25}g each.`
                : 'Zero Stage 1 rerolls keeps Stage 3 shop prices clean right before Finale.'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
