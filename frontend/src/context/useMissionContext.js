
import { createContext, useContext } from "react";

export const MissionContext = createContext(null);

export default function useMissionContext() {
    const context = useContext(MissionContext);

    if (!context) {
        throw new Error(
            "useMissionContext must be used inside MissionProvider"
        );
    }

    return context;
}
