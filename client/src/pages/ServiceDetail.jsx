import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { api } from "../api";
import { useAuth } from "../context/AuthContext.jsx";
import { formatPrice, formatTime, todayStr } from "../utils/format.js";
import { inputClass } from "./Login.jsx";

export default function ServiceDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [service, setService] = useState(null);
  const [error, setError] = useState("");
  const [date, setDate] = useState(todayStr());
  const [slots, setSlots] = useState([]);
  const [tz, setTz] = useState();
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selected, setSelected] = useState(null);
  const [booking, setBooking] = useState(false);
  const [refresh, setRefresh] = useState(0); // bump to refetch slots

  useEffect(() => {
    api(`/services/${id}`, { auth: false })
      .then((d) => setService(d.service))
      .catch((e) => setError(e.message));
  }, [id]);

  useEffect(() => {
    if (!date) return;
    let ignore = false; // drop responses that arrive after the date changed
    setLoadingSlots(true);
    setSelected(null);
    api(`/bookings/slots?serviceId=${id}&date=${date}`, { auth: false })
      .then((d) => {
        if (ignore) return;
        setSlots(d.slots);
        setTz(d.timezone);
      })
      .catch((e) => !ignore && toast.error(e.message))
      .finally(() => !ignore && setLoadingSlots(false));
    return () => {
      ignore = true;
    };
  }, [id, date, refresh]);

  async function handleBook() {
    if (!user) {
      return navigate("/login", { state: { from: { pathname: `/services/${id}` } } });
    }
    if (user.role !== "customer") return toast.info("Only customer accounts can book.");

    setBooking(true);
    try {
      await api("/bookings", { method: "POST", body: { serviceId: id, startTime: selected.start } });
      toast.success("Booking requested! The provider will confirm it.");
      navigate("/bookings");
    } catch (err) {
      toast.error(err.message);
      if (err.status === 409) setRefresh((n) => n + 1); // slot was taken: show fresh availability
    } finally {
      setBooking(false);
    }
  }

  if (error) return <p className="text-center text-red-600">{error}</p>;
  if (!service) return <p className="text-center text-slate-500">Loading…</p>;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold">{service.name}</h1>
        <p className="mt-1 text-sm text-slate-500">with {service.provider?.name}</p>
        {service.description && <p className="mt-3 text-slate-600">{service.description}</p>}
        <p className="mt-4 text-sm">
          <span className="font-semibold text-indigo-600">{formatPrice(service.price)}</span>
          <span className="text-slate-500"> · {service.duration} minutes</span>
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold">Pick a time</h2>
        <input type="date" className={`${inputClass} max-w-xs`} value={date} min={todayStr()}
          onChange={(e) => setDate(e.target.value)} />

        <div className="mt-4">
          {loadingSlots ? (
            <p className="text-sm text-slate-500">Checking availability…</p>
          ) : slots.length === 0 ? (
            <p className="text-sm text-slate-500">No open slots on this day. Try another date.</p>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {slots.map((s) => (
                  <button key={s.start} onClick={() => setSelected(s)}
                    className={`rounded-lg border px-2 py-2 text-sm font-medium transition ${
                      selected?.start === s.start
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : "border-slate-300 hover:border-indigo-400"
                    }`}>
                    {formatTime(s.start, tz)}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-slate-400">Times shown in {tz}</p>
            </>
          )}
        </div>

        <button onClick={handleBook} disabled={!selected || booking}
          className="mt-5 w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50">
          {booking ? "Booking…" : user ? "Request booking" : "Log in to book"}
        </button>
      </section>
    </div>
  );
}
