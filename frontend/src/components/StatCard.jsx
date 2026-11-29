
export default function StatCard({
    title,
    value,
    icon: Icon,
    color = "#22d3ee",
    subtitle,
}) {
    return (
        <div className="rounded-xl border border-slate-800 bg-[#111b2d] p-5 transition-all hover:border-slate-600">

            <div className="flex items-center justify-between gap-3">

                <span className="text-sm font-medium text-slate-400">
                    {title}
                </span>

                {Icon && (
                    <div
                        className="rounded-lg p-2"
                        style={{
                            color,
                            backgroundColor: `${color}15`,
                        }}
                    >
                        <Icon size={22} />
                    </div>
                )}

            </div>

            <div
                className="mt-4 break-words text-2xl font-bold"
                style={{ color }}
            >
                {value ?? "—"}
            </div>

            {subtitle && (
                <p className="mt-2 text-xs text-slate-500">
                    {subtitle}
                </p>
            )}

        </div>
    );
}
