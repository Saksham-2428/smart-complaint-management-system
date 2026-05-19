import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllComplaints, searchByLocation, deleteComplaint } from "../utils/api";
import { useAuth } from "../context/AuthContext";

const CATEGORIES = ["", "Water Supply", "Electricity", "Roads & Infrastructure", "Sanitation & Garbage", "Public Safety", "Health Services", "Education", "Other"];
const STATUSES = ["", "Pending", "In Progress", "Resolved", "Rejected"];

const statusBadge = (s) => {
  const map = { Pending: "badge-pending", "In Progress": "badge-progress", Resolved: "badge-resolved", Rejected: "badge-rejected" };
  return map[s] || "badge-pending";
};

const priorityBadge = (p) => {
  const map = { Low: "badge-low", Medium: "badge-medium", High: "badge-high", Critical: "badge-critical" };
  return map[p] || "";
};

const ComplaintList = () => {
  const { isLoggedIn } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [locationSearch, setLocationSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      if (locationSearch.trim()) {
        const res = await searchByLocation(locationSearch.trim());
        setComplaints(res.data.complaints);
        setTotal(res.data.total);
      } else {
        const params = {};
        if (category) params.category = category;
        if (status) params.status = status;
        const res = await getAllComplaints(params);
        setComplaints(res.data.complaints);
        setTotal(res.data.total);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchComplaints(); }, [category, status]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchComplaints();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this complaint?")) return;
    try {
      await deleteComplaint(id);
      setComplaints(complaints.filter((c) => c._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="container">
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1 className="page-title">📋 All Complaints</h1>
          <p className="page-subtitle">{total} complaint{total !== 1 ? "s" : ""} found</p>
        </div>
        {isLoggedIn && (
          <Link to="/register" className="btn btn-primary">+ File Complaint</Link>
        )}
      </div>

      <div className="filter-bar">
        <form onSubmit={handleSearch} style={{ display: "flex", gap: "0.5rem", flex: 1 }}>
          <input
            type="text"
            placeholder="🔍 Search by location..."
            value={locationSearch}
            onChange={(e) => setLocationSearch(e.target.value)}
            style={{ flex: 1, padding: "0.5rem 0.875rem", border: "1.5px solid var(--border)", borderRadius: "var(--radius-sm)", fontFamily: "inherit", fontSize: "0.875rem", outline: "none" }}
          />
          <button type="submit" className="btn btn-primary btn-sm">Search</button>
          {locationSearch && (
            <button type="button" className="btn btn-outline btn-sm" onClick={() => { setLocationSearch(""); setTimeout(fetchComplaints, 0); }}>Clear</button>
          )}
        </form>

        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All Categories</option>
          {CATEGORIES.slice(1).map((c) => <option key={c}>{c}</option>)}
        </select>

        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUSES.slice(1).map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        {loading ? (
          <div style={{ padding: "3rem", textAlign: "center" }}>
            <span className="spinner spinner-dark" style={{ width: 32, height: 32 }} />
          </div>
        ) : complaints.length === 0 ? (
          <div className="empty-state">
            <span>📭</span>
            <p>No complaints found</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="complaint-table">
              <thead>
                <tr>
                  <th>Complainant</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>AI Priority</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => (
                  <tr key={c._id}>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: "0.875rem" }}>{c.name}</div>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{c.email}</div>
                    </td>
                    <td style={{ maxWidth: 200 }}>
                      <div style={{ fontWeight: 500 }}>{c.title}</div>
                    </td>
                    <td><span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{c.category}</span></td>
                    <td style={{ fontSize: "0.875rem" }}>📍 {c.location}</td>
                    <td>
                      <span className={`badge ${statusBadge(c.status)}`}>{c.status}</span>
                    </td>
                    <td>
                      {c.aiPriority ? (
                        <span className={`badge ${priorityBadge(c.aiPriority)}`}>{c.aiPriority}</span>
                      ) : (
                        <span style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>—</span>
                      )}
                    </td>
                    <td style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                      {new Date(c.createdAt).toLocaleDateString("en-IN")}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.4rem" }}>
                        <Link to={`/complaints/${c._id}`} className="btn btn-outline btn-sm">View</Link>
                        {isLoggedIn && (
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c._id)}>Del</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ComplaintList;
