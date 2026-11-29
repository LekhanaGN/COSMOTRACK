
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
        <section className="space-y-4 rounded border border-[#303030] bg-[#161616] p-4">

            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#303030] pb-3">

                <div>

                    <div className="flex items-center gap-2">

                        <div className="flex h-7 w-7 items-center justify-center rounded border border-[#9B6B35]/50 bg-[#302419] text-[#C48A42]">
                            <FlaskConical size={15} />
                        </div>

                        <h2 className="text-sm font-semibold tracking-tight text-[#E8E8E8]">
                            Controlled Fusion Validation
                        </h2>

                    </div>

                    <p className="mt-1 text-xs text-[#A3A3A3]">
                        Six controlled experiments using a shared
                        observation window and random seed.
                    </p>

                </div>

                {currentReport && (
                    <span
                        className={`rounded-sm border px-2.5 py-1 font-mono text-xs font-semibold tracking-wider ${passed
                            ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-400"
                            : "border-red-500/35 bg-red-500/10 text-red-400"
                            }`}
                    >
                        {currentReport.status}
                    </span>
                )}

            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-1.5 rounded border border-[#303030] bg-[#101010] px-3.5 py-2 font-mono text-xs tabular-nums text-[#A3A3A3]">

                <span>NORAD: <strong className="font-semibold text-[#E8E8E8]">{noradId}</strong></span>

                <span>Duration: <strong className="font-semibold text-[#E8E8E8]">{config.duration}s</strong></span>

                <span>Interval: <strong className="font-semibold text-[#E8E8E8]">{config.step}s</strong></span>

                <span>Seed: <strong className="font-semibold text-[#E8E8E8]">{config.seed}</strong></span>

            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#E8E8E8]">

                <input
                    type="checkbox"
                    checked={lockWindow}
                    disabled={loading}
                    onChange={(event) =>
                        setLockWindow(event.target.checked)
                    }
                    className="accent-[#C48A42]"
                />

                Reuse previous validation observation window

            </label>

            <div className="flex flex-wrap gap-2.5">

                <button
                    type="button"
                    onClick={runValidation}
                    disabled={loading}
                    className="inline-flex items-center gap-2 rounded border border-[#C48A42] bg-[#9B6B35] px-3.5 py-2 text-xs font-semibold tracking-wide text-[#E8E8E8] transition hover:bg-[#C48A42] hover:text-[#080808] disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {loading ? (
                        <LoaderCircle
                            size={14}
                            className="animate-spin"
                        />
                    ) : (
                        <Play size={14} />
                    )}

                    {loading
                        ? "Validating six experiments..."
                        : "Run controlled validation"}

                </button>

                <button
                    type="button"
                    onClick={exportReport}
                    disabled={!currentReport || loading}
                    className="inline-flex items-center gap-2 rounded border border-[#303030] bg-[#1C1C1C] px-3.5 py-2 text-xs font-medium text-[#E8E8E8] transition hover:border-[#9B6B35] hover:bg-[#252525] disabled:cursor-not-allowed disabled:opacity-40"
                >

                    <Download size={14} />

                    Export JSON report

                </button>

            </div>

            {loading && (
                <p
                    role="status"
                    className="rounded border border-[#9B6B35]/50 bg-[#302419] px-3 py-2 text-xs text-[#E8E8E8]"
                >
                    Running six sequential EKF experiments.
                    This may take several minutes.
                </p>
            )}

            {error && (
                <div
                    role="alert"
                    className="flex items-center gap-2 rounded border border-red-500/35 bg-red-500/10 p-3 text-xs text-red-300"
                >

                    <AlertTriangle size={15} className="shrink-0 text-red-400" />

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
                                "text-[#C48A42]"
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
                                "text-[#A3A3A3]"
                            ],
                        ].map(([label, value, color]) => (

                            <div
                                key={label}
                                className="rounded border border-[#303030] bg-[#101010] p-3.5"
                            >

                                <p className="text-[10px] font-medium uppercase tracking-wider text-[#A3A3A3]">
                                    {label}
                                </p>

                                <p className={`mt-1.5 font-mono text-xl font-semibold tabular-nums ${color}`}>
                                    {value}
                                </p>

                            </div>
                        ))}

                    </div>

                    <div className="grid grid-cols-1 gap-2 rounded border border-[#303030] bg-[#101010] p-3 font-mono text-[11px] text-[#A3A3A3] sm:grid-cols-2 lg:grid-cols-3">

                        <p>
                            Observation start:{" "}
                            <span className="text-[#E8E8E8]">
                                {formatTimestamp(
                                    currentReport.start_time
                                )}
                            </span>
                        </p>

                        <p>
                            Catalogue epoch:{" "}
                            <span className="text-[#E8E8E8]">{currentReport.catalog_epoch}</span>
                        </p>

                        <p>
                            Experiment duration:{" "}
                            <span className="text-[#E8E8E8]">{currentReport.duration_seconds}s</span>
                        </p>

                        <p>
                            Sampling interval:{" "}
                            <span className="text-[#E8E8E8]">{currentReport.step_seconds}s</span>
                        </p>

                        <p>
                            Catalogue epoch unchanged:{" "}
                            <span className="text-[#E8E8E8]">
                                {currentReport.catalog_epoch_unchanged
                                    ? "Yes"
                                    : "No"}
                            </span>
                        </p>

                    </div>

                    <div className="overflow-x-auto rounded border border-[#303030] bg-[#101010]">

                        <table className="w-full whitespace-nowrap text-left text-xs">

                            <thead className="border-b border-[#303030] bg-[#1C1C1C] text-[10px] font-semibold uppercase tracking-wider text-[#A3A3A3]">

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
                                            className="px-3 py-2 font-semibold"
                                        >
                                            {heading}
                                        </th>
                                    ))}

                                </tr>

                            </thead>

                            <tbody className="divide-y divide-[#262626]">

                                {experiments.map((item) => (

                                    <tr
                                        key={item.scenario_id}
                                        className="transition-colors hover:bg-[#1C1C1C]"
                                    >

                                        <td className="px-3 py-2 font-medium text-[#E8E8E8]">
                                            {item.label}
                                        </td>

                                        <td className="px-3 py-2 font-mono tabular-nums text-cyan-400">
                                            {formatNumber(
                                                item.metrics.fused_rmse_km * 1000
                                            )}
                                        </td>

                                        <td className="px-3 py-2 font-mono tabular-nums text-[#E8E8E8]">
                                            {formatNumber(
                                                item.metrics.fused_velocity_rmse_km_s * 1000
                                            )}
                                        </td>

                                        <td className="px-3 py-2 font-mono tabular-nums text-[#E8E8E8]">
                                            {formatNumber(
                                                item.metrics.final_position_error_km * 1000
                                            )}
                                        </td>

                                        <td className="px-3 py-2 font-mono tabular-nums text-[#E8E8E8]">
                                            {formatNumber(
                                                item.metrics.final_uncertainty_km * 1000
                                            )}
                                        </td>

                                        <td
                                            className={`px-3 py-2 font-mono tabular-nums ${item.metrics.improvement_percent >= 0
                                                ? "text-emerald-400"
                                                : "text-red-400"
                                                }`}
                                        >
                                            {formatNumber(
                                                item.metrics.improvement_percent
                                            )}%
                                        </td>

                                        <td className="px-3 py-2 font-mono tabular-nums text-[#E8E8E8]">
                                            {item.measurement_updates}/
                                            {item.total_samples}
                                        </td>

                                        <td className="px-3 py-2">

                                            {item.validation.passed ? (
                                                <span className="inline-flex items-center gap-1 rounded-sm border border-emerald-500/35 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-400">

                                                    <CheckCircle2 size={11} />

                                                    PASS

                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 rounded-sm border border-red-500/35 bg-red-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-red-400">

                                                    <AlertTriangle size={11} />

                                                    FAIL

                                                </span>
                                            )}

                                        </td>

                                    </tr>
                                ))}

                            </tbody>

                        </table>

                    </div>

                    <div className="min-w-0 rounded border border-[#303030] bg-[#101010] p-3.5">

                        <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#E8E8E8]">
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
                                paper_bgcolor: "#101010",
                                plot_bgcolor: "#101010",
                                font: {
                                    color: "#E8E8E8",
                                    size: 11,
                                },
                                hoverlabel: {
                                    bgcolor: "#101010",
                                    bordercolor: "#303030",
                                    font: {
                                        color: "#E8E8E8",
                                        size: 11,
                                    },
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
                                    gridcolor: "#262626",
                                    color: "#A3A3A3",
                                },
                                yaxis: {
                                    title: {
                                        text: "Position RMSE (m)",
                                    },
                                    gridcolor: "#262626",
                                    zerolinecolor: "#383838",
                                    color: "#A3A3A3",
                                    rangemode: "tozero",
                                },
                                legend: {
                                    orientation: "h",
                                    font: {
                                        color: "#E8E8E8",
                                        size: 11,
                                    },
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

                        <div className="mb-2.5 flex items-center gap-2">

                            <ShieldCheck
                                size={15}
                                className="text-[#C48A42]"
                            />

                            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E8E8E8]">
                                Numerical consistency checks
                            </h3>

                        </div>

                        <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-2">

                            {experiments.map((item) => (

                                <details
                                    key={item.scenario_id}
                                    className="rounded border border-[#303030] bg-[#101010] p-3"
                                >

                                    <summary className="flex cursor-pointer items-center justify-between text-xs font-medium text-[#E8E8E8]">

                                        <span>{item.label}</span>

                                        <span
                                            className={`font-mono text-[10px] font-semibold ${item.validation.passed
                                                ? "text-emerald-400"
                                                : "text-red-400"
                                                }`}
                                        >
                                            {item.validation.passed
                                                ? "PASS"
                                                : "FAIL"}
                                        </span>

                                    </summary>

                                    <div className="mt-2.5 space-y-1.5 border-t border-[#262626] pt-2">

                                        {Object.entries(
                                            item.validation.checks
                                        ).map(([check, valid]) => (

                                            <div
                                                key={check}
                                                className="flex items-center gap-2 text-xs text-[#A3A3A3]"
                                            >

                                                {valid ? (
                                                    <CheckCircle2
                                                        size={13}
                                                        className="shrink-0 text-emerald-400"
                                                    />
                                                ) : (
                                                    <AlertTriangle
                                                        size={13}
                                                        className="shrink-0 text-red-400"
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

            <p className="border-t border-[#303030] pt-2.5 text-xs leading-relaxed text-[#737373]">
                Controlled simulation results are evaluated against
                the SGP4 reference trajectory. Passing numerical
                checks does not establish physical sensor accuracy.
                Results represent one observation window and seed,
                not a statistical guarantee of performance.
            </p>

        </section>
    );
}
