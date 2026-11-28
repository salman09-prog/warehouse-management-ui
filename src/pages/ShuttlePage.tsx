import { useCallback, useEffect, useState } from "react";
import {
  Battery,
  BatteryCharging,
  Clock3,
  Radio,
  RefreshCw,
  ShieldCheck,
  Truck,
} from "lucide-react";

import { api, getApiErrorMessage } from "../api";
import type { ShuttleStatus } from "../types";
import { usePolling } from "../hooks/usePolling";

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "medium",
  });
}

export default function ShuttlePage() {
  const [shuttle, setShuttle] = useState<ShuttleStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastChecked, setLastChecked] = useState("");

  const fetchShuttle = useCallback(async () => {
    try {
      const response = await api.get<ShuttleStatus>(
        "/warehouse/shuttle/status/",
      );

      setShuttle(response.data);
      setError("");
      setLastChecked(new Date().toISOString());
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to retrieve shuttle status."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchShuttle();
  }, [fetchShuttle]);

  usePolling(fetchShuttle, 3000);

  const status = shuttle?.status ?? "OFFLINE";
  const statusLabel = status.replace("_", " ").toLowerCase();

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <div className="breadcrumb">WORKSPACE / SHUTTLE MONITORING</div>
          <h1>Shuttle monitoring</h1>
          <p>Monitor the warehouse shuttle's availability and battery level.</p>
        </div>

        <button
          className="button button-secondary"
          onClick={() => void fetchShuttle()}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </section>

      {error && <div className="alert alert-error">{error}</div>}

      {loading && !shuttle ? (
        <div className="page-state">Connecting to shuttle...</div>
      ) : (
        <>
          <section className="shuttle-hero">
            <div className="shuttle-hero-icon">
              <Truck size={34} />
            </div>

            <div className="shuttle-hero-info">
              <span>WAREHOUSE SHUTTLE</span>
              <h2>{shuttle?.identifier ?? "SHUTTLE-001"}</h2>
              <p>
                <span className={`shuttle-status-dot shuttle-${status.toLowerCase()}`} />
                {statusLabel.toUpperCase()}
              </p>
            </div>

            <div className={`shuttle-status-pill shuttle-pill-${status.toLowerCase()}`}>
              {status}
            </div>
          </section>

          <section className="shuttle-metrics">
            <div className="stat-card">
              <div className="stat-icon stat-icon-blue">
                <Radio size={19} />
              </div>
              <span className="stat-label">Current status</span>
              <strong className="shuttle-metric-text">{status}</strong>
              <span className="stat-note">Latest backend-reported status</span>
            </div>

            <div className="stat-card">
              <div className="stat-icon stat-icon-green">
                <BatteryCharging size={19} />
              </div>
              <span className="stat-label">Battery level</span>
              <strong className="stat-value">
                {shuttle?.battery_percentage ?? 0}%
              </strong>
              <div className="battery-track">
                <div
                  className="battery-fill"
                  style={{ width: `${shuttle?.battery_percentage ?? 0}%` }}
                />
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon stat-icon-orange">
                <Clock3 size={19} />
              </div>
              <span className="stat-label">Last updated</span>
              <strong className="shuttle-updated">
                {shuttle ? formatDate(shuttle.updated_at) : "—"}
              </strong>
              <span className="stat-note">Timestamp from shuttle record</span>
            </div>
          </section>

          <section className="panel shuttle-details">
            <div className="panel-heading">
              <div>
                <h2>Connection information</h2>
                <p>Live status polling and backend connection</p>
              </div>
              <ShieldCheck size={19} />
            </div>

            <div className="shuttle-detail-rows">
              <div>
                <span>Shuttle identifier</span>
                <strong>{shuttle?.identifier ?? "—"}</strong>
              </div>
              <div>
                <span>Polling interval</span>
                <strong>3 seconds</strong>
              </div>
              <div>
                <span>Last frontend check</span>
                <strong>{lastChecked ? formatDate(lastChecked) : "—"}</strong>
              </div>
              <div>
                <span>Backend updated at</span>
                <strong>{shuttle ? formatDate(shuttle.updated_at) : "—"}</strong>
              </div>
            </div>
          </section>

          <div className="shuttle-info-note">
            <Battery size={18} />
            <p>
              This screen displays the shuttle data exposed by the backend.
              Status and battery values are read-only; the current API does not
              provide shuttle control or update operations.
            </p>
          </div>
        </>
      )}
    </div>
  );
}