
import { useEffect, useState } from "react";

import {
    JulianDate,
    ClockStep,
    ClockRange,
} from "cesium";

import {
    TRACKING_CONFIG,
    getPositionFreshness,
} from "../utils/trackingMotion";

export default function useSmoothTracking(
    viewerRef,
    viewerReady,
    lastUpdated
) {
    const [now, setNow] = useState(
        () => Date.now()
    );

    // Refresh the freshness indicator once per second.

    useEffect(() => {
        const timer = window.setInterval(() => {
            setNow(Date.now());
        }, 1000);

        return () => {
            window.clearInterval(timer);
        };
    }, []);

    // Maintain the buffered Cesium playback clock.

    useEffect(() => {
        const viewer = viewerRef.current;

        if (
            !viewerReady ||
            !viewer ||
            viewer.isDestroyed()
        ) {
            return;
        }

        const clock = viewer.clock;

        clock.clockStep =
            ClockStep.SYSTEM_CLOCK_MULTIPLIER;

        clock.clockRange =
            ClockRange.UNBOUNDED;

        clock.multiplier = 1;

        clock.currentTime =
            JulianDate.addSeconds(
                JulianDate.now(),
                -TRACKING_CONFIG.PLAYBACK_DELAY_SECONDS,
                new JulianDate()
            );

        clock.shouldAnimate = true;

        // Correct clock drift after browser suspension
        // or switching back to the tracking tab.

        function synchroniseClock() {
            if (viewer.isDestroyed()) return;

            clock.currentTime =
                JulianDate.addSeconds(
                    JulianDate.now(),
                    -TRACKING_CONFIG.PLAYBACK_DELAY_SECONDS,
                    new JulianDate()
                );

            viewer.scene.requestRender();
        }

        document.addEventListener(
            "visibilitychange",
            synchroniseClock
        );

        const removeTickListener =
            clock.onTick.addEventListener(() => {
                if (!viewer.isDestroyed()) {
                    viewer.scene.requestRender();
                }
            });

        return () => {
            removeTickListener();

            document.removeEventListener(
                "visibilitychange",
                synchroniseClock
            );

            if (!viewer.isDestroyed()) {
                clock.shouldAnimate = false;
            }
        };
    }, [viewerRef, viewerReady]);

    const freshness = getPositionFreshness(
        lastUpdated,
        now
    );

    return {
        freshness,

        playbackDelay:
            TRACKING_CONFIG.PLAYBACK_DELAY_SECONDS,

        isStale:
            freshness.status === "STALE",
    };
}
