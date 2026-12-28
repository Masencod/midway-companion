import { useMemo, useState } from 'react';
import {
  BLESSING_TRACKS,
  OPTIMAL_BLESSING_ORDER,
  computeOptimalBlessingBuild,
  type BlessingNode,
} from '../data/strategyData';
import { getBlessingWiki } from '../data/wiki';
import { AlertTriangle, Check, Info } from 'lucide-react';
import { BlessingTooltip } from './Tooltips';

const PRESET_POINTS = [3, 9, 18, 25, 34, 46, 60];

export function BlessingPlannerView() {
  const [points, setPoints] = useState<number>(34);
  const [inspectedNode, setInspectedNode] = useState<BlessingNode | null>(
    BLESSING_TRACKS[5].nodes[3] // Shop 4: Extra Limited Offer
  );

  const build = useMemo(() => computeOptimalBlessingBuild(points), [points]);

  return (
    <div className="space-y-8">
      {/* Header + interactive budget control */}
      <div className="flex flex-col gap-6 border-b border-white/[0.08] pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-2">
          <h1 className="font-display text-[1.75rem] font-bold tracking-tight text-[#F1F4F9]">
            Optimal blessing allocator
          </h1>
          <p className="text-body text-[#94A3B8]">
            Set your current upgrade points to see the highest win-rate blessing tree backed by controlled regression across 197,473 parsed games. Finish core chains to tier 4 instead of scattering points on weak early nodes.
          </p>
        </div>

        {/* Budget readout */}
        <div className="flex flex-wrap items-baseline gap-6 rounded-lg bg-[#11161F] px-5 py-4 border border-white/[0.08]">
          <div>
            <div className="text-sm-ui text-[#94A3B8]">Estimated gain</div>
            <div className="font-display num text-[1.75rem] font-bold text-[#4DA6FF]">
              +{build.estimatedWrGain.toFixed(1)}%
            </div>
            <div className="text-sm-ui num text-[#94A3B8]">
              90% CI: +{build.ciLow.toFixed(1)} to +{build.ciHigh.toFixed(1)} pts
            </div>
          </div>
          <div className="h-10 w-px bg-white/[0.08]" />
          <div>
            <div className="text-sm-ui text-[#94A3B8]">Points spent</div>
            <div className="font-display num text-[1.75rem] font-bold text-[#E5A93C]">
              {build.usedPoints}
              <span className="text-body font-normal text-[#94A3B8]"> / {points}</span>
            </div>
            <div className="text-sm-ui text-[#94A3B8]">
              {points - build.usedPoints > 0
                ? `${points - build.usedPoints} held for next milestone`
                : 'Fully allocated'}
            </div>
          </div>
        </div>
      </div>

      {/* Point Slider + Quick Milestones */}
      <section className="rounded-lg bg-[#11161F] border border-white/[0.08] p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label htmlFor="blessing-points" className="text-heading font-display font-semibold text-[#F1F4F9]">
            Available upgrade points
          </label>
          <div className="flex items-center gap-3">
            <div className="inline-flex rounded-md bg-[#090C11] p-0.5 border border-white/[0.08]" role="group" aria-label="Common point milestones">
              {PRESET_POINTS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setPoints(preset)}
                  className={`num px-2.5 py-1 text-sm-ui rounded transition-[color,background-color] duration-150 ${
                    points === preset
                      ? 'bg-[#E5A93C] text-[#090C11] font-semibold'
                      : 'text-[#94A3B8] hover:text-[#F1F4F9]'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
            <input
              id="blessing-points"
              type="number"
              min={0}
              max={80}
              value={points}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (!Number.isNaN(v)) setPoints(Math.max(0, Math.min(80, v)));
              }}
              aria-label="Exact upgrade points"
              className="num w-16 rounded-md bg-[#090C11] border border-white/[0.12] px-2.5 py-1 text-center text-body font-semibold text-[#F1F4F9] focus:border-[#E5A93C] focus:outline-none"
            />
          </div>
        </div>

        <input
          type="range"
          min={0}
          max={80}
          value={points}
          onChange={(e) => setPoints(Number(e.target.value))}
          aria-label="Upgrade points slider"
          className="brass-slider w-full"
        />

        {/* Selected summary strip */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 border-t border-white/[0.06] text-sm-ui">
          <span className="font-medium text-[#94A3B8]">Recommended allocation:</span>
          {build.summary.length === 0 ? (
            <span className="text-[#94A3B8]">Earn 3 points to unlock Power 1 to 3 first.</span>
          ) : (
            build.summary.map((item) => (
              <span key={item.track} className="num text-[#F1F4F9]">
                <span className="font-semibold text-[#E5A93C]">{item.trackName}</span>{' '}
                1-{item.maxTier}{' '}
                <span className="text-[#94A3B8]">({item.cost} pts)</span>
              </span>
            ))
          )}
        </div>
      </section>

      {/* Interactive 8x8 Blessing Tree Grid */}
      <section className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display text-heading font-semibold text-[#F1F4F9]">
            Full blessing tree (8 tracks by 8 tiers)
          </h2>
          <div className="flex flex-wrap items-center gap-5 text-sm-ui text-[#94A3B8]">
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm bg-[#E5A93C]" />
              Selected at {points} pts
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm border border-[#F06868] bg-[#F06868]/15" />
              Trap node (negative expected value)
            </span>
          </div>
        </div>

        <div className="overflow-x-auto thin-scroll rounded-lg border border-white/[0.08] bg-[#11161F]">
          <table className="w-full min-w-[820px] border-collapse">
            <thead>
              <tr className="border-b border-white/[0.08] bg-[#0D1118]">
                <th className="py-3 pl-4 pr-3 text-left text-sm-ui font-semibold text-[#94A3B8] w-32">
                  Track
                </th>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((tier) => (
                  <th key={tier} className="px-2 py-3 text-center text-sm-ui font-medium text-[#94A3B8] num">
                    Tier {tier}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {BLESSING_TRACKS.map((track) => (
                <tr key={track.id} className="hover:bg-white/[0.02] transition-[background-color] duration-150">
                  <td className="py-2.5 pl-4 pr-3 text-body font-semibold text-[#F1F4F9]">
                    {track.name}
                  </td>
                  {track.nodes.map((node) => {
                    const key = `${node.track}:${node.tier}`;
                    const isSelected = build.selected.has(key);
                    const isInspected =
                      inspectedNode?.track === node.track && inspectedNode?.tier === node.tier;
                    const bw = getBlessingWiki(node.track, node.tier);
                    return (
                      <td key={key} className="p-1.5 align-top">
                        <BlessingTooltip
                          track={node.track}
                          trackName={track.name}
                          tier={node.tier}
                          name={node.name}
                          cost={node.cost}
                          isTrap={node.isTrap}
                          note={node.note}
                        >
                          <button
                            type="button"
                            onClick={() => setInspectedNode(node)}
                            onMouseEnter={() => setInspectedNode(node)}
                            className={`w-full rounded-md px-2 py-2 text-left transition-[background-color,border-color,color] duration-150 border ${
                              isSelected
                                ? 'bg-[#E5A93C]/18 border-[#E5A93C] text-[#F1F4F9]'
                                : node.isTrap
                                  ? 'bg-[#F06868]/[0.08] border-[#F06868]/45 text-[#F1F4F9]/85 hover:border-[#F06868]'
                                  : 'bg-[#0D1118] border-white/[0.06] text-[#94A3B8] hover:border-white/[0.2] hover:text-[#F1F4F9]'
                            } ${isInspected ? 'ring-1 ring-white/40' : ''}`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className={`num text-table font-semibold ${isSelected ? 'text-[#E5A93C]' : node.isTrap ? 'text-[#F06868]' : 'text-[#94A3B8]'}`}>
                                {node.cost} pt{node.cost > 1 ? 's' : ''}
                              </span>
                              {isSelected && <Check className="h-3.5 w-3.5 text-[#E5A93C] shrink-0" />}
                              {!isSelected && node.isTrap && (
                                <AlertTriangle className="h-3.5 w-3.5 text-[#F06868] shrink-0" />
                              )}
                            </div>
                            <div className="mt-1 text-table leading-tight line-clamp-2 text-[#F1F4F9]/90">
                              {node.name}
                            </div>
                            {bw?.shortStat && (
                              <div className="mt-0.5 num text-table text-[#4DA6FF] truncate">
                                {bw.shortStat}
                              </div>
                            )}
                          </button>
                        </BlessingTooltip>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Inspected Node Detail Strip */}
        {inspectedNode && (() => {
          const bw = getBlessingWiki(inspectedNode.track, inspectedNode.tier);
          return (
            <div className="flex items-start gap-3 rounded-lg bg-[#171E2A] border border-white/[0.08] px-4 py-3.5">
              {inspectedNode.isTrap ? (
                <AlertTriangle className="h-5 w-5 text-[#F06868] shrink-0 mt-0.5" />
              ) : (
                <Info className="h-5 w-5 text-[#4DA6FF] shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <div className="text-body font-semibold text-[#F1F4F9] num">
                  {BLESSING_TRACKS.find((t) => t.id === inspectedNode.track)?.name} {inspectedNode.tier}: {inspectedNode.name} ({inspectedNode.cost} {inspectedNode.cost === 1 ? 'point' : 'points'})
                  {inspectedNode.isTrap && (
                    <span className="ml-2 font-medium text-[#F06868]">Avoid (trap node)</span>
                  )}
                </div>
                {bw?.description && (
                  <p className="text-sm-ui font-medium text-[#4DA6FF]">{bw.description}</p>
                )}
                <p className="text-sm-ui text-[#94A3B8]">
                  {inspectedNode.note ??
                    'Standard stepping-stone node. Invest when completing its tier-4 or tier-7 milestone chain.'}
                </p>
              </div>
            </div>
          );
        })()}
      </section>

      {/* Priority Order + Trap Warnings side by side */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 pt-2">
        <section className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-heading font-semibold text-[#F1F4F9]">
            Exact purchase order by milestone
          </h2>
          <div className="divide-y divide-white/[0.06] border-t border-b border-white/[0.08]">
            {OPTIMAL_BLESSING_ORDER.slice(0, 9).map((step, idx) => {
              const stepKey = `${step.track}:${step.toTier}`;
              const unlocked = build.selected.has(stepKey);
              return (
                <div key={step.label} className="flex items-start justify-between gap-4 py-3">
                  <div className="flex items-start gap-3">
                    <span
                      className={`num mt-0.5 text-sm-ui font-semibold w-5 shrink-0 ${
                        unlocked ? 'text-[#E5A93C]' : 'text-[#94A3B8]'
                      }`}
                    >
                      {idx + 1}.
                    </span>
                    <div>
                      <div className="text-body font-semibold text-[#F1F4F9]">
                        {step.label}
                      </div>
                      <p className="text-sm-ui text-[#94A3B8]">{step.reason}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0 num">
                    <div className={`text-sm-ui font-semibold ${unlocked ? 'text-[#4DA6FF]' : 'text-[#94A3B8]'}`}>
                      {step.cost} pts
                    </div>
                    <div className="text-table text-[#94A3B8]">
                      {unlocked ? 'Active' : 'Later'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 space-y-4">
          <h2 className="font-display text-heading font-semibold text-[#F1F4F9]">
            Why players lose up to 5.6% win rate here
          </h2>
          <div className="space-y-4 text-body text-[#94A3B8]">
            <p>
              <strong className="text-[#F1F4F9]">Do not scatter points on tier-1 nodes.</strong> Every early filler point on weak branches like Survival 1-3 or Fortune 1-3 delays the two massive early spikes: Power 1-7 and Shop 1-4 (Extra Limited Offer).
            </p>
            <p>
              <strong className="text-[#F1F4F9]">Fortune 5-8 is the biggest trap on the tree.</strong> Lucky Charm nodes add zero legendary augments, and spending 12 points from Fortune 4 to Fortune 8 yields only about 1 extra legendary per run while cutting overall win rate by roughly 3%.
            </p>
            <p>
              <strong className="text-[#F1F4F9]">Skip Power 8, Shop 5-8, and Survival 4-8.</strong> None of these nodes tested positive in within-player regressions. If you specifically want legendary hunting for fun, Shop 8 delivers 3.55 legendaries per run versus 3.15 for Fortune 8.
            </p>
            <p>
              <strong className="text-[#F1F4F9]">Experience matters more than blessings.</strong> Going from 25 to 50 blessing points adds roughly 1% win rate when spent optimally, whereas a player's first 20 to 30 runs of experience double their win rate.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
