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
    "w-full rounded-lg border border-slate-700 bg-[#080e1a] px-3 py-2.5 text-sm text-slate-200 outline-none transition focus:border-cyan-500 disabled:opacity-50";

function Field({ label, children, hint }) {
    return (
        <label className="block">

            <span className="mb-2 block text-xs font-medium text-slate-400">
                {label}
            </span>

            {children}

            {hint && (
                <span className="mt-1.5 block text-[10px] text-slate-500">
                    {hint}
                </span>
            )}

        </label>
    );
}

function DetailRow({ label, value }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 py-3 last:border-0">

            <span className="text-xs text-slate-400">
                {label}
            </span>

            <span className="break-all text-right font-mono text-xs text-slate-200">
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
        <div className="space-y-6">

            {/* PAGE HEADER */}

            <div className="flex flex-wrap items-start justify-between gap-4">

                <div>

                    <div className="mb-2 flex items-center gap-2 text-xs uppercase tracking-widest text-cyan-400">

                        <Activity size={15} />

                        Orbital Intelligence

                    </div>

                    <h1 className="text-2xl font-bold text-white md:text-3xl">
                        Multi-Sensor Fusion
                    </h1>

                    <p className="mt-2 text-sm text-slate-400">
                        LiDAR, radar and optical observations with
                        Extended Kalman Filter orbital state estimation.
                    </p>

                </div>

                <div className="rounded-lg border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-400">
                    SIMULATION MODE
                </div>

            </div>

            {/* EXPERIMENT CONFIGURATION */}

            <section className="rounded-xl border border-slate-800 bg-[#111827] p-5">

                <div className="mb-5 flex items-center gap-2">

                    <Settings2
                        size={19}
                        className="text-cyan-400"
                    />

                    <h2 className="font-semibold text-white">
                        Experiment configuration
                    </h2>

                </div>

                <div className="mb-5">

                    <p className="mb-2 text-xs text-slate-400">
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
                                    className={`rounded-lg border px-3 py-2 text-xs transition disabled:opacity-50 ${active
                                        ? "border-cyan-500/50 bg-cyan-500/10 text-cyan-400"
                                        : "border-slate-700 text-slate-400 hover:border-slate-500"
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

                <div className="mt-5 flex flex-wrap gap-5 rounded-lg border border-slate-800 bg-[#080e1a] p-3">

                    <div className="flex items-center gap-2 text-xs text-slate-400">

                        <Database size={15} className="text-cyan-400" />

                        Expected samples:

                        <span className="font-mono text-white">
                            {expectedSamples}
                        </span>

                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-400">

                        <Radio size={15} className="text-cyan-400" />

                        Configured channels:

                        <span className="font-mono text-white">
                            {activeChannels}/5
                        </span>

                    </div>

                </div>

                <div className="mt-5 flex flex-wrap gap-3">

                    <button
                        type="button"
                        disabled={loading}
                        onClick={runExperiment}
                        className="flex items-center gap-2 rounded-lg bg-cyan-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading ? (
                            <LoaderCircle
                                size={18}
                                className="animate-spin"
                            />
                        ) : (
                            <Play size={18} />
                        )}

                        {loading
                            ? "Running EKF..."
                            : "Run fusion experiment"}

                    </button>

                    <button
                        type="button"
                        disabled={loading}
                        onClick={resetConfig}
                        className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-3 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
                    >
                        <RotateCcw size={16} />

                        Reset configuration

                    </button>

                </div>

            </section>

            {/* LOADING STATE */}

            {loading && (
                <div
                    role="status"
                    className="flex items-center gap-4 rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-5"
                >

                    <LoaderCircle
                        size={28}
                        className="shrink-0 animate-spin text-cyan-400"
                    />

                    <div>

                        <p className="font-medium text-cyan-400">
                            Executing sensor fusion experiment
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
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
                    className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4"
                >

                    <AlertTriangle
                        size={20}
                        className="shrink-0 text-red-400"
                    />

                    <div>

                        <p className="text-sm font-semibold text-red-400">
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
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">

                    <div className="flex items-center gap-2">

                        <CheckCircle2
                            size={20}
                            className="text-emerald-400"
                        />

                        <span className="text-sm font-medium text-emerald-400">
                            Experiment completed — {result.name}
                        </span>

                    </div>

                    <span className="font-mono text-xs text-slate-400">
                        API time:{" "}
                        {formatNumber(
                            experiment.responseTimeMs / 1000,
                            2
                        )} s
                    </span>

                </div>
            )}

            {!loading && experiment && !result && (
                <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-400">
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

                <div className="mb-4 flex items-center gap-2">

                    <Radio
                        size={18}
                        className="text-cyan-400"
                    />

                    <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
                        Configured sensor modalities
                    </h2>

                </div>

                <p className="mb-4 text-xs text-slate-500">
                    These cards reflect the current experiment controls,
                    not live hardware status or completed experiment measurements.
                </p>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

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

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">

                <section className="rounded-xl border border-slate-800 bg-[#111827] p-5">

                    <div className="mb-3 flex items-center gap-2">

                        <Satellite
                            size={19}
                            className="text-cyan-400"
                        />

                        <h2 className="font-semibold text-white">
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

                <section className="rounded-xl border border-slate-800 bg-[#111827] p-5">

                    <div className="mb-3 flex items-center gap-2">

                        <Clock
                            size={19}
                            className="text-cyan-400"
                        />

                        <h2 className="font-semibold text-white">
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

            <div className="flex items-start gap-3 rounded-xl border border-slate-800 bg-[#111827] p-4">

                <Info
                    size={19}
                    className="shrink-0 text-cyan-400"
                />

                <div>

                    <p className="text-xs font-semibold text-slate-300">
                        Scientific interpretation
                    </p>

                    <p className="mt-2 text-xs leading-relaxed text-slate-500">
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
