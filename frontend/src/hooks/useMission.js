
import { useState, useEffect, useCallback } from "react";
import api from "../services/api";

export default function useMission({
    noradId = 25544,
    hours = 6,
    maxObjects = 10,
    mode = "demo",
    includeFusion = true,
    refreshInterval = 60000,
} = {}) {
    const [mission, setMission] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [lastUpdated, setLastUpdated] = useState(null);
    const [revision, setRevision] = useState(0);

    const refresh = useCallback(() => {
        setRevision((previous) => previous + 1);
    }, []);

    useEffect(() => {
        let active = true;
        let timer;

        async function loadMission() {
            setLoading(true);
            setError(null);

            try {
                const data = await api.mission({
                    norad_id: noradId,
                    hours,
                    max_objects: maxObjects,
                    mode,
                    include_fusion: includeFusion,
                });

                if (active) {
                    setMission(data);
                    setLastUpdated(new Date());
                }
            } catch (err) {
                if (active) {
                    setError(err.message);
                }
            } finally {
                if (active) {
                    setLoading(false);

                    if (refreshInterval > 0) {
                        timer = setTimeout(
                            loadMission,
                            refreshInterval
                        );
                    }
                }
            }
        }

        loadMission();

        return () => {
            active = false;
            clearTimeout(timer);
        };
    }, [
        noradId,
        hours,
        maxObjects,
        mode,
        includeFusion,
        refreshInterval,
        revision,
    ]);

    return {
        mission,
        loading,
        error,
        lastUpdated,
        refresh,
    };
}
