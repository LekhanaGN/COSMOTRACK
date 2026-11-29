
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
        "rounded-lg border border-slate-700 bg-[#0b1322] px-4 py-3 text-sm text-slate-300 outline-none focus:border-cyan-500";

    return (
        <div className="space-y-6">

            <div>

                <p className="text-[10px] tracking-[0.25em] text-cyan-400">
                    COMMAND CENTRE / ALERTS
                </p>

                <h1 className="mt-2 text-3xl font-bold">
                    Alert Centre
                </h1>

                <p className="mt-2 text-sm text-slate-400">
                    Unified conjunction and anomaly intelligence
                </p>

            </div>

            {error && (
                <p className="rounded border border-red-900 bg-red-950/20 p-4 text-sm text-red-400">
                    {error}
                </p>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                <StatCard
                    title="Total Alerts"
                    value={feed?.total_alerts}
                    icon={Bell}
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

            <section className="rounded-xl border border-slate-800 bg-[#111b2d] p-5">

                <div className="flex flex-wrap items-center gap-3">

                    <div className="relative min-w-48 flex-1">

                        <Search
                            size={17}
                            className="absolute left-3 top-3.5 text-slate-500"
                        />

                        <input
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search alerts or NORAD ID..."
                            aria-label="Search alerts"
                            className={`${controlStyle} w-full pl-10`}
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

                <p className="my-5 text-xs text-slate-500">
                    {loading && !mission
                        ? "Loading alerts..."
                        : `Showing ${filtered.length} of ${alerts.length} loaded alerts`}
                </p>

                <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">

                    {filtered.map((alert, index) => (
                        <AlertCard
                            key={`${alert.category}-${alert.alert_id ?? index}`}
                            alert={alert}
                        />
                    ))}

                </div>

                {!loading && filtered.length === 0 && (
                    <p className="py-12 text-center text-sm text-slate-500">
                        No alerts match the selected filters.
                    </p>
                )}

            </section>

        </div>
    );
}
