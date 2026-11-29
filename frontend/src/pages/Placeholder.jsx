
import { Construction } from "lucide-react";

export default function Placeholder({
    title,
    description,
    phase,
}) {
    return (
        <div className="space-y-6">

            <div>

                <p className="text-[10px] tracking-[0.25em] text-cyan-400">
                    COMMAND CENTRE / {title.toUpperCase()}
                </p>

                <h1 className="mt-2 text-3xl font-bold">
                    {title}
                </h1>

                <p className="mt-2 text-sm text-slate-400">
                    {description}
                </p>

            </div>

            <section className="flex min-h-[60vh] flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-[#111b2d] p-8">

                <Construction
                    size={60}
                    strokeWidth={1}
                    className="text-cyan-600"
                />

                <h2 className="mt-6 text-xl font-semibold">
                    {title} Module
                </h2>

                <p className="mt-3 text-center text-sm text-slate-400">
                    Backend implemented. Frontend visualisation pending.
                </p>

                <span className="mt-5 rounded-lg border border-cyan-900 bg-cyan-950/20 px-4 py-2 text-xs text-cyan-400">
                    Phase {phase}
                </span>

            </section>

        </div>
    );
}
