
import Plot from "react-plotly.js";

import {
    Activity,
    ScanLine,
    Radar,
    Telescope,
    Orbit,
    ShieldCheck,
} from "lucide-react";

const COLORS = {
    reference: "#94a3b8",
    baseline: "#f59e0b",
    fused: "#22d3ee",
    lidar: "#22d3ee",
    radar: "#34d399",
    optical: "#c084fc",
    uncertainty: "#a78bfa",
    grid: "#263244",
};

const AXIS = {
    gridcolor: COLORS.grid,
    zerolinecolor: COLORS.grid,
    color: "#94a3b8",
    automargin: true,
};

const BASE_LAYOUT = {
    autosize: true,
    paper_bgcolor: "#111827",
    plot_bgcolor: "#111827",
    font: {
        color: "#cbd5e1",
        size: 11,
    },
    margin: {
        l: 65,
        r: 25,
        t: 15,
        b: 75,
    },
    legend: {
        orientation: "h",
        x: 0,
        y: -0.25,
    },
    hovermode: "x unified",
};

const PLOT_CONFIG = {
    responsive: true,
    displaylogo: false,
    scrollZoom: true,
};

function numeric(value) {
    return Number.isFinite(value)
        ? value
        : null;
}

function line(
    name,
    x,
    y,
    color,
    dash = "solid",
    mode = "lines"
) {
    return {
        type: "scatter",
        mode,
        name,
        x,
        y,
        connectgaps: false,
        line: {
            color,
            width: 2,
            dash,
        },
        marker: {
            color,
            size: 5,
        },
    };
}

function Chart({
    title,
    description,
    unit,
    traces,
    height = 320,
    extraLayout = {},
}) {
    return (
        <div className="min-w-0 rounded-xl border border-slate-800 bg-[#111827] p-4">

            <h3 className="text-sm font-semibold text-white">
                {title}
            </h3>

            {description && (
                <p className="mt-1 text-xs text-slate-500">
                    {description}
                </p>
            )}

            <Plot
                data={traces}
                layout={{
                    ...BASE_LAYOUT,
                    height,
                    xaxis: {
                        ...AXIS,
                        title: {
                            text: "Elapsed time (s)",
                        },
                    },
                    yaxis: {
                        ...AXIS,
                        title: {
                            text: unit,
                        },
                    },
                    ...extraLayout,
                }}
                config={PLOT_CONFIG}
                useResizeHandler
                style={{
                    width: "100%",
                    height: `${height}px`,
                }}
            />

        </div>
    );
}

function Section({ icon: Icon, title, children }) {
    return (
        <section className="space-y-4">

            <div className="flex items-center gap-2">

                <Icon
                    size={19}
                    className="text-cyan-400"
                />

                <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
                    {title}
                </h2>

            </div>

            {children}

        </section>
    );
}

const CHANNELS = [
    {
        sensor: "lidar",
        title: "LiDAR slant range",
        field: "range_km",
        unit: "km",
        residualUnit: "m",
        scale: 1000,
    },
    {
        sensor: "radar",
        title: "Radar slant range",
        field: "range_km",
        unit: "km",
        residualUnit: "m",
        scale: 1000,
    },
    {
        sensor: "radar",
        title: "Radar radial velocity",
        field: "range_rate_km_s",
        unit: "km/s",
        residualUnit: "m/s",
        scale: 1000,
    },
    {
        sensor: "optical",
        title: "Optical azimuth",
        field: "azimuth_deg",
        unit: "degrees",
        residualUnit: "degrees",
        scale: 1,
        angular: true,
    },
    {
        sensor: "optical",
        title: "Optical elevation",
        field: "elevation_deg",
        unit: "degrees",
        residualUnit: "degrees",
        scale: 1,
    },
];

function SensorCharts({ rows, time, channel }) {
    const {
        sensor,
        title,
        field,
        unit,
        residualUnit,
        scale,
        angular,
    } = channel;

    const reference = rows.map(
        (row) => numeric(
            row.measurements?.reference?.[field]
        )
    );

    const measured = rows.map(
        (row) => numeric(
            row.measurements?.[sensor]?.[field]
        )
    );

    const residuals = measured.map((value, index) => {
        if (
            value === null ||
            reference[index] === null
        ) {
            return null;
        }

        let difference =
            value - reference[index];

        if (angular) {
            difference =
                ((difference + 540) % 360) - 180;
        }

        return difference * scale;
    });

    const available = measured.filter(
        (value) => value !== null
    ).length;

    return (
        <div className="space-y-3">

            <p className="text-xs text-slate-400">
                {title} — {available}/{rows.length}
                {" "}available samples
            </p>

            <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">

                <Chart
                    title={title}
                    unit={unit}
                    traces={[
                        line(
                            "SGP4 reference",
                            time,
                            reference,
                            COLORS.reference,
                            "dash",
                            angular ? "markers" : "lines"
                        ),
                        line(
                            "Simulated measurement",
                            time,
                            measured,
                            COLORS[sensor],
                            "solid",
                            "markers"
                        ),
                    ]}
                />

                <Chart
                    title={`${title} residual`}
                    description="Measurement minus simulated reference"
                    unit={residualUnit}
                    traces={[
                        line(
                            "Zero reference",
                            time,
                            time.map(() => 0),
                            COLORS.reference,
                            "dash"
                        ),
                        line(
                            "Measurement residual",
                            time,
                            residuals,
                            COLORS[sensor],
                            "solid",
                            "lines+markers"
                        ),
                    ]}
                />

            </div>

        </div>
    );
}

