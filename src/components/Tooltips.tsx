import type { ReactNode } from 'react';
import {
  formatRecipeLine,
  getAbilityWiki,
  getAntiqueItemWiki,
  getBlessingWiki,
  getBossWiki,
  getHeroWiki,
  getItemWiki,
  getNpcWiki,
  getSouvenirWiki,
  getTopAugmentWiki,
} from '../data/wiki';
import type { AffixStatTier } from '../types';
import { RichTooltip } from './RichTooltip';

const ATTR_COLOR: Record<string, string> = {
  Strength: 'text-[#F06868]',
  Agility: 'text-[#4ADE80]',
  Intelligence: 'text-[#4DA6FF]',
  Universal: 'text-[#E5A93C]',
};

function TierScaleRow({ stat }: { stat: AffixStatTier }) {
  const hasTiers = stat.common || stat.uncommon || stat.rare || stat.legendary;
  return (
    <div className="space-y-0.5">
      <div className="flex items-baseline justify-between gap-2 text-table">
        <span className="text-[#94A3B8]">{stat.label}</span>
        {!hasTiers && stat.raw && (
          <span className="num font-semibold text-[#F1F4F9]">{stat.raw}</span>
        )}
      </div>
      {hasTiers && (
        <div className="num flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-table">
          {stat.common && <span className="text-[#CBD5E1]">C: {stat.common}</span>}
          {stat.uncommon && <span className="text-[#4DA6FF]">U: {stat.uncommon}</span>}
          {stat.rare && <span className="text-[#C084FC]">R: {stat.rare}</span>}
          {stat.legendary && <span className="font-semibold text-[#E5A93C]">L: {stat.legendary}</span>}
        </div>
      )}
    </div>
  );
}

