import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { api } from "../api";
import { formatDateTime, formatPrice } from "../utils/format.js";

const BADGE = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-green-100 text-green-800",
  cancelled: "bg-slate-200 text-slate-600",
  completed: "bg-indigo-100 text-indigo-800",
};

export default function MyBookings() {
  const [bookings, setBookings] = useState(null);
  const [tz, setTz] = useState();
  const [cancelling, setCancelling] = useState(null);

  useEffect(() => {
    api("/bookings/mine")
      .then((d) => {
        setBookings(d.bookings);
        setTz(d.timezone);
      })
      .catch((e) => {
        toast.error(e.message);
        setBookings([]);
      });
  }, []);

  async function cancel(id) {
    if (!window.confirm("Cancel this booking?")) return;
    setCancelling(id);
    try {
      const d = await api(`/bookings/${id}/status`, { method: "PATCH", body: { status: "cancelled" } });
      // the response isn't populated, so only copy the new status
      setBookings((list) => list.map((b) => (b._id === id ? { ...b, status: d.booking.status } : b)));
      toast.success("Booking cancelled");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCancelling(null);
    }
  }

  if (!bookings) return <p className="text-center text-slate-500">Loading your bookings…</p>;

  if (bookings.length === 0)
    return (
      <p className="text-center text-slate-500">
        No bookings yet. <Link to="/" className="text-indigo-600 underline">Browse services</Link>
      </p>
    );

  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">My bookings</h1>
      <ul className="space-y-3">
        {bookings.map((b) => {
          const canCancel = (b.status === "pending" || b.status === "confirmed") && new Date(b.startTime) > new Date();
          return (
            <li key={b._id}
              className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold">{b.service?.name}</p>
                <p className="text-sm text-slate-500">
                  {formatDateTime(b.startTime, tz)} · with {b.provider?.name}
                </p>
                {b.service && <p className="text-sm text-slate-400">{formatPrice(b.service.price)}</p>}
              </div>
              <div className="flex items-center gap-3">
                <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${BADGE[b.status]}`}>
                  {b.status}
                </span>
                {canCancel && (
                  <button onClick={() => cancel(b._id)} disabled={cancelling === b._id}
                    className="rounded-lg border border-red-300 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50">
                    {cancelling === b._id ? "Cancelling…" : "Cancel"}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
