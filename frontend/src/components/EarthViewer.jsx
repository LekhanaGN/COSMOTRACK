
import {
    useEffect,
    useRef,
    useState,
} from "react";

import {
    Viewer,
    Cartesian3,
    Cartesian2,
    Color,
    TileMapServiceImageryProvider,
    ImageryLayer,
    EllipsoidTerrainProvider,
    buildModuleUrl,
    SceneMode,
    ArcType,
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
    Maximize,
    Minimize,
    Activity,
} from "lucide-react";

import useOrbitalTracking from "../hooks/useOrbitalTracking";
import useSmoothTracking from "../hooks/useSmoothTracking";

import {
    OBJECT_COLORS,
    getObjectColor,
    toCartesian,
    getOrbitPositions,
    formatCoordinate,
    formatAltitude,
    formatVelocity,
} from "../utils/orbital";

import {
    TRACKING_CONFIG,
    createPositionProperty,
    addPositionSample,
} from "../utils/trackingMotion";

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
    {
        type: "UNKNOWN",
        label: "Other objects",
        color: "#94a3b8",
    },
];

function TelemetryRow({ label, value, color }) {
    return (
        <div className="flex items-center justify-between gap-3 text-[11px]">

            <span className="text-[#A3A3A3]">
                {label}
            </span>

            <span
                className="font-mono font-medium tabular-nums text-[#E8E8E8]"
                style={{ color }}
            >
                {value}
            </span>

        </div>
    );
}

