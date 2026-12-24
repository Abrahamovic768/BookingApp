import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { api } from "../api";
import BookingsTab from "../components/dashboard/BookingsTab.jsx";
import ServicesTab from "../components/dashboard/ServicesTab.jsx";
import AvailabilityTab from "../components/dashboard/AvailabilityTab.jsx";

const TABS = ["Bookings", "Services", "Availability"];

export default function Dashboard() {
  const [tab, setTab] = useState("Bookings");
  const [bookings, setBookings] = useState(null);
  const [tz, setTz] = useState();

  // Loaded here so the tab badge and the Bookings tab share one source of truth.
  useEffect(() => {
    api("/bookings/provider")
      .then((d) => {
        setBookings(d.bookings);
        setTz(d.timezone);
      })
      .catch((e) => {
        toast.error(e.message);
        setBookings([]);
      });
  }, []);

  const pending = bookings ? bookings.filter((b) => b.status === "pending").length : 0;

  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Provider dashboard</h1>

      <div className="mb-6 flex gap-1 border-b border-slate-200">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium transition ${
              tab === t
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}>
            {t}
            {t === "Bookings" && pending > 0 && (
              <span className="ml-2 rounded-full bg-amber-500 px-2 py-0.5 text-xs text-white">{pending}</span>
            )}
          </button>
        ))}
      </div>

      {tab === "Bookings" && <BookingsTab bookings={bookings} setBookings={setBookings} tz={tz} />}
      {tab === "Services" && <ServicesTab />}
      {tab === "Availability" && <AvailabilityTab tz={tz} />}
    </>
  );
}
