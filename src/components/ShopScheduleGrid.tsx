import type { ShopScheduleGroup } from '../types';
import { getItemWiki } from '../data/wiki';
import { ItemTooltip } from './Tooltips';

interface ShopScheduleGridProps {
  groups: ShopScheduleGroup[];
}

export function ShopScheduleGrid({ groups }: ShopScheduleGridProps) {
  return (
    <div className="divide-y divide-white/[0.06] rounded-lg border border-white/[0.08] bg-[#11161F]">
      {groups.map((grp) => (
        <div
          key={grp.label}
          className="grid grid-cols-1 gap-2 px-3.5 py-2.5 sm:grid-cols-[96px_1fr] sm:items-start"
        >
          <div className="text-sm-ui font-semibold text-[#94A3B8] sm:pt-0.5">
            {grp.label}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {grp.itemIds.map((iid, idx) => {
              const item = getItemWiki(iid);
              return (
                <ItemTooltip key={`${iid}-${idx}`} itemId={iid}>
                  <div
                    tabIndex={0}
                    aria-label={item?.name ?? iid}
                    className="h-7 w-9 rounded-sm border border-white/12 hover:border-[#E5A93C] focus:border-[#E5A93C] overflow-hidden bg-[#090C11] cursor-help transition-[border-color,transform] duration-150 hover:scale-[1.08] focus:outline-none"
                  >
                    {item?.icon ? (
                      <img
                        src={item.icon}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full bg-[#171E2A]" />
                    )}
                  </div>
                </ItemTooltip>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
