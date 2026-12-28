import { getAbilityWiki } from '../data/wiki';
import { AbilityTooltip } from './Tooltips';

interface SkillOrderGridProps {
  abilityIds: string[];
  compact?: boolean;
}

export function SkillOrderGrid({ abilityIds, compact = false }: SkillOrderGridProps) {
  const isInvoker = abilityIds.length > 15;
  return (
    <div className="overflow-x-auto thin-scroll pb-0.5">
      <div
        className={`grid ${
          isInvoker
            ? 'grid-cols-12 gap-1 min-w-[360px]'
            : 'gap-[3px] min-w-[390px]'
        }`}
        style={
          !isInvoker
            ? { gridTemplateColumns: `repeat(${abilityIds.length}, minmax(0, 1fr))` }
            : undefined
        }
      >
        {abilityIds.map((aid, idx) => {
          const ab = getAbilityWiki(aid);
          const lvl = idx + 1;
          return (
            <AbilityTooltip
              key={`${aid}-${lvl}`}
              abilityId={aid}
              levelLabel={`Level ${lvl}`}
              className="flex flex-col items-center"
            >
              <div
                tabIndex={0}
                aria-label={`Level ${lvl}: ${ab?.name ?? aid}`}
                className="group flex flex-col items-center gap-1 focus:outline-none cursor-help w-full"
              >
                <span className="num text-sm-ui text-[#94A3B8] group-hover:text-[#E5A93C] leading-none transition-[color] duration-150">
                  {lvl}
                </span>
                <div
                  className={`w-full aspect-square rounded border border-white/15 group-hover:border-[#E5A93C] group-focus:border-[#E5A93C] overflow-hidden bg-[#090C11] transition-[border-color,transform] duration-150 group-hover:scale-[1.06] ${
                    compact ? 'max-w-[32px]' : 'max-w-[34px]'
                  }`}
                >
                  {ab?.icon ? (
                    <img
                      src={ab.icon}
                      alt={ab.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-table text-[#94A3B8]">
                      ?
                    </div>
                  )}
                </div>
              </div>
            </AbilityTooltip>
          );
        })}
      </div>
    </div>
  );
}
