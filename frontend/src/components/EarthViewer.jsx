
import { useEffect, useRef, useState } from "react";

import {
    Viewer,
    Cartesian3,
    Color,
    TileMapServiceImageryProvider,
    ImageryLayer,
    EllipsoidTerrainProvider,
    buildModuleUrl,
    SceneMode,
    ArcType,
    Cartesian2,
    NearFarScalar,
    VerticalOrigin,
    LabelStyle,
    ScreenSpaceEventHandler,
    ScreenSpaceEventType,
} from "cesium";

import {
    Globe2,
    LoaderCircle,
    AlertTriangle,
    RotateCcw,
    Crosshair,
    Satellite,
} from "lucide-react";

import useOrbitalTracking from "../hooks/useOrbitalTracking";

import {
    OBJECT_COLORS,
    getObjectColor,
    toCartesian,
    getOrbitPositions,
    formatCoordinate,
    formatAltitude,
    formatVelocity,
} from "../utils/orbital";

import "cesium/Build/Cesium/Widgets/widgets.css";

const STATION = {
    name: "Bengaluru Observation Station",
    latitude: 12.9716,
    longitude: 77.5946,
    elevation: 920,
};

const FILTERS = [
    {
        type: "SATELLITE",
        label: "Satellites",
        color: "#22d3ee",
    },
    {
        type: "STATION",
        label: "Stations",
        color: "#10b981",
    },
    {
        type: "DEBRIS",
        label: "Debris",
        color: "#f59e0b",
    },
];

