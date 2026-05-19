import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllComplaints } from "../utils/api";
import { useAuth } from "../context/AuthContext";

const Home = () => {
  const { isLoggedIn, user } = useAuth();
  const [stats, setStats] = useState({ total: 0, pending: 0, resolved: 0, inProgress: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await getAllComplaints({ limit: 1000 });
        const complaints = res.data.complaints;
        setStats({
          total: res.data.total,
          pending: complaints.filter((c) => c.status === "Pending").length,
          inProgress: complaints.filter((c) => c.status === "In Progress").length,
          resolved: complaints.filter((c) => c.status === "Resolved").length,
        });
      } catch {}
    };
    fetchStats();
  }, []);

  return (
    <div className="container">
      <div className="hero">
        <h1>🏛️ GrievanceAI</h1>
        <p>AI-Powered Smart Complaint Management System — File, Track, and Resolve civic complaints intelligently.</p>
        <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
          {isLoggedIn ? (
            <Link to="/register" className="btn btn-lg" style={{ background: "white", color: "var(--primary)" }}>
              📝 File a Complaint
            </Link>
          ) : (
            <Link to="/signup" className="btn btn-lg" style={{ background: "white", color: "var(--primary)" }}>
              🚀 Get Started
            </Link>
          )}
          <Link to="/complaints" className="btn btn-lg btn-outline" style={{ borderColor: "white", color: "white" }}>
            📋 View All Complaints
          </Link>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{stats.total}</div>
          <div className="stat-label">Total Complaints</div>
        </div>
        <div className="stat-card">
          <div className="stat-number" style={{ color: "var(--warning)" }}>{stats.pending}</div>
          <div className="stat-label">Pending</div>
        </div>
        <div className="stat-card">
          <div className="stat-number" style={{ color: "var(--primary)" }}>{stats.inProgress}</div>
          <div className="stat-label">In Progress</div>
        </div>
        <div className="stat-card">
          <div className="stat-number" style={{ color: "var(--success)" }}>{stats.resolved}</div>
          <div className="stat-label">Resolved</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1rem" }}>
        <div className="card" style={{ textAlign: "center" }}>
          <div style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>📝</div>
          <h3 style={{ fontWeight: 700, marginBottom: "0.5rem" }}>File Complaint</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>Submit your civic grievance with full details and get instant AI analysis.</p>
        </div>
        <div className="card" style={{ textAlign: "center" }}>
          <div style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>🤖</div>
          <h3 style={{ fontWeight: 700, marginBottom: "0.5rem" }}>AI Analysis</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>Our AI instantly classifies priority, suggests department, and sends auto-response.</p>
        </div>
        <div className="card" style={{ textAlign: "center" }}>
          <div style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>📊</div>
          <h3 style={{ fontWeight: 700, marginBottom: "0.5rem" }}>Track Status</h3>
          <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>Monitor your complaint from submission to resolution in real time.</p>
        </div>
      </div>
    </div>
  );
};

export default Home;
