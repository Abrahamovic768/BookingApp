import { useState } from "react";
import { toast } from "react-toastify";
import { api } from "../../api";
import { formatDateTime, formatPrice } from "../../utils/format.js";
import { BADGE, card, btnPrimary, btnDanger } from "../../utils/ui.js";

const FILTERS = ["pending", "confirmed", "completed", "cancelled", "all"];

export default function BookingsTab({ bookings, setBookings, tz }) {
  const [filter, setFilter] = useState("pending");
  const [busy, setBusy] = useState(null);

  if (!bookings) return <p className="text-center text-slate-500">Loading bookings…</p>;

  const count = (f) => (f === "all" ? bookings.length : bookings.filter((b) => b.status === f).length);

  // upcoming work first for pending/confirmed, most recent first for history
  const shown = bookings
    .filter((b) => filter === "all" || b.status === filter)
    .sort((a, b) => {
      const diff = new Date(a.startTime) - new Date(b.startTime);
      return filter === "pending" || filter === "confirmed" ? diff : -diff;
    });

  async function setStatus(id, status) {
    if (status === "cancelled" && !window.confirm("Cancel this booking?")) return;
    setBusy(id);
    try {
      const d = await api(`/bookings/${id}/status`, { method: "PATCH", body: { status } });
      // response isn't populated, so only copy the new status
      setBookings((list) => list.map((b) => (b._id === id ? { ...b, status: d.booking.status } : b)));
      toast.success(`Booking ${status}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`rounded-full border px-3 py-1 text-sm capitalize transition ${
              filter === f
                ? "border-indigo-600 bg-indigo-600 text-white"
                : "border-slate-300 hover:border-indigo-400"
            }`}>
            {f} ({count(f)})
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="py-8 text-center text-slate-500">No {filter === "all" ? "" : filter} bookings.</p>
      ) : (
        <ul className="space-y-3">
          {shown.map((b) => {
            const started = new Date(b.startTime) <= new Date();
            return (
              <li key={b._id} className={`${card} flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`}>
                <div>
                  <p className="font-semibold">
                    {b.service?.name}
                    {b.service && <span className="ml-2 text-sm font-normal text-slate-400">{formatPrice(b.service.price)}</span>}
                  </p>
                  <p className="text-sm text-slate-500">{formatDateTime(b.startTime, tz)}</p>
                  <p className="text-sm text-slate-500">
                    {b.customer?.name} · {b.customer?.email}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${BADGE[b.status]}`}>
                    {b.status}
                  </span>

                  {b.status === "pending" && (
                    <>
                      <button className={btnPrimary} disabled={busy === b._id} onClick={() => setStatus(b._id, "confirmed")}>
                        Confirm
                      </button>
                      <button className={btnDanger} disabled={busy === b._id} onClick={() => setStatus(b._id, "cancelled")}>
                        Decline
                      </button>
                    </>
                  )}

                  {b.status === "confirmed" && (
                    <>
                      {started && (
                        <button className={btnPrimary} disabled={busy === b._id} onClick={() => setStatus(b._id, "completed")}>
                          Mark completed
                        </button>
                      )}
                      <button className={btnDanger} disabled={busy === b._id} onClick={() => setStatus(b._id, "cancelled")}>
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
