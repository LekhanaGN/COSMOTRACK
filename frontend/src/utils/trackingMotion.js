
import {
    SampledPositionProperty,
    JulianDate,
    LinearApproximation,
    ReferenceFrame,
    ExtrapolationType,
    TimeInterval,
} from "cesium";

import { toCartesian } from "./orbital";

export const TRACKING_CONFIG = Object.freeze({
    PLAYBACK_DELAY_SECONDS: 22,
    SAMPLE_RETENTION_SECONDS: 60,
    FRESHNESS_WARNING_SECONDS: 15,
    FRESHNESS_CRITICAL_SECONDS: 30,
    MAX_SAMPLE_GAP_SECONDS: 20,
});

export function createPositionProperty() {
    const property = new SampledPositionProperty(
        ReferenceFrame.FIXED
    );

    property.setInterpolationOptions({
        interpolationDegree: 1,
        interpolationAlgorithm: LinearApproximation,
    });

    property.forwardExtrapolationType =
        ExtrapolationType.HOLD;

    property.forwardExtrapolationDuration = 0;

    property.backwardExtrapolationType =
        ExtrapolationType.HOLD;

    property.backwardExtrapolationDuration = 0;

    return property;
}

export function addPositionSample(property, object) {
    const position = toCartesian(object);

    const timestamp = Date.parse(object.timestamp);

    if (!position || !Number.isFinite(timestamp)) {
        return false;
    }

    const sampleTime = JulianDate.fromDate(
        new Date(timestamp)
    );

    property.addSample(sampleTime, position);

    // Remove old samples to prevent unlimited
    // memory growth during long tracking sessions.

    const cutoff = JulianDate.addSeconds(
        sampleTime,
        -TRACKING_CONFIG.SAMPLE_RETENTION_SECONDS,
        new JulianDate()
    );

    property.removeSamples(
        new TimeInterval({
            start: JulianDate.fromDate(new Date(0)),
            stop: cutoff,
            isStartIncluded: true,
            isStopIncluded: false,
        })
    );

    return true;
}

export function getPositionFreshness(
    timestamp,
    now = Date.now()
) {
    const parsed = Date.parse(timestamp);

    if (!Number.isFinite(parsed)) {
        return {
            ageSeconds: null,
            status: "UNAVAILABLE",
            color: "#94a3b8",
        };
    }

    const ageSeconds = Math.max(
        0,
        (now - parsed) / 1000
    );

    if (
        ageSeconds >=
        TRACKING_CONFIG.FRESHNESS_CRITICAL_SECONDS
    ) {
        return {
            ageSeconds,
            status: "STALE",
            color: "#ef4444",
        };
    }

    if (
        ageSeconds >=
        TRACKING_CONFIG.FRESHNESS_WARNING_SECONDS
    ) {
        return {
            ageSeconds,
            status: "DELAYED",
            color: "#f59e0b",
        };
    }

    return {
        ageSeconds,
        status: "FRESH",
        color: "#10b981",
    };
}