function TrajectoryChart({ rows }) {
    const trajectories = [
        {
            name: "SGP4 reference",
            field: "reference_position_km",
            color: COLORS.reference,
        },
        {
            name: "Uncorrected baseline",
            field: "baseline_position_km",
            color: COLORS.baseline,
        },
        {
            name: "EKF estimate",
            field: "fused_position_km",
            color: COLORS.fused,
        },
    ];

    const traces = trajectories.map(
        ({ name, field, color }) => ({
            type: "scatter3d",
            mode: "lines",
            name,
            x: rows.map(
                (row) => numeric(row[field]?.[0])
            ),
            y: rows.map(
                (row) => numeric(row[field]?.[1])
            ),
            z: rows.map(
                (row) => numeric(row[field]?.[2])
            ),
            line: {
                color,
                width: 4,
            },
            connectgaps: false,
        })
    );

    return (
        <Chart
            title="3D orbital trajectory comparison"
            description="GCRS inertial coordinates — experiment arc"
            traces={traces}
            height={480}
            extraLayout={{
                hovermode: "closest",
                scene: {
                    aspectmode: "data",
                    bgcolor: "#111827",
                    xaxis: {
                        ...AXIS,
                        title: { text: "X (km)" },
                    },
                    yaxis: {
                        ...AXIS,
                        title: { text: "Y (km)" },
                    },
                    zaxis: {
                        ...AXIS,
                        title: { text: "Z (km)" },
                    },
                },
                margin: {
                    l: 0,
                    r: 0,
                    t: 10,
                    b: 60,
                },
            }}
        />
    );
}

