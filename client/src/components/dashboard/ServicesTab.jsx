import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { api } from "../../api";
import { formatPrice } from "../../utils/format.js";
import { card, btnPrimary, btnGhost } from "../../utils/ui.js";
import { inputClass } from "../../pages/Login.jsx";

const blank = { name: "", description: "", duration: "30", price: "" };

export default function ServicesTab() {
  const [services, setServices] = useState(null);
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api("/services/mine")
      .then((d) => setServices(d.services))
      .catch((e) => {
        toast.error(e.message);
        setServices([]);
      });
  }, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  function startEdit(s) {
    setEditingId(s._id);
    setForm({
      name: s.name,
      description: s.description || "",
      duration: String(s.duration),
      price: String(s.price),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function reset() {
    setEditingId(null);
    setForm(blank);
  }

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    const body = {
      name: form.name.trim(),
      description: form.description.trim(),
      duration: Number(form.duration),
      price: Number(form.price),
    };
    try {
      if (editingId) {
        const d = await api(`/services/${editingId}`, { method: "PATCH", body });
        setServices((list) => list.map((s) => (s._id === editingId ? d.service : s)));
        toast.success("Service updated");
      } else {
        const d = await api("/services", { method: "POST", body });
        setServices((list) => [d.service, ...list]);
        toast.success("Service created");
      }
      reset();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggle(s) {
    try {
      const d = await api(`/services/${s._id}`, { method: "PATCH", body: { isActive: !s.isActive } });
      setServices((list) => list.map((x) => (x._id === s._id ? d.service : x)));
      toast.success(d.service.isActive ? "Service is live" : "Service hidden from customers");
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={onSubmit} className={`${card} space-y-3`}>
        <h2 className="text-lg font-semibold">{editingId ? "Edit service" : "Add a service"}</h2>
        <input className={inputClass} name="name" placeholder="Name (e.g. Haircut)"
          value={form.name} onChange={onChange} required minLength={2} />
        <textarea className={inputClass} name="description" rows={2} placeholder="Description (optional)"
          value={form.description} onChange={onChange} maxLength={500} />
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm text-slate-500">
            Duration (minutes)
            <input className={`${inputClass} mt-1`} type="number" name="duration" min={5} max={480} step={5}
              value={form.duration} onChange={onChange} required />
          </label>
          <label className="text-sm text-slate-500">
            Price
            <input className={`${inputClass} mt-1`} type="number" name="price" min={0} step="0.01"
              value={form.price} onChange={onChange} required />
          </label>
        </div>
        <div className="flex gap-2">
          <button className={btnPrimary} disabled={saving}>
            {saving ? "Saving…" : editingId ? "Save changes" : "Add service"}
          </button>
          {editingId && (
            <button type="button" className={btnGhost} onClick={reset}>Cancel</button>
          )}
        </div>
      </form>

      {!services ? (
        <p className="text-center text-slate-500">Loading services…</p>
      ) : services.length === 0 ? (
        <p className="text-center text-slate-500">You haven't added any services yet.</p>
      ) : (
        <ul className="space-y-3">
          {services.map((s) => (
            <li key={s._id}
              className={`${card} flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${s.isActive ? "" : "opacity-60"}`}>
              <div>
                <p className="font-semibold">
                  {s.name}
                  {!s.isActive && (
                    <span className="ml-2 rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-600">hidden</span>
                  )}
                </p>
                <p className="text-sm text-slate-500">{s.duration} min · {formatPrice(s.price)}</p>
              </div>
              <div className="flex gap-2">
                <button className={btnGhost} onClick={() => startEdit(s)}>Edit</button>
                <button className={btnGhost} onClick={() => toggle(s)}>{s.isActive ? "Hide" : "Show"}</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
