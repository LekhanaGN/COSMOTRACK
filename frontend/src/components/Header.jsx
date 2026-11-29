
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
        "max-w-48 rounded-lg border border-slate-700 bg-[#111b2d] px-3 py-2 text-xs text-slate-300 outline-none focus:border-cyan-500";

    return (
        <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#0b1322]/95 backdrop-blur">

            <div className="flex flex-wrap items-center gap-3 px-4 py-4 md:px-6">

                <button
                    onClick={onMenuClick}
                    aria-label="Open navigation"
                    className="text-slate-400 lg:hidden"
                >
                    <Menu size={24} />
                </button>

                <div className="flex items-center gap-2">

                    <span
                        className={`h-2 w-2 rounded-full ${status === "OPERATIONAL"
                            ? "bg-emerald-400"
                            : status === "DISCONNECTED"
                                ? "bg-red-400"
                                : "bg-amber-400"
                            }`}
                    />

                    <span
                        className={`text-xs font-semibold ${status === "OPERATIONAL"
                            ? "text-emerald-400"
                            : status === "DISCONNECTED"
                                ? "text-red-400"
                                : "text-amber-400"
                            }`}
                    >
                        {status}
                    </span>

                </div>

                <div className="ml-auto flex items-center gap-2 font-mono text-xs text-slate-400">
                    <Clock size={15} />
                    {utcTime} UTC
                </div>

                <button
                    onClick={refresh}
                    disabled={loading}
                    aria-label="Refresh mission data"
                    className="rounded-lg border border-slate-700 p-2 text-cyan-400 hover:bg-slate-800 disabled:opacity-50"
                >
                    <RefreshCw
                        size={17}
                        className={loading ? "animate-spin" : ""}
                    />
                </button>

            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-slate-800/60 px-4 py-3 md:px-6">

                <Satellite size={17} className="text-cyan-400" />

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

                <span className="ml-auto text-[10px] tracking-wider text-amber-400">
                    SIMULATED SENSOR OPERATIONS
                </span>

            </div>

        </header>
    );
}
