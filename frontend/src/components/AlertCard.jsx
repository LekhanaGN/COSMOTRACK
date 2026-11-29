
import {
    ShieldAlert,
    Activity,
    Clock,
} from "lucide-react";

const severityStyles = {
    CRITICAL: "border-red-900 bg-red-950/20 text-red-400",
    HIGH: "border-orange-900 bg-orange-950/20 text-orange-400",
    MEDIUM: "border-amber-900 bg-amber-950/20 text-amber-400",
    LOW: "border-blue-900 bg-blue-950/20 text-blue-400",
};

export default function AlertCard({ alert }) {
    const Icon =
        alert.category === "CONJUNCTION"
            ? ShieldAlert
            : Activity;

    const style =
        severityStyles[alert.severity] ||
        "border-slate-700 bg-slate-800 text-slate-400";

    const timestamp = alert.timestamp
        ? new Date(alert.timestamp)
        : null;

    const formattedTime =
        timestamp && !Number.isNaN(timestamp.getTime())
            ? timestamp.toISOString().replace("T", " ").slice(0, 19) + " UTC"
            : "Time unavailable";

    return (
        <article className="rounded-lg border border-slate-800 bg-[#0b1322] p-4 transition hover:border-slate-600">

            <div className="flex items-start gap-3">

                <div className={`rounded-lg border p-2 ${style}`}>
                    <Icon size={19} />
                </div>

                <div className="min-w-0 flex-1">

                    <div className="flex flex-wrap items-center gap-2">

                        <span className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${style}`}>
                            {alert.severity}
                        </span>

                        <span className="text-[10px] tracking-wider text-slate-500">
                            {alert.category}
                        </span>

                        {alert.simulated && (
                            <span className="rounded bg-purple-950 px-2 py-0.5 text-[10px] text-purple-400">
                                SIMULATED
                            </span>
                        )}

                    </div>

                    <h3 className="mt-2 text-sm font-semibold text-slate-200">
                        {alert.title}
                    </h3>

                    <p className="mt-2 text-xs leading-relaxed text-slate-400">
                        {alert.description}
                    </p>

                    <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-500">
                        <Clock size={13} />
                        {alert.timestamp_type || "Time"}: {formattedTime}
                    </div>

                    {alert.recommended_action && (
                        <div className="mt-3 rounded border border-slate-800 bg-slate-900 p-3 text-xs">

                            <span className="font-medium text-cyan-400">
                                Recommended action:
                            </span>

                            <p className="mt-1 text-slate-400">
                                {alert.recommended_action}
                            </p>

                        </div>
                    )}

                </div>

            </div>

        </article>
    );
}