/* 1. Hero Tooltip */
export function HeroTooltip({
  heroId,
  children,
  className = 'inline-flex',
}: {
  heroId: string;
  children: ReactNode;
  className?: string;
}) {
  const hw = getHeroWiki(heroId);
  if (!hw) return <span className={className}>{children}</span>;

  const innate = getAbilityWiki(hw.innateId);
  const abilities = hw.abilityIds
    .map((id) => getAbilityWiki(id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a))
    .slice(0, 5);
  const bs = hw.baseStats;

  return (
    <RichTooltip
      className={className}
      maxWidth={360}
      content={
        <div className="space-y-2.5 w-[332px] max-w-full">
          <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] pb-2">
            <div>
              <div className="font-display text-body font-bold text-[#F1F4F9]">{hw.name}</div>
              <div className="text-table text-[#94A3B8]">
                <span className={`font-semibold ${ATTR_COLOR[hw.primaryAttr] ?? 'text-[#F1F4F9]'}`}>
                  {hw.primaryAttr}
                </span>
                {' · '}
                {hw.isRanged ? `Ranged (${bs.attackRange})` : `Melee (${bs.attackRange})`}
                {!hw.isStarter && hw.unlockCostCogs > 0 ? ` · ${hw.unlockCostCogs} cogs` : ' · Starter'}
              </div>
            </div>
            <span className="text-table text-[#E5A93C] shrink-0">Liquipedia</span>
          </div>

          {/* Base Stats Grid */}
          <div className="num grid grid-cols-3 gap-x-3 gap-y-1 text-table">
            <div>
              <span className="text-[#F06868] font-semibold">STR</span>{' '}
              <span className="text-[#F1F4F9]">{bs.str}</span>
              <span className="text-[#94A3B8]"> +{bs.strGain}</span>
            </div>
            <div>
              <span className="text-[#4ADE80] font-semibold">AGI</span>{' '}
              <span className="text-[#F1F4F9]">{bs.agi}</span>
              <span className="text-[#94A3B8]"> +{bs.agiGain}</span>
            </div>
            <div>
              <span className="text-[#4DA6FF] font-semibold">INT</span>{' '}
              <span className="text-[#F1F4F9]">{bs.int}</span>
              <span className="text-[#94A3B8]"> +{bs.intGain}</span>
            </div>
            <div>
              <span className="text-[#94A3B8]">ATK</span>{' '}
              <span className="text-[#F1F4F9]">{bs.damageMin}-{bs.damageMax}</span>
            </div>
            <div>
              <span className="text-[#94A3B8]">Armor</span>{' '}
              <span className="text-[#F1F4F9]">{bs.armor}</span>
            </div>
            <div>
              <span className="text-[#94A3B8]">MS</span>{' '}
              <span className="text-[#F1F4F9]">{bs.moveSpeed}</span>
            </div>
          </div>

          {innate && (
            <div className="border-t border-white/[0.08] pt-2 space-y-0.5">
              <div className="text-table font-semibold text-[#E5A93C]">
                Innate: {innate.name}
              </div>
              <p className="text-table text-[#CBD5E1] leading-snug line-clamp-3">
                {innate.description}
              </p>
            </div>
          )}

          {abilities.length > 0 && (
            <div className="border-t border-white/[0.08] pt-2 space-y-1">
              <div className="text-table font-medium text-[#94A3B8]">Abilities</div>
              <div className="flex flex-wrap gap-x-2.5 gap-y-1 text-table text-[#F1F4F9]">
                {abilities.map((ab) => (
                  <span key={ab.id} className="inline-flex items-center gap-1.5">
                    {ab.icon && (
                      <img src={ab.icon} alt="" className="h-4 w-4 rounded-sm object-cover" />
                    )}
                    <span>{ab.name}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      }
    >
      {children}
    </RichTooltip>
  );
}

/* 2. Ability Tooltip */
export function AbilityTooltip({
  abilityId,
  levelLabel,
  children,
  className = 'inline-flex',
}: {
  abilityId: string | null | undefined;
  levelLabel?: string;
  children: ReactNode;
  className?: string;
}) {
  const ab = getAbilityWiki(abilityId);
  if (!ab) return <span className={className}>{children}</span>;

  return (
    <RichTooltip
      className={className}
      maxWidth={370}
      content={
        <div className="space-y-2.5 w-[342px] max-w-full">
          <div className="flex items-start gap-2.5 border-b border-white/[0.08] pb-2">
            {ab.icon && (
              <img
                src={ab.icon}
                alt=""
                className="h-9 w-9 rounded border border-white/15 object-cover shrink-0 mt-0.5"
              />
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <div className="font-display text-body font-bold text-[#F1F4F9] leading-tight">
                  {ab.name}
                </div>
                {levelLabel && (
                  <span className="num text-table font-semibold text-[#E5A93C] shrink-0">
                    {levelLabel}
                  </span>
                )}
              </div>
              <div className="text-table text-[#94A3B8]">
                {ab.heroName}
                {ab.isInnate ? ' · Innate' : ''}
                {ab.damageType && ab.damageType !== 'None' ? ` · ${ab.damageType} damage` : ''}
              </div>
            </div>
          </div>

          {(ab.cooldown || ab.manaCost || ab.castRange) && (
            <div className="num flex flex-wrap gap-x-4 gap-y-1 text-table text-[#94A3B8]">
              {ab.cooldown && (
                <span>
                  CD: <strong className="text-[#F1F4F9]">{ab.cooldown}s</strong>
                </span>
              )}
              {ab.manaCost && (
                <span>
                  Mana: <strong className="text-[#4DA6FF]">{ab.manaCost}</strong>
                </span>
              )}
              {ab.castRange && (
                <span>
                  Range: <strong className="text-[#F1F4F9]">{ab.castRange}</strong>
                </span>
              )}
            </div>
          )}

          {ab.description && (
            <p className="text-table text-[#CBD5E1] leading-snug whitespace-pre-line">
              {ab.description}
            </p>
          )}

          {ab.traits.length > 0 && (
            <div className="num grid grid-cols-1 gap-0.5 border-t border-white/[0.07] pt-2 text-table">
              {ab.traits.slice(0, 5).map((tr, idx) => (
                <div key={idx} className="flex items-baseline justify-between gap-2">
                  <span className="text-[#94A3B8] truncate">{tr.label}</span>
                  <span className="font-medium text-[#F1F4F9] shrink-0">{tr.value}</span>
                </div>
              ))}
            </div>
          )}

          {ab.midwayChanges.length > 0 && (
            <div className="border-t border-white/[0.07] pt-2 space-y-1">
              <div className="text-table font-semibold text-[#E5A93C]">
                Midway of Madness changes
              </div>
              <ul className="space-y-0.5 text-table text-[#CBD5E1] list-disc pl-3.5">
                {ab.midwayChanges.slice(0, 4).map((ch, idx) => (
                  <li key={idx} className="leading-snug">
                    {ch}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(ab.scepter || ab.shard) && (
            <div className="border-t border-white/[0.07] pt-2 space-y-1 text-table">
              {ab.scepter && (
                <p className="text-[#CBD5E1] leading-snug">
                  <strong className="text-[#4DA6FF]">Scepter: </strong>
                  {ab.scepter}
                </p>
              )}
              {ab.shard && (
                <p className="text-[#CBD5E1] leading-snug">
                  <strong className="text-[#C084FC]">Shard: </strong>
                  {ab.shard}
                </p>
              )}
            </div>
          )}
        </div>
      }
    >
      {children}
    </RichTooltip>
  );
}

/* 3. Item & Antique Tooltip */
export function ItemTooltip({
  itemId,
  extraSubtitle,
  children,
  className = 'inline-flex',
}: {
  itemId: string | null | undefined;
  extraSubtitle?: string;
  children: ReactNode;
  className?: string;
}) {
  const item = getItemWiki(itemId);
  if (!item) return <span className={className}>{children}</span>;

  const recipeLine = formatRecipeLine(item);
  const descBlocks = item.description
    ? item.description.split(/\n{2,}/).slice(0, 3)
    : [];

  return (
    <RichTooltip
      className={className}
      maxWidth={360}
      content={
        <div className="space-y-2.5 w-[332px] max-w-full">
          <div className="flex items-start gap-2.5 border-b border-white/[0.08] pb-2">
            {item.icon && (
              <img
                src={item.icon}
                alt=""
                className="h-8 w-11 rounded border border-white/15 object-cover shrink-0 mt-0.5"
              />
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <div className="font-display text-body font-bold text-[#F1F4F9] leading-tight">
                  {item.name}
                </div>
                {item.cost > 0 && (
                  <span className="num text-table font-semibold text-[#E5A93C] shrink-0">
                    {item.cost.toLocaleString()}g
                  </span>
                )}
              </div>
              <div className="text-table text-[#94A3B8]">
                {item.category === 'antique' ? 'Antique' : item.category === 'special' ? 'Special item' : 'Shop item'}
                {extraSubtitle ? ` · ${extraSubtitle}` : ''}
              </div>
            </div>
          </div>

          {recipeLine && (
            <div className="text-table text-[#94A3B8]">
              <span className="font-medium text-[#E5A93C]">Recipe: </span>
              <span className="text-[#CBD5E1]">{recipeLine}</span>
            </div>
          )}

          {item.stats.length > 0 && (
            <div className="num grid grid-cols-1 gap-0.5 text-table text-[#4DA6FF]">
              {item.stats.map((st, idx) => (
                <div key={idx}>{st}</div>
              ))}
            </div>
          )}

          {(item.cooldown || item.manaCost) && (
            <div className="num flex flex-wrap gap-x-4 text-table text-[#94A3B8]">
              {item.cooldown && (
                <span>
                  CD: <strong className="text-[#F1F4F9]">{item.cooldown}s</strong>
                </span>
              )}
              {item.manaCost && (
                <span>
                  Mana: <strong className="text-[#4DA6FF]">{item.manaCost}</strong>
                </span>
              )}
            </div>
          )}

          {descBlocks.length > 0 && (
            <div className="space-y-1.5 border-t border-white/[0.07] pt-2 text-table text-[#CBD5E1] leading-snug">
              {descBlocks.map((blk, idx) => (
                <p key={idx} className="whitespace-pre-line">
                  {blk}
                </p>
              ))}
            </div>
          )}

          {item.usedIn.length > 0 && (
            <div className="border-t border-white/[0.07] pt-1.5 text-table text-[#94A3B8]">
              <span>Builds into: </span>
              <span className="text-[#F1F4F9]">{item.usedIn.join(', ')}</span>
            </div>
          )}

          {item.lore && (
            <p className="border-t border-white/[0.06] pt-1.5 text-table italic text-[#94A3B8]/85 leading-snug">
              {item.lore}
            </p>
          )}
        </div>
      }
    >
      {children}
    </RichTooltip>
  );
}

export function AntiqueTooltip({
  antiqueSlug,
  directHeroesCount,
  componentOnly,
  children,
  className = 'inline-flex',
}: {
  antiqueSlug: string;
  directHeroesCount?: number;
  componentOnly?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const item = getAntiqueItemWiki(antiqueSlug);
  const subtitle = componentOnly
    ? 'Component craft only (all 31 heroes)'
    : directHeroesCount !== undefined
      ? `Direct offer on ${directHeroesCount} of 31 heroes`
      : undefined;
  return (
    <ItemTooltip itemId={item?.id} extraSubtitle={subtitle} className={className}>
      {children}
    </ItemTooltip>
  );
}

/* 4. Souvenir Tooltip */
export function SouvenirTooltip({
  name,
  children,
  className = 'inline-flex',
}: {
  name: string;
  children: ReactNode;
  className?: string;
}) {
  const sv = getSouvenirWiki(name);
  if (!sv) return <span className={className}>{children}</span>;

  return (
    <RichTooltip
      className={className}
      maxWidth={360}
      content={
        <div className="space-y-2.5 w-[332px] max-w-full">
          <div className="border-b border-white/[0.08] pb-2">
            <div className="font-display text-body font-bold text-[#F1F4F9]">{sv.name}</div>
            <div className="text-table text-[#94A3B8]">
              {sv.kind === 'exclusive' && sv.exclusiveHero
                ? `${sv.exclusiveHero} exclusive souvenir`
                : 'Shared souvenir pool'}
              {sv.cooldown ? ` · CD ${sv.cooldown}s` : ''}
            </div>
          </div>

          {sv.description && (
            <p className="text-table text-[#CBD5E1] leading-snug whitespace-pre-line">
              {sv.description}
            </p>
          )}

          {sv.stats.length > 0 && (
            <div className="num space-y-0.5 text-table text-[#4DA6FF]">
              {sv.stats.map((st, idx) => (
                <div key={idx}>{st}</div>
              ))}
            </div>
          )}

          {sv.augments.length > 0 && (
            <div className="border-t border-white/[0.07] pt-2 space-y-1.5">
              <div className="text-table font-semibold text-[#E5A93C]">Souvenir augments</div>
              {sv.augments.slice(0, 3).map((aug) => (
                <div key={aug.id} className="space-y-0.5">
                  {aug.stats.map((st, i) => (
                    <TierScaleRow key={i} stat={st} />
                  ))}
                  {aug.stats.length === 0 && aug.description && (
                    <p className="text-table text-[#CBD5E1]">{aug.description}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      }
    >
      {children}
    </RichTooltip>
  );
}

/* 5. Top Augment Tooltip */
export function AugmentTooltip({
  heroId,
  source,
  name,
  children,
  className = 'inline-flex',
}: {
  heroId: string;
  source: string;
  name: string;
  children: ReactNode;
  className?: string;
}) {
  const aug = getTopAugmentWiki(heroId, source, name);
  if (!aug) return <span className={className}>{children}</span>;

  return (
    <RichTooltip
      className={className}
      maxWidth={350}
      content={
        <div className="space-y-2 w-[320px] max-w-full">
          <div className="border-b border-white/[0.08] pb-2">
            <div className="font-display text-body font-bold text-[#F1F4F9]">{name}</div>
            <div className="text-table text-[#E5A93C]">Augment for {aug.source || source}</div>
          </div>

          {aug.stats.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-table font-medium text-[#94A3B8]">
                Rarity scaling (Common / Uncommon / Rare / Legendary)
              </div>
              {aug.stats.map((st, i) => (
                <TierScaleRow key={i} stat={st} />
              ))}
            </div>
          )}

          {aug.description && (
            <p className="text-table text-[#CBD5E1] leading-snug">{aug.description}</p>
          )}

          {aug.parentDescription && (
            <p className="border-t border-white/[0.07] pt-2 text-table text-[#94A3B8] leading-snug line-clamp-3">
              <strong className="text-[#F1F4F9]">{aug.source || source}: </strong>
              {aug.parentDescription}
            </p>
          )}
        </div>
      }
    >
      {children}
    </RichTooltip>
  );
}

/* 6. NPC & NPC Choice Tooltip */
export function NpcTooltip({
  npcId,
  choiceLabel,
  children,
  className = 'inline-flex',
}: {
  npcId: string;
  choiceLabel?: string;
  children: ReactNode;
  className?: string;
}) {
  const npc = getNpcWiki(npcId);
  if (!npc) return <span className={className}>{children}</span>;

  const choiceInfo = choiceLabel ? npc.choices[choiceLabel] : undefined;

  return (
    <RichTooltip
      className={className}
      maxWidth={350}
      content={
        choiceInfo ? (
          <div className="space-y-1.5 w-[312px] max-w-full">
            <div className="border-b border-white/[0.08] pb-1.5">
              <div className="font-display text-body font-bold text-[#F1F4F9]">
                {choiceInfo.title}
              </div>
              <div className="text-table text-[#94A3B8]">
                {npc.name} · {npc.role}
              </div>
            </div>
            <p className="text-table text-[#CBD5E1] leading-snug">{choiceInfo.effect}</p>
            {npc.rounds && (
              <div className="text-table text-[#94A3B8] pt-1 border-t border-white/[0.06]">
                Appears: <span className="text-[#F1F4F9]">{npc.rounds}</span>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2 w-[328px] max-w-full">
            <div className="border-b border-white/[0.08] pb-1.5">
              <div className="font-display text-body font-bold text-[#F1F4F9]">{npc.name}</div>
              <div className="text-table text-[#94A3B8]">
                {npc.role}
                {npc.rounds ? ` · ${npc.rounds}` : ''}
              </div>
            </div>
            <div className="space-y-1.5">
              {npc.allOptions.map((opt, idx) => (
                <div key={idx} className="text-table leading-snug">
                  <span className="font-semibold text-[#E5A93C]">{opt.title}: </span>
                  <span className="text-[#CBD5E1]">{opt.effect}</span>
                </div>
              ))}
            </div>
          </div>
        )
      }
    >
      {children}
    </RichTooltip>
  );
}

/* 7. Blessing Node Tooltip */
export function BlessingTooltip({
  track,
  trackName,
  tier,
  name,
  cost,
  isTrap,
  note,
  children,
  className = 'block w-full',
}: {
  track: string;
  trackName: string;
  tier: number;
  name: string;
  cost: number;
  isTrap?: boolean;
  note?: string;
  children: ReactNode;
  className?: string;
}) {
  const bw = getBlessingWiki(track, tier);
  return (
    <RichTooltip
      className={className}
      maxWidth={330}
      content={
        <div className="space-y-1.5 w-[300px] max-w-full">
          <div className="flex items-baseline justify-between gap-2 border-b border-white/[0.08] pb-1.5">
            <div className="font-display text-body font-bold text-[#F1F4F9]">
              {trackName} {tier}: {name}
            </div>
            <span className="num text-table font-semibold text-[#E5A93C] shrink-0">
              {cost} {cost === 1 ? 'pt' : 'pts'}
            </span>
          </div>
          {bw?.description && (
            <p className="text-table font-medium text-[#4DA6FF] leading-snug">
              {bw.description}
            </p>
          )}
          {isTrap && (
            <div className="text-table font-semibold text-[#F06868]">
              Trap node: negative expected win rate
            </div>
          )}
          {note && <p className="text-table text-[#CBD5E1] leading-snug">{note}</p>}
        </div>
      }
    >
      {children}
    </RichTooltip>
  );
}

/* 8. Boss Tooltip */
export function BossTooltip({
  bossName,
  hpGain,
  children,
  className = 'block w-full',
}: {
  bossName: string;
  hpGain: number;
  children: ReactNode;
  className?: string;
}) {
  const bw = getBossWiki(bossName);
  return (
    <RichTooltip
      className={className}
      maxWidth={350}
      content={
        <div className="space-y-2 w-[320px] max-w-full">
          <div className="border-b border-white/[0.08] pb-1.5">
            <div className="font-display text-body font-bold text-[#F1F4F9]">
              {bw?.name || bossName}
            </div>
            <div className="num text-table text-[#F06868]">
              +{hpGain.toLocaleString()} HP per Insanity tier (+6% base HP/tier)
            </div>
          </div>
          {bw && bw.abilities.length > 0 ? (
            <div className="space-y-1.5">
              {bw.abilities.slice(0, 4).map((ab, idx) => (
                <div key={idx} className="text-table leading-snug">
                  <span className="font-semibold text-[#E5A93C]">{ab.name}: </span>
                  <span className="text-[#CBD5E1]">{ab.description}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-table text-[#CBD5E1] leading-snug">
              Stage boss automaton scaling linearly with Insanity tiers. Enter with at least 3 spare team lives for 86% clear rate.
            </p>
          )}
        </div>
      }
    >
      {children}
    </RichTooltip>
  );
}
