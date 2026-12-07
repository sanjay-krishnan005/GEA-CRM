import { cn } from "cn";

export interface BreakdownRow {
  label: string;
  count: number;
  total: number;
  barColorClass: string;
  badgeBgClass: string;
  badgeTextClass: string;
}

export function StatusOverviewCard({
  title,
  subtitle,
  rows,
  footerNote,
}: {
  title: string;
  subtitle: string;
  rows: BreakdownRow[];
  footerNote?: string;
}) {
  return (
    <div className="crm-card flex flex-col justify-between rounded-2xl p-5 sm:p-6">
      <div>
        <h2 className="text-base font-semibold tracking-tight text-[#171717]">
          {title}
        </h2>
        <p className="mt-0.5 text-xs text-[#777777]">{subtitle}</p>

        <div className="mt-5 space-y-4">
          {rows.map((row) => {
            const pct =
              row.total > 0 ? Math.round((row.count / row.total) * 100) : 0;
            return (
              <div key={row.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#171717]">{row.label}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[#777777] tabular-nums">{pct}%</span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums",
                        row.badgeBgClass,
                        row.badgeTextClass
                      )}
                    >
                      {row.count}
                    </span>
                  </div>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFEFED]">
                  <div
                    className={cn("h-full rounded-full transition-all", row.barColorClass)}
                    style={{ width: `${Math.max(pct, row.count > 0 ? 6 : 0)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {footerNote && (
        <p className="mt-5 border-t border-[#E8E8E6] pt-3.5 text-xs text-[#777777]">
          {footerNote}
        </p>
      )}
    </div>
  );
}
