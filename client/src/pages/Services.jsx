import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { formatPrice } from "../utils/format.js";

export default function Services() {
  const [services, setServices] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/services", { auth: false })
      .then((d) => setServices(d.services))
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="text-center text-red-600">{error}</p>;
  if (!services) return <p className="text-center text-slate-500">Loading services…</p>;
  if (services.length === 0)
    return <p className="text-center text-slate-500">No services available yet.</p>;

  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Book a service</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((s) => (
          <Link key={s._id} to={`/services/${s._id}`}
            className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-300 hover:shadow-md">
            <h2 className="text-lg font-semibold">{s.name}</h2>
            <p className="mt-1 line-clamp-2 flex-1 text-sm text-slate-500">
              {s.description || "No description provided."}
            </p>
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="text-slate-500">{s.duration} min · {s.provider?.name}</span>
              <span className="font-semibold text-indigo-600">{formatPrice(s.price)}</span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
