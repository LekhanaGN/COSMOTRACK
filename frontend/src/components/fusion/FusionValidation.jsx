
import { useState } from "react";

import Plot from "react-plotly.js";

import {
    FlaskConical,
    Play,
    LoaderCircle,
    Download,
    CheckCircle2,
    AlertTriangle,
    ShieldCheck,
} from "lucide-react";

import api from "../../services/api";

import {
    formatNumber,
    formatTimestamp,
} from "../../utils/fusion";

export default function FusionValidation({
    noradId,
    config,
}) {
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [lockWindow, setLockWindow] = useState(true);

    const currentReport =
        report?.id === Number(noradId)
            ? report
            : null;

    async function runValidation() {
        if (loading) return;

        setLoading(true);
        setError(null);

        try {
            const params = {
                duration: Number(config.duration),
                step: Number(config.step),
                seed: Number(config.seed),
            };

            if (lockWindow && currentReport) {
                params.start_time =
                    currentReport.start_time;
            }

            const response = await api.fusionValidation(
                Number(noradId),
                params
            );

            if (
                Number(response?.id) !== Number(noradId) ||
                !Array.isArray(response?.experiments) ||
                response.experiments.length !== 6
            ) {
                throw new Error(
                    "Invalid validation response"
                );
            }

            setReport(response);

        } catch (err) {
            setError(
                err.message || "Validation failed"
            );
        } finally {
            setLoading(false);
        }
    }

    function exportReport() {
        if (!currentReport) return;

        const blob = new Blob(
            [JSON.stringify(currentReport, null, 2)],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(blob);

        const anchor = document.createElement("a");

        anchor.href = url;
        anchor.download =
            `cosmotrack-fusion-validation-${noradId}.json`;

        anchor.click();

        setTimeout(
            () => URL.revokeObjectURL(url),
            1000
        );
    }

    const experiments =
        currentReport?.experiments || [];

    const passed =
        currentReport?.status === "PASSED";

    return (
        <section className="space-y-5 rounded-xl border border-slate-800 bg-[#111827] p-5">

            <div className="flex flex-wrap items-start justify-between gap-4">

                <div>

                    <div className="flex items-center gap-2">

                        <FlaskConical
                            size={22}
                            className="text-cyan-400"
                        />

                        <h2 className="text-lg font-semibold text-white">
                            Controlled Fusion Validation
                        </h2>

                    </div>

                    <p className="mt-2 text-xs text-slate-400">
                        Six controlled experiments using a shared
                        observation window and random seed.
                    </p>

                </div>

                {currentReport && (
                    <span
                        className={`rounded-lg px-3 py-2 text-xs font-semibold ${passed
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-red-500/10 text-red-400"
                            }`}
                    >
                        {currentReport.status}
                    </span>
                )}

            </div>

            <div className="flex flex-wrap gap-4 rounded-lg border border-slate-800 bg-[#080e1a] p-3 text-xs text-slate-400">

                <span>NORAD: {noradId}</span>

                <span>Duration: {config.duration}s</span>

                <span>Interval: {config.step}s</span>

                <span>Seed: {config.seed}</span>

            </div>

            <label className="flex items-center gap-2 text-xs text-slate-300">

                <input
                    type="checkbox"
                    checked={lockWindow}
                    disabled={loading}
                    onChange={(event) =>
                        setLockWindow(event.target.checked)
                    }
                    className="accent-cyan-500"
                />

                Reuse previous validation observation window

            </label>

            <div className="flex flex-wrap gap-3">

                <button
                    type="button"
                    onClick={runValidation}
                    disabled={loading}
                    className="flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-3 text-sm font-semibold text-white hover:bg-cyan-500 disabled:opacity-50"
                >
                    {loading ? (
                        <LoaderCircle
                            size={17}
                            className="animate-spin"
                        />
                    ) : (
                        <Play size={17} />
                    )}

                    {loading
                        ? "Validating six experiments..."
                        : "Run controlled validation"}

                </button>

                <button
                    type="button"
                    onClick={exportReport}
                    disabled={!currentReport || loading}
                    className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-3 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
                >

                    <Download size={17} />

                    Export JSON report

                </button>

            </div>

            {loading && (
                <p
                    role="status"
                    className="text-xs text-cyan-400"
                >
                    Running six sequential EKF experiments.
                    This may take several minutes.
                </p>
            )}

            {error && (
                <div
                    role="alert"
                    className="flex items-center gap-2 rounded-lg bg-red-500/10 p-3 text-sm text-red-400"
                >

                    <AlertTriangle size={18} />

                    {error}

                </div>
            )}

            {currentReport && (
                <>

                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">

                        {[
                            [
                                "Experiments",
                                currentReport.total_experiments,
                                "text-cyan-400"
                            ],
                            [
                                "Passed",
                                currentReport.passed_experiments,
                                "text-emerald-400"
                            ],
                            [
                                "Failed",
                                currentReport.failed_experiments,
                                "text-red-400"
                            ],
                            [
                                "Random seed",
                                currentReport.seed,
                                "text-purple-400"
                            ],
                        ].map(([label, value, color]) => (

                            <div
                                key={label}
                                className="rounded-lg border border-slate-800 bg-[#080e1a] p-4"
                            >

                                <p className="text-xs text-slate-400">
                                    {label}
                                </p>

                                <p className={`mt-2 font-mono text-2xl ${color}`}>
                                    {value}
                                </p>

                            </div>
                        ))}

                    </div>

                    <div className="space-y-2 rounded-lg bg-[#080e1a] p-3 text-xs text-slate-400">

                        <p>
                            Observation start:{" "}
                            {formatTimestamp(
                                currentReport.start_time
                            )}
                        </p>

                        <p>
                            Catalogue epoch:{" "}
                            {currentReport.catalog_epoch}
                        </p>

                        <p>
                            Experiment duration:{" "}
                            {currentReport.duration_seconds}s
                        </p>

                        <p>
                            Sampling interval:{" "}
                            {currentReport.step_seconds}s
                        </p>

                        <p>
                            Catalogue epoch unchanged:{" "}
                            {currentReport.catalog_epoch_unchanged
                                ? "Yes"
                                : "No"}
                        </p>

                    </div>

                    <div className="overflow-x-auto">

                        <table className="w-full whitespace-nowrap text-left text-xs">

                            <thead className="border-b border-slate-700 text-slate-400">

                                <tr>

                                    {[
                                        "Scenario",
                                        "Position RMSE (m)",
                                        "Velocity RMSE (m/s)",
                                        "Final error (m)",
                                        "Uncertainty (m)",
                                        "Improvement",
                                        "Updates",
                                        "Validation",
                                    ].map((heading) => (
                                        <th
                                            key={heading}
                                            className="p-3 font-medium"
                                        >
                                            {heading}
                                        </th>
                                    ))}

                                </tr>

                            </thead>

                            <tbody>

                                {experiments.map((item) => (

                                    <tr
                                        key={item.scenario_id}
                                        className="border-b border-slate-800 hover:bg-slate-800/40"
                                    >

                                        <td className="p-3 font-medium text-white">
                                            {item.label}
                                        </td>

                                        <td className="p-3 font-mono text-cyan-400">
                                            {formatNumber(
                                                item.metrics.fused_rmse_km * 1000
                                            )}
                                        </td>

                                        <td className="p-3 font-mono">
                                            {formatNumber(
                                                item.metrics.fused_velocity_rmse_km_s * 1000
                                            )}
                                        </td>

                                        <td className="p-3 font-mono">
                                            {formatNumber(
                                                item.metrics.final_position_error_km * 1000
                                            )}
                                        </td>

                                        <td className="p-3 font-mono">
                                            {formatNumber(
                                                item.metrics.final_uncertainty_km * 1000
                                            )}
                                        </td>

                                        <td
                                            className={`p-3 font-mono ${item.metrics.improvement_percent >= 0
                                                ? "text-emerald-400"
                                                : "text-red-400"
                                                }`}
                                        >
                                            {formatNumber(
                                                item.metrics.improvement_percent
                                            )}%
                                        </td>

                                        <td className="p-3 font-mono">
                                            {item.measurement_updates}/
                                            {item.total_samples}
                                        </td>

                                        <td className="p-3">

                                            {item.validation.passed ? (
                                                <span className="flex items-center gap-1 text-emerald-400">

                                                    <CheckCircle2 size={14} />

                                                    PASS

                                                </span>
                                            ) : (
                                                <span className="flex items-center gap-1 text-red-400">

                                                    <AlertTriangle size={14} />

                                                    FAIL

                                                </span>
                                            )}

                                        </td>

                                    </tr>
                                ))}

                            </tbody>

                        </table>

                    </div>

                    <div className="min-w-0 rounded-lg border border-slate-800 p-3">

                        <h3 className="text-sm font-semibold text-white">
                            Position RMSE comparison
                        </h3>

                        <Plot
                            data={[
                                {
                                    type: "bar",
                                    name: "Baseline",
                                    x: experiments.map(
                                        (item) => item.label
                                    ),
                                    y: experiments.map(
                                        (item) =>
                                            item.metrics.baseline_rmse_km * 1000
                                    ),
                                    marker: {
                                        color: "#f59e0b",
                                    },
                                },
                                {
                                    type: "bar",
                                    name: "EKF fusion",
                                    x: experiments.map(
                                        (item) => item.label
                                    ),
                                    y: experiments.map(
                                        (item) =>
                                            item.metrics.fused_rmse_km * 1000
                                    ),
                                    marker: {
                                        color: "#22d3ee",
                                    },
                                },
                            ]}
                            layout={{
                                autosize: true,
                                height: 400,
                                barmode: "group",
                                paper_bgcolor: "#111827",
                                plot_bgcolor: "#111827",
                                font: {
                                    color: "#cbd5e1",
                                    size: 11,
                                },
                                margin: {
                                    l: 65,
                                    r: 20,
                                    t: 20,
                                    b: 110,
                                },
                                xaxis: {
                                    tickangle: -25,
                                    automargin: true,
                                },
                                yaxis: {
                                    title: {
                                        text: "Position RMSE (m)",
                                    },
                                    gridcolor: "#263244",
                                    rangemode: "tozero",
                                },
                                legend: {
                                    orientation: "h",
                                },
                            }}
                            config={{
                                responsive: true,
                                displaylogo: false,
                            }}
                            useResizeHandler
                            style={{
                                width: "100%",
                                height: "400px",
                            }}
                        />

                    </div>

                    <div>

                        <div className="mb-3 flex items-center gap-2">

                            <ShieldCheck
                                size={18}
                                className="text-cyan-400"
                            />

                            <h3 className="text-sm font-semibold text-white">
                                Numerical consistency checks
                            </h3>

                        </div>

                        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">

                            {experiments.map((item) => (

                                <details
                                    key={item.scenario_id}
                                    className="rounded-lg border border-slate-800 bg-[#080e1a] p-3"
                                >

                                    <summary className="cursor-pointer text-sm text-slate-200">

                                        {item.label} —{" "}

                                        <span
                                            className={
                                                item.validation.passed
                                                    ? "text-emerald-400"
                                                    : "text-red-400"
                                            }
                                        >
                                            {item.validation.passed
                                                ? "PASS"
                                                : "FAIL"}
                                        </span>

                                    </summary>

                                    <div className="mt-3 space-y-2">

                                        {Object.entries(
                                            item.validation.checks
                                        ).map(([check, valid]) => (

                                            <div
                                                key={check}
                                                className="flex items-center gap-2 text-xs text-slate-400"
                                            >

                                                {valid ? (
                                                    <CheckCircle2
                                                        size={14}
                                                        className="text-emerald-400"
                                                    />
                                                ) : (
                                                    <AlertTriangle
                                                        size={14}
                                                        className="text-red-400"
                                                    />
                                                )}

                                                {check.replaceAll("_", " ")}

                                            </div>
                                        ))}

                                    </div>

                                </details>
                            ))}

                        </div>

                    </div>

                </>
            )}

            <p className="text-xs leading-relaxed text-slate-500">
                Controlled simulation results are evaluated against
                the SGP4 reference trajectory. Passing numerical
                checks does not establish physical sensor accuracy.
                Results represent one observation window and seed,
                not a statistical guarantee of performance.
            </p>

        </section>
    );
}
