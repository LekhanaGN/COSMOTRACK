
import {
    useEffect,
    useRef,
    useState,
} from "react";

import api from "../services/api";

import {
    DEFAULT_FUSION_CONFIG,
    validateFusionConfig,
} from "../utils/fusion";

export default function useSensorFusion(noradId) {
    const [config, setConfig] = useState({
        ...DEFAULT_FUSION_CONFIG,
    });

    const [experiment, setExperiment] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const requestRef = useRef(0);
    const busyRef = useRef(false);

    useEffect(() => {
        return () => {
            requestRef.current += 1;
            busyRef.current = false;
        };
    }, []);

    function updateConfig(field, value) {
        setConfig((previous) => ({
            ...previous,
            [field]: value,
        }));
    }

    function applyPreset(preset) {
        setConfig((previous) => ({
            ...previous,
            noise: preset.noise,
            dropout: preset.dropout,
        }));
    }

    function resetConfig() {
        setConfig({
            ...DEFAULT_FUSION_CONFIG,
        });

        setError(null);
    }

    async function runExperiment() {
        if (busyRef.current) return;

        let params;

        try {
            params = validateFusionConfig(config);
        } catch (err) {
            setError(err.message);
            return;
        }

        const selectedId = Number(noradId);

        if (
            !Number.isSafeInteger(selectedId) ||
            selectedId <= 0
        ) {
            setError("Select a valid satellite.");
            return;
        }

        const requestId = ++requestRef.current;

        busyRef.current = true;

        setLoading(true);
        setError(null);
        setExperiment(null);

        const startedAt = window.performance.now();

        try {
            const response = await api.fusion(
                selectedId,
                params
            );

            if (requestId !== requestRef.current) {
                return;
            }

            if (
                Number(response?.id) !== selectedId ||
                !response?.metrics ||
                !Array.isArray(response?.results) ||
                response.results.length === 0 ||
                response.total_samples !== response.results.length ||
                response.simulated !== true
            ) {
                throw new Error(
                    "Invalid sensor fusion response."
                );
            }

            setExperiment({
                result: response,
                config: {
                    ...params,
                    dropout: params.dropout || "",
                },
                noradId: selectedId,
                responseTimeMs: Math.round(
                    window.performance.now() - startedAt
                ),
                completedAt: new Date().toISOString(),
            });

        } catch (err) {
            if (requestId === requestRef.current) {
                setError(
                    err.message || "Fusion experiment failed."
                );
            }
        } finally {
            if (requestId === requestRef.current) {
                busyRef.current = false;
                setLoading(false);
            }
        }
    }

    const result =
        experiment?.noradId === Number(noradId)
            ? experiment.result
            : null;

    return {
        config,
        experiment,
        result,
        loading,
        error,
        updateConfig,
        applyPreset,
        resetConfig,
        runExperiment,
    };
}
