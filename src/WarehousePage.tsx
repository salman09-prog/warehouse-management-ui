import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

import { api, getApiErrorMessage } from "./api";
import type { WarehouseMapResponse } from "./types";
import { usePolling } from "./hooks/usePolling";

export default function WarehousePage() {
  const [map, setMap] = useState<WarehouseMapResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState("");

  const fetchMap = useCallback(async () => {
    try {
      const response = await api.get<WarehouseMapResponse>(
        "/warehouse/map/",
      );

      console.log(response.data);
      
      setMap(response.data);
      setLastUpdated(new Date().toISOString());
      setError("");
    } catch (err) {
      setError(
        getApiErrorMessage(err, "Could not load warehouse map."),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchMap();
  }, [fetchMap]);

  usePolling(fetchMap, 3000);

  if (loading && !map) {
    return <div className="page-state">Loading warehouse map...</div>;
  }

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <div className="breadcrumb">WORKSPACE / OVERVIEW</div>
          <h1>Warehouse overview</h1>
          <p>Live view of warehouse capacity and storage locations.</p>
        </div>

        <button
          className="button button-secondary"
          onClick={() => void fetchMap()}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </section>

      {error && <div className="alert alert-error">{error}</div>}

      {map && (
        <>
          <section className="stat-grid">
            <div className="stat-card">
              <span className="stat-label">Total capacity</span>
              <strong className="stat-value">{map.capacity}</strong>
              <span className="stat-note">Storage locations</span>
            </div>

            <div className="stat-card">
              <span className="stat-label">Occupied</span>
              <strong className="stat-value">{map.occupied_count}</strong>
              <span className="stat-note">Currently storing pallets</span>
            </div>

            <div className="stat-card">
              <span className="stat-label">Available</span>
              <strong className="stat-value">{map.free_count}</strong>
              <span className="stat-note">Free storage locations</span>
            </div>

            <div className="stat-card">
              <span className="stat-label">Occupancy</span>
              <strong className="stat-value">
                {map.occupancy_percentage}%
              </strong>
              <span className="stat-note">Current utilization</span>
            </div>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>Storage locations</h2>
                <p>Location state and pallet assignment</p>
              </div>
              <span className="chart-period">
                Refreshes every 3 seconds
              </span>
            </div>

            <div className="warehouse-grid warehouse-grid-premium">
              {map.locations?.map((location) => (
                <article
                  key={location.code}
                  className={`location location--${location.state.toLowerCase()}`}
                >
                  <strong>{location.code}</strong>
                  <span>{location.state}</span>

                  {location.pallet && (
                    <small>
                      {location.pallet.pallet_number}
                      <br />
                      {location.pallet.product_name}
                    </small>
                  )}
                </article>
              ))}
            </div>
          </section>

          <div className="auditor-footnote">
            Last updated:{" "}
            {lastUpdated
              ? new Date(lastUpdated).toLocaleTimeString("en-IN")
              : "—"}
          </div>
        </>
      )}
    </div>
  );
}