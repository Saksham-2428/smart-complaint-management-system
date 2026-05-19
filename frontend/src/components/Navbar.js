import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout, isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <NavLink to="/" className="navbar-brand">
        🏛️ GrievanceAI
      </NavLink>

      <ul className="navbar-links">
        <li><NavLink to="/">Home</NavLink></li>
        <li><NavLink to="/complaints">All Complaints</NavLink></li>
        {isLoggedIn && (
          <li><NavLink to="/register">File Complaint</NavLink></li>
        )}
        {!isLoggedIn ? (
          <>
            <li><NavLink to="/login">Login</NavLink></li>
            <li>
              <NavLink to="/signup">
                <button className="btn btn-primary btn-sm">Sign Up</button>
              </NavLink>
            </li>
          </>
        ) : (
          <>
            <li style={{ color: "var(--text-muted)", fontSize: "0.875rem", padding: "0.4rem 0.5rem" }}>
              👤 {user?.name}
            </li>
            <li>
              <button className="btn btn-outline btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
};

export default Navbar;
