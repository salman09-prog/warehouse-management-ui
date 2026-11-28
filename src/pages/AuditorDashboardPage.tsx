import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  Boxes,
  Package,
  RefreshCw,
  TrendingUp,
} from "lucide-react";

import { api, getApiErrorMessage } from "../api";
import type {
  OccupancySnapshot,
  PalletRecord,
  WarehouseMapResponse,
} from "../types";
import { usePolling } from "../hooks/usePolling";

const CHART_COLORS = ["#19a875", "#ed8a49"];

export default function AuditorDashboardPage() {
  const [warehouseMap, setWarehouseMap] =
    useState<WarehouseMapResponse | null>(null);
  const [pallets, setPallets] = useState<PalletRecord[]>([]);
  const [snapshots, setSnapshots] = useState<OccupancySnapshot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  const fetchDashboard = useCallback(async () => {
    try {
      const [mapResponse, palletsResponse, historyResponse] =
        await Promise.all([
          api.get<WarehouseMapResponse>("/warehouse/map/"),
          api.get<PalletRecord[]>("/warehouse/pallets/"),
          api.get<OccupancySnapshot[]>("/warehouse/analytics/occupancy/"),
        ]);

      setWarehouseMap(mapResponse.data);
      setPallets(palletsResponse.data);
      setSnapshots(historyResponse.data);
      setLastUpdated(new Date().toISOString());
      setError("");
    } catch (err) {
      setError(
        getApiErrorMessage(err, "Unable to load auditor dashboard data."),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDashboard();
  }, [fetchDashboard]);

  usePolling(fetchDashboard, 3000);

  const inStock = pallets.filter(
    (pallet) => pallet.status === "IN_STOCK",
  ).length;

  const unloaded = pallets.filter(
    (pallet) => pallet.status === "UNLOADED",
  ).length;

  const totalUnits = pallets.reduce(
    (total, pallet) => total + pallet.quantity,
    0,
  );

  const statusData = useMemo(
    () => [
      { name: "In stock", value: inStock },
      { name: "Unloaded", value: unloaded },
    ],
    [inStock, unloaded],
  );

  const occupancyData = snapshots?.map((snapshot) => ({
    date: new Date(`${snapshot.snapshot_date}T00:00:00`).toLocaleDateString(
      "en-IN",
      { day: "2-digit", month: "short" },
    ),
    occupied: snapshot.occupied_count,
    free: snapshot.free_count,
    source: snapshot.source,
  }));

  if (loading && !warehouseMap) {
    return <div className="page-state">Preparing auditor dashboard...</div>;
  }

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <div className="breadcrumb">WORKSPACE / AUDIT ANALYTICS</div>
          <h1>Auditor dashboard</h1>
          <p>Review warehouse utilization, stock distribution, and historical occupancy.</p>
        </div>

        <button
          className="button button-secondary"
          onClick={() => void fetchDashboard()}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </section>

      {error && <div className="alert alert-error">{error}</div>}

      <section className="stat-grid">
        <div className="stat-card">
          <div className="stat-icon stat-icon-dark"><Package size={19} /></div>
          <span className="stat-label">Total pallets</span>
          <strong className="stat-value">{pallets.length}</strong>
          <span className="stat-note">All registered pallet records</span>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-green"><Boxes size={19} /></div>
          <span className="stat-label">Stored pallets</span>
          <strong className="stat-value">{inStock}</strong>
          <span className="stat-note">Currently in the warehouse</span>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-orange"><Activity size={19} /></div>
          <span className="stat-label">Unloaded pallets</span>
          <strong className="stat-value">{unloaded}</strong>
          <span className="stat-note">Historical records retained</span>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-blue"><TrendingUp size={19} /></div>
          <span className="stat-label">Total units</span>
          <strong className="stat-value">{totalUnits.toLocaleString("en-IN")}</strong>
          <span className="stat-note">Combined recorded quantities</span>
        </div>
      </section>

      <section className="auditor-live-strip">
        <div>
          <span className="auditor-live-dot" />
          LIVE WAREHOUSE OCCUPANCY
        </div>

        <strong>
          {warehouseMap?.occupied_count ?? 0}
          <small> / {warehouseMap?.capacity ?? 0} occupied</small>
        </strong>

        <div className="auditor-progress-track">
          <div
            className="auditor-progress-fill"
            style={{
              width: `${warehouseMap?.occupancy_percentage ?? 0}%`,
            }}
          />
        </div>

        <span className="auditor-percentage">
          {warehouseMap?.occupancy_percentage ?? 0}%
        </span>
      </section>

      <section className="auditor-charts-grid">
        <div className="panel auditor-chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Occupancy history</h2>
              <p>Daily warehouse utilization snapshots</p>
            </div>
            <span className="chart-period">Recorded history</span>
          </div>

          <div className="chart-container">
            {occupancyData.length === 0 ? (
              <div className="empty-state">
                <p>No occupancy history available.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={occupancyData}>
                  <defs>
                    <linearGradient id="occupiedGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f28a4b" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="#f28a4b" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid stroke="#edf0f4" strokeDasharray="4 4" />
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#8793a5" }} />
                  <YAxis
                    domain={[0, 24]}
                    allowDecimals={false}
                    tick={{ fontSize: 10, fill: "#8793a5" }}
                  />
                  <Tooltip />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="occupied"
                    name="Occupied"
                    stroke="#ed8a49"
                    strokeWidth={2.5}
                    fill="url(#occupiedGradient)"
                  />
                  <Area
                    type="monotone"
                    dataKey="free"
                    name="Free"
                    stroke="#19a875"
                    strokeWidth={2}
                    fill="#19a875"
                    fillOpacity={0.05}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="panel auditor-chart-panel">
          <div className="panel-heading">
            <div>
              <h2>Stock distribution</h2>
              <p>Current pallet record statuses</p>
            </div>
          </div>

          <div className="chart-container">
            {pallets.length === 0 ? (
              <div className="empty-state">
                <p>No pallet records available.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    innerRadius={58}
                    outerRadius={88}
                    paddingAngle={4}
                    stroke="none"
                  >
                    {statusData?.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={CHART_COLORS[index]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </section>

      <section className="panel auditor-source-panel">
        <div className="panel-heading">
          <div>
            <h2>Occupancy data records</h2>
            <p>Source and date of recorded snapshots</p>
          </div>
          <span className="record-count">{snapshots.length} records</span>
        </div>

        <div className="snapshot-list">
          {snapshots?.map((snapshot) => (
            <div className="snapshot-row" key={snapshot.snapshot_date}>
              <strong>
                {new Date(`${snapshot.snapshot_date}T00:00:00`).toLocaleDateString(
                  "en-IN",
                  { day: "2-digit", month: "short", year: "numeric" },
                )}
              </strong>

              <span>{snapshot.occupied_count} occupied</span>
              <span>{snapshot.free_count} free</span>

              <span className={`snapshot-source ${snapshot.source.toLowerCase()}`}>
                {snapshot.source}
              </span>
            </div>
          ))}
        </div>
      </section>

      <div className="auditor-footnote">
        Dashboard last refreshed: {lastUpdated ? new Date(lastUpdated).toLocaleTimeString("en-IN") : "—"}
        <span> · Automatically refreshes every 3 seconds</span>
      </div>
    </div>
  );
}