export default function EarthViewer({
    height = "600px",
    selectedId = 25544,
    onSelectSatellite,
}) {
    const containerRef = useRef(null);
    const viewerRef = useRef(null);
    const entitiesRef = useRef(new Map());
    const orbitRef = useRef(null);

    const selectionCallbackRef = useRef(
        onSelectSatellite
    );

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [trackedId, setTrackedId] = useState(null);

    const tracking = trackedId === Number(selectedId);

    const [filters, setFilters] = useState({
        SATELLITE: true,
        STATION: true,
        DEBRIS: true,
        UNKNOWN: true,
    });

    const {
        catalogue,
        objects,
        orbit,
        selectedSatellite,
        loading: dataLoading,
        error: dataError,
        orbitError,
        lastUpdated,
        performance,
    } = useOrbitalTracking(selectedId);

    // GLOBAL SELECTION CALLBACK

    useEffect(() => {
        selectionCallbackRef.current =
            onSelectSatellite;
    }, [onSelectSatellite]);

    // INITIALISE CESIUM

    useEffect(() => {
        let active = true;
        let viewer = null;
        let clickHandler = null;
        let removeTrackingListener = null;

        const entities = entitiesRef.current;

        async function initialiseEarth() {
            try {
                const imageryProvider =
                    await TileMapServiceImageryProvider.fromUrl(
                        buildModuleUrl(
                            "Assets/Textures/NaturalEarthII"
                        )
                    );

                if (!active || !containerRef.current) {
                    return;
                }

                viewer = new Viewer(containerRef.current, {
                    baseLayer: new ImageryLayer(
                        imageryProvider
                    ),

                    terrainProvider:
                        new EllipsoidTerrainProvider(),

                    animation: false,
                    timeline: false,
                    baseLayerPicker: false,
                    geocoder: false,
                    homeButton: false,
                    sceneModePicker: false,
                    navigationHelpButton: false,
                    fullscreenButton: false,
                    selectionIndicator: false,
                    infoBox: false,

                    sceneMode: SceneMode.SCENE3D,

                    requestRenderMode: true,
                    maximumRenderTimeChange: Infinity,

                    shouldAnimate: false,
                });

                viewerRef.current = viewer;

                viewer.scene.backgroundColor =
                    Color.fromCssColorString("#020617");

                viewer.scene.globe.enableLighting = false;

                viewer.scene.globe.baseColor =
                    Color.fromCssColorString("#102030");

                viewer.scene.globe.showGroundAtmosphere =
                    true;

                viewer.scene.fog.enabled = false;

                viewer.scene.screenSpaceCameraController
                    .minimumZoomDistance = 100000;

                viewer.scene.screenSpaceCameraController
                    .maximumZoomDistance = 100000000;

                viewer.camera.setView({
                    destination: Cartesian3.fromDegrees(
                        78,
                        20,
                        22000000
                    ),
                });

                // GROUND STATION

                viewer.entities.add({
                    id: "ground-station",

                    name: STATION.name,

                    position: Cartesian3.fromDegrees(
                        STATION.longitude,
                        STATION.latitude,
                        STATION.elevation
                    ),

                    point: {
                        pixelSize: 11,

                        color:
                            OBJECT_COLORS.GROUND_STATION,

                        outlineColor: Color.WHITE,
                        outlineWidth: 2,
                    },

                    label: {
                        text: "BENGALURU STATION",

                        font: "11px sans-serif",

                        fillColor: Color.WHITE,
                        outlineColor: Color.BLACK,
                        outlineWidth: 3,

                        style:
                            LabelStyle.FILL_AND_OUTLINE,

                        verticalOrigin:
                            VerticalOrigin.BOTTOM,

                        pixelOffset:
                            new Cartesian2(0, -14),
                    },
                });

                // KEEP CAMERA TRACKING STATE SYNCHRONISED

                removeTrackingListener =
                    viewer.trackedEntityChanged.addEventListener(
                        (entity) => {
                            const id = entity?.id;

                            if (
                                typeof id === "string" &&
                                id.startsWith("sat-")
                            ) {
                                setTrackedId(
                                    Number(id.slice(4))
                                );
                            } else {
                                setTrackedId(null);
                            }
                        }
                    );

                // SATELLITE MARKER CLICK HANDLER

                clickHandler =
                    new ScreenSpaceEventHandler(
                        viewer.scene.canvas
                    );

                clickHandler.setInputAction(
                    (movement) => {
                        const picked =
                            viewer.scene.pick(
                                movement.position
                            );

                        const entityId = picked?.id?.id;

                        if (
                            typeof entityId === "string" &&
                            entityId.startsWith("sat-")
                        ) {
                            const noradId = Number(
                                entityId.slice(4)
                            );

                            if (Number.isFinite(noradId)) {
                                viewer.trackedEntity =
                                    undefined;

                                selectionCallbackRef.current?.(
                                    noradId
                                );
                            }
                        }
                    },
                    ScreenSpaceEventType.LEFT_CLICK
                );

                viewer.scene.requestRender();

                if (active) {
                    setLoading(false);
                }
            } catch (err) {
                if (active) {
                    setError(err.message);
                    setLoading(false);
                }
            }
        }

        initialiseEarth();

        // CLEANUP

        return () => {
            active = false;

            if (removeTrackingListener) {
                removeTrackingListener();
            }

            if (
                clickHandler &&
                !clickHandler.isDestroyed()
            ) {
                clickHandler.destroy();
            }

            if (viewer && !viewer.isDestroyed()) {
                viewer.destroy();
            }

            entities.clear();

            orbitRef.current = null;
            viewerRef.current = null;
        };
    }, []);

    // RELEASE CAMERA TRACKING ON GLOBAL SELECTION CHANGE

    useEffect(() => {
        const viewer = viewerRef.current;

        if (!viewer || viewer.isDestroyed()) {
            return;
        }

        const currentTrackedEntity =
            viewer.trackedEntity;

        if (
            currentTrackedEntity &&
            currentTrackedEntity.id !==
            `sat-${Number(selectedId)}`
        ) {
            viewer.trackedEntity = undefined;
        }

        viewer.scene.requestRender();
    }, [selectedId]);

    // ADD AND UPDATE SATELLITE MARKERS

    useEffect(() => {
        const viewer = viewerRef.current;

        if (
            loading ||
            error ||
            !viewer ||
            viewer.isDestroyed()
        ) {
            return;
        }

        const entities = entitiesRef.current;
        const validIds = new Set();

        viewer.entities.suspendEvents();

        try {
            objects.forEach((object) => {
                const position = toCartesian(object);

                if (!position) return;

                const id = `sat-${object.id}`;

                validIds.add(id);

                const isSelected =
                    Number(object.id) ===
                    Number(selectedId);

                const color = getObjectColor(
                    object.type
                );

                const visible =
                    filters[object.type] !== false;

                let entity = entities.get(id);

                if (!entity) {
                    entity = viewer.entities.add({
                        id,

                        name: object.name,

                        position,

                        show: visible,

                        point: {
                            pixelSize:
                                isSelected ? 13 : 7,

                            color,

                            outlineColor: isSelected
                                ? Color.YELLOW
                                : Color.BLACK,

                            outlineWidth:
                                isSelected ? 3 : 1,

                            scaleByDistance:
                                new NearFarScalar(
                                    1000000,
                                    1.5,
                                    50000000,
                                    0.7
                                ),
                        },

                        label: {
                            text: object.name,

                            show: isSelected,

                            font: "12px sans-serif",

                            fillColor: Color.WHITE,

                            outlineColor: Color.BLACK,

                            outlineWidth: 3,

                            style:
                                LabelStyle.FILL_AND_OUTLINE,

                            verticalOrigin:
                                VerticalOrigin.BOTTOM,

                            pixelOffset:
                                new Cartesian2(0, -16),
                        },
                    });

                    entities.set(id, entity);
                } else {
                    entity.position = position;

                    entity.show = visible;

                    entity.point.pixelSize =
                        isSelected ? 13 : 7;

                    entity.point.outlineColor =
                        isSelected
                            ? Color.YELLOW
                            : Color.BLACK;

                    entity.point.outlineWidth =
                        isSelected ? 3 : 1;

                    entity.label.show = isSelected;
                }

                if (
                    !visible &&
                    viewer.trackedEntity === entity
                ) {
                    viewer.trackedEntity = undefined;
                }
            });

            // REMOVE UNAVAILABLE OBJECTS

            for (const [id, entity] of entities) {
                if (!validIds.has(id)) {
                    if (
                        viewer.trackedEntity === entity
                    ) {
                        viewer.trackedEntity = undefined;
                    }

                    viewer.entities.remove(entity);

                    entities.delete(id);
                }
            }
        } finally {
            viewer.entities.resumeEvents();
        }

        viewer.scene.requestRender();
    }, [
        objects,
        selectedId,
        filters,
        loading,
        error,
    ]);

    // DRAW SELECTED ORBITAL TRAJECTORY

    useEffect(() => {
        const viewer = viewerRef.current;

        if (
            loading ||
            error ||
            !viewer ||
            viewer.isDestroyed()
        ) {
            return;
        }

        if (orbitRef.current) {
            viewer.entities.remove(
                orbitRef.current
            );

            orbitRef.current = null;
        }

        const positions = getOrbitPositions(orbit);

        const selectedType = catalogue.find(
            (object) =>
                Number(object.id) === Number(selectedId)
        )?.type;

        if (
            positions.length >= 2 &&
            filters[selectedType] !== false
        ) {
            orbitRef.current = viewer.entities.add({
                id: "selected-orbit",

                name: "Predicted orbital trajectory",

                polyline: {
                    positions,

                    width: 2.5,

                    material:
                        OBJECT_COLORS.SELECTED_ORBIT,

                    arcType: ArcType.NONE,

                    clampToGround: false,
                },
            });
        }

        viewer.scene.requestRender();
    }, [
        orbit,
        selectedId,
        catalogue,
        filters,
        loading,
        error,
    ]);

    // GLOBAL SATELLITE SELECTION

    function selectSatellite(id) {
        const viewer = viewerRef.current;

        if (viewer && !viewer.isDestroyed()) {
            viewer.trackedEntity = undefined;
        }

        onSelectSatellite?.(Number(id));
    }

    // RESET CAMERA

    function resetCamera() {
        const viewer = viewerRef.current;

        if (!viewer || viewer.isDestroyed()) {
            return;
        }

        viewer.trackedEntity = undefined;

        viewer.camera.flyTo({
            destination: Cartesian3.fromDegrees(
                78,
                20,
                22000000
            ),

            duration: 1.5,
        });

        viewer.scene.requestRender();
    }

    // TRACK SELECTED SATELLITE

    function trackSatellite() {
        const viewer = viewerRef.current;

        if (!viewer || viewer.isDestroyed()) {
            return;
        }

        if (tracking) {
            viewer.trackedEntity = undefined;

            viewer.scene.requestRender();

            return;
        }

        const entity = entitiesRef.current.get(
            `sat-${Number(selectedId)}`
        );

        if (entity && entity.show) {
            viewer.trackedEntity = entity;

            viewer.scene.requestRender();
        }
    }

    // OBJECT CATEGORY FILTERS

    function toggleFilter(type) {
        const viewer = viewerRef.current;

        if (
            selectedSatellite?.type === type &&
            filters[type] &&
            viewer &&
            !viewer.isDestroyed()
        ) {
            viewer.trackedEntity = undefined;
        }

        setFilters((previous) => ({
            ...previous,

            [type]: !previous[type],
        }));
    }

    // VISIBLE OBJECT COUNT

    const visibleCount = objects.filter(
        (object) =>
            filters[object.type] !== false &&
            toCartesian(object) !== null
    ).length;

    const coveragePercent =
        dataError && objects.length === 0
            ? 0
            : performance.coveragePercent;

    return (
        <div
            className="relative overflow-hidden bg-[#020617]"
            style={{ height }}
        >
            {/* CESIUM GLOBE */}

            <div
                ref={containerRef}
                className="absolute inset-0 h-full w-full"
            />

            {/* INITIALISATION */}

            {loading && (
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-[#020617]">

                    <LoaderCircle
                        size={40}
                        className="animate-spin text-cyan-400"
                    />

                    <p className="text-sm text-slate-400">
                        Initialising orbital surveillance...
                    </p>

                </div>
            )}

            {/* EARTH ERROR */}

            {error && (
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-[#020617] p-6">

                    <AlertTriangle
                        size={40}
                        className="text-red-400"
                    />

                    <p className="font-semibold text-red-400">
                        Earth visualisation unavailable
                    </p>

                    <p className="text-center text-sm text-slate-400">
                        {error}
                    </p>

                </div>
            )}

            {!loading && !error && (
                <>
                    {/* STATUS OVERLAY */}

                    <div className="absolute left-3 top-3 max-w-[220px] rounded-lg border border-slate-700 bg-slate-950/90 p-3">

                        <div className="flex items-center gap-2">

                            <Globe2
                                size={16}
                                className="text-cyan-400"
                            />

                            <span className="text-[10px] font-semibold tracking-widest text-cyan-400">
                                ORBITAL SURVEILLANCE
                            </span>

                        </div>

                        <p className="mt-2 text-[10px] text-slate-400">
                            WGS84 | ITRS | SGP4
                        </p>

                        <p className="mt-2 text-xl font-bold text-white">

                            {visibleCount}

                            <span className="ml-1 text-xs font-normal text-slate-500">
                                / {catalogue.length} objects
                            </span>

                        </p>

                        <p
                            className={`mt-1 text-[10px] ${dataLoading
                                    ? "text-cyan-400"
                                    : dataError
                                        ? "text-amber-400"
                                        : "text-emerald-400"
                                }`}
                        >
                            {dataLoading
                                ? "LOADING CATALOGUE"
                                : dataError
                                    ? "TRACKING DEGRADED"
                                    : "TRACKING ONLINE"}
                        </p>

                        {lastUpdated && (
                            <p className="mt-1 text-[9px] text-slate-500">

                                Updated:{" "}

                                {new Date(lastUpdated)
                                    .toLocaleTimeString()}

                            </p>
                        )}

                        {dataError && (
                            <p className="mt-2 text-[10px] text-amber-400">
                                {dataError}
                            </p>
                        )}

                        {/* TRACKING PERFORMANCE */}

                        <div className="mt-3 space-y-2 border-t border-slate-800 pt-3">

                            <p className="text-[9px] font-semibold tracking-widest text-cyan-400">
                                TRACKING PERFORMANCE
                            </p>

                            <div className="flex justify-between text-[10px]">

                                <span className="text-slate-400">
                                    API latency
                                </span>

                                <span className="font-mono text-emerald-400">

                                    {performance.responseTimeMs !== null
                                        ? `${performance.responseTimeMs} ms`
                                        : "—"}

                                </span>

                            </div>

                            <div className="flex justify-between text-[10px]">

                                <span className="text-slate-400">
                                    Coverage
                                </span>

                                <span className="font-mono text-cyan-400">
                                    {coveragePercent}%
                                </span>

                            </div>

                            <div className="flex justify-between text-[10px]">

                                <span className="text-slate-400">
                                    Polling delay
                                </span>

                                <span className="font-mono text-slate-200">
                                    5 sec
                                </span>

                            </div>

                            <div className="flex justify-between text-[10px]">

                                <span className="text-slate-400">
                                    Requests / cycle
                                </span>

                                <span className="font-mono text-emerald-400">
                                    1
                                </span>

                            </div>

                            <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">

                                <div
                                    className="h-full rounded-full bg-cyan-400 transition-all"
                                    style={{
                                        width: `${coveragePercent}%`,
                                    }}
                                />

                            </div>

                        </div>

                        {/* OBJECT FILTERS */}

                        <div className="mt-3 space-y-2 border-t border-slate-800 pt-3">

                            {FILTERS.map((filter) => (
                                <label
                                    key={filter.type}
                                    className="flex cursor-pointer items-center gap-2 text-[11px] text-slate-300"
                                >

                                    <input
                                        type="checkbox"

                                        checked={
                                            filters[filter.type]
                                        }

                                        onChange={() =>
                                            toggleFilter(
                                                filter.type
                                            )
                                        }

                                        className="accent-cyan-400"
                                    />

                                    <span
                                        className="h-2 w-2 rounded-full"

                                        style={{
                                            backgroundColor:
                                                filter.color,
                                        }}
                                    />

                                    {filter.label}

                                </label>
                            ))}

                        </div>

                    </div>

                    {/* CAMERA CONTROLS */}

                    <div className="absolute right-3 top-3 flex gap-2">

                        <button
                            onClick={trackSatellite}

                            disabled={
                                !selectedSatellite ||
                                filters[
                                selectedSatellite.type
                                ] === false
                            }

                            title={
                                tracking
                                    ? "Stop tracking"
                                    : "Track selected satellite"
                            }

                            aria-label="Track selected satellite"

                            aria-pressed={tracking}

                            className={`rounded-lg border p-3 disabled:opacity-40 ${tracking
                                    ? "border-cyan-400 bg-cyan-950 text-cyan-300"
                                    : "border-slate-700 bg-slate-950/90 text-cyan-400"
                                }`}
                        >

                            <Crosshair size={18} />

                        </button>

                        <button
                            onClick={resetCamera}

                            title="Reset camera"

                            aria-label="Reset camera"

                            className="rounded-lg border border-slate-700 bg-slate-950/90 p-3 text-cyan-400 hover:border-cyan-500"
                        >

                            <RotateCcw size={18} />

                        </button>

                    </div>

                    {/* SELECTED OBJECT TELEMETRY */}

                    <div className="absolute bottom-10 right-3 w-[220px] rounded-lg border border-slate-700 bg-slate-950/90 p-3">

                        <div className="mb-3 flex items-center gap-2 text-cyan-400">

                            <Satellite size={15} />

                            <span className="text-[10px] font-semibold tracking-widest">
                                SELECTED OBJECT
                            </span>

                        </div>

                        <select
                            value={selectedId}

                            onChange={(event) =>
                                selectSatellite(
                                    event.target.value
                                )
                            }

                            aria-label="Select orbital object"

                            className="mb-3 w-full rounded border border-slate-700 bg-slate-900 p-2 text-xs text-white"
                        >

                            {catalogue.length === 0 && (
                                <option value={selectedId}>
                                    NORAD {selectedId}
                                </option>
                            )}

                            {catalogue.map((object) => (
                                <option
                                    key={object.id}
                                    value={object.id}
                                >

                                    {object.name} ({object.id})

                                </option>
                            ))}

                        </select>

                        {selectedSatellite ? (
                            <>
                                <div className="space-y-2 text-[11px]">

                                    {[
                                        [
                                            "NORAD ID",
                                            selectedSatellite.id,
                                        ],
                                        [
                                            "Type",
                                            selectedSatellite.type,
                                        ],
                                        [
                                            "Altitude",
                                            formatAltitude(
                                                selectedSatellite.altitude_km
                                            ),
                                        ],
                                        [
                                            "Velocity",
                                            formatVelocity(
                                                selectedSatellite.speed_km_s
                                            ),
                                        ],
                                        [
                                            "Latitude",
                                            formatCoordinate(
                                                selectedSatellite.latitude_deg
                                            ),
                                        ],
                                        [
                                            "Longitude",
                                            formatCoordinate(
                                                selectedSatellite.longitude_deg
                                            ),
                                        ],
                                    ].map(([label, value]) => (
                                        <div
                                            key={label}
                                            className="flex justify-between gap-2"
                                        >

                                            <span className="text-slate-400">
                                                {label}
                                            </span>

                                            <span className="font-mono text-slate-100">
                                                {value}
                                            </span>

                                        </div>
                                    ))}

                                </div>

                                <div className="mt-3 border-t border-slate-800 pt-2">

                                    <p className="text-[10px] text-yellow-400">

                                        {orbitError
                                            ? "Trajectory unavailable"
                                            : orbit
                                                ? `${orbit.trajectory.length} predicted samples`
                                                : "Loading trajectory..."}

                                    </p>

                                    <p className="mt-1 text-[9px] text-slate-500">
                                        CelesTrak / SGP4 prediction
                                    </p>

                                    {tracking && (
                                        <p className="mt-2 text-[10px] text-emerald-400">
                                            CAMERA TRACKING ACTIVE
                                        </p>
                                    )}

                                </div>
                            </>
                        ) : (
                            <p className="text-xs text-slate-500">
                                Waiting for orbital data...
                            </p>
                        )}

                    </div>

                    {/* NAVIGATION HELP */}

                    <div className="pointer-events-none absolute bottom-10 left-3 rounded-lg border border-slate-800 bg-slate-950/85 px-3 py-2 text-[10px] text-slate-400">

                        Drag to rotate | Scroll to zoom

                    </div>
                </>
            )}
        </div>
    );
}
