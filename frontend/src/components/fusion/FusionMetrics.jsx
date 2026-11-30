
import {
    Activity,
    Target,
    TrendingUp,
    ShieldCheck,
    Gauge,
    Crosshair,
    Radio,
    Timer,
} from "lucide-react";

import {
    formatDistance,
    formatVelocity,
    formatNumber,
    getUpdateCoverage,
} from "../../utils/fusion";

function MetricCard({
    title,
    value,
    description,
    icon: Icon,
    color,
}) {
    return (
        <div className="rounded border border-[#303030] bg-[#161616] p-3.5 transition-colors hover:border-[#454545] hover:bg-[#1C1C1C]">

            <div className="flex items-center justify-between gap-2">

                <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-[#A3A3A3]">
                    {title}
                </span>

                <Icon
                    size={15}
                    className={`shrink-0 ${color}`}
                />

            </div>

            <div className={`mt-2.5 break-words font-mono text-xl font-semibold tracking-tight tabular-nums ${color}`}>
                {value}
            </div>

            <p className="mt-1 text-[11px] text-[#737373]">
                {description}
            </p>

        </div>
    );
}

export default function FusionMetrics({ result }) {
    const metrics = result?.metrics;

    const improvement =
        metrics?.improvement_percent;

    const coverage = getUpdateCoverage(result);

    const improvementColor =
        !Number.isFinite(improvement)
            ? "text-slate-400"
            : improvement >= 0
                ? "text-emerald-400"
                : "text-red-400";

    const cards = [
        {
            title: "Baseline position RMSE",
            value: formatDistance(
                metrics?.baseline_rmse_km
            ),
            description: "Propagation without sensor correction",
            icon: Activity,
            color: "text-amber-400",
        },
        {
            title: "Fused position RMSE",
            value: formatDistance(
                metrics?.fused_rmse_km
            ),
            description: "EKF estimate against SGP4 reference",
            icon: Target,
            color: "text-cyan-400",
        },
        {
            title: "Position RMSE reduction",
            value: Number.isFinite(improvement)
                ? `${formatNumber(improvement)}%`
                : "—",
            description: "Relative to uncorrected baseline",
            icon: TrendingUp,
            color: improvementColor,
        },
        {
            title: "Final position uncertainty",
            value: formatDistance(
                metrics?.final_uncertainty_km
            ),
            description: "Square root of position covariance trace",
            icon: ShieldCheck,
            color: "text-purple-400",
        },
        {
            title: "Baseline velocity RMSE",
            value: formatVelocity(
                metrics?.baseline_velocity_rmse_km_s
            ),
            description: "Uncorrected velocity estimate",
            icon: Gauge,
            color: "text-amber-400",
        },
        {
            title: "Fused velocity RMSE",
            value: formatVelocity(
                metrics?.fused_velocity_rmse_km_s
            ),
            description: "EKF velocity estimate",
            icon: Gauge,
            color: "text-cyan-400",
        },
        {
            title: "Final position error",
            value: formatDistance(
                metrics?.final_position_error_km
            ),
            description: "Final error against SGP4 reference",
            icon: Crosshair,
            color: "text-emerald-400",
        },
        {
            title: "Measurement updates",
            value: result
                ? `${result.measurement_updates}/${result.total_samples}`
                : "—",
            description: Number.isFinite(coverage)
                ? `${formatNumber(coverage, 1)}% update coverage`
                : "Awaiting experiment",
            icon: Radio,
            color: "text-blue-400",
        },
    ];

    return (
        <section>

            <div className="mb-3 flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded border border-[#9B6B35]/50 bg-[#302419] text-[#C48A42]">
                    <Timer size={14} />
                </div>

                <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E8E8E8]">
                    Fusion performance
                </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

                {cards.map((card) => (
                    <MetricCard
                        key={card.title}
                        {...card}
                    />
                ))}

            </div>

        </section>
    );
}
