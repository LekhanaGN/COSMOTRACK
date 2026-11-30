import FusionCharts from "../components/fusion/FusionCharts";
import {
    Activity,
    Play,
    RotateCcw,
    LoaderCircle,
    AlertTriangle,
    Satellite,
    Settings2,
    Database,
    Clock,
    Info,
    CheckCircle2,
    Radio,
} from "lucide-react";
import useMissionContext from "../context/useMissionContext";
import FusionValidation from "../components/fusion/FusionValidation";


import useSensorFusion from "../hooks/useSensorFusion";

import SensorCard from "../components/fusion/SensorCard";
import FusionMetrics from "../components/fusion/FusionMetrics";

import {
    FUSION_PRESETS,
    SENSOR_DEFINITIONS,
    formatNumber,
    formatTimestamp,
    getExpectedSamples,
} from "../utils/fusion";

const INPUT_CLASS =
    "w-full rounded border border-[#303030] bg-[#101010] px-2.5 py-2 text-xs font-medium text-[#E8E8E8] outline-none transition hover:border-[#454545] focus:border-[#C48A42] disabled:opacity-50";

function Field({ label, children, hint }) {
    return (
        <label className="block">

            <span className="mb-1.5 block text-[10px] font-medium uppercase tracking-[0.12em] text-[#A3A3A3]">
                {label}
            </span>

            {children}

            {hint && (
                <span className="mt-1 block text-[10px] text-[#737373]">
                    {hint}
                </span>
            )}

        </label>
    );
}

function DetailRow({ label, value }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262626] py-2 last:border-0">

            <span className="text-xs text-[#A3A3A3]">
                {label}
            </span>

            <span className="break-all text-right font-mono text-xs tabular-nums text-[#E8E8E8]">
                {value ?? "—"}
            </span>

        </div>
    );
}

