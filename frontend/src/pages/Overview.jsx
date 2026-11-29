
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
            <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">

                {error ? (
                    <>
                        <AlertTriangle size={40} className="text-red-400" />

                        <p className="text-red-400">{error}</p>
                    </>
                ) : (
                    <>
                        <LoaderCircle
                            size={40}
                            className="animate-spin text-cyan-400"
                        />

                        <p className="text-slate-400">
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
        <div className="space-y-6">

            <section className="flex flex-wrap items-center justify-between gap-4">

                <div>

                    <p className="text-[10px] font-semibold tracking-[0.25em] text-cyan-400">
                        COMMAND CENTRE / OVERVIEW
                    </p>

                    <h1 className="mt-2 text-3xl font-bold text-slate-100">
                        Mission Overview
                    </h1>

                    <p className="mt-2 text-sm text-slate-400">
                        Integrated space surveillance and predictive orbital intelligence
                    </p>

                </div>

                <div className="text-right text-xs text-slate-500">

                    <p>{hours}-hour planning horizon</p>

                    <p className="mt-1">
                        {loading
                            ? "Updating mission..."
                            : lastUpdated
                                ? `Received: ${lastUpdated.toLocaleTimeString()}`
                                : ""}
                    </p>

                </div>

            </section>

            {error && (
                <div className="rounded-lg border border-red-900 bg-red-950/20 p-4 text-sm text-red-400">
                    Refresh failed: {error}. Displaying previously received data.
                </div>
            )}

            <div className="rounded-lg border border-cyan-900/60 bg-cyan-950/10 px-4 py-3 text-xs text-cyan-300">

                {mode === "demo"
                    ? "DEMO MODE — Real orbital catalogue with simulated sensor measurements and anomaly scenarios."
                    : "CATALOGUE MODE — Catalogue-based orbital assessment. Sensor operations remain simulated."}

            </div>

            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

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

            <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">

                <div className="space-y-6 xl:col-span-2">

                    <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#111b2d]">

                        <div className="flex items-center justify-between border-b border-slate-800 p-5">

                            <div className="flex items-center gap-3">
                                <Globe2 size={20} className="text-cyan-400" />
                                <h2 className="font-semibold">
                                    Orbital Surveillance
                                </h2>
                            </div>

                            <Link
                                to="/tracking"
                                className="flex items-center gap-2 text-xs text-cyan-400"
                            >
                                Open Tracking
                                <ArrowRight size={14} />
                            </Link>

                        </div>

                        <div className="flex min-h-80 flex-col items-center justify-center gap-4 bg-[#060c17] p-6">

                            <Globe2
                                size={110}
                                strokeWidth={0.7}
                                className="text-cyan-800"
                            />

                            <p className="text-sm text-slate-400">
                                Interactive 3D orbital visualisation
                            </p>

                            <p className="text-xs text-slate-600">
                                Cesium tracking module — Phase 9.3
                            </p>

                        </div>

                    </div>

                    <div className="rounded-xl border border-slate-800 bg-[#111b2d] p-5">

                        <div className="mb-5 flex items-center gap-3">

                            <Activity size={20} className="text-cyan-400" />

                            <h2 className="font-semibold">
                                Mission Alert Distribution
                            </h2>

                        </div>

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
                                    <div key={severity} className="mb-5">

                                        <div className="mb-2 flex justify-between text-xs">

                                            <span style={{ color: colors[index] }}>
                                                {severity}
                                            </span>

                                            <span className="text-slate-400">
                                                {count}
                                            </span>

                                        </div>

                                        <div className="h-2 overflow-hidden rounded-full bg-slate-800">

                                            <div
                                                className="h-full rounded-full transition-all duration-500"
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

                <div className="space-y-6">

                    <ModuleStatus modules={mission.module_status} />

                    <section className="rounded-xl border border-slate-800 bg-[#111b2d] p-5">

                        <div className="mb-4 flex items-center justify-between">

                            <h2 className="font-semibold">
                                Mission Alerts
                            </h2>

                            <Link
                                to="/alerts"
                                className="text-xs text-cyan-400"
                            >
                                View all
                            </Link>

                        </div>

                        <div className="max-h-[600px] space-y-3 overflow-y-auto">

                            {alerts.length === 0 ? (
                                <p className="py-5 text-center text-sm text-slate-500">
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
                <section className="rounded-xl border border-amber-900 bg-amber-950/20 p-5">

                    <h2 className="font-semibold text-amber-400">
                        Mission Warnings
                    </h2>

                    {mission.warnings.map((warning, index) => (
                        <p
                            key={index}
                            className="mt-2 text-xs text-amber-300"
                        >
                            {typeof warning === "string"
                                ? warning
                                : JSON.stringify(warning)}
                        </p>
                    ))}

                </section>
            )}

        </div>
    );
}
