import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { api } from "../../api";
import { card, btnPrimary, btnDanger } from "../../utils/ui.js";
import { inputClass } from "../../pages/Login.jsx";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const ORDER = [1, 2, 3, 4, 5, 6, 0]; // show the week Monday-first (weekday 0 = Sunday)

const sortWindows = (list) =>
  [...list].sort((a, b) => a.weekday - b.weekday || a.startTime.localeCompare(b.startTime));

export default function AvailabilityTab({ tz }) {
  const [windows, setWindows] = useState(null);
  const [form, setForm] = useState({ weekday: "1", startTime: "09:00", endTime: "17:00" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api("/availability/mine")
      .then((d) => setWindows(d.availability))
      .catch((e) => {
        toast.error(e.message);
        setWindows([]);
      });
  }, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    if (form.startTime >= form.endTime) return toast.error("End time must be after start time");
    setSaving(true);
    try {
      const d = await api("/availability", {
        method: "POST",
        body: { ...form, weekday: Number(form.weekday) },
      });
      setWindows((list) => sortWindows([...list, d.availability]));
      toast.success("Hours added");
    } catch (err) {
      toast.error(err.message); // e.g. overlapping window -> 409 message from the server
    } finally {
      setSaving(false);
    }
  }

  async function remove(id) {
    try {
      await api(`/availability/${id}`, { method: "DELETE" });
      setWindows((list) => list.filter((w) => w._id !== id));
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={onSubmit} className={`${card} space-y-3`}>
        <h2 className="text-lg font-semibold">Add working hours</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <select className={inputClass} name="weekday" value={form.weekday} onChange={onChange}>
            {ORDER.map((d) => (
              <option key={d} value={d}>{DAYS[d]}</option>
            ))}
          </select>
          <input className={inputClass} type="time" name="startTime" value={form.startTime} onChange={onChange} required />
          <input className={inputClass} type="time" name="endTime" value={form.endTime} onChange={onChange} required />
        </div>
        <div className="flex items-center gap-3">
          <button className={btnPrimary} disabled={saving}>{saving ? "Adding…" : "Add hours"}</button>
          {tz && <span className="text-xs text-slate-400">Times are in {tz}</span>}
        </div>
      </form>

      {!windows ? (
        <p className="text-center text-slate-500">Loading…</p>
      ) : (
        <div className={`${card} divide-y divide-slate-100 !p-0`}>
          {ORDER.map((d) => {
            const day = windows.filter((w) => w.weekday === d);
            return (
              <div key={d} className="flex items-start justify-between gap-4 px-5 py-3">
                <span className="w-28 pt-1 text-sm font-medium">{DAYS[d]}</span>
                <div className="flex flex-1 flex-wrap gap-2">
                  {day.length === 0 ? (
                    <span className="pt-1 text-sm text-slate-400">Closed</span>
                  ) : (
                    day.map((w) => (
                      <span key={w._id}
                        className="flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-sm text-indigo-700">
                        {w.startTime}–{w.endTime}
                        <button onClick={() => remove(w._id)} aria-label="Remove" className="text-indigo-400 hover:text-red-600">
                          ×
                        </button>
                      </span>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
