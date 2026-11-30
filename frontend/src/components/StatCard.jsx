
export default function StatCard({
    title,
    value,
    icon: Icon,
    color = "#22d3ee",
    subtitle,
}) {
    return (
        <div className="rounded border border-[#303030] bg-[#161616] p-3.5 transition-colors hover:border-[#454545] hover:bg-[#1C1C1C]">

            <div className="flex items-center justify-between gap-2.5">

                <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#A3A3A3]">
                    {title}
                </span>

                {Icon && (
                    <div
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[#303030]"
                        style={{
                            color,
                            backgroundColor: `${color}14`,
                        }}
                    >
                        <Icon size={15} />
                    </div>
                )}

            </div>

            <div
                className="mt-2.5 break-words font-mono text-xl font-semibold tracking-tight tabular-nums"
                style={{ color }}
            >
                {value ?? "—"}
            </div>

            {subtitle && (
                <p className="mt-1 text-[11px] text-[#737373]">
                    {subtitle}
                </p>
            )}

        </div>
    );
}
