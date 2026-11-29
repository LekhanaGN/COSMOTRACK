
import { NavLink } from "react-router-dom";

import {
    Orbit,
    LayoutDashboard,
    Globe2,
    Radar,
    ShieldAlert,
    BrainCircuit,
    CalendarClock,
    Bell,
    X,
} from "lucide-react";

import useMissionContext from "../context/useMissionContext";

const navigation = [
    {
        name: "Mission Overview",
        path: "/",
        icon: LayoutDashboard,
    },
    {
        name: "Satellite Tracking",
        path: "/tracking",
        icon: Globe2,
    },
    {
        name: "Sensor Fusion",
        path: "/fusion",
        icon: Radar,
    },
    {
        name: "Conjunctions",
        path: "/conjunctions",
        icon: ShieldAlert,
    },
    {
        name: "AI Anomalies",
        path: "/anomalies",
        icon: BrainCircuit,
    },
    {
        name: "Sensor Scheduler",
        path: "/scheduler",
        icon: CalendarClock,
    },
    {
        name: "Alert Centre",
        path: "/alerts",
        icon: Bell,
    },
];

export default function Sidebar({ open, onClose }) {
    const { mission, error } = useMissionContext();

    const connected = Boolean(mission) && !error;

    return (
        <>
            {open && (
                <div
                    className="fixed inset-0 z-40 bg-black/60 lg:hidden"
                    onClick={onClose}
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-800 bg-[#0b1322] transition-transform duration-300 lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                <div className="flex items-center gap-3 border-b border-slate-800 px-5 py-7">

                    <Orbit size={36} className="shrink-0 text-cyan-400" />

                    <div>
                        <h1 className="text-lg font-bold tracking-widest text-cyan-400">
                            COSMOTRACK
                        </h1>

                        <p className="mt-1 text-[9px] tracking-widest text-slate-500">
                            SPACE DOMAIN AWARENESS
                        </p>
                    </div>

                    <button
                        onClick={onClose}
                        aria-label="Close navigation"
                        className="ml-auto text-slate-400 lg:hidden"
                    >
                        <X size={20} />
                    </button>

                </div>

                <div className="px-5 pb-3 pt-7 text-[10px] font-semibold tracking-[0.2em] text-slate-500">
                    COMMAND CENTRE
                </div>

                <nav className="flex-1 space-y-1 overflow-y-auto px-3">

                    {navigation.map(({ name, path, icon: Icon }) => (

                        <NavLink
                            key={path}
                            to={path}
                            end={path === "/"}
                            onClick={onClose}
                            className={({ isActive }) =>
                                `flex items-center gap-3 rounded-lg border px-4 py-3 text-sm transition-all ${isActive
                                    ? "border-cyan-900 bg-cyan-950/40 text-cyan-400"
                                    : "border-transparent text-slate-400 hover:bg-slate-800/50 hover:text-slate-100"
                                }`
                            }
                        >
                            <Icon size={19} />

                            <span>{name}</span>

                            {path === "/alerts" &&
                                mission?.alert_feed?.total_alerts > 0 && (
                                    <span className="ml-auto rounded bg-amber-950 px-2 py-1 text-[10px] text-amber-400">
                                        {mission.alert_feed.total_alerts}
                                    </span>
                                )}
                        </NavLink>

                    ))}

                </nav>

                <div className="border-t border-slate-800 p-5">

                    <div className="flex items-center gap-2 text-xs">

                        <span
                            className={`h-2 w-2 rounded-full ${connected
                                ? "bg-emerald-400"
                                : "bg-amber-400"
                                }`}
                        />

                        <span className="text-slate-400">
                            {connected
                                ? "Backend connected"
                                : "Backend unavailable or loading"}
                        </span>

                    </div>

                    <p className="mt-3 text-xs text-slate-500">
                        CosmoTrack v1.0.0
                    </p>

                    <p className="mt-1 text-[10px] text-slate-600">
                        Indigenous SDA Demonstrator
                    </p>

                </div>

            </aside>
        </>
    );
}
