
import { Link } from "react-router-dom";

import {
    Database,
    ShieldAlert,
    CalendarClock,
    Radar,
    Activity,
    ArrowRight,
    Globe2,
    LoaderCircle,
    AlertTriangle,
} from "lucide-react";

import useMissionContext from "../context/useMissionContext";

import StatCard from "../components/StatCard";
import AlertCard from "../components/AlertCard";
import ModuleStatus from "../components/ModuleStatus";

export default function Overview() {
    const {
        mission,
        loading,
        error,
        lastUpdated,
        hours,
        mode,
    } = useMissionContext();

    if (!mission) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 rounded border border-[#303030] bg-[#161616] p-8">

                {error ? (
                    <>
                        <div className="flex h-10 w-10 items-center justify-center rounded border border-red-500/35 bg-red-500/10 text-red-400">
                            <AlertTriangle size={20} />
                        </div>

                        <p className="text-xs font-medium text-red-400">{error}</p>
                    </>
                ) : (
                    <>
                        <LoaderCircle
                            size={28}
                            className="animate-spin text-[#C48A42]"
                        />

                        <p className="text-xs text-[#A3A3A3]">
                            Initialising mission intelligence...
                        </p>
                    </>
                )}

            </div>
        );
    }

    const alerts = mission.alert_feed?.alerts || [];

    const criticalAlerts =
        mission.alert_feed?.severity_counts?.CRITICAL ?? 0;

    const improvement =
        mission.fusion?.improvement_percent;

    const improvementValue =
        typeof improvement === "number"
            ? `${improvement.toFixed(1)}%`
            : "—";

    const scheduled =
        mission.scheduler?.total_scheduled;

    return (
        <div className="space-y-4">

            <section className="flex flex-wrap items-end justify-between gap-4 border-b border-[#303030] pb-3.5">

                <div>

                    <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#C48A42]">
                        COMMAND CENTRE / OVERVIEW
                    </p>

                    <h1 className="mt-1 text-xl font-semibold tracking-tight text-[#E8E8E8]">
                        Mission Overview
                    </h1>

                    <p className="mt-1 text-xs text-[#A3A3A3]">
                        Integrated space surveillance and predictive orbital intelligence
                    </p>

                </div>

                <div className="flex flex-col items-start gap-0.5 rounded border border-[#303030] bg-[#161616] px-3 py-1.5 text-right font-mono text-[11px] tabular-nums text-[#A3A3A3] sm:items-end">

                    <p className="text-[#E8E8E8]">{hours}-hour planning horizon</p>

                    <p className="text-[#737373]">
                        {loading
                            ? "Updating mission..."
                            : lastUpdated
                                ? `Received: ${lastUpdated.toLocaleTimeString()}`
                                : ""}
                    </p>

                </div>

            </section>

            {error && (
                <div className="flex items-center gap-2 rounded border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
                    <AlertTriangle size={15} className="shrink-0 text-red-400" />
                    <span>Refresh failed: {error}. Displaying previously received data.</span>
                </div>
            )}

            <div className="flex items-center gap-2.5 rounded border border-[#9B6B35]/50 bg-[#302419] px-3.5 py-2 text-xs font-medium text-[#E8E8E8]">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#C48A42]" />
                <span>
                    {mode === "demo"
                        ? "DEMO MODE — Real orbital catalogue with simulated sensor measurements and anomaly scenarios."
                        : "CATALOGUE MODE — Catalogue-based orbital assessment. Sensor operations remain simulated."}
                </span>
            </div>

            <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

                <StatCard
                    title="Tracked Objects"
                    value={mission.catalogue?.total_objects}
                    icon={Database}
                    color="#22d3ee"
                    subtitle="Orbital catalogue"
                />

                <StatCard
                    title="Critical Alerts"
                    value={criticalAlerts}
                    icon={ShieldAlert}
                    color="#f87171"
                    subtitle="Highest severity mission alerts"
                />

                <StatCard
                    title="EKF Improvement"
                    value={improvementValue}
                    icon={Radar}
                    color="#4ade80"
                    subtitle="Simulated sensor fusion"
                />

                <StatCard
                    title="Scheduled Observations"
                    value={scheduled}
                    icon={CalendarClock}
                    color="#c084fc"
                    subtitle="Autonomous sensor allocation"
                />

            </section>

            <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">

                <div className="space-y-4 xl:col-span-2">

                    <div className="overflow-hidden rounded border border-[#303030] bg-[#161616]">

                        <div className="flex items-center justify-between border-b border-[#303030] px-4 py-3">

                            <div className="flex items-center gap-2">
                                <div className="flex h-6 w-6 items-center justify-center rounded border border-[#9B6B35]/50 bg-[#302419] text-[#C48A42]">
                                    <Globe2 size={14} />
                                </div>
                                <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E8E8E8]">
                                    Orbital Surveillance
                                </h2>
                            </div>

                            <Link
                                to="/tracking"
                                className="inline-flex items-center gap-1.5 rounded border border-[#9B6B35]/60 bg-[#302419] px-2.5 py-1 text-xs font-medium text-[#C48A42] transition hover:bg-[#9B6B35] hover:text-[#080808]"
                            >
                                Open Tracking
                                <ArrowRight size={12} />
                            </Link>

                        </div>

                        <div className="flex min-h-60 flex-col items-center justify-center gap-2.5 bg-[#101010] p-5">

                            <div className="flex h-16 w-16 items-center justify-center rounded border border-[#303030] bg-[#161616]">
                                <Globe2
                                    size={36}
                                    strokeWidth={1.2}
                                    className="text-[#C48A42]"
                                />
                            </div>

                            <p className="text-xs font-medium text-[#E8E8E8]">
                                Interactive 3D orbital visualisation
                            </p>

                            <p className="rounded-sm border border-[#303030] bg-[#161616] px-2.5 py-1 font-mono text-[10px] text-[#737373]">
                                Cesium tracking module — Phase 9.3
                            </p>

                        </div>

                    </div>

                    <div className="rounded border border-[#303030] bg-[#161616] p-4">

                        <div className="mb-3.5 flex items-center justify-between border-b border-[#303030] pb-2.5">

                            <div className="flex items-center gap-2">
                                <div className="flex h-6 w-6 items-center justify-center rounded border border-[#9B6B35]/50 bg-[#302419] text-[#C48A42]">
                                    <Activity size={14} />
                                </div>

                                <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E8E8E8]">
                                    Mission Alert Distribution
                                </h2>
                            </div>

                            <span className="font-mono text-[11px] tabular-nums text-[#A3A3A3]">
                                Total: {mission.alert_feed?.total_alerts ?? 0}
                            </span>

                        </div>

                        <div className="space-y-3">
                            {["CRITICAL", "HIGH", "MEDIUM", "LOW"].map(
                                (severity, index) => {
                                    const count =
                                        mission.alert_feed?.severity_counts?.[severity] ?? 0;

                                    const total =
                                        mission.alert_feed?.total_alerts || 1;

                                    const colors = [
                                        "#f87171",
                                        "#fb923c",
                                        "#fbbf24",
                                        "#60a5fa",
                                    ];

                                    return (
                                        <div key={severity}>

                                            <div className="mb-1 flex items-center justify-between text-xs">

                                                <span
                                                    className="font-mono text-[11px] font-semibold tracking-wider"
                                                    style={{ color: colors[index] }}
                                                >
                                                    {severity}
                                                </span>

                                                <span className="font-mono text-xs tabular-nums text-[#E8E8E8]">
                                                    {count}
                                                </span>

                                            </div>

                                            <div className="h-1.5 overflow-hidden rounded-sm bg-[#080808]">

                                                <div
                                                    className="h-full rounded-sm transition-all duration-300"
                                                    style={{
                                                        width: `${Math.min(100, (count / total) * 100)}%`,
                                                        backgroundColor: colors[index],
                                                    }}
                                                />

                                            </div>

                                        </div>
                                    );
                                }
                            )}
                        </div>

                    </div>

                </div>

                <div className="space-y-4">

                    <ModuleStatus modules={mission.module_status} />

                    <section className="rounded border border-[#303030] bg-[#161616] p-4">

                        <div className="mb-3 flex items-center justify-between border-b border-[#303030] pb-2.5">

                            <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E8E8E8]">
                                Mission Alerts
                            </h2>

                            <Link
                                to="/alerts"
                                className="inline-flex items-center gap-1 text-xs font-medium text-[#C48A42] transition hover:text-[#E8E8E8]"
                            >
                                View all
                                <ArrowRight size={12} />
                            </Link>

                        </div>

                        <div className="max-h-[560px] space-y-2.5 overflow-y-auto pr-1">

                            {alerts.length === 0 ? (
                                <p className="rounded border border-[#303030] bg-[#101010] py-6 text-center text-xs text-[#737373]">
                                    No mission alerts available.
                                </p>
                            ) : (
                                alerts.slice(0, 5).map((alert, index) => (
                                    <AlertCard
                                        key={`${alert.category}-${alert.alert_id ?? index}`}
                                        alert={alert}
                                    />
                                ))
                            )}

                        </div>

                    </section>

                </div>

            </section>

            {mission.warnings?.length > 0 && (
                <section className="rounded border border-amber-500/35 bg-amber-500/10 p-4">

                    <div className="flex items-center gap-2 text-amber-300">
                        <AlertTriangle size={15} />
                        <h2 className="text-xs font-semibold uppercase tracking-wider">
                            Mission Warnings
                        </h2>
                    </div>

                    <div className="mt-2 space-y-1">
                        {mission.warnings.map((warning, index) => (
                            <p
                                key={index}
                                className="text-xs leading-relaxed text-amber-200/90"
                            >
                                {typeof warning === "string"
                                    ? warning
                                    : JSON.stringify(warning)}
                            </p>
                        ))}
                    </div>

                </section>
            )}

        </div>
    );
}
