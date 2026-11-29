
import { useState, useEffect } from "react";
import { MissionContext } from "./useMissionContext";
import useMission from "../hooks/useMission";
import api from "../services/api";

export default function MissionProvider({ children }) {
    const [noradId, setNoradId] = useState(25544);
    const [hours, setHours] = useState(6);
    const [maxObjects, setMaxObjects] = useState(10);
    const [mode, setMode] = useState("demo");

    const [satellites, setSatellites] = useState([]);
    const [catalogueError, setCatalogueError] = useState(null);

    const missionState = useMission({
        noradId,
        hours,
        maxObjects,
        mode,
        includeFusion: true,
        refreshInterval: 60000,
    });

    useEffect(() => {
        let active = true;

        async function loadCatalogue() {
            try {
                const data = await api.satellites();

                const objects = Array.isArray(data)
                    ? data
                    : data.satellites || data.objects || [];

                if (active) {
                    setSatellites(objects);
                }
            } catch (error) {
                if (active) {
                    setCatalogueError(error.message);
                }
            }
        }

        loadCatalogue();

        return () => {
            active = false;
        };
    }, []);

    return (
        <MissionContext.Provider
            value={{
                ...missionState,
                noradId,
                setNoradId,
                hours,
                setHours,
                maxObjects,
                setMaxObjects,
                mode,
                setMode,
                satellites,
                catalogueError,
            }}
        >
            {children}
        </MissionContext.Provider>
    );
}