export default function FusionCharts({ result }) {
    if (!result?.results?.length) {
        return null;
    }

    const rows = result.results;

    const time = rows.map(
        (row) => row.elapsed_seconds
    );

    const values = (field, scale = 1) =>
        rows.map((row) =>
            Number.isFinite(row[field])
                ? row[field] * scale
                : null
        );

    const hasMeasurements = rows.every(
        (row) => row.measurements?.reference
    );

    const chiSquare95 = {
        1: 3.841,
        2: 5.991,
        3: 7.815,
        4: 9.488,
        5: 11.070,
    };

    const nis = rows.map(
        (row) =>
            row.sensor_update
                ? numeric(row.nis)
                : null
    );

    const nisThreshold = rows.map(
        (row) =>
            row.sensor_update
                ? chiSquare95[row.measurement_count] ?? null
                : null
    );

    return (
        <div className="space-y-6">

            <Section
                icon={Orbit}
                title="Orbital trajectory analysis"
            >
                <TrajectoryChart rows={rows} />

                <Chart
                    title="EKF position residual components"
                    description="Fused position minus SGP4 reference in GCRS"
                    unit="m"
                    traces={[0, 1, 2].map((axis) =>
                        line(
                            ["X", "Y", "Z"][axis],
                            time,
                            rows.map((row) => {
                                const fused =
                                    row.fused_position_km?.[axis];

                                const reference =
                                    row.reference_position_km?.[axis];

                                return (
                                    Number.isFinite(fused) &&
                                    Number.isFinite(reference)
                                )
                                    ? (fused - reference) * 1000
                                    : null;
                            }),
                            [
                                "#22d3ee",
                                "#34d399",
                                "#c084fc",
                            ][axis]
                        )
                    )}
                />
            </Section>

            <Section
                icon={Activity}
                title="Estimation performance"
            >
                <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">

                    <Chart
                        title="Position estimation error"
                        unit="km"
                        traces={[
                            line(
                                "Baseline",
                                time,
                                values("baseline_error_km"),
                                COLORS.baseline,
                                "dash"
                            ),
                            line(
                                "EKF",
                                time,
                                values("fused_error_km"),
                                COLORS.fused
                            ),
                        ]}
                    />

                    <Chart
                        title="Velocity estimation error"
                        unit="m/s"
                        traces={[
                            line(
                                "Baseline",
                                time,
                                values(
                                    "baseline_velocity_error_km_s",
                                    1000
                                ),
                                COLORS.baseline,
                                "dash"
                            ),
                            line(
                                "EKF",
                                time,
                                values(
                                    "fused_velocity_error_km_s",
                                    1000
                                ),
                                COLORS.fused
                            ),
                        ]}
                    />

                </div>
            </Section>

            <Section
                icon={ShieldCheck}
                title="Uncertainty and filter consistency"
            >
                <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">

                    <Chart
                        title="Position uncertainty"
                        description="Square root of position covariance trace"
                        unit="m"
                        traces={[
                            line(
                                "Position uncertainty",
                                time,
                                values(
                                    "position_uncertainty_km",
                                    1000
                                ),
                                COLORS.uncertainty
                            ),
                            line(
                                "Actual simulated error",
                                time,
                                values(
                                    "fused_error_km",
                                    1000
                                ),
                                COLORS.fused
                            ),
                        ]}
                    />

                    <Chart
                        title="Velocity uncertainty"
                        unit="m/s"
                        traces={[
                            line(
                                "Velocity uncertainty",
                                time,
                                values(
                                    "velocity_uncertainty_km_s",
                                    1000
                                ),
                                COLORS.uncertainty
                            ),
                            line(
                                "Actual simulated error",
                                time,
                                values(
                                    "fused_velocity_error_km_s",
                                    1000
                                ),
                                COLORS.fused
                            ),
                        ]}
                    />

                    <Chart
                        title="Position covariance components"
                        description="Diagonal elements of position covariance"
                        unit="km²"
                        traces={[0, 1, 2].map((axis) =>
                            line(
                                ["Pxx", "Pyy", "Pzz"][axis],
                                time,
                                rows.map((row) =>
                                    numeric(
                                        row.covariance?.[axis]?.[axis]
                                    )
                                ),
                                [
                                    "#22d3ee",
                                    "#34d399",
                                    "#c084fc",
                                ][axis]
                            )
                        )}
                    />

                    <Chart
                        title="Normalised Innovation Squared"
                        description="Upper 95% chi-square reference; varies with measurement count"
                        unit="NIS"
                        traces={[
                            line(
                                "NIS",
                                time,
                                nis,
                                COLORS.fused,
                                "solid",
                                "lines+markers"
                            ),
                            line(
                                "95% upper threshold",
                                time,
                                nisThreshold,
                                COLORS.baseline,
                                "dash"
                            ),
                        ]}
                    />

                </div>
            </Section>

            <Section
                icon={Radar}
                title="Observation availability"
            >
                <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">

                    <Chart
                        title="Ground station visibility"
                        unit="Status"
                        traces={[
                            {
                                ...line(
                                    "Visible",
                                    time,
                                    rows.map(
                                        (row) => row.visible ? 1 : 0
                                    ),
                                    COLORS.radar
                                ),
                                line: {
                                    color: COLORS.radar,
                                    shape: "hv",
                                    width: 2,
                                },
                            },
                            line(
                                "EKF correction",
                                time,
                                rows.map(
                                    (row) =>
                                        row.sensor_update ? 1 : 0
                                ),
                                COLORS.fused,
                                "solid",
                                "markers"
                            ),
                        ]}
                        extraLayout={{
                            yaxis: {
                                ...AXIS,
                                tickvals: [0, 1],
                                ticktext: ["No", "Yes"],
                                range: [-0.2, 1.2],
                            },
                        }}
                    />

                    <Chart
                        title="Measurement channels"
                        unit="Channels"
                        traces={[
                            {
                                ...line(
                                    "Used channels",
                                    time,
                                    values("measurement_count"),
                                    COLORS.fused
                                ),
                                line: {
                                    color: COLORS.fused,
                                    shape: "hv",
                                    width: 2,
                                },
                            },
                        ]}
                        extraLayout={{
                            yaxis: {
                                ...AXIS,
                                range: [-0.2, 5.5],
                                dtick: 1,
                            },
                        }}
                    />

                </div>
            </Section>

            {hasMeasurements ? (
                <Section
                    icon={ScanLine}
                    title="Synchronised sensor measurements"
                >
                    {CHANNELS.map((channel) => (
                        <SensorCharts
                            key={`${channel.sensor}-${channel.field}`}
                            rows={rows}
                            time={time}
                            channel={channel}
                        />
                    ))}
                </Section>
            ) : (
                <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-400">
                    Synchronised sensor measurements are unavailable.
                    Update backend/fusion.py and run a new experiment.
                </div>
            )}

            <div className="flex items-start gap-3 rounded-xl border border-slate-800 bg-[#111827] p-4">

                <Telescope
                    size={20}
                    className="shrink-0 text-cyan-400"
                />

                <p className="text-xs leading-relaxed text-slate-400">
                    All measurements are simulated. Missing observations
                    are preserved as gaps. Measurement residuals are
                    differences from the SGP4 reference, not EKF
                    innovations. Covariance describes estimated
                    uncertainty and is not a guaranteed error bound.
                    NIS threshold exceedance alone does not establish
                    filter failure.
                </p>

            </div>

        </div>
    );
}
