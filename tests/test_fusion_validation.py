
import numpy as np
import pytest

from datetime import datetime

from backend.fusion import run_fusion
from backend.sensors import find_next_pass
from backend.fusion_validation import (
    run_fusion_validation,
    validate_numerics
)


@pytest.fixture(scope="module")
def validation_report():
    start = find_next_pass(25544)

    return run_fusion_validation(
        norad_id=25544,
        duration_seconds=60,
        step_seconds=10,
        seed=42,
        start_time=start
    )


def test_all_scenarios_present(validation_report):
    assert validation_report["total_experiments"] == 6

    assert len(
        validation_report["experiments"]
    ) == 6


def test_shared_observation_window(validation_report):
    timestamps = {
        item["start_time"]
        for item in validation_report["experiments"]
    }

    assert len(timestamps) == 1


def test_same_baseline_rmse(validation_report):
    values = [
        item["metrics"]["baseline_rmse_km"]
        for item in validation_report["experiments"]
    ]

    assert np.allclose(
        values,
        values[0],
        atol=1e-9,
        rtol=0
    )


def test_expected_sample_count(validation_report):
    for item in validation_report["experiments"]:
        assert item["total_samples"] == 7


def test_all_numerical_checks(validation_report):
    for item in validation_report["experiments"]:
        assert item["validation"]["passed"], (
            item["label"],
            item["validation"]["checks"]
        )


def test_validation_status(validation_report):
    assert validation_report["status"] == "PASSED"
    assert validation_report["passed_experiments"] == 6
    assert validation_report["failed_experiments"] == 0


def test_reproducible_experiment(validation_report):
    start = datetime.fromisoformat(
        validation_report["start_time"]
    )

    repeated = run_fusion(
        norad_id=25544,
        duration_seconds=60,
        step_seconds=10,
        seed=42,
        start_time=start
    )

    nominal = validation_report[
        "experiments"
    ][0]["metrics"]

    for key, value in nominal.items():
        assert np.isclose(
            value,
            repeated["metrics"][key],
            rtol=1e-8,
            atol=1e-10
        )


def test_invalid_duration():
    with pytest.raises(ValueError):
        run_fusion_validation(
            25544,
            duration_seconds=10
        )


def test_invalid_step():
    with pytest.raises(ValueError):
        run_fusion_validation(
            25544,
            step_seconds=0
        )


def test_step_exceeds_duration():
    with pytest.raises(ValueError):
        run_fusion_validation(
            25544,
            duration_seconds=30,
            step_seconds=60
        )


def test_invalid_seed():
    with pytest.raises(ValueError):
        run_fusion_validation(
            25544,
            seed=-1
        )


def test_naive_timestamp_rejected():
    with pytest.raises(ValueError):
        run_fusion_validation(
            25544,
            start_time=datetime(2026, 11, 29)
        )


def test_covariance_failure_detected():
    result = run_fusion(
        norad_id=25544,
        duration_seconds=30,
        step_seconds=10,
        seed=42
    )

    result["results"][0]["covariance"][0][0] = -100

    validation = validate_numerics(result)

    assert not validation["passed"]

    assert not validation["checks"][
        "positive_semidefinite_covariance"
    ]
