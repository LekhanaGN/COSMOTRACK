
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
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-4">

            <div className="flex items-center justify-between gap-2">

                <span className="text-xs font-medium text-slate-400">
                    {title}
                </span>

                <Icon
                    size={19}
                    className={color}
                />

            </div>

            <div className={`mt-3 break-words font-mono text-2xl font-semibold ${color}`}>
                {value}
            </div>

            <p className="mt-2 text-[11px] text-slate-500">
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

            <div className="mb-4 flex items-center gap-2">
                <Timer
                    size={18}
                    className="text-cyan-400"
                />

                <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
                    Fusion performance
                </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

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
