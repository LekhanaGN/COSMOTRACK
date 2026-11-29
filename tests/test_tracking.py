
from datetime import datetime, timezone

import numpy as np
import pytest

from fastapi.testclient import TestClient

from backend.main import app

from backend.orbit import (
    get_bulk_states,
    get_satellites,
    get_state
)


client = TestClient(app)


@pytest.fixture(scope="module")
def bulk():
    return get_bulk_states()


def test_bulk_catalogue_count(bulk):

    assert bulk["total"] == len(get_satellites())

    assert bulk["total"] == (
        bulk["successful"] + bulk["failed"]
    )

    assert bulk["successful"] == len(
        bulk["objects"]
    )

    assert bulk["successful"] > 0


def test_bulk_common_timestamp(bulk):

    timestamps = {
        obj["timestamp"]
        for obj in bulk["objects"]
    }

    assert len(timestamps) == 1

    assert bulk["timestamp"] in timestamps


def test_bulk_coordinate_validity(bulk):

    for obj in bulk["objects"]:

        position = obj["earth_fixed_position_km"]

        assert len(position) == 3

        assert np.isfinite(position).all()

        assert -90 <= obj["latitude_deg"] <= 90

        assert -180 <= obj["longitude_deg"] <= 180

        assert np.isfinite(obj["altitude_km"])

        assert np.isfinite(obj["speed_km_s"])


def test_bulk_matches_individual_state(bulk):

    obj = bulk["objects"][0]

    timestamp = datetime.fromisoformat(
        bulk["timestamp"]
    )

    individual = get_state(
        obj["id"],
        at_time=timestamp
    )

    np.testing.assert_allclose(
        obj["earth_fixed_position_km"],
        individual["earth_fixed_position_km"],
        rtol=0,
        atol=1e-6
    )


def test_bulk_reference_frame(bulk):

    assert bulk["position_frame"] == "GCRS"

    assert bulk["earth_fixed_frame"] == "ITRS"

    assert bulk["method"] == "SGP4"


def test_bulk_partial_failure(monkeypatch):

    import backend.orbit as orbit

    original = orbit.get_state

    failed_id = next(
        iter(orbit.get_satellites())
    )

    def simulated_failure(
        norad_id,
        at_time=None
    ):

        if norad_id == failed_id:
            raise ValueError(
                "Simulated propagation failure"
            )

        return original(
            norad_id,
            at_time=at_time
        )

    monkeypatch.setattr(
        orbit,
        "get_state",
        simulated_failure
    )

    result = orbit.get_bulk_states(
        datetime.now(timezone.utc)
    )

    assert result["failed"] >= 1

    assert result["successful"] > 0

    assert result["status"] == "DEGRADED"

    assert any(
        failure["id"] == failed_id
        for failure in result["failures"]
    )


def test_bulk_positions_api():

    response = client.get(
        "/api/satellites/positions"
    )

    assert response.status_code == 200

    data = response.json()

    assert data["successful"] > 0

    assert isinstance(data["objects"], list)

    assert data["earth_fixed_frame"] == "ITRS"


def test_existing_satellite_api():

    response = client.get(
        "/api/satellites/25544"
    )

    assert response.status_code == 200

    assert response.json()["id"] == 25544
