
import {
    ShieldAlert,
    Activity,
    Clock,
} from "lucide-react";

const severityStyles = {
    CRITICAL: "border-red-500/35 bg-red-500/10 text-red-400",
    HIGH: "border-orange-500/35 bg-orange-500/10 text-orange-400",
    MEDIUM: "border-amber-500/35 bg-amber-500/10 text-amber-400",
    LOW: "border-blue-500/35 bg-blue-500/10 text-blue-400",
};

export default function AlertCard({ alert }) {
    const Icon =
        alert.category === "CONJUNCTION"
            ? ShieldAlert
            : Activity;

    const style =
        severityStyles[alert.severity] ||
        "border-[#303030] bg-[#1C1C1C] text-[#A3A3A3]";

    const timestamp = alert.timestamp
        ? new Date(alert.timestamp)
        : null;

    const formattedTime =
        timestamp && !Number.isNaN(timestamp.getTime())
            ? timestamp.toISOString().replace("T", " ").slice(0, 19) + " UTC"
            : "Time unavailable";

    return (
        <article className="rounded border border-[#303030] bg-[#101010] p-3.5 transition-colors hover:border-[#454545] hover:bg-[#161616]">

            <div className="flex items-start gap-3">

                <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border ${style}`}>
                    <Icon size={15} />
                </div>

                <div className="min-w-0 flex-1">

                    <div className="flex flex-wrap items-center gap-1.5">

                        <span className={`rounded-sm border px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider ${style}`}>
                            {alert.severity}
                        </span>

                        <span className="rounded-sm border border-[#303030] bg-[#1C1C1C] px-1.5 py-0.5 text-[10px] font-medium tracking-wider text-[#A3A3A3]">
                            {alert.category}
                        </span>

                        {alert.simulated && (
                            <span className="rounded-sm border border-purple-500/30 bg-purple-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-purple-300">
                                SIMULATED
                            </span>
                        )}

                    </div>

                    <h3 className="mt-2 text-xs font-semibold leading-snug text-[#E8E8E8]">
                        {alert.title}
                    </h3>

                    <p className="mt-1 text-xs leading-relaxed text-[#A3A3A3]">
                        {alert.description}
                    </p>

                    <div className="mt-2 flex items-center gap-1.5 font-mono text-[11px] tabular-nums text-[#737373]">
                        <Clock size={12} className="shrink-0 text-[#737373]" />
                        <span>{alert.timestamp_type || "Time"}: {formattedTime}</span>
                    </div>

                    {alert.recommended_action && (
                        <div className="mt-2.5 rounded-sm border border-[#303030] bg-[#161616] px-3 py-2 text-xs">

                            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#C48A42]">
                                Recommended action
                            </span>

                            <p className="mt-1 leading-relaxed text-[#A3A3A3]">
                                {alert.recommended_action}
                            </p>

                        </div>
                    )}

                </div>

            </div>

        </article>
    );
}
