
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
                    className="fixed inset-0 z-40 bg-black/75 lg:hidden"
                    onClick={onClose}
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#303030] bg-[#101010] transition-transform duration-200 lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                <div className="flex items-center gap-3 border-b border-[#303030] px-4 py-4">

                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-[#9B6B35]/60 bg-[#302419] text-[#C48A42]">
                        <Orbit size={20} />
                    </div>

                    <div className="min-w-0">
                        <h1 className="text-sm font-semibold tracking-[0.18em] text-[#E8E8E8]">
                            COSMOTRACK
                        </h1>

                        <p className="mt-0.5 text-[9px] font-medium tracking-[0.16em] text-[#C48A42]">
                            SPACE DOMAIN AWARENESS
                        </p>
                    </div>

                    <button
                        onClick={onClose}
                        aria-label="Close navigation"
                        className="ml-auto rounded p-1 text-[#A3A3A3] transition hover:bg-[#252525] hover:text-[#E8E8E8] lg:hidden"
                    >
                        <X size={18} />
                    </button>

                </div>

                <div className="px-4 pb-1.5 pt-4 text-[10px] font-medium uppercase tracking-[0.18em] text-[#737373]">
                    COMMAND CENTRE
                </div>

                <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-1">

                    {navigation.map(({ name, path, icon: Icon }) => (

                        <NavLink
                            key={path}
                            to={path}
                            end={path === "/"}
                            onClick={onClose}
                            className={({ isActive }) =>
                                `group relative flex items-center gap-3 rounded border px-3 py-2 text-[13px] font-medium transition-colors ${isActive
                                    ? "border-[#9B6B35]/60 bg-[#302419] text-[#E8E8E8]"
                                    : "border-transparent text-[#A3A3A3] hover:border-[#303030] hover:bg-[#252525] hover:text-[#E8E8E8]"
                                }`
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    {isActive && (
                                        <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 bg-[#C48A42]" />
                                    )}

                                    <Icon
                                        size={16}
                                        className={isActive ? "text-[#C48A42]" : "text-[#737373] transition-colors group-hover:text-[#A3A3A3]"}
                                    />

                                    <span className="truncate">{name}</span>

                                    {path === "/alerts" &&
                                        mission?.alert_feed?.total_alerts > 0 && (
                                            <span className="ml-auto rounded-sm border border-amber-500/35 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-amber-300">
                                                {mission.alert_feed.total_alerts}
                                            </span>
                                        )}
                                </>
                            )}
                        </NavLink>

                    ))}

                </nav>

                <div className="border-t border-[#303030] bg-[#0c0c0c] p-3.5">

                    <div className="flex items-center gap-2 rounded border border-[#303030] bg-[#161616] px-2.5 py-2 text-xs">

                        <span
                            className={`h-2 w-2 shrink-0 rounded-full ${connected
                                ? "bg-emerald-400"
                                : "bg-amber-400"
                                }`}
                        />

                        <span className="truncate text-[11px] font-medium text-[#E8E8E8]">
                            {connected
                                ? "Backend connected"
                                : "Backend unavailable or loading"}
                        </span>

                    </div>

                    <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#737373]">
                        <span className="font-mono">CosmoTrack v1.0.0</span>
                        <span className="text-[10px]">Indigenous SDA</span>
                    </div>

                </div>

            </aside>
        </>
    );
}
