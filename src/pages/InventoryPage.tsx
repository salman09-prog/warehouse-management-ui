import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Package,
  ArrowUpRight,
  RefreshCw,
  Plus,
  Boxes,
} from "lucide-react";

import { api, getApiErrorMessage } from "../api";
import type { PalletRecord, PalletStatus } from "../types";
import { useAuth } from "../AuthContext";

type FilterStatus = "ALL" | PalletStatus;

function formatDate(value: string | null) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function InventoryPage() {
  const { user } = useAuth();

  const [pallets, setPallets] = useState<PalletRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterStatus>("ALL");

  async function loadPallets() {
    setLoading(true);
    setError("");

    try {
      const response = await api.get<PalletRecord[]>("/warehouse/pallets/");
      setPallets(response.data);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to load pallet inventory."));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadPallets();
  }, []);

  const filteredPallets = useMemo(() => {
    const query = search.trim().toLowerCase();

    return pallets.filter((pallet) => {
      const matchesStatus =
        filter === "ALL" || pallet.status === filter;

      const matchesSearch =
        !query ||
        pallet.pallet_number.toLowerCase().includes(query) ||
        pallet.barcode.toLowerCase().includes(query) ||
        pallet.product_name.toLowerCase().includes(query) ||
        (pallet.current_location_code ?? "").toLowerCase().includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [pallets, search, filter]);

  const inStockCount = pallets.filter(
    (pallet) => pallet.status === "IN_STOCK",
  ).length;

  const unloadedCount = pallets.filter(
    (pallet) => pallet.status === "UNLOADED",
  ).length;

  const totalUnits = pallets.reduce(
    (total, pallet) => total + pallet.quantity,
    0,
  );

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div>
          <div className="breadcrumb">WORKSPACE / INVENTORY</div>
          <h1>Pallet inventory</h1>
          <p>Track stored and unloaded pallets across your warehouse.</p>
        </div>

        <div className="heading-actions">
          <button className="button button-secondary" onClick={() => void loadPallets()}>
            <RefreshCw size={16} />
            Refresh
          </button>

          {(user?.role === "ADMIN" || user?.role === "TECHNICIAN") && (
            <Link to="/operations" className="button button-primary">
              <Plus size={17} />
              New stock operation
            </Link>
          )}
        </div>
      </section>

      <section className="stat-grid">
        <div className="stat-card">
          <div className="stat-icon stat-icon-dark"><Package size={19} /></div>
          <span className="stat-label">Total pallets</span>
          <strong className="stat-value">{pallets.length}</strong>
          <span className="stat-note">All recorded pallet records</span>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-green"><Boxes size={19} /></div>
          <span className="stat-label">In stock</span>
          <strong className="stat-value">{inStockCount}</strong>
          <span className="stat-note">Currently inside storage</span>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-orange"><Package size={19} /></div>
          <span className="stat-label">Unloaded</span>
          <strong className="stat-value">{unloadedCount}</strong>
          <span className="stat-note">Previously stored pallets</span>
        </div>

        <div className="stat-card">
          <div className="stat-icon stat-icon-blue"><ArrowUpRight size={19} /></div>
          <span className="stat-label">Total units</span>
          <strong className="stat-value">{totalUnits.toLocaleString("en-IN")}</strong>
          <span className="stat-note">Combined pallet quantities</span>
        </div>
      </section>

      <section className="panel inventory-panel">
        <div className="panel-heading">
          <div>
            <h2>All pallets</h2>
            <p>{filteredPallets.length} records shown</p>
          </div>

          <div className="inventory-controls">
            <div className="search-box">
              <Search size={17} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search pallet, barcode, product..."
                aria-label="Search pallets"
              />
            </div>

            <select
              className="filter-select"
              value={filter}
              onChange={(event) => setFilter(event.target.value as FilterStatus)}
              aria-label="Filter by pallet status"
            >
              <option value="ALL">All statuses</option>
              <option value="IN_STOCK">In stock</option>
              <option value="UNLOADED">Unloaded</option>
            </select>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="page-state">Loading pallet records...</div>
        ) : filteredPallets.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><Package size={25} /></div>
            <h3>No pallets found</h3>
            <p>
              {search || filter !== "ALL"
                ? "Try changing your search or status filter."
                : "Pallet records will appear here after stock is loaded."}
            </p>
          </div>
        ) : (
          <div className="pallet-list">
            <div className="pallet-list-header">
              <span>PALLET</span>
              <span>PRODUCT</span>
              <span>QUANTITY</span>
              <span>LOCATION</span>
              <span>STATUS</span>
              <span>LAST UPDATED</span>
              <span />
            </div>

            {filteredPallets?.map((pallet) => (
              <Link
                to={`/inventory/${pallet.id}`}
                className="pallet-list-row"
                key={pallet.id}
              >
                <div className="pallet-main-cell">
                  <div className="pallet-mini-icon"><Package size={17} /></div>
                  <div>
                    <strong>{pallet.pallet_number}</strong>
                    <small>{pallet.barcode}</small>
                  </div>
                </div>

                <div className="pallet-product-cell">
                  <strong>{pallet.product_name}</strong>
                  <small>Product</small>
                </div>

                <div className="pallet-quantity-cell">
                  <strong>{pallet.quantity.toLocaleString("en-IN")}</strong>
                  <small>Units</small>
                </div>

                <div className="pallet-location-cell">
                  {pallet.current_location_code ?? "—"}
                </div>

                <div>
                  <span className={`status-badge ${pallet.status === "IN_STOCK" ? "status-success" : "status-neutral"}`}>
                    <span />
                    {pallet.status === "IN_STOCK" ? "In stock" : "Unloaded"}
                  </span>
                </div>

                <div className="pallet-date-cell">
                  {formatDate(pallet.unloaded_at || pallet.loaded_at || pallet.created_at)}
                </div>

                <div className="pallet-open-icon">
                  <ArrowUpRight size={17} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}