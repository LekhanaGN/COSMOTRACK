
import axios from "axios";

const client = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "/api",
    timeout: 120000,
    headers: {
        "Content-Type": "application/json",
    },
});

client.interceptors.response.use(
    (response) => response.data,
    (error) => {
        const detail = error.response?.data?.detail;

        const message =
            typeof detail === "string"
                ? detail
                : detail
                    ? JSON.stringify(detail)
                    : error.response?.data?.message ||
                    error.message ||
                    "Backend request failed";

        return Promise.reject(new Error(message));
    }
);

export const api = {
    // SYSTEM

    health: () => client.get("/health"),

    readiness: () => client.get("/system/ready"),

    systemInfo: () => client.get("/system/info"),

    cacheStats: () => client.get("/system/cache"),

    // SATELLITE TRACKING

    satellites: () => client.get("/satellites"),

    positions: () => client.get("/satellites/positions"),

    satellite: (noradId) =>
        client.get(`/satellites/${noradId}`),

    orbit: (noradId, params = {}) =>
        client.get(`/orbits/${noradId}`, { params }),

    // SENSOR SIMULATION

    sensors: (noradId, params = {}) =>
        client.get(`/sensors/${noradId}`, { params }),

    // EKF SENSOR FUSION

    fusion: (noradId, params = {}) =>
        client.get(`/fusion/${noradId}`, { params }),
    fusionValidation: (noradId, params = {}) =>
        client.get(
            `/fusion/${noradId}/validation`,
            {
                params,
                timeout: 600000,
            }
        ),

    // CONJUNCTION ASSESSMENT

    conjunctions: (params = {}) =>
        client.get("/conjunctions", { params }),

    conjunctionDemo: (params = {}) =>
        client.get("/conjunctions/demo", { params }),

    // AI ANOMALY DETECTION

    anomalyMetrics: () =>
        client.get("/anomalies/metrics"),

    anomalyDemo: (params = {}) =>
        client.get("/anomalies/demo", { params }),

    analyzeAnomaly: (observation) =>
        client.post("/anomalies/analyze", observation),

    // AUTONOMOUS SCHEDULER

    scheduler: (params = {}) =>
        client.get("/scheduler", { params }),

    schedulerSummary: (params = {}) =>
        client.get("/scheduler/summary", { params }),

    schedulerConfig: () =>
        client.get("/scheduler/config"),

    visibility: (noradId, params = {}) =>
        client.get(`/scheduler/visibility/${noradId}`, {
            params,
        }),

    calculatePriority: (factors) =>
        client.post("/scheduler/priority", factors),

    // UNIFIED MISSION CONTROL

    mission: (params = {}) =>
        client.get("/mission/overview", { params }),

    alerts: (params = {}) =>
        client.get("/mission/alerts", { params }),
};

export default api;
