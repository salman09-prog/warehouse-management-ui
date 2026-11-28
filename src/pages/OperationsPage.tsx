import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  CheckCircle2,
  MapPin,
  Package,
  ShieldAlert,
} from "lucide-react";

import { api, getApiErrorMessage } from "../api";
import { useAuth } from "../AuthContext";
import type {
  PalletOperationResponse,
  WarehouseMapResponse,
  WarehouseLocation,
} from "../types";

interface LoadForm {
  pallet_number: string;
  barcode: string;
  product_name: string;
  quantity: string;
  destination: string;
}

const initialLoadForm: LoadForm = {
  pallet_number: "",
  barcode: "",
  product_name: "",
  quantity: "1",
  destination: "",
};

export default function OperationsPage() {
  const { user } = useAuth();

  const [mode, setMode] = useState<"LOAD" | "UNLOAD">("LOAD");
  const [warehouseMap, setWarehouseMap] =
    useState<WarehouseMapResponse | null>(null);

  const [loadForm, setLoadForm] = useState<LoadForm>(initialLoadForm);
  const [unloadLocation, setUnloadLocation] = useState("");

  const [mapLoading, setMapLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const canOperate =
    user?.role === "ADMIN" || user?.role === "TECHNICIAN";

  async function refreshWarehouseMap() {
    setMapLoading(true);

    try {
      const response = await api.get<WarehouseMapResponse>(
        "/warehouse/map/",
      );
      setWarehouseMap(response.data);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to load storage locations."));
    } finally {
      setMapLoading(false);
    }
  }

  useEffect(() => {
    void refreshWarehouseMap();
  }, []);

  const storageLocations =
    warehouseMap?.locations.filter(
      (location) => location.kind === "STORAGE",
    ) ?? [];

  const availableLocations = storageLocations.filter(
    (location) => location.state === "FREE",
  );

  const occupiedLocations = storageLocations.filter(
    (location) => location.state === "OCCUPIED",
  );

  const selectedUnloadLocation = occupiedLocations.find(
    (location) => location.code === unloadLocation,
  );

  function switchMode(nextMode: "LOAD" | "UNLOAD") {
    setMode(nextMode);
    setError("");
    setSuccess("");
  }

  async function handleLoad(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!availableLocations.length) {
      setError("There are no free storage locations available.");
      return;
    }

    const destination =
      loadForm.destination || availableLocations[0].code;

    setSubmitting(true);

    try {
      const response = await api.post<PalletOperationResponse>(
        "/warehouse/pallets/load/",
        {
          pallet_number: loadForm.pallet_number,
          barcode: loadForm.barcode,
          product_name: loadForm.product_name,
          quantity: Number(loadForm.quantity),
          destination,
        },
      );

      setSuccess(
        `${response.data.message} Pallet ${response.data.pallet.pallet_number} is now stored at ${response.data.pallet.current_location}.`,
      );

      setLoadForm(initialLoadForm);
      await refreshWarehouseMap();
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to load this pallet."));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUnload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!unloadLocation) {
      setError("Select an occupied storage location.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.post<PalletOperationResponse>(
        "/warehouse/pallets/unload/",
        {
          location_code: unloadLocation,
        },
      );

      setSuccess(
        `${response.data.message} Pallet ${response.data.pallet.pallet_number} has been removed from ${unloadLocation}.`,
      );

      setUnloadLocation("");
      await refreshWarehouseMap();
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to unload this pallet."));
    } finally {
      setSubmitting(false);
    }
  }

  if (!canOperate) {
    return (
      <div className="permission-state">
        <div className="permission-icon"><ShieldAlert size={27} /></div>
        <h2>Access restricted</h2>
        <p>Your account can view warehouse information but cannot perform stock operations.</p>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <div className="breadcrumb">WORKSPACE / STOCK OPERATIONS</div>
          <h1>Stock operations</h1>
          <p>Load new pallets into storage or unload existing stock.</p>
        </div>

        <div className="operator-chip">
          <span className="operator-dot" />
          Operator access
        </div>
      </section>

      <section className="operation-overview">
        <div className="operation-overview-main">
          <div className="operation-overview-icon"><Package size={21} /></div>
          <div>
            <span>STORAGE CAPACITY</span>
            <strong>
              {warehouseMap
                ? `${warehouseMap.occupied_count} / ${warehouseMap.capacity}`
                : "—"}
            </strong>
            <small>Occupied storage locations</small>
          </div>
        </div>

        <div className="capacity-progress">
          <div className="capacity-progress-label">
            <span>Warehouse occupancy</span>
            <strong>{warehouseMap?.occupancy_percentage ?? 0}%</strong>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${warehouseMap?.occupancy_percentage ?? 0}%`,
              }}
            />
          </div>
          <small>
            {warehouseMap?.free_count ?? "—"} storage locations available
          </small>
        </div>
      </section>

      <section className="operation-workspace">
        <div className="operation-main">
          <div className="operation-tabs">
            <button
              type="button"
              className={mode === "LOAD" ? "operation-tab active" : "operation-tab"}
              onClick={() => switchMode("LOAD")}
            >
              <ArrowDownToLine size={17} />
              Load pallet
            </button>

            <button
              type="button"
              className={mode === "UNLOAD" ? "operation-tab active" : "operation-tab"}
              onClick={() => switchMode("UNLOAD")}
            >
              <ArrowUpFromLine size={17} />
              Unload pallet
            </button>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          {success && (
            <div className="alert alert-success">
              <CheckCircle2 size={18} />
              <span>{success}</span>
            </div>
          )}

          {mode === "LOAD" ? (
            <form className="operation-form" onSubmit={handleLoad}>
              <div className="form-heading">
                <div className="form-heading-icon load-icon">
                  <ArrowDownToLine size={20} />
                </div>
                <div>
                  <h2>Register and load pallet</h2>
                  <p>Enter pallet information and select a free storage location.</p>
                </div>
              </div>

              <div className="form-grid">
                <label className="field">
                  <span>Pallet number</span>
                  <input
                    value={loadForm.pallet_number}
                    onChange={(event) =>
                      setLoadForm({ ...loadForm, pallet_number: event.target.value })
                    }
                    placeholder="e.g. PAL-1004"
                    maxLength={50}
                    required
                  />
                </label>

                <label className="field">
                  <span>Barcode</span>
                  <input
                    value={loadForm.barcode}
                    onChange={(event) =>
                      setLoadForm({ ...loadForm, barcode: event.target.value })
                    }
                    placeholder="Scan or enter barcode"
                    maxLength={100}
                    required
                  />
                </label>

                <label className="field field-full">
                  <span>Product name</span>
                  <input
                    value={loadForm.product_name}
                    onChange={(event) =>
                      setLoadForm({ ...loadForm, product_name: event.target.value })
                    }
                    placeholder="Enter product name"
                    maxLength={200}
                    required
                  />
                </label>

                <label className="field">
                  <span>Quantity</span>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={loadForm.quantity}
                    onChange={(event) =>
                      setLoadForm({ ...loadForm, quantity: event.target.value })
                    }
                    required
                  />
                </label>

                <label className="field">
                  <span>Destination location</span>
                  <select
                    value={loadForm.destination || availableLocations[0]?.code || ""}
                    onChange={(event) =>
                      setLoadForm({ ...loadForm, destination: event.target.value })
                    }
                    disabled={mapLoading || availableLocations.length === 0}
                    required
                  >
                    <option value="">Select free location</option>
                    {availableLocations.map((location) => (
                      <option key={location.code} value={location.code}>
                        {location.code} · Available
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="form-footer">
                <span>
                  <MapPin size={15} />
                  {mapLoading
                    ? "Checking storage availability..."
                    : `${availableLocations.length} free locations`}
                </span>

                <button
                  className="button button-primary"
                  type="submit"
                  disabled={
                    submitting ||
                    mapLoading ||
                    availableLocations.length === 0
                  }
                >
                  <ArrowDownToLine size={17} />
                  {submitting ? "Processing..." : "Confirm load"}
                </button>
              </div>
            </form>
          ) : (
            <form className="operation-form" onSubmit={handleUnload}>
              <div className="form-heading">
                <div className="form-heading-icon unload-icon">
                  <ArrowUpFromLine size={20} />
                </div>
                <div>
                  <h2>Unload stored pallet</h2>
                  <p>Select an occupied storage location to remove its pallet.</p>
                </div>
              </div>

              <label className="field">
                <span>Occupied storage location</span>
                <select
                  value={unloadLocation}
                  onChange={(event) => setUnloadLocation(event.target.value)}
                  disabled={mapLoading || occupiedLocations.length === 0}
                  required
                >
                  <option value="">Select occupied location</option>
                  {occupiedLocations.map((location) => (
                    <option key={location.code} value={location.code}>
                      {location.code} · {location.pallet?.pallet_number ?? "Occupied"}
                    </option>
                  ))}
                </select>
              </label>

              {selectedUnloadLocation?.pallet && (
                <div className="selected-pallet-card">
                  <div className="selected-pallet-icon"><Package size={19} /></div>
                  <div>
                    <small>PALLET TO BE UNLOADED</small>
                    <strong>{selectedUnloadLocation.pallet.pallet_number}</strong>
                    <span>{selectedUnloadLocation.pallet.product_name}</span>
                  </div>
                  <div className="selected-pallet-quantity">
                    <strong>{selectedUnloadLocation.pallet.quantity}</strong>
                    <small>Units</small>
                  </div>
                </div>
              )}

              <div className="unload-note">
                <ShieldAlert size={17} />
                The pallet record and movement history will be preserved. Its storage location will become available.
              </div>

              <div className="form-footer">
                <span>
                  <MapPin size={15} />
                  {mapLoading
                    ? "Checking occupied locations..."
                    : `${occupiedLocations.length} occupied locations`}
                </span>

                <button
                  className="button button-primary button-danger"
                  type="submit"
                  disabled={
                    submitting ||
                    mapLoading ||
                    occupiedLocations.length === 0 ||
                    !unloadLocation
                  }
                >
                  <ArrowUpFromLine size={17} />
                  {submitting ? "Processing..." : "Confirm unload"}
                </button>
              </div>
            </form>
          )}
        </div>

        <aside className="operation-side">
          <div className="panel side-panel">
            <div className="panel-heading">
              <div>
                <h2>Storage availability</h2>
                <p>Live location summary</p>
              </div>
              <MapPin size={18} />
            </div>

            <div className="availability-row">
              <span><i className="legend-dot legend-free" /> Free locations</span>
              <strong>{availableLocations.length}</strong>
            </div>

            <div className="availability-row">
              <span><i className="legend-dot legend-occupied" /> Occupied</span>
              <strong>{occupiedLocations.length}</strong>
            </div>

            <div className="availability-row">
              <span><i className="legend-dot legend-transfer" /> Transfer point</span>
              <strong>
                {warehouseMap?.locations.filter(
                  (location) => location.kind === "TRANSFER",
                ).length ?? "—"}
              </strong>
            </div>

            <button
              type="button"
              className="button button-secondary button-full"
              onClick={() => void refreshWarehouseMap()}
              disabled={mapLoading}
            >
              {mapLoading ? "Refreshing..." : "Refresh availability"}
            </button>
          </div>

          <div className="operation-tip">
            <div className="operation-tip-icon"><ShieldAlert size={18} /></div>
            <div>
              <strong>Operation control</strong>
              <p>Every successful load or unload creates a stock movement record in the backend.</p>
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}