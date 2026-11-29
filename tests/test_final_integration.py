from fastapi.testclient import TestClient
from backend.main import app
from backend.orbit import get_bulk_states
from backend.fusion_validation import run_fusion_validation
import pytest

client = TestClient(app)

def test_bulk_positions_route():
    response = client.get('/api/satellites/positions')
    assert response.status_code == 200
    data = response.json()
    assert data['successful'] + data['failed'] == data['total']
    assert all(x['timestamp'] == data['timestamp'] for x in data['objects'])

def test_bulk_state_frame():
    data = get_bulk_states()
    assert data['earth_fixed_frame'] == 'ITRS'
    assert all(len(x['earth_fixed_position_km']) == 3 for x in data['objects'])

def test_validation_invalid_parameters():
    with pytest.raises(ValueError):
        run_fusion_validation(25544, duration_seconds=10)

def test_validation_route():
    response = client.get('/api/fusion/25544/validation?duration=60&step=10')
    assert response.status_code == 200, response.text
    data = response.json()
    assert data['status'] == 'PASSED', data
    assert data['passed_experiments'] == 6

def test_synchronized_measurements():
    response = client.get('/api/fusion/25544?duration=30&step=10')
    assert response.status_code == 200
    for row in response.json()['results']:
        assert row['measurements']['reference']['timestamp'] == row['timestamp']
