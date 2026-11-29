
import { useState } from "react";

import {
    Bell,
    ShieldAlert,
    Activity,
    AlertTriangle,
    Search,
} from "lucide-react";

import useMissionContext from "../context/useMissionContext";

import StatCard from "../components/StatCard";
import AlertCard from "../components/AlertCard";

export default function Alerts() {
    const { mission, loading, error } = useMissionContext();

    const [severity, setSeverity] = useState("ALL");
    const [category, setCategory] = useState("ALL");
    const [search, setSearch] = useState("");

    const feed = mission?.alert_feed;

    const alerts = feed?.alerts || [];

    const filtered = alerts.filter((alert) => {
        const matchesSeverity =
            severity === "ALL" ||
            alert.severity === severity;

        const matchesCategory =
            category === "ALL" ||
            alert.category === category;

        const text = [
            alert.title,
            alert.description,
            alert.norad_id,
            alert.category,
            alert.severity,
            JSON.stringify(alert.details ?? {}),
        ].join(" ").toLowerCase();

        return (
            matchesSeverity &&
            matchesCategory &&
            text.includes(search.toLowerCase())
        );
    });

    const controlStyle =
        "rounded border border-[#303030] bg-[#101010] px-3 py-2 text-xs font-medium text-[#E8E8E8] outline-none transition placeholder:text-[#737373] hover:border-[#454545] focus:border-[#C48A42]";

    return (
        <div className="space-y-4">

            <div className="border-b border-[#303030] pb-3.5">

                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#C48A42]">
                    COMMAND CENTRE / ALERTS
                </p>

                <h1 className="mt-1 text-xl font-semibold tracking-tight text-[#E8E8E8]">
                    Alert Centre
                </h1>

                <p className="mt-1 text-xs text-[#A3A3A3]">
                    Unified conjunction and anomaly intelligence
                </p>

            </div>

            {error && (
                <div className="flex items-center gap-2 rounded border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
                    <AlertTriangle size={15} className="shrink-0 text-red-400" />
                    <span>{error}</span>
                </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

                <StatCard
                    title="Total Alerts"
                    value={feed?.total_alerts}
                    icon={Bell}
                    color="#C48A42"
                />

                <StatCard
                    title="Critical"
                    value={feed?.severity_counts?.CRITICAL}
                    icon={AlertTriangle}
                    color="#f87171"
                />

                <StatCard
                    title="Conjunction Alerts"
                    value={feed?.conjunction_alerts}
                    icon={ShieldAlert}
                    color="#fbbf24"
                />

                <StatCard
                    title="Anomaly Alerts"
                    value={feed?.anomaly_alerts}
                    icon={Activity}
                    color="#c084fc"
                />

            </div>

            <section className="rounded border border-[#303030] bg-[#161616] p-4">

                <div className="flex flex-wrap items-center gap-2.5">

                    <div className="relative min-w-52 flex-1">

                        <Search
                            size={14}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#737373]"
                        />

                        <input
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search alerts or NORAD ID..."
                            aria-label="Search alerts"
                            className={`${controlStyle} w-full pl-8`}
                        />

                    </div>

                    <select
                        value={severity}
                        onChange={(event) =>
                            setSeverity(event.target.value)
                        }
                        aria-label="Filter severity"
                        className={controlStyle}
                    >
                        <option value="ALL">All Severities</option>
                        <option value="CRITICAL">Critical</option>
                        <option value="HIGH">High</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="LOW">Low</option>
                    </select>

                    <select
                        value={category}
                        onChange={(event) =>
                            setCategory(event.target.value)
                        }
                        aria-label="Filter category"
                        className={controlStyle}
                    >
                        <option value="ALL">All Categories</option>
                        <option value="CONJUNCTION">Conjunctions</option>
                        <option value="ANOMALY">Anomalies</option>
                    </select>

                </div>

                <div className="my-3.5 flex items-center justify-between border-b border-[#303030] pb-2.5 font-mono text-[11px] tabular-nums text-[#A3A3A3]">
                    <span>
                        {loading && !mission
                            ? "Loading alerts..."
                            : `Showing ${filtered.length} of ${alerts.length} loaded alerts`}
                    </span>
                </div>

                <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">

                    {filtered.map((alert, index) => (
                        <AlertCard
                            key={`${alert.category}-${alert.alert_id ?? index}`}
                            alert={alert}
                        />
                    ))}

                </div>

                {!loading && filtered.length === 0 && (
                    <div className="rounded border border-[#303030] bg-[#101010] py-10 text-center text-xs text-[#737373]">
                        No alerts match the selected filters.
                    </div>
                )}

            </section>

        </div>
    );
}
