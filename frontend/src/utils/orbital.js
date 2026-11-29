
import { Cartesian3, Color } from "cesium";

export const OBJECT_COLORS = {
    SATELLITE: Color.fromCssColorString("#22d3ee"),
    STATION: Color.fromCssColorString("#10b981"),
    DEBRIS: Color.fromCssColorString("#f59e0b"),
    UNKNOWN: Color.fromCssColorString("#94a3b8"),
    GROUND_STATION: Color.fromCssColorString("#c084fc"),
    SELECTED_ORBIT: Color.fromCssColorString("#facc15"),
};

export function getObjectColor(type) {
    const normalizedType = String(
        type || "UNKNOWN"
    ).toUpperCase();

    return (
        OBJECT_COLORS[normalizedType] ||
        OBJECT_COLORS.UNKNOWN
    );
}

export function toCartesian(position) {
    if (!position) {
        return null;
    }

    const coordinates = position.earth_fixed_position_km;

    if (
        Array.isArray(coordinates) &&
        coordinates.length === 3 &&
        coordinates.every(Number.isFinite)
    ) {
        return new Cartesian3(
            coordinates[0] * 1000,
            coordinates[1] * 1000,
            coordinates[2] * 1000
        );
    }

    const {
        latitude_deg,
        longitude_deg,
        altitude_km,
    } = position;

    if (
        Number.isFinite(latitude_deg) &&
        Number.isFinite(longitude_deg) &&
        Number.isFinite(altitude_km) &&
        Math.abs(latitude_deg) <= 90 &&
        Math.abs(longitude_deg) <= 180
    ) {
        return Cartesian3.fromDegrees(
            longitude_deg,
            latitude_deg,
            altitude_km * 1000
        );
    }

    return null;
}

export function getOrbitPositions(orbit) {
    if (!Array.isArray(orbit?.trajectory)) {
        return [];
    }

    const positions = orbit.trajectory.map(toCartesian);

    // Do not connect points across invalid samples.
    if (positions.some((position) => position === null)) {
        return [];
    }

    return positions;
}

export function formatCoordinate(value, decimals = 4) {
    return Number.isFinite(value)
        ? value.toFixed(decimals)
        : "—";
}

export function formatAltitude(value) {
    return Number.isFinite(value)
        ? `${value.toFixed(2)} km`
        : "—";
}

export function formatVelocity(value) {
    return Number.isFinite(value)
        ? `${value.toFixed(3)} km/s`
        : "—";
}
