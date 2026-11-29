
import { useEffect, useState } from "react";
import api from "../services/api";

const POSITION_REFRESH_MS = 5000;
const ORBIT_REFRESH_MS = 60000;

export default function useOrbitalTracking(
    selectedId = 25544
) {
    const [catalogue, setCatalogue] = useState([]);
    const [objects, setObjects] = useState([]);

    const [orbitResult, setOrbitResult] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [lastUpdated, setLastUpdated] = useState(null);

    const [performance, setPerformance] = useState({
        responseTimeMs: null,
        total: 0,
        successful: 0,
        failed: 0,
        coveragePercent: 0,
    });

    // Load catalogue and refresh bulk positions.

    useEffect(() => {
        let active = true;
        let timer;
        let catalogueLoaded = false;

        async function refresh() {
            try {
                if (!catalogueLoaded) {
                    const response = await api.satellites();

                    if (!Array.isArray(response.objects)) {
                        throw new Error(
                            "Invalid catalogue response"
                        );
                    }

                    if (!active) return;

                    setCatalogue(response.objects);
                    catalogueLoaded = true;
                }

                const started = window.performance.now();

                const response = await api.positions();

                const responseTimeMs =
                    window.performance.now() - started;

                if (!active) return;

                if (!Array.isArray(response.objects)) {
                    throw new Error(
                        "Invalid bulk-position response"
                    );
                }

                if (response.objects.length === 0) {
                    throw new Error(
                        "No satellite positions available"
                    );
                }

                setObjects(response.objects);

                setLastUpdated(response.timestamp);

                setPerformance({
                    responseTimeMs:
                        Math.round(responseTimeMs),

                    total: response.total,
                    successful: response.successful,
                    failed: response.failed,

                    coveragePercent:
                        response.coverage_percent,
                });

                setError(
                    response.failed > 0
                        ? `${response.successful}/${response.total} positions available`
                        : null
                );

            } catch (err) {
                if (active) {
                    setError(err.message);

                    // Do not present old positions
                    // as current after a failed refresh.
                    setObjects([]);
                }
            } finally {
                if (active) {
                    setLoading(false);

                    timer = setTimeout(
                        refresh,
                        POSITION_REFRESH_MS
                    );
                }
            }
        }

        refresh();

        return () => {
            active = false;
            clearTimeout(timer);
        };
    }, []);

    // Refresh only the selected orbital trajectory.

    useEffect(() => {
        let active = true;
        let timer;

        async function refreshOrbit() {
            try {
                const response = await api.orbit(
                    selectedId,
                    {
                        minutes: 100,
                        step: 60,
                    }
                );

                if (!active) return;

                setOrbitResult({
                    id: Number(selectedId),
                    data: response,
                    error: null,
                });

            } catch (err) {
                if (active) {
                    setOrbitResult({
                        id: Number(selectedId),
                        data: null,
                        error: err.message,
                    });
                }
            } finally {
                if (active) {
                    timer = setTimeout(
                        refreshOrbit,
                        ORBIT_REFRESH_MS
                    );
                }
            }
        }

        if (selectedId) {
            refreshOrbit();
        }

        return () => {
            active = false;
            clearTimeout(timer);
        };
    }, [selectedId]);

    // Derive selected-object data without
    // synchronously resetting state inside effects.

    const selectedSatellite =
        objects.find(
            (object) =>
                Number(object.id) === Number(selectedId)
        ) || null;

    const currentOrbitResult =
        orbitResult?.id === Number(selectedId)
            ? orbitResult
            : null;

    return {
        catalogue,
        objects,

        orbit: currentOrbitResult?.data ?? null,

        orbitError:
            currentOrbitResult?.error ?? null,

        selectedSatellite,
        loading,
        error,
        lastUpdated,
        performance,
    };
}
