import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const closeMenu = () => setOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/login");
  };

  return (
    <>
      <div className="top-strip">
        <div
          className="container"
          style={{
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <span>Kick off the action! ⚽</span>

          <Link to="/schedule">
            View all matches
          </Link>
        </div>
      </div>

      <header className="navbar">
        <div className="container nav-row">

          <Link
            to="/"
            className="brand"
            onClick={closeMenu}
          >
            <span className="brand-ball">⚽</span>

            <span className="brand-name">
              Predict <span>XI</span>
            </span>
          </Link>

          <nav className={`nav-links ${open ? "open" : ""}`}>

  <NavLink
    to="/"
    end
    className="nav-link"
    onClick={closeMenu}
  >
    Home
  </NavLink>

  <NavLink
    to="/schedule"
    className="nav-link"
    onClick={closeMenu}
  >
    Matches
  </NavLink>

  <NavLink
    to="/leaderboard"
    className="nav-link"
    onClick={closeMenu}
  >
    Leaderboard
  </NavLink>

  {user && (
    <NavLink
      to="/predictions"
      className="nav-link"
      onClick={closeMenu}
    >
      My Predictions
    </NavLink>
  )}

</nav>

          <div className="nav-actions">

            {user ? (
              <div className="user-pill">

                <div className="user-avatar">
                  {user.username?.slice(0, 1).toUpperCase()}
                </div>

                <span>
                  {user.username} · {user.points ?? 0} pts
                </span>

                <button
                  className="logout-btn"
                  onClick={handleLogout}
                >
                  Log out
                </button>

              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="btn btn-dark"
                >
                  Log in
                </Link>

                <Link
                  to="/signup"
                  className="btn btn-green"
                >
                  Sign up
                </Link>
              </>
            )}

            <button
              className="mobile-menu"
              aria-label="Toggle navigation"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? "✕" : "☰"}
            </button>

          </div>

        </div>
      </header>
    </>
  );
}