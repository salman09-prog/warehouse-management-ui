import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowDownToLine,
  ArrowUpFromLine,
  Barcode,
  MapPin,
  Package,
  Clock3,
  UserRound,
} from "lucide-react";

import { api, getApiErrorMessage } from "../api";
import type { PalletDetail } from "../types";

function formatDate(value: string | null) {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function PalletDetailPage() {
  const { id } = useParams<{ id: string }>();

  const [pallet, setPallet] = useState<PalletDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPallet() {
      if (!id) return;

      setLoading(true);
      setError("");

      try {
        const response = await api.get<PalletDetail>(
          `/warehouse/pallets/${id}/`,
        );
        setPallet(response.data);
      } catch (err) {
        setError(getApiErrorMessage(err, "Unable to load pallet details."));
      } finally {
        setLoading(false);
      }
    }

    void loadPallet();
  }, [id]);

  if (loading) return <div className="page-state">Loading pallet details...</div>;

  if (error || !pallet) {
    return (
      <div className="page-stack">
        <Link to="/inventory" className="back-link">
          <ArrowLeft size={16} /> Back to inventory
        </Link>
        <div className="alert alert-error">{error || "Pallet not found."}</div>
      </div>
    );
  }

  const isInStock = pallet.status === "IN_STOCK";

  return (
    <div className="page-stack">
      <Link to="/inventory" className="back-link">
        <ArrowLeft size={16} />
        Back to inventory
      </Link>

      <section className="detail-hero">
        <div className="detail-hero-main">
          <div className="detail-pallet-icon"><Package size={25} /></div>
          <div>
            <div className="breadcrumb">INVENTORY / PALLET DETAILS</div>
            <h1>{pallet.pallet_number}</h1>
            <p>{pallet.product_name}</p>
          </div>
        </div>

        <span className={`status-badge detail-status ${isInStock ? "status-success" : "status-neutral"}`}>
          <span />
          {isInStock ? "In stock" : "Unloaded"}
        </span>
      </section>

      <section className="detail-grid">
        <div className="panel detail-info-panel">
          <div className="panel-heading">
            <div>
              <h2>Pallet information</h2>
              <p>Current record and storage details</p>
            </div>
          </div>

          <div className="detail-data-grid">
            <div className="detail-data-item">
              <span><Barcode size={15} /> Barcode</span>
              <strong>{pallet.barcode}</strong>
            </div>

            <div className="detail-data-item">
              <span><Package size={15} /> Quantity</span>
              <strong>{pallet.quantity.toLocaleString("en-IN")} units</strong>
            </div>

            <div className="detail-data-item">
              <span><MapPin size={15} /> Current location</span>
              <strong>{pallet.current_location_code ?? "Not in storage"}</strong>
            </div>

            <div className="detail-data-item">
              <span><Clock3 size={15} /> Created</span>
              <strong>{formatDate(pallet.created_at)}</strong>
            </div>

            <div className="detail-data-item">
              <span><ArrowDownToLine size={15} /> Loaded at</span>
              <strong>{formatDate(pallet.loaded_at)}</strong>
            </div>

            <div className="detail-data-item">
              <span><ArrowUpFromLine size={15} /> Unloaded at</span>
              <strong>{formatDate(pallet.unloaded_at)}</strong>
            </div>
          </div>
        </div>

        <div className="panel detail-history-panel">
          <div className="panel-heading">
            <div>
              <h2>Movement history</h2>
              <p>{pallet.movements.length} recorded movements</p>
            </div>
            <div className="history-heading-icon"><Clock3 size={18} /></div>
          </div>

          {pallet.movements.length === 0 ? (
            <div className="empty-history">
              No stock movements have been recorded for this pallet.
            </div>
          ) : (
            <div className="movement-timeline">
              {pallet.movements?.map((movement) => {
                const isLoad = movement.movement_type === "LOAD";

                return (
                  <div className="movement-item" key={movement.id}>
                    <div className={`movement-icon ${isLoad ? "movement-load" : "movement-unload"}`}>
                      {isLoad ? <ArrowDownToLine size={17} /> : <ArrowUpFromLine size={17} />}
                    </div>

                    <div className="movement-content">
                      <div className="movement-title-row">
                        <strong>{isLoad ? "Pallet loaded" : "Pallet unloaded"}</strong>
                        <span>{formatDate(movement.occurred_at)}</span>
                      </div>

                      <p>
                        {movement.from_location}
                        <span className="movement-arrow"> → </span>
                        {movement.to_location}
                      </p>

                      <small>
                        <UserRound size={13} />
                        {movement.actor_username}
                      </small>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}