
import {
    Globe2,
    Satellite,
    Database,
    RadioTower,
    Navigation,
} from "lucide-react";

import useMissionContext from "../context/useMissionContext";

import EarthViewer from "../components/EarthViewer";
import StatCard from "../components/StatCard";

export default function Tracking() {
    const {
        mission,
        noradId,
        setNoradId,
        satellites,
    } = useMissionContext();

    const selected = satellites.find(
        (satellite) =>
            Number(
                satellite.norad_id ??
                satellite.NORAD_CAT_ID ??
                satellite.id
            ) === noradId
    );

    const selectedName =
        selected?.name ??
        selected?.OBJECT_NAME ??
        selected?.object_name ??
        (noradId === 25544 ? "ISS" : "Selected object");

    return (
        <div className="space-y-6">

            {/* PAGE HEADER */}

            <section>

                <p className="text-[10px] font-semibold tracking-[0.25em] text-cyan-400">
                    COMMAND CENTRE / TRACKING
                </p>

                <h1 className="mt-2 text-3xl font-bold">
                    Satellite Tracking
                </h1>

                <p className="mt-2 text-sm text-slate-400">
                    Three-dimensional orbital surveillance
                    and catalogue intelligence
                </p>

            </section>

            {/* STATISTICS */}

            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                <StatCard
                    title="Catalogue Objects"
                    value={mission?.catalogue?.total_objects}
                    icon={Database}
                    color="#22d3ee"
                    subtitle="Real orbital catalogue"
                />

                <StatCard
                    title="Selected Satellite"
                    value={selectedName}
                    icon={Satellite}
                    color="#4ade80"
                    subtitle={`NORAD ID: ${noradId}`}
                />

                <StatCard
                    title="Propagation Engine"
                    value="SGP4"
                    icon={Navigation}
                    color="#c084fc"
                    subtitle="Skyfield orbital propagation"
                />

                <StatCard
                    title="Sensor Operations"
                    value="SIMULATED"
                    icon={RadioTower}
                    color="#fbbf24"
                    subtitle="Technology demonstrator"
                />

            </section>

            {/* EARTH VISUALISATION */}

            <section className="overflow-hidden rounded-xl border border-slate-800 bg-[#111b2d]">

                <div className="flex items-center justify-between border-b border-slate-800 p-5">

                    <div className="flex items-center gap-3">

                        <Globe2
                            size={22}
                            className="text-cyan-400"
                        />

                        <div>

                            <h2 className="font-semibold">
                                3D Orbital Surveillance
                            </h2>

                            <p className="mt-1 text-xs text-slate-500">
                                Real-time propagated orbital surveillance
                            </p>

                        </div>

                    </div>

                    <span className="rounded border border-cyan-900 bg-cyan-950/30 px-3 py-1 text-[10px] tracking-widest text-cyan-400">
                        3D VIEW
                    </span>

                </div>

                <EarthViewer
                    height="600px"
                    selectedId={Number(noradId)}
                    onSelectSatellite={setNoradId}
                />

            </section>

            {/* VISUALISATION LEGEND */}

            <section className="rounded-xl border border-slate-800 bg-[#111b2d] p-5">

                <h2 className="mb-4 font-semibold">
                    Orbital Object Legend
                </h2>

                <div className="flex flex-wrap gap-6 text-xs text-slate-400">

                    <div className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-full bg-cyan-400" />
                        Active Satellite
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-full bg-emerald-400" />
                        Space Station
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-full bg-orange-400" />
                        Space Debris
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="h-3 w-3 rounded-full bg-purple-400" />
                        Ground Station
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="h-0.5 w-6 bg-yellow-400" />
                        Predicted Orbital Trajectory
                    </div>

                </div>

                <p className="mt-5 text-xs text-slate-500">
                    Orbital positions are propagated from CelesTrak
                    catalogue data using Skyfield and SGP4.
                    Positions are refreshed automatically.
                    Sensor operations are simulated.
                </p>

            </section>

        </div>
    );
}