export default function EarthViewer({
    height = "600px",
    selectedId = 25544,
    onSelectSatellite,
}) {
    const wrapperRef = useRef(null);
    const containerRef = useRef(null);
    const viewerRef = useRef(null);

    const entitiesRef = useRef(new Map());
    const samplesRef = useRef(new Map());

    const orbitRef = useRef(null);

    const selectionCallbackRef =
        useRef(onSelectSatellite);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [trackedId, setTrackedId] = useState(null);

    const [fullscreen, setFullscreen] =
        useState(false);

    const [fullscreenError, setFullscreenError] =
        useState(null);

    const [showOrbit, setShowOrbit] =
        useState(true);

    const [filters, setFilters] = useState({
        SATELLITE: true,
        STATION: true,
        DEBRIS: true,
        UNKNOWN: true,
    });

    const tracking =
        trackedId === Number(selectedId);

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

    const {
        freshness,
        playbackDelay,
        isStale,
    } = useSmoothTracking(
        viewerRef,
        !loading && !error,
        lastUpdated
    );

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
        const samples = samplesRef.current;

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

                viewer = new Viewer(
                    containerRef.current,
                    {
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
                    }
                );

                viewerRef.current = viewer;

                viewer.scene.backgroundColor =
                    Color.fromCssColorString("#020617");

                viewer.scene.globe.enableLighting =
                    false;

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

                // BENGALURU OBSERVATION STATION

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

                // CAMERA TRACKING EVENT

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

                // SATELLITE SELECTION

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
            samples.clear();

            orbitRef.current = null;
            viewerRef.current = null;
        };
    }, []);

    // FULLSCREEN STATE SYNCHRONISATION

    useEffect(() => {
        function handleFullscreenChange() {
            setFullscreen(
                document.fullscreenElement ===
                wrapperRef.current
            );

            const viewer = viewerRef.current;

            if (viewer && !viewer.isDestroyed()) {
                viewer.resize();
                viewer.scene.requestRender();
            }
        }

        document.addEventListener(
            "fullscreenchange",
            handleFullscreenChange
        );

        return () => {
            document.removeEventListener(
                "fullscreenchange",
                handleFullscreenChange
            );
        };
    }, []);

    // RELEASE TRACKING ON SELECTION CHANGE

    useEffect(() => {
        const viewer = viewerRef.current;

        if (!viewer || viewer.isDestroyed()) {
            return;
        }

        if (
            viewer.trackedEntity &&
            viewer.trackedEntity.id !==
            `sat-${Number(selectedId)}`
        ) {
            viewer.trackedEntity = undefined;
        }

        viewer.scene.requestRender();
    }, [selectedId]);

    // TIMESTAMPED SATELLITE POSITION UPDATES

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
        const samples = samplesRef.current;

        const validIds = new Set();

        viewer.entities.suspendEvents();

        try {
            const availableObjects =
                isStale ? [] : objects;

            availableObjects.forEach((object) => {
                const position = toCartesian(object);

                const timestamp = Date.parse(
                    object.timestamp
                );

                if (
                    !position ||
                    !Number.isFinite(timestamp)
                ) {
                    return;
                }

                const id = `sat-${object.id}`;

                let sample = samples.get(id);

                let entity = entities.get(id);

                // Reset the sample buffer after a
                // prolonged interruption.

                const gapSeconds = sample
                    ? (timestamp - sample.timestamp) / 1000
                    : 0;

                if (
                    !sample ||
                    gapSeconds >
                    TRACKING_CONFIG.MAX_SAMPLE_GAP_SECONDS
                ) {
                    const property =
                        createPositionProperty();

                    if (
                        !addPositionSample(
                            property,
                            object
                        )
                    ) {
                        return;
                    }

                    sample = {
                        property,
                        timestamp,
                    };

                    samples.set(id, sample);

                    if (entity) {
                        entity.position = property;
                    }

                } else if (
                    timestamp > sample.timestamp
                ) {
                    if (
                        addPositionSample(
                            sample.property,
                            object
                        )
                    ) {
                        sample.timestamp = timestamp;
                    }
                }

                validIds.add(id);

                const isSelected =
                    Number(object.id) ===
                    Number(selectedId);

                const type = String(
                    object.type || "UNKNOWN"
                ).toUpperCase();

                const color = getObjectColor(type);

                const visible =
                    filters[type] !== false;

                if (!entity) {
                    entity = viewer.entities.add({
                        id,

                        name: object.name,

                        position: sample.property,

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
                    // Keep the same sampled position
                    // property between API updates.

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

            // REMOVE UNAVAILABLE OR STALE OBJECTS

            for (const [id, entity] of entities) {
                if (!validIds.has(id)) {
                    if (
                        viewer.trackedEntity === entity
                    ) {
                        viewer.trackedEntity = undefined;
                    }

                    viewer.entities.remove(entity);

                    entities.delete(id);
                    samples.delete(id);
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
        isStale,
    ]);

    // PREDICTED ORBITAL TRAJECTORY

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
                Number(object.id) ===
                Number(selectedId)
        )?.type;

        if (
            showOrbit &&
            !isStale &&
            positions.length >= 2 &&
            filters[selectedType] !== false
        ) {
            orbitRef.current = viewer.entities.add({
                id: "selected-orbit",

                name: "Predicted orbital trajectory",

                polyline: {
                    positions,

                    width: 3,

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
        showOrbit,
        isStale,
    ]);

    // SELECT SATELLITE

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

    // SMOOTH CAMERA FOLLOWING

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

        if (entity && entity.show && !isStale) {
            viewer.trackedEntity = entity;

            viewer.scene.requestRender();
        }
    }

    // FULLSCREEN CONTROL

    async function toggleFullscreen() {
        try {
            setFullscreenError(null);

            if (
                document.fullscreenElement ===
                wrapperRef.current
            ) {
                await document.exitFullscreen();

            } else if (
                wrapperRef.current?.requestFullscreen
            ) {
                await wrapperRef.current.requestFullscreen();

            } else {
                setFullscreenError(
                    "Fullscreen is unavailable in this browser."
                );
            }
        } catch {
            setFullscreenError(
                "Unable to enter or exit fullscreen."
            );
        }
    }

    // CATEGORY FILTERS

    function toggleFilter(type) {
        setFilters((previous) => ({
            ...previous,

            [type]: !previous[type],
        }));
    }

    // DERIVED DISPLAY VALUES

    const visibleCount = isStale
        ? 0
        : objects.filter((object) => {
            const type = String(
                object.type || "UNKNOWN"
            ).toUpperCase();

            return (
                filters[type] !== false &&
                toCartesian(object) !== null &&
                Number.isFinite(
                    Date.parse(object.timestamp)
                )
            );
        }).length;

    const coveragePercent =
        isStale || objects.length === 0
            ? 0
            : performance.coveragePercent;

    const trackingStatus = dataLoading
        ? "LOADING CATALOGUE"
        : isStale
            ? "POSITIONS STALE"
            : objects.length === 0
                ? "TRACKING UNAVAILABLE"
                : dataError
                    ? "TRACKING DEGRADED"
                    : freshness.status === "DELAYED"
                        ? "TRACKING DELAYED"
                        : "TRACKING ONLINE";

    const statusColor = dataLoading
        ? "#22d3ee"
        : isStale || objects.length === 0
            ? "#ef4444"
            : dataError ||
                freshness.status === "DELAYED"
                ? "#f59e0b"
                : "#10b981";

    const telemetryAvailable =
        selectedSatellite && !isStale;

    return (
        <div
            ref={wrapperRef}
            className="relative overflow-hidden bg-[#020617]"
            style={{
                height: fullscreen ? "100vh" : height,
                width: "100%",
            }}
        >
            {/* CESIUM GLOBE */}

            <div
                ref={containerRef}
                className="absolute inset-0 h-full w-full"
            />

            {/* LOADING SCREEN */}

            {loading && (
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#080808]">

                    <LoaderCircle
                        size={30}
                        className="animate-spin text-[#C48A42]"
                    />

                    <p className="text-xs font-medium tracking-wider text-[#A3A3A3]">
                        Initialising orbital surveillance...
                    </p>

                </div>
            )}

            {/* INITIALISATION ERROR */}

            {error && (
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#080808] p-6">

                    <div className="flex h-10 w-10 items-center justify-center rounded border border-red-500/35 bg-red-500/10 text-red-400">
                        <AlertTriangle size={20} />
                    </div>

                    <p className="text-xs font-semibold uppercase tracking-wider text-red-400">
                        Earth visualisation unavailable
                    </p>

                    <p className="max-w-md text-center text-xs text-[#A3A3A3]">
                        {error}
                    </p>

                </div>
            )}

            {!loading && !error && (
                <>
                    {/* STATUS OVERLAY */}

                    <div className="absolute left-3 top-3 z-10 max-h-[calc(100%-70px)] w-[228px] overflow-y-auto rounded border border-[#303030] bg-[#101010]/95 p-3">

                        <div className="flex items-center gap-2">

                            <Globe2
                                size={14}
                                className="shrink-0 text-[#C48A42]"
                            />

                            <span className="text-[10px] font-semibold tracking-[0.15em] text-[#C48A42]">
                                ORBITAL SURVEILLANCE
                            </span>

                        </div>

                        <p className="mt-1 font-mono text-[10px] text-[#737373]">
                            WGS84 | ITRS | SGP4
                        </p>

                        <p className="mt-2 font-mono text-xl font-bold tabular-nums text-[#E8E8E8]">

                            {visibleCount}

                            <span className="ml-1.5 text-xs font-normal text-[#737373]">
                                / {catalogue.length} objects
                            </span>

                        </p>

                        <div
                            className="mt-1.5 inline-flex items-center gap-1.5 rounded-sm border border-[#303030] bg-[#161616] px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider"
                            style={{ color: statusColor }}
                        >

                            <span
                                className="h-1.5 w-1.5 rounded-full"
                                style={{
                                    backgroundColor:
                                        statusColor,
                                }}
                            />

                            {trackingStatus}

                        </div>

                        {lastUpdated && (
                            <p className="mt-1.5 font-mono text-[10px] tabular-nums text-[#737373]">

                                Sample:{" "}

                                {new Date(lastUpdated)
                                    .toLocaleTimeString()}

                            </p>
                        )}

                        {dataError && (
                            <p className="mt-2 break-words rounded-sm border border-amber-500/30 bg-amber-500/10 p-1.5 text-[10px] text-amber-300">
                                {dataError}
                            </p>
                        )}

                        {/* POSITION FRESHNESS */}

                        <div className="mt-2.5 space-y-1 border-t border-[#303030] pt-2.5">

                            <div className="flex items-center gap-1.5 text-[#C48A42]">

                                <Activity size={11} />

                                <p className="text-[9px] font-semibold tracking-[0.15em]">
                                    POSITION FRESHNESS
                                </p>

                            </div>

                            <TelemetryRow
                                label="Data status"
                                value={
                                    !dataLoading &&
                                        objects.length === 0
                                        ? "UNAVAILABLE"
                                        : freshness.status
                                }
                                color={
                                    objects.length === 0
                                        ? "#94a3b8"
                                        : freshness.color
                                }
                            />

                            <TelemetryRow
                                label="Sample age"
                                value={
                                    freshness.ageSeconds === null
                                        ? "—"
                                        : `${freshness.ageSeconds.toFixed(1)} s`
                                }
                            />

                            <TelemetryRow
                                label="Playback delay"
                                value={`${playbackDelay} s`}
                            />

                            <TelemetryRow
                                label="Motion"
                                value="Interpolated"
                                color="#22d3ee"
                            />

                        </div>

                        {/* TRACKING PERFORMANCE */}

                        <div className="mt-2.5 space-y-1 border-t border-[#303030] pt-2.5">

                            <p className="text-[9px] font-semibold tracking-[0.15em] text-[#C48A42]">
                                TRACKING PERFORMANCE
                            </p>

                            <TelemetryRow
                                label="API latency"
                                value={
                                    performance.responseTimeMs === null
                                        ? "—"
                                        : `${performance.responseTimeMs} ms`
                                }
                                color="#10b981"
                            />

                            <TelemetryRow
                                label="Coverage"
                                value={`${coveragePercent}%`}
                                color="#22d3ee"
                            />

                            <TelemetryRow
                                label="Polling delay"
                                value="5 sec"
                            />

                            <TelemetryRow
                                label="Position requests"
                                value="1 / cycle"
                                color="#10b981"
                            />

                            <div className="mt-1 h-1.5 overflow-hidden rounded-sm bg-[#1C1C1C]">

                                <div
                                    className="h-full rounded-sm bg-cyan-400 transition-all"
                                    style={{
                                        width: `${coveragePercent}%`,
                                    }}
                                />

                            </div>

                        </div>

                        {/* OBJECT FILTERS */}

                        <div className="mt-2.5 space-y-1 border-t border-[#303030] pt-2.5">

                            <p className="text-[9px] font-semibold tracking-[0.15em] text-[#A3A3A3]">
                                OBJECT FILTERS
                            </p>

                            {FILTERS.map((filter) => (
                                <label
                                    key={filter.type}
                                    className="flex cursor-pointer items-center gap-2 rounded-sm px-1 py-0.5 text-[11px] text-[#E8E8E8] transition hover:bg-[#1C1C1C]"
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

                                        className="accent-[#C48A42]"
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

                            <label className="flex cursor-pointer items-center gap-2 rounded-sm px-1 py-0.5 text-[11px] text-[#E8E8E8] transition hover:bg-[#1C1C1C]">

                                <input
                                    type="checkbox"

                                    checked={showOrbit}

                                    onChange={(event) =>
                                        setShowOrbit(
                                            event.target.checked
                                        )
                                    }

                                    className="accent-yellow-400"
                                />

                                <span className="h-0.5 w-3 bg-yellow-400" />

                                Predicted orbit

                            </label>

                        </div>

                    </div>

                    {/* CAMERA CONTROLS */}

                    <div className="absolute right-3 top-3 z-10 flex gap-1.5">

                        <button
                            onClick={trackSatellite}

                            disabled={
                                !telemetryAvailable ||
                                filters[
                                selectedSatellite?.type
                                ] === false
                            }

                            title={
                                tracking
                                    ? "Stop tracking"
                                    : "Track selected satellite"
                            }

                            aria-label="Track selected satellite"

                            aria-pressed={tracking}

                            className={`rounded border p-2 transition disabled:opacity-40 ${tracking
                                    ? "border-[#C48A42] bg-[#302419] text-[#E8E8E8]"
                                    : "border-[#303030] bg-[#101010]/95 text-[#C48A42] hover:border-[#9B6B35] hover:bg-[#1C1C1C]"
                                }`}
                        >

                            <Crosshair size={16} />

                        </button>

                        <button
                            onClick={resetCamera}

                            title="Reset camera"

                            aria-label="Reset camera"

                            className="rounded border border-[#303030] bg-[#101010]/95 p-2 text-[#C48A42] transition hover:border-[#9B6B35] hover:bg-[#1C1C1C]"
                        >

                            <RotateCcw size={16} />

                        </button>

                        <button
                            onClick={toggleFullscreen}

                            title={
                                fullscreen
                                    ? "Exit fullscreen"
                                    : "Enter fullscreen"
                            }

                            aria-label={
                                fullscreen
                                    ? "Exit fullscreen"
                                    : "Enter fullscreen"
                            }

                            className="rounded border border-[#303030] bg-[#101010]/95 p-2 text-[#C48A42] transition hover:border-[#9B6B35] hover:bg-[#1C1C1C]"
                        >

                            {fullscreen
                                ? <Minimize size={16} />
                                : <Maximize size={16} />}

                        </button>

                    </div>

                    {fullscreenError && (
                        <div className="absolute right-3 top-14 z-10 max-w-[240px] rounded border border-amber-500/40 bg-[#101010] p-2 text-xs text-amber-300">
                            {fullscreenError}
                        </div>
                    )}

                    {/* SELECTED OBJECT TELEMETRY */}

                    <div className="absolute bottom-10 right-3 z-10 w-[236px] rounded border border-[#303030] bg-[#101010]/95 p-3">

                        <div className="mb-2 flex items-center gap-2 text-[#C48A42]">

                            <Satellite size={13} />

                            <span className="text-[10px] font-semibold tracking-[0.15em]">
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

                            className="mb-2.5 w-full rounded border border-[#303030] bg-[#161616] px-2 py-1.5 text-xs font-medium text-[#E8E8E8] outline-none focus:border-[#C48A42]"
                        >

                            {!catalogue.some(
                                (object) =>
                                    Number(object.id) ===
                                    Number(selectedId)
                            ) && (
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

                        {telemetryAvailable ? (
                            <>
                                <div className="space-y-1">

                                    <TelemetryRow
                                        label="NORAD ID"
                                        value={selectedSatellite.id}
                                    />

                                    <TelemetryRow
                                        label="Type"
                                        value={selectedSatellite.type}
                                    />

                                    <TelemetryRow
                                        label="Altitude"
                                        value={formatAltitude(
                                            selectedSatellite.altitude_km
                                        )}
                                    />

                                    <TelemetryRow
                                        label="Velocity"
                                        value={formatVelocity(
                                            selectedSatellite.speed_km_s
                                        )}
                                    />

                                    <TelemetryRow
                                        label="Latitude"
                                        value={formatCoordinate(
                                            selectedSatellite.latitude_deg
                                        )}
                                    />

                                    <TelemetryRow
                                        label="Longitude"
                                        value={formatCoordinate(
                                            selectedSatellite.longitude_deg
                                        )}
                                    />

                                </div>

                                <p className="mt-2 text-[10px] leading-snug text-[#737373]">
                                    Latest propagated sample;
                                    globe uses buffered playback.
                                </p>

                                <div className="mt-2 border-t border-[#303030] pt-2">

                                    <p className="font-mono text-[10px] text-amber-300">

                                        {orbitError
                                            ? "Trajectory unavailable"
                                            : orbit
                                                ? `${orbit.trajectory.length} predicted samples`
                                                : "Loading trajectory..."}

                                    </p>

                                    <p className="mt-0.5 text-[10px] text-[#737373]">
                                        CelesTrak / SGP4 prediction
                                    </p>

                                    {tracking && (
                                        <p className="mt-2 inline-block rounded-sm border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-400">
                                            CAMERA TRACKING ACTIVE
                                        </p>
                                    )}

                                </div>
                            </>
                        ) : (
                            <p className="rounded-sm border border-amber-500/30 bg-amber-500/10 px-2.5 py-2 text-xs text-amber-300">

                                {isStale
                                    ? "Orbital positions are stale."
                                    : "Waiting for orbital data..."}

                            </p>
                        )}

                    </div>

                    {/* NAVIGATION HELP */}

                    <div className="pointer-events-none absolute bottom-10 left-3 rounded border border-[#303030] bg-[#101010]/95 px-2.5 py-1 font-mono text-[10px] text-[#A3A3A3]">

                        Drag to rotate | Scroll to zoom

                    </div>
                </>
            )}
        </div>
    );
}
