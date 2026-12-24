import { Link, NavLink, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext.jsx";

const linkClass = ({ isActive }) =>
  `text-sm font-medium transition ${isActive ? "text-indigo-600" : "text-slate-600 hover:text-slate-900"}`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    toast.info("Logged out");
    navigate("/");
  }

  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-lg font-bold text-indigo-600">Bookly</Link>

        <div className="flex items-center gap-4">
          <NavLink to="/" end className={linkClass}>Services</NavLink>
          {user?.role === "customer" && (
            <NavLink to="/bookings" className={linkClass}>My bookings</NavLink>
          )}
          {user?.role === "provider" && (
            <NavLink to="/dashboard" className={linkClass}>Dashboard</NavLink>
          )}

          {user ? (
            <>
              <span className="hidden text-sm text-slate-500 sm:inline">{user.name}</span>
              <button
                onClick={handleLogout}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>Log in</NavLink>
              <Link
                to="/register"
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
