import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext.jsx";
import { inputClass } from "./Login.jsx";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "customer" });
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const u = await register(form);
      toast.success("Account created!");
      navigate(u.role === "provider" ? "/dashboard" : "/");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="mb-4 text-xl font-semibold">Create an account</h1>
      <form onSubmit={onSubmit} className="space-y-3">
        <input className={inputClass} name="name" placeholder="Full name"
          value={form.name} onChange={onChange} required />
        <input className={inputClass} type="email" name="email" placeholder="Email"
          value={form.email} onChange={onChange} required />
        <input className={inputClass} type="password" name="password" placeholder="Password (min 6 characters)"
          value={form.password} onChange={onChange} minLength={6} required />

        <div className="grid grid-cols-2 gap-2">
          {[["customer", "I want to book"], ["provider", "I offer services"]].map(([value, label]) => (
            <label key={value}
              className={`cursor-pointer rounded-lg border px-3 py-2 text-center text-sm ${
                form.role === value ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-slate-300"
              }`}>
              <input type="radio" name="role" value={value} checked={form.role === value}
                onChange={onChange} className="sr-only" />
              {label}
            </label>
          ))}
        </div>

        <button disabled={submitting}
          className="w-full rounded-lg bg-indigo-600 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60">
          {submitting ? "Creating…" : "Sign up"}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-500">
        Already registered? <Link to="/login" className="text-indigo-600 underline">Log in</Link>
      </p>
    </div>
  );
}
