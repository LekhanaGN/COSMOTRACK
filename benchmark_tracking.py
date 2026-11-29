
from statistics import median
from time import perf_counter

from fastapi.testclient import TestClient

from backend.main import app


client = TestClient(app)

catalogue_response = client.get(
    "/api/satellites"
)

catalogue_response.raise_for_status()

objects = catalogue_response.json()["objects"]

ids = [
    obj["id"]
    for obj in objects
]

# Warm up both request paths.

client.get(
    f"/api/satellites/{ids[0]}"
).raise_for_status()

client.get(
    "/api/satellites/positions"
).raise_for_status()

individual_times = []
bulk_times = []

for _ in range(3):

    started = perf_counter()

    for norad_id in ids:

        response = client.get(
            f"/api/satellites/{norad_id}"
        )

        response.raise_for_status()

    individual_times.append(
        perf_counter() - started
    )

    started = perf_counter()

    response = client.get(
        "/api/satellites/positions"
    )

    response.raise_for_status()

    bulk_times.append(
        perf_counter() - started
    )

individual_time = median(individual_times)
bulk_time = median(bulk_times)

print("=" * 60)
print("COSMOTRACK TRACKING BENCHMARK")
print("=" * 60)

print(f"Catalogue objects: {len(ids)}")

print(
    f"Individual requests: {len(ids)}"
)

print("Bulk requests: 1")

print(
    f"Individual median: "
    f"{individual_time * 1000:.2f} ms"
)

print(
    f"Bulk median: "
    f"{bulk_time * 1000:.2f} ms"
)

print(
    f"Measured speedup: "
    f"{individual_time / max(bulk_time, 1e-9):.2f}x"
)

print(
    f"Request reduction: "
    f"{(1 - 1 / len(ids)) * 100:.2f}%"
)

print("=" * 60)
