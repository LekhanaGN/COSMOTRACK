
import { useState, useEffect } from "react";

import {
    Menu,
    RefreshCw,
    Clock,
    Satellite,
} from "lucide-react";

import useMissionContext from "../context/useMissionContext";

export default function Header({ onMenuClick }) {
    const [time, setTime] = useState(new Date());

    const {
        mission,
        loading,
        error,
        refresh,
        noradId,
        setNoradId,
        hours,
        setHours,
        mode,
        setMode,
        satellites,
    } = useMissionContext();

    useEffect(() => {
        const timer = setInterval(() => {
            setTime(new Date());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    const status = error
        ? "DISCONNECTED"
        : mission?.system_status || "INITIALISING";

    const utcTime = time
        .toISOString()
        .slice(11, 19);

    const options = satellites
        .map((satellite) => ({
            id: Number(
                satellite.norad_id ??
                satellite.NORAD_CAT_ID ??
                satellite.id
            ),
            name:
                satellite.name ??
                satellite.OBJECT_NAME ??
                satellite.object_name ??
                "Satellite",
        }))
        .filter((satellite) => Number.isFinite(satellite.id));

    if (!options.some((satellite) => satellite.id === noradId)) {
        options.unshift({
            id: noradId,
            name: noradId === 25544 ? "ISS" : "Selected satellite",
        });
    }

    const selectStyle =
        "max-w-52 rounded border border-[#303030] bg-[#161616] px-2.5 py-1.5 text-xs font-medium text-[#E8E8E8] outline-none transition hover:border-[#454545] focus:border-[#C48A42]";

    return (
        <header className="sticky top-0 z-30 border-b border-[#303030] bg-[#101010]">

            <div className="flex flex-wrap items-center gap-3 px-4 py-2.5 md:px-5">

                <button
                    onClick={onMenuClick}
                    aria-label="Open navigation"
                    className="rounded border border-[#303030] bg-[#161616] p-1.5 text-[#A3A3A3] transition hover:bg-[#252525] hover:text-[#E8E8E8] lg:hidden"
                >
                    <Menu size={18} />
                </button>

                <div
                    className={`flex items-center gap-2 rounded border px-2.5 py-1 ${status === "OPERATIONAL"
                        ? "border-emerald-500/30 bg-emerald-500/10"
                        : status === "DISCONNECTED"
                            ? "border-red-500/30 bg-red-500/10"
                            : "border-amber-500/30 bg-amber-500/10"
                        }`}
                >

                    <span
                        className={`h-1.5 w-1.5 rounded-full ${status === "OPERATIONAL"
                            ? "bg-emerald-400"
                            : status === "DISCONNECTED"
                                ? "bg-red-400"
                                : "bg-amber-400"
                            }`}
                    />

                    <span
                        className={`font-mono text-[11px] font-medium tracking-wider ${status === "OPERATIONAL"
                            ? "text-emerald-400"
                            : status === "DISCONNECTED"
                                ? "text-red-400"
                                : "text-amber-400"
                            }`}
                    >
                        {status}
                    </span>

                </div>

                <div className="ml-auto flex items-center gap-2">
                    <div className="flex items-center gap-2 rounded border border-[#303030] bg-[#161616] px-2.5 py-1 font-mono text-xs tabular-nums text-[#E8E8E8]">
                        <Clock size={13} className="text-[#C48A42]" />
                        <span>{utcTime} UTC</span>
                    </div>

                    <button
                        onClick={refresh}
                        disabled={loading}
                        aria-label="Refresh mission data"
                        title="Refresh mission data"
                        className="flex items-center gap-1.5 rounded border border-[#303030] bg-[#1C1C1C] px-2.5 py-1 text-xs font-medium text-[#C48A42] transition hover:border-[#9B6B35] hover:bg-[#252525] disabled:opacity-50"
                    >
                        <RefreshCw
                            size={14}
                            className={loading ? "animate-spin" : ""}
                        />
                        <span className="hidden sm:inline">Sync</span>
                    </button>
                </div>

            </div>

            <div className="flex flex-wrap items-center gap-2.5 border-t border-[#303030] bg-[#0c0c0c] px-4 py-2 md:px-5">

                <div className="flex items-center gap-2 text-[#A3A3A3]">
                    <Satellite size={14} className="text-[#C48A42]" />
                    <span className="hidden text-[10px] font-medium uppercase tracking-[0.15em] text-[#737373] sm:inline">
                        Mission Context
                    </span>
                </div>

                <select
                    aria-label="Selected satellite"
                    value={noradId}
                    onChange={(event) =>
                        setNoradId(Number(event.target.value))
                    }
                    className={selectStyle}
                >
                    {options.map((satellite) => (
                        <option
                            key={satellite.id}
                            value={satellite.id}
                        >
                            {satellite.name} ({satellite.id})
                        </option>
                    ))}
                </select>

                <select
                    aria-label="Planning horizon"
                    value={hours}
                    onChange={(event) =>
                        setHours(Number(event.target.value))
                    }
                    className={selectStyle}
                >
                    <option value={1}>1 Hour Horizon</option>
                    <option value={3}>3 Hour Horizon</option>
                    <option value={6}>6 Hour Horizon</option>
                    <option value={12}>12 Hour Horizon</option>
                    <option value={24}>24 Hour Horizon</option>
                </select>

                <select
                    aria-label="Operating mode"
                    value={mode}
                    onChange={(event) =>
                        setMode(event.target.value)
                    }
                    className={selectStyle}
                >
                    <option value="demo">Demo Mode</option>
                    <option value="catalogue">Catalogue Mode</option>
                </select>

                <span className="ml-auto rounded border border-[#9B6B35]/50 bg-[#302419] px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-wider text-[#C48A42]">
                    SIMULATED SENSOR OPERATIONS
                </span>

            </div>

        </header>
    );
}
