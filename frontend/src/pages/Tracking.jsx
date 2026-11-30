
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
        <div className="space-y-4">

            {/* PAGE HEADER */}

            <section className="border-b border-[#303030] pb-3.5">

                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#C48A42]">
                    COMMAND CENTRE / TRACKING
                </p>

                <h1 className="mt-1 text-xl font-semibold tracking-tight text-[#E8E8E8]">
                    Satellite Tracking
                </h1>

                <p className="mt-1 text-xs text-[#A3A3A3]">
                    Three-dimensional orbital surveillance
                    and catalogue intelligence
                </p>

            </section>

            {/* STATISTICS */}

            <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">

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

            <section className="overflow-hidden rounded border border-[#303030] bg-[#161616]">

                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#303030] px-4 py-3">

                    <div className="flex items-center gap-2.5">

                        <div className="flex h-7 w-7 items-center justify-center rounded border border-[#9B6B35]/50 bg-[#302419] text-[#C48A42]">
                            <Globe2 size={15} />
                        </div>

                        <div>

                            <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E8E8E8]">
                                3D Orbital Surveillance
                            </h2>

                            <p className="mt-0.5 text-[11px] text-[#737373]">
                                Real-time propagated orbital surveillance
                            </p>

                        </div>

                    </div>

                    <span className="rounded-sm border border-[#9B6B35]/60 bg-[#302419] px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-widest text-[#C48A42]">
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

            <section className="rounded border border-[#303030] bg-[#161616] p-4">

                <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#E8E8E8]">
                    Orbital Object Legend
                </h2>

                <div className="flex flex-wrap gap-2.5 text-xs text-[#E8E8E8]">

                    <div className="flex items-center gap-2 rounded-sm border border-[#303030] bg-[#101010] px-2.5 py-1">
                        <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" />
                        Active Satellite
                    </div>

                    <div className="flex items-center gap-2 rounded-sm border border-[#303030] bg-[#101010] px-2.5 py-1">
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                        Space Station
                    </div>

                    <div className="flex items-center gap-2 rounded-sm border border-[#303030] bg-[#101010] px-2.5 py-1">
                        <span className="h-2.5 w-2.5 rounded-full bg-orange-400" />
                        Space Debris
                    </div>

                    <div className="flex items-center gap-2 rounded-sm border border-[#303030] bg-[#101010] px-2.5 py-1">
                        <span className="h-2.5 w-2.5 rounded-full bg-purple-400" />
                        Ground Station
                    </div>

                    <div className="flex items-center gap-2 rounded-sm border border-[#303030] bg-[#101010] px-2.5 py-1">
                        <span className="h-0.5 w-5 bg-yellow-400" />
                        Predicted Orbital Trajectory
                    </div>

                </div>

                <p className="mt-3.5 border-t border-[#303030] pt-2.5 text-xs leading-relaxed text-[#737373]">
                    Orbital positions are propagated from CelesTrak
                    catalogue data using Skyfield and SGP4.
                    Positions are refreshed automatically.
                    Sensor operations are simulated.
                </p>

            </section>

        </div>
    );
}
