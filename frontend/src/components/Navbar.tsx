import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useNotifications } from "../context/NotificationsContext";
import CountBadge from "./CountBadge";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();
  const { counts } = useNotifications();
  const waiting = user ? counts.items + counts.claims : 0;
  const [error, setError] = useState("");

  async function handleLogout() {
    setError("");
    try {
      await logout();
    } catch {
      setError("Could not log out. Please try again.");
    }
  }

  useEffect(() => {
    setMenuOpen(false);
  }, [location]);

  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="container-page flex flex-wrap items-center justify-between" aria-label="Main">
        <Link to="/" className="flex h-17 items-center gap-2 md:h-19">
          <img src="/link.svg" alt="" width="38" height="38" />
          <span className="text-[27px] font-bold tracking-tight">
            Lost<span className="text-brand">Link</span>
          </span>
        </Link>
        <button
          type="button"
          className="flex items-center rounded-lg p-2 hover:bg-blue-50 md:hidden"
          aria-label={`${menuOpen ? "Close menu" : "Open menu"}${waiting > 0 ? `, ${waiting} waiting for you` : ""}`}
          aria-expanded={menuOpen}
          aria-controls="navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <svg className="icon size-6" aria-hidden="true" viewBox="0 0 24 24">
            <path d={menuOpen ? "M5 5l14 14M5 19L19 5" : "M3 5h18M3 12h18M3 19h18"} />
          </svg>
          <CountBadge count={waiting} />
        </button>
        <div
          id="navigation"
          className={`${menuOpen ? "flex" : "hidden"} w-full flex-col pb-5 font-medium
            md:flex md:w-auto md:flex-1 md:flex-row md:items-center md:pb-0`}
        >
          <div className="flex flex-col md:mx-auto md:flex-row md:gap-4 md:whitespace-nowrap lg:gap-11">
            <NavLink to="/" className="nav-link">Home</NavLink>
            <NavLink to="/items" className="nav-link">Browse Items</NavLink>
            <NavLink to="/report" className="nav-link">Report Item</NavLink>
            {user && (
              <NavLink to="/my-items" className="nav-link">
                My Items
                <CountBadge count={waiting} />
              </NavLink>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-4 md:gap-7">
            {user ? (
              <>
                <span className="max-w-52 truncate text-sm font-semibold text-slate-700 md:max-w-24 lg:max-w-44">Hi, {user.fullName}</span>
                <button type="button" className="nav-link cursor-pointer" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className="nav-link">Login</NavLink>
                <Link to="/register" className="button button-primary px-5 py-2.5">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
      {error && <p role="alert" className="pb-3 text-center text-red-700">{error}</p>}
    </header>
  );
}