export default function Fusion() {
    const {
        noradId,
        setNoradId,
        satellites,
    } = useMissionContext();

    const {
        config,
        experiment,
        result,
        loading,
        error,
        updateConfig,
        applyPreset,
        resetConfig,
        runExperiment,
    } = useSensorFusion(noradId);

    const catalogue = Array.isArray(satellites)
        ? satellites
        : [];

    const selectedSatellite = catalogue.find(
        (satellite) =>
            Number(satellite.id) === Number(noradId)
    );

    const expectedSamples =
        getExpectedSamples(config);

    const activeChannels =
        SENSOR_DEFINITIONS.reduce(
            (total, sensor) =>
                total + (
                    config.dropout === sensor.id
                        ? 0
                        : sensor.channels
                ),
            0
        );

    const lastResult = result?.results?.at(-1);

    return (
        <div className="space-y-4">

            {/* PAGE HEADER */}

            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#303030] pb-3.5">

                <div>

                    <div className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-[#C48A42]">

                        <Activity size={13} />

                        Orbital Intelligence

                    </div>

                    <h1 className="mt-1 text-xl font-semibold tracking-tight text-[#E8E8E8]">
                        Multi-Sensor Fusion
                    </h1>

                    <p className="mt-1 text-xs text-[#A3A3A3]">
                        LiDAR, radar and optical observations with
                        Extended Kalman Filter orbital state estimation.
                    </p>

                </div>

                <div className="rounded-sm border border-[#9B6B35]/60 bg-[#302419] px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-[#C48A42]">
                    SIMULATION MODE
                </div>

            </div>

            {/* EXPERIMENT CONFIGURATION */}

            <section className="rounded border border-[#303030] bg-[#161616] p-4">

                <div className="mb-4 flex items-center gap-2 border-b border-[#303030] pb-2.5">

                    <div className="flex h-6 w-6 items-center justify-center rounded border border-[#9B6B35]/50 bg-[#302419] text-[#C48A42]">
                        <Settings2 size={14} />
                    </div>

                    <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E8E8E8]">
                        Experiment configuration
                    </h2>

                </div>

                <div className="mb-4">

                    <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.12em] text-[#A3A3A3]">
                        Demonstration presets
                    </p>

                    <div className="flex flex-wrap gap-2">

                        {FUSION_PRESETS.map((preset) => {
                            const active =
                                Number(config.noise) === preset.noise &&
                                config.dropout === preset.dropout;

                            return (
                                <button
                                    key={preset.id}
                                    type="button"
                                    disabled={loading}
                                    onClick={() => applyPreset(preset)}
                                    className={`rounded border px-2.5 py-1 text-xs font-medium transition disabled:opacity-50 ${active
                                        ? "border-[#C48A42] bg-[#302419] text-[#E8E8E8]"
                                        : "border-[#303030] bg-[#101010] text-[#A3A3A3] hover:border-[#454545] hover:text-[#E8E8E8]"
                                        }`}
                                >
                                    {preset.label}
                                </button>
                            );
                        })}

                    </div>

                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

                    <Field
                        label="Target satellite"
                        hint="Synchronised with global mission selection"
                    >
                        <select
                            className={INPUT_CLASS}
                            value={noradId}
                            disabled={loading}
                            onChange={(event) =>
                                setNoradId(Number(event.target.value))
                            }
                        >
                            {!selectedSatellite && (
                                <option value={noradId}>
                                    NORAD {noradId}
                                </option>
                            )}

                            {catalogue.map((satellite) => (
                                <option
                                    key={satellite.id}
                                    value={satellite.id}
                                >
                                    {satellite.name} — {satellite.id}
                                </option>
                            ))}
                        </select>
                    </Field>

                    <Field
                        label="Duration (seconds)"
                        hint="Allowed range: 30–900 seconds"
                    >
                        <input
                            className={INPUT_CLASS}
                            type="number"
                            min={30}
                            max={900}
                            step={1}
                            disabled={loading}
                            value={config.duration}
                            onChange={(event) =>
                                updateConfig("duration", event.target.value)
                            }
                        />
                    </Field>

                    <Field
                        label="Sample interval (seconds)"
                        hint="Allowed range: 5–60 seconds"
                    >
                        <input
                            className={INPUT_CLASS}
                            type="number"
                            min={5}
                            max={60}
                            step={1}
                            disabled={loading}
                            value={config.step}
                            onChange={(event) =>
                                updateConfig("step", event.target.value)
                            }
                        />
                    </Field>

                    <Field
                        label="Noise multiplier"
                        hint="1.0 = nominal sensor noise"
                    >
                        <input
                            className={INPUT_CLASS}
                            type="number"
                            min={0.1}
                            max={10}
                            step={0.1}
                            disabled={loading}
                            value={config.noise}
                            onChange={(event) =>
                                updateConfig("noise", event.target.value)
                            }
                        />
                    </Field>

                    <Field
                        label="Sensor dropout"
                        hint="Simulate an unavailable sensor"
                    >
                        <select
                            className={INPUT_CLASS}
                            disabled={loading}
                            value={config.dropout}
                            onChange={(event) =>
                                updateConfig("dropout", event.target.value)
                            }
                        >
                            <option value="">None — all sensors enabled</option>
                            <option value="lidar">LiDAR failure</option>
                            <option value="radar">Radar failure</option>
                            <option value="optical">Optical failure</option>
                        </select>
                    </Field>

                    <Field
                        label="Random seed"
                        hint="Controls simulated random noise"
                    >
                        <input
                            className={INPUT_CLASS}
                            type="number"
                            min={0}
                            step={1}
                            disabled={loading}
                            value={config.seed}
                            onChange={(event) =>
                                updateConfig("seed", event.target.value)
                            }
                        />
                    </Field>

                </div>

                <div className="mt-4 flex flex-wrap gap-5 rounded border border-[#303030] bg-[#101010] px-3.5 py-2">

                    <div className="flex items-center gap-2 text-xs text-[#A3A3A3]">

                        <Database size={13} className="text-[#C48A42]" />

                        Expected samples:

                        <span className="font-mono font-semibold tabular-nums text-[#E8E8E8]">
                            {expectedSamples}
                        </span>

                    </div>

                    <div className="flex items-center gap-2 text-xs text-[#A3A3A3]">

                        <Radio size={13} className="text-[#C48A42]" />

                        Configured channels:

                        <span className="font-mono font-semibold tabular-nums text-[#E8E8E8]">
                            {activeChannels}/5
                        </span>

                    </div>

                </div>

                <div className="mt-4 flex flex-wrap gap-2.5">

                    <button
                        type="button"
                        disabled={loading}
                        onClick={runExperiment}
                        className="inline-flex items-center gap-2 rounded border border-[#C48A42] bg-[#9B6B35] px-4 py-2 text-xs font-semibold tracking-wide text-[#E8E8E8] transition hover:bg-[#C48A42] hover:text-[#080808] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading ? (
                            <LoaderCircle
                                size={15}
                                className="animate-spin"
                            />
                        ) : (
                            <Play size={15} />
                        )}

                        {loading
                            ? "Running EKF..."
                            : "Run fusion experiment"}

                    </button>

                    <button
                        type="button"
                        disabled={loading}
                        onClick={resetConfig}
                        className="inline-flex items-center gap-2 rounded border border-[#303030] bg-[#1C1C1C] px-3.5 py-2 text-xs font-medium text-[#E8E8E8] transition hover:border-[#9B6B35] hover:bg-[#252525] disabled:opacity-50"
                    >
                        <RotateCcw size={13} />

                        Reset configuration

                    </button>

                </div>

            </section>

            {/* LOADING STATE */}

            {loading && (
                <div
                    role="status"
                    className="flex items-center gap-3 rounded border border-[#9B6B35]/50 bg-[#302419] p-4"
                >

                    <LoaderCircle
                        size={24}
                        className="shrink-0 animate-spin text-[#C48A42]"
                    />

                    <div>

                        <p className="text-xs font-semibold text-[#E8E8E8]">
                            Executing sensor fusion experiment
                        </p>

                        <p className="mt-0.5 text-xs text-[#A3A3A3]">
                            Finding an observation window, generating
                            simulated measurements and estimating the
                            orbital state using the EKF.
                        </p>

                    </div>

                </div>
            )}

            {/* ERROR STATE */}

            {error && (
                <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded border border-red-500/35 bg-red-500/10 p-3.5"
                >

                    <AlertTriangle
                        size={18}
                        className="shrink-0 text-red-400"
                    />

                    <div>

                        <p className="text-xs font-semibold text-red-400">
                            Fusion experiment error
                        </p>

                        <p className="mt-1 break-words text-xs text-red-300">
                            {error}
                        </p>

                    </div>

                </div>
            )}

            {/* SUCCESS STATE */}

            {result && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-emerald-500/30 bg-emerald-500/10 px-4 py-3">

                    <div className="flex items-center gap-2">

                        <CheckCircle2
                            size={17}
                            className="text-emerald-400"
                        />

                        <span className="text-xs font-medium text-emerald-400">
                            Experiment completed — {result.name}
                        </span>

                    </div>

                    <span className="font-mono text-xs tabular-nums text-[#A3A3A3]">
                        API time:{" "}
                        {formatNumber(
                            experiment.responseTimeMs / 1000,
                            2
                        )} s
                    </span>

                </div>
            )}

            {!loading && experiment && !result && (
                <div className="rounded border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-300">
                    The selected satellite has changed.
                    Run a new experiment to obtain its fusion results.
                </div>
            )}

            {/* PERFORMANCE METRICS */}

            <FusionMetrics result={result} />
            <FusionCharts result={result} />
            <FusionValidation
                key={noradId}
                noradId={noradId}
                config={config}
            />

            {/* SENSOR CONFIGURATION */}

            <section>

                <div className="mb-2 flex items-center gap-2">

                    <div className="flex h-6 w-6 items-center justify-center rounded border border-[#9B6B35]/50 bg-[#302419] text-[#C48A42]">
                        <Radio size={14} />
                    </div>

                    <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E8E8E8]">
                        Configured sensor modalities
                    </h2>

                </div>

                <p className="mb-3 text-xs text-[#737373]">
                    These cards reflect the current experiment controls,
                    not live hardware status or completed experiment measurements.
                </p>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">

                    {SENSOR_DEFINITIONS.map((sensor) => (
                        <SensorCard
                            key={sensor.id}
                            sensor={sensor}
                            noise={config.noise}
                            dropout={config.dropout}
                        />
                    ))}

                </div>

            </section>

            {/* EXPERIMENT DETAILS */}

            <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">

                <section className="rounded border border-[#303030] bg-[#161616] p-4">

                    <div className="mb-2.5 flex items-center gap-2 border-b border-[#303030] pb-2.5">

                        <div className="flex h-6 w-6 items-center justify-center rounded border border-[#9B6B35]/50 bg-[#302419] text-[#C48A42]">
                            <Satellite size={14} />
                        </div>

                        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E8E8E8]">
                            Fusion engine
                        </h2>

                    </div>

                    <DetailRow
                        label="Algorithm"
                        value={result?.algorithm || "Extended Kalman Filter"}
                    />

                    <DetailRow
                        label="Dynamics"
                        value={result?.dynamics || "Two-body orbital model"}
                    />

                    <DetailRow
                        label="Coordinate frame"
                        value={result?.frame || "GCRS"}
                    />

                    <DetailRow
                        label="State dimensions"
                        value="6 — position and velocity"
                    />

                    <DetailRow
                        label="Reference source"
                        value={result?.reference_source || "CelesTrak + SGP4"}
                    />

                    <DetailRow
                        label="Observation station"
                        value={result?.station?.name || "Bengaluru Observation Station"}
                    />

                    <DetailRow
                        label="Minimum elevation"
                        value={
                            result
                                ? `${result.station?.minimum_elevation_deg}°`
                                : "10°"
                        }
                    />

                </section>

                <section className="rounded border border-[#303030] bg-[#161616] p-4">

                    <div className="mb-2.5 flex items-center gap-2 border-b border-[#303030] pb-2.5">

                        <div className="flex h-6 w-6 items-center justify-center rounded border border-[#9B6B35]/50 bg-[#302419] text-[#C48A42]">
                            <Clock size={14} />
                        </div>

                        <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E8E8E8]">
                            Completed experiment details
                        </h2>

                    </div>

                    <DetailRow
                        label="Target"
                        value={
                            result
                                ? `${result.name} (${result.id})`
                                : "—"
                        }
                    />

                    <DetailRow
                        label="Observation start"
                        value={formatTimestamp(result?.start_time)}
                    />

                    <DetailRow
                        label="Observation end"
                        value={formatTimestamp(lastResult?.timestamp)}
                    />

                    <DetailRow
                        label="Noise multiplier"
                        value={
                            result
                                ? `${result.noise_multiplier}×`
                                : "—"
                        }
                    />

                    <DetailRow
                        label="Sensor dropout"
                        value={
                            result
                                ? result.dropout_sensor || "None"
                                : "—"
                        }
                    />

                    <DetailRow
                        label="Random seed"
                        value={
                            result
                                ? experiment.config.seed
                                : "—"
                        }
                    />

                    <DetailRow
                        label="Final measurement count"
                        value={lastResult?.measurement_count}
                    />

                    <DetailRow
                        label="Final filter mode"
                        value={
                            lastResult
                                ? lastResult.sensor_update
                                    ? "Measurement correction"
                                    : "Prediction only"
                                : "—"
                        }
                    />

                    <DetailRow
                        label="Experiment completed at"
                        value={formatTimestamp(
                            result
                                ? experiment.completedAt
                                : null
                        )}
                    />

                </section>

            </div>

            {/* SCIENTIFIC DISCLAIMER */}

            <div className="flex items-start gap-2.5 rounded border border-[#303030] bg-[#161616] p-3.5">

                <Info
                    size={16}
                    className="mt-0.5 shrink-0 text-[#C48A42]"
                />

                <div>

                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#E8E8E8]">
                        Scientific interpretation
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-[#A3A3A3]">
                        Sensor observations are simulated using assumed
                        Gaussian measurement noise. Estimation errors
                        are evaluated against a CelesTrak/SGP4 reference
                        trajectory, not independently measured ground truth.
                        Position uncertainty is derived from the EKF
                        covariance matrix. Experiment results do not
                        represent certified physical sensor accuracy.
                    </p>

                </div>

            </div>

        </div>
    );
}
