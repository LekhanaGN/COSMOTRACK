
from datetime import datetime, timezone

import numpy as np

from backend.fusion import run_fusion
from backend.sensors import find_next_pass
from backend.orbit import get_state


VALIDATION_SCENARIOS = (
    ("nominal", "Nominal operation", 1.0, None),
    ("moderate_noise", "Moderate noise", 2.0, None),
    ("high_noise", "High noise", 5.0, None),
    ("lidar_failure", "LiDAR failure", 1.0, "lidar"),
    ("radar_failure", "Radar failure", 1.0, "radar"),
    ("optical_failure", "Optical failure", 1.0, "optical"),
)


def validate_numerics(result):
    rows = result["results"]

    finite_metrics = all(
        np.isfinite(value)
        for value in result["metrics"].values()
    )

    finite_states = all(
        np.isfinite(row["fused_position_km"]).all()
        and np.isfinite(row["fused_velocity_km_s"]).all()
        for row in rows
    )

    symmetric_covariance = True
    positive_covariance = True
    minimum_eigenvalue = float("inf")

    for row in rows:
        covariance = np.asarray(
            row["covariance"], dtype=float
        )

        if (
            covariance.shape != (6, 6)
            or not np.isfinite(covariance).all()
        ):
            symmetric_covariance = False
            positive_covariance = False
            minimum_eigenvalue = None
            break

        symmetric_covariance &= bool(
            np.allclose(
                covariance,
                covariance.T,
                atol=1e-10,
                rtol=0
            )
        )

        eigenvalues = np.linalg.eigvalsh(
            (covariance + covariance.T) / 2
        )

        smallest = float(np.min(eigenvalues))

        minimum_eigenvalue = min(
            minimum_eigenvalue,
            smallest
        )

        positive_covariance &= smallest >= -1e-10

    valid_nis = all(
        (
            row["nis"] is not None
            and np.isfinite(row["nis"])
            and row["nis"] >= 0
        )
        if row["sensor_update"]
        else row["nis"] is None
        for row in rows
    )

    consistent_updates = (
        result["measurement_updates"]
        == sum(row["sensor_update"] for row in rows)
    )

    rmse_consistent = all(
        np.isclose(
            result["metrics"][metric],
            np.sqrt(np.mean([
                row[field] ** 2 for row in rows
            ])),
            rtol=1e-8,
            atol=1e-10
        )
        for metric, field in (
            ("baseline_rmse_km", "baseline_error_km"),
            ("fused_rmse_km", "fused_error_km"),
            (
                "baseline_velocity_rmse_km_s",
                "baseline_velocity_error_km_s"
            ),
            (
                "fused_velocity_rmse_km_s",
                "fused_velocity_error_km_s"
            ),
        )
    )

    checks = {
        "finite_metrics": bool(finite_metrics),
        "finite_states": bool(finite_states),
        "symmetric_covariance": bool(symmetric_covariance),
        "positive_semidefinite_covariance": bool(
            positive_covariance
        ),
        "valid_nis": bool(valid_nis),
        "consistent_updates": bool(consistent_updates),
        "rmse_consistent": bool(rmse_consistent),
    }

    return {
        "passed": all(checks.values()),
        "checks": checks,
        "minimum_covariance_eigenvalue": minimum_eigenvalue
    }


