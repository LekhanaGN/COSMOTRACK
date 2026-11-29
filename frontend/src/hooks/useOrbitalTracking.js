
import { useEffect, useState } from "react";
import api from "../services/api";

const POSITION_REFRESH_MS = 10000;
const ORBIT_REFRESH_MS = 60000;
const BATCH_SIZE = 6;

export default function useOrbitalTracking(
    selectedId = 25544
) {
    const [catalogue, setCatalogue] = useState([]);
    const [objects, setObjects] = useState([]);
    const [orbit, setOrbit] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [orbitError, setOrbitError] = useState(null);
    const [lastUpdated, setLastUpdated] = useState(null);

    useEffect(() => {
        let active = true;
        let timer;
        let catalogueObjects = [];

        async function refresh() {
            try {
                if (catalogueObjects.length === 0) {
                    const response = await api.satellites();

                    catalogueObjects = response.objects;

                    if (!Array.isArray(catalogueObjects)) {
                        catalogueObjects = [];
                        throw new Error("Invalid catalogue response");
                    }

                    if (!active) return;

                    setCatalogue(catalogueObjects);
                }

                const results = [];

                for (
                    let i = 0;
                    i < catalogueObjects.length;
                    i += BATCH_SIZE
                ) {
                    if (!active) return;

                    const batch = catalogueObjects.slice(
                        i,
                        i + BATCH_SIZE
                    );

                    const responses = await Promise.allSettled(
                        batch.map(async (object) => {
                            const state = await api.satellite(
                                object.id
                            );

                            return {
                                ...object,
                                ...state,
                            };
                        })
                    );

                    responses.forEach((response) => {
                        if (response.status === "fulfilled") {
                            results.push(response.value);
                        }
                    });
                }

                if (!active) return;

                if (results.length === 0) {
                    throw new Error(
                        "No satellite positions available"
                    );
                }

                setObjects(results);
                setLastUpdated(new Date().toISOString());

                setError(
                    results.length < catalogueObjects.length
                        ? `${results.length}/${catalogueObjects.length} positions available`
                        : null
                );
            } catch (err) {
                if (active) {
                    setError(err.message);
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

    useEffect(() => {
        let active = true;
        let timer;

        setOrbit(null);
        setOrbitError(null);

        async function refreshOrbit() {
            try {
                const response = await api.orbit(
                    selectedId,
                    {
                        duration_minutes: 100,
                        step_seconds: 60,
                    }
                );

                if (active) {
                    setOrbit(response);
                    setOrbitError(null);
                }
            } catch (err) {
                if (active) {
                    setOrbitError(err.message);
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

    const selectedSatellite = objects.find(
        (object) => object.id === Number(selectedId)
    ) || null;

    return {
        catalogue,
        objects,
        orbit:
            Number(orbit?.id) === Number(selectedId)
                ? orbit
                : null,
        selectedSatellite,
        loading,
        error,
        orbitError,
        lastUpdated,
    };
}
