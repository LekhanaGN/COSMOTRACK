
export const DEFAULT_FUSION_CONFIG = Object.freeze({
    duration: 300,
    step: 10,
    noise: 1.0,
    dropout: "",
    seed: 42,
});

export const FUSION_PRESETS = [
    {
        id: "normal",
        label: "Normal operation",
        noise: 1,
        dropout: "",
    },
    {
        id: "high-noise",
        label: "High noise",
        noise: 5,
        dropout: "",
    },
    {
        id: "lidar-failure",
        label: "LiDAR failure",
        noise: 1,
        dropout: "lidar",
    },
    {
        id: "radar-failure",
        label: "Radar failure",
        noise: 1,
        dropout: "radar",
    },
    {
        id: "optical-failure",
        label: "Optical failure",
        noise: 1,
        dropout: "optical",
    },
];

export const SENSOR_DEFINITIONS = [
    {
        id: "lidar",
        name: "LiDAR",
        description: "Laser ranging",
        channels: 1,
        measurements: [
            {
                label: "Range uncertainty",
                sigma: 10,
                unit: "m",
            },
        ],
    },
    {
        id: "radar",
        name: "Radar",
        description: "Range and radial velocity",
        channels: 2,
        measurements: [
            {
                label: "Range uncertainty",
                sigma: 100,
                unit: "m",
            },
            {
                label: "Velocity uncertainty",
                sigma: 10,
                unit: "m/s",
            },
        ],
    },
    {
        id: "optical",
        name: "Optical",
        description: "Angular observations",
        channels: 2,
        measurements: [
            {
                label: "Azimuth uncertainty",
                sigma: 0.02,
                unit: "°",
            },
            {
                label: "Elevation uncertainty",
                sigma: 0.02,
                unit: "°",
            },
        ],
    },
];

export function validateFusionConfig(config) {
    const duration = Number(config.duration);
    const step = Number(config.step);
    const noise = Number(config.noise);
    const seed = Number(config.seed);

    if (
        !Number.isInteger(duration) ||
        duration < 30 ||
        duration > 900
    ) {
        throw new Error(
            "Duration must be an integer between 30 and 900 seconds."
        );
    }

    if (
        !Number.isInteger(step) ||
        step < 5 ||
        step > 60
    ) {
        throw new Error(
            "Sample interval must be between 5 and 60 seconds."
        );
    }

    if (step > duration) {
        throw new Error(
            "Sample interval cannot exceed experiment duration."
        );
    }

    if (
        !Number.isFinite(noise) ||
        noise < 0.1 ||
        noise > 10
    ) {
        throw new Error(
            "Noise multiplier must be between 0.1 and 10."
        );
    }

    if (
        config.seed === "" ||
        !Number.isSafeInteger(seed) ||
        seed < 0
    ) {
        throw new Error(
            "Seed must be a non-negative integer."
        );
    }

    if (
        !["", "lidar", "radar", "optical"].includes(
            config.dropout
        )
    ) {
        throw new Error("Invalid dropout sensor.");
    }

    return {
        duration,
        step,
        noise,
        seed,
        ...(config.dropout
            ? { dropout: config.dropout }
            : {}),
    };
}

export function formatNumber(value, digits = 2) {
    if (
        typeof value !== "number" ||
        !Number.isFinite(value)
    ) {
        return "—";
    }

    return value.toLocaleString("en-US", {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
    });
}

export function formatDistance(km) {
    if (!Number.isFinite(km)) return "—";

    return km >= 1
        ? `${formatNumber(km, 3)} km`
        : `${formatNumber(km * 1000, 2)} m`;
}

export function formatVelocity(kmPerSecond) {
    if (!Number.isFinite(kmPerSecond)) return "—";

    return `${formatNumber(kmPerSecond * 1000, 2)} m/s`;
}

export function formatTimestamp(timestamp) {
    if (!timestamp) return "—";

    const date = new Date(timestamp);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toISOString()
        .replace("T", " ")
        .replace("Z", " UTC");
}

export function getExpectedSamples(config) {
    const duration = Number(config.duration);
    const step = Number(config.step);

    if (
        !Number.isFinite(duration) ||
        !Number.isFinite(step) ||
        duration <= 0 ||
        step <= 0
    ) {
        return 0;
    }

    return Math.floor(duration / step) + 1;
}

export function getUpdateCoverage(result) {
    if (!result?.total_samples) return null;

    return (
        result.measurement_updates /
        result.total_samples
    ) * 100;
}