def run_fusion_validation(
    norad_id,
    duration_seconds=300,
    step_seconds=10,
    seed=42,
    start_time=None
):
    if not 30 <= duration_seconds <= 900:
        raise ValueError("Invalid duration")

    if not 5 <= step_seconds <= 60:
        raise ValueError("Invalid sample interval")

    if step_seconds > duration_seconds:
        raise ValueError(
            "Sample interval exceeds duration"
        )

    if seed < 0:
        raise ValueError("Seed must be non-negative")

    if start_time is None:
        start_time = find_next_pass(norad_id)

    if start_time.utcoffset() is None:
        raise ValueError(
            "Start time must include a timezone"
        )

    start_time = start_time.astimezone(timezone.utc)

    catalog_epoch = get_state(
        norad_id, start_time
    )["catalog_epoch"]

    experiments = []
    nominal_result = None

    for scenario_id, label, noise, dropout in (
        VALIDATION_SCENARIOS
    ):
        result = run_fusion(
            norad_id=norad_id,
            duration_seconds=duration_seconds,
            step_seconds=step_seconds,
            noise_multiplier=noise,
            dropout_sensor=dropout,
            seed=seed,
            start_time=start_time
        )

        if nominal_result is None:
            nominal_result = result

            if result["measurement_updates"] == 0:
                raise ValueError(
                    "No visible observations in validation window"
                )

        rows = result["results"]
        nominal_rows = nominal_result["results"]

        same_window = (
            [r["timestamp"] for r in rows]
            == [r["timestamp"] for r in nominal_rows]
        )

        same_reference = same_window and all(
            np.allclose(
                row["reference_position_km"],
                nominal["reference_position_km"],
                rtol=0,
                atol=1e-9
            )
            and np.allclose(
                row["reference_velocity_km_s"],
                nominal["reference_velocity_km_s"],
                rtol=0,
                atol=1e-9
            )
            for row, nominal in zip(rows, nominal_rows)
        )

        same_baseline = same_window and all(
            np.allclose(
                row["baseline_position_km"],
                nominal["baseline_position_km"],
                rtol=0,
                atol=1e-9
            )
            for row, nominal in zip(rows, nominal_rows)
        )

        expected_channels = {
            None: 5,
            "lidar": 4,
            "radar": 3,
            "optical": 3
        }[dropout]

        correct_channels = all(
            row["measurement_count"]
            == (
                expected_channels
                if row["visible"]
                else 0
            )
            for row in rows
        )

        validation = validate_numerics(result)

        validation["checks"].update({
            "same_observation_window": same_window,
            "same_reference_trajectory": same_reference,
            "same_baseline_trajectory": same_baseline,
            "correct_measurement_channels": correct_channels,
            "correct_sample_count": (
                len(rows)
                == duration_seconds // step_seconds + 1
            )
        })

        validation["passed"] = all(
            validation["checks"].values()
        )

        nominal_rmse = nominal_result[
            "metrics"
        ]["fused_rmse_km"]

        current_rmse = result[
            "metrics"
        ]["fused_rmse_km"]

        change_percent = (
            100 * (current_rmse - nominal_rmse)
            / nominal_rmse
            if nominal_rmse > 0
            else None
        )

        experiments.append({
            "scenario_id": scenario_id,
            "label": label,
            "noise_multiplier": noise,
            "dropout_sensor": dropout,
            "start_time": result["start_time"],
            "total_samples": result["total_samples"],
            "measurement_updates": result[
                "measurement_updates"
            ],
            "metrics": result["metrics"],
            "rmse_change_vs_nominal_percent": change_percent,
            "validation": validation
        })

    final_epoch = get_state(
        norad_id, start_time
    )["catalog_epoch"]

    catalog_unchanged = catalog_epoch == final_epoch

    passed = sum(
        experiment["validation"]["passed"]
        for experiment in experiments
    )

    return {
        "id": norad_id,
        "name": nominal_result["name"],
        "simulated": True,
        "algorithm": nominal_result["algorithm"],
        "reference_source": "CelesTrak + SGP4",
        "catalog_epoch": catalog_epoch,
        "catalog_epoch_unchanged": catalog_unchanged,
        "start_time": start_time.isoformat(),
        "duration_seconds": duration_seconds,
        "step_seconds": step_seconds,
        "seed": seed,
        "total_experiments": len(experiments),
        "passed_experiments": passed,
        "failed_experiments": len(experiments) - passed,
        "status": (
            "PASSED"
            if passed == len(experiments)
            and catalog_unchanged
            else "FAILED"
        ),
        "experiments": experiments
    }
