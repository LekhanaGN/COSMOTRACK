
import { Activity } from "lucide-react";

export default function ModuleStatus({ modules = {} }) {
    return (
        <section className="rounded-xl border border-slate-800 bg-[#111b2d] p-5">

            <div className="mb-4 flex items-center gap-3">
                <Activity size={20} className="text-cyan-400" />

                <h2 className="font-semibold">
                    Subsystem Health
                </h2>
            </div>

            {Object.entries(modules).map(([name, details]) => {
                const status =
                    typeof details === "string"
                        ? details
                        : details?.status || "UNKNOWN";

                const color =
                    status === "AVAILABLE"
                        ? "text-emerald-400"
                        : status === "DISABLED"
                            ? "text-slate-500"
                            : "text-amber-400";

                return (
                    <div
                        key={name}
                        className="flex items-center justify-between gap-2 border-b border-slate-800 py-3 last:border-0"
                    >

                        <span className="text-sm capitalize text-slate-400">
                            {name.replaceAll("_", " ")}
                        </span>

                        <span className={`flex items-center gap-2 text-xs ${color}`}>

                            <span className="h-1.5 w-1.5 rounded-full bg-current" />

                            {status}

                        </span>

                    </div>
                );
            })}

        </section>
    );
}
