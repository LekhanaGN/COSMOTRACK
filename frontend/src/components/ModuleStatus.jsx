
import { Activity } from "lucide-react";

export default function ModuleStatus({ modules = {} }) {
    return (
        <section className="rounded border border-[#303030] bg-[#161616] p-4">

            <div className="mb-3 flex items-center justify-between gap-3 border-b border-[#303030] pb-2.5">
                <div className="flex items-center gap-2">
                    <div className="flex h-6 w-6 items-center justify-center rounded border border-[#9B6B35]/50 bg-[#302419] text-[#C48A42]">
                        <Activity size={14} />
                    </div>

                    <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E8E8E8]">
                        Subsystem Health
                    </h2>
                </div>

                <span className="font-mono text-[10px] uppercase tracking-wider text-[#737373]">
                    {Object.keys(modules).length} modules
                </span>
            </div>

            <div className="divide-y divide-[#262626]">
                {Object.entries(modules).map(([name, details]) => {
                    const status =
                        typeof details === "string"
                            ? details
                            : details?.status || "UNKNOWN";

                    const badgeStyle =
                        status === "AVAILABLE"
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                            : status === "DISABLED"
                                ? "border-[#303030] bg-[#1C1C1C] text-[#A3A3A3]"
                                : "border-amber-500/30 bg-amber-500/10 text-amber-400";

                    return (
                        <div
                            key={name}
                            className="flex items-center justify-between gap-2 py-2 first:pt-0.5 last:pb-0"
                        >

                            <span className="text-xs font-medium capitalize text-[#A3A3A3]">
                                {name.replaceAll("_", " ")}
                            </span>

                            <span className={`inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 font-mono text-[10px] font-medium tracking-wider ${badgeStyle}`}>

                                <span className="h-1.5 w-1.5 rounded-full bg-current" />

                                {status}

                            </span>

                        </div>
                    );
                })}
            </div>

        </section>
    );
}
