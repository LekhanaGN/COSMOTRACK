
import {
    ScanLine,
    Radar,
    Telescope,
    CircleCheck,
    AlertTriangle,
} from "lucide-react";

import {
    formatNumber,
} from "../../utils/fusion";

const SENSOR_STYLES = {
    lidar: {
        icon: ScanLine,
        text: "text-cyan-400",
        background: "bg-cyan-500/10",
    },
    radar: {
        icon: Radar,
        text: "text-emerald-400",
        background: "bg-emerald-500/10",
    },
    optical: {
        icon: Telescope,
        text: "text-purple-400",
        background: "bg-purple-500/10",
    },
};

export default function SensorCard({
    sensor,
    noise,
    dropout,
}) {
    const style = SENSOR_STYLES[sensor.id];
    const Icon = style.icon;

    const disabled = dropout === sensor.id;

    return (
        <div className="rounded border border-[#303030] bg-[#161616] p-4 transition-colors hover:border-[#454545] hover:bg-[#1C1C1C]">

            <div className="flex items-start justify-between gap-3">

                <div className={`flex h-9 w-9 items-center justify-center rounded border border-[#303030] ${style.background}`}>
                    <Icon
                        size={18}
                        className={style.text}
                    />
                </div>

                <span
                    className={`inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider ${disabled
                        ? "border-red-500/35 bg-red-500/10 text-red-400"
                        : "border-emerald-500/35 bg-emerald-500/10 text-emerald-400"
                        }`}
                >
                    {disabled ? (
                        <AlertTriangle size={11} />
                    ) : (
                        <CircleCheck size={11} />
                    )}

                    {disabled ? "DROPOUT" : "ENABLED"}
                </span>

            </div>

            <h3 className="mt-3.5 text-sm font-semibold text-[#E8E8E8]">
                {sensor.name}
            </h3>

            <p className="mt-0.5 text-xs text-[#A3A3A3]">
                {sensor.description}
            </p>

            <div className="mt-3.5 space-y-2 border-t border-[#303030] pt-3">

                {sensor.measurements.map((measurement) => (
                    <div
                        key={measurement.label}
                        className="flex items-center justify-between gap-2"
                    >
                        <span className="text-xs text-[#A3A3A3]">
                            {measurement.label}
                        </span>

                        <span className="font-mono text-xs font-medium tabular-nums text-[#E8E8E8]">
                            {formatNumber(
                                measurement.sigma * Number(noise),
                                measurement.unit === "°" ? 3 : 2
                            )}{" "}
                            {measurement.unit}
                        </span>
                    </div>
                ))}

                <div className="flex items-center justify-between border-t border-[#262626] pt-2.5">

                    <span className="text-xs text-[#A3A3A3]">
                        Configured channels
                    </span>

                    <span className={`font-mono text-xs font-semibold tabular-nums ${style.text}`}>
                        {disabled ? 0 : sensor.channels}
                    </span>

                </div>

            </div>

            <p className="mt-3 border-t border-[#262626] pt-2.5 font-mono text-[10px] uppercase tracking-wider text-amber-400">
                Simulated sensor · Assumed 1σ noise
            </p>

        </div>
    );
}
