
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
        <div className="rounded-xl border border-slate-800 bg-[#111827] p-5">

            <div className="flex items-start justify-between gap-3">

                <div className={`rounded-lg p-3 ${style.background}`}>
                    <Icon
                        size={24}
                        className={style.text}
                    />
                </div>

                <span
                    className={`flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold ${disabled
                        ? "bg-red-500/10 text-red-400"
                        : "bg-emerald-500/10 text-emerald-400"
                        }`}
                >
                    {disabled ? (
                        <AlertTriangle size={12} />
                    ) : (
                        <CircleCheck size={12} />
                    )}

                    {disabled ? "DROPOUT" : "ENABLED"}
                </span>

            </div>

            <h3 className="mt-4 text-lg font-semibold text-white">
                {sensor.name}
            </h3>

            <p className="mt-1 text-xs text-slate-400">
                {sensor.description}
            </p>

            <div className="mt-4 space-y-3 border-t border-slate-800 pt-4">

                {sensor.measurements.map((measurement) => (
                    <div
                        key={measurement.label}
                        className="flex items-center justify-between gap-2"
                    >
                        <span className="text-xs text-slate-400">
                            {measurement.label}
                        </span>

                        <span className="font-mono text-sm text-slate-200">
                            {formatNumber(
                                measurement.sigma * Number(noise),
                                measurement.unit === "°" ? 3 : 2
                            )}{" "}
                            {measurement.unit}
                        </span>
                    </div>
                ))}

                <div className="flex justify-between border-t border-slate-800 pt-3">

                    <span className="text-xs text-slate-400">
                        Configured channels
                    </span>

                    <span className={`font-mono text-sm ${style.text}`}>
                        {disabled ? 0 : sensor.channels}
                    </span>

                </div>

            </div>

            <p className="mt-4 text-[10px] uppercase tracking-wider text-amber-400">
                Simulated sensor · Assumed 1σ noise
            </p>

        </div>
    );
}
