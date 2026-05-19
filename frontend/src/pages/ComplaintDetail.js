import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getComplaintById, updateComplaintStatus, analyzeComplaint } from "../utils/api";
import AIResultDisplay from "../components/AIResultDisplay";
import { useAuth } from "../context/AuthContext";

const STATUSES = ["Pending", "In Progress", "Resolved", "Rejected"];

const statusBadge = (s) => {
  const map = { Pending: "badge-pending", "In Progress": "badge-progress", Resolved: "badge-resolved", Rejected: "badge-rejected" };
  return map[s] || "badge-pending";
};

const ComplaintDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [aiResult, setAiResult] = useState(null);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await getComplaintById(id);
        const c = res.data.complaint;
        setComplaint(c);
        setSelectedStatus(c.status);
        // If AI data already exists, show it
        if (c.aiPriority) {
          setAiResult({
            priority: c.aiPriority,
            department: c.aiDepartment,
            summary: c.aiSummary,
            autoResponse: c.aiResponse,
          });
        }
      } catch {
        setError("Complaint not found.");
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  const handleStatusUpdate = async () => {
    setUpdating(true);
    setError("");
    setSuccessMsg("");
    try {
      const res = await updateComplaintStatus(id, { status: selectedStatus });
      setComplaint(res.data.complaint);
      setSuccessMsg("✅ Status updated successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update status.");
    } finally {
      setUpdating(false);
    }
  };

  const handleAIAnalyze = async () => {
    setAiLoading(true);
    setError("");
    try {
      const res = await analyzeComplaint({
        title: complaint.title,
        description: complaint.description,
        category: complaint.category,
        location: complaint.location,
        complaintId: complaint._id,
      });
      setAiResult(res.data.analysis);
    } catch (err) {
      setError("AI analysis failed. Please try again.");
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) return (
    <div className="container" style={{ textAlign: "center", paddingTop: "3rem" }}>
      <span className="spinner spinner-dark" style={{ width: 40, height: 40 }} />
    </div>
  );

  if (error && !complaint) return (
    <div className="container">
      <div className="alert alert-error">{error}</div>
      <button className="btn btn-outline" onClick={() => navigate("/complaints")}>← Back</button>
    </div>
  );

  return (
    <div className="container">
      <div style={{ marginBottom: "1.5rem" }}>
        <button className="btn btn-outline btn-sm" onClick={() => navigate("/complaints")}>← Back to List</button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "1.5rem", alignItems: "start" }}>
        {/* Main complaint card */}
        <div className="card">
          <div className="card-header">
            <div>
              <h2 style={{ fontWeight: 700, fontSize: "1.25rem" }}>{complaint.title}</h2>
              <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                ID: {complaint._id} · {new Date(complaint.createdAt).toLocaleString("en-IN")}
              </span>
            </div>
            <span className={`badge ${statusBadge(complaint.status)}`}>{complaint.status}</span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>
            {[
              ["👤 Name", complaint.name],
              ["📧 Email", complaint.email],
              ["📂 Category", complaint.category],
              ["📍 Location", complaint.location],
            ].map(([label, val]) => (
              <div key={label}>
                <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.25rem" }}>{label}</div>
                <div style={{ fontWeight: 500 }}>{val}</div>
              </div>
            ))}
          </div>

          <div>
            <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.5rem" }}>Description</div>
            <p style={{ lineHeight: 1.8, color: "var(--text)" }}>{complaint.description}</p>
          </div>
        </div>

        {/* Sidebar: Status Update + AI */}
        <div>
          {isLoggedIn && (
            <div className="card" style={{ marginBottom: "1rem" }}>
              <h3 style={{ fontWeight: 700, marginBottom: "1rem" }}>🔄 Update Status</h3>
              <select
                className="form-control"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                style={{ marginBottom: "0.75rem" }}
              >
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
              <button className="btn btn-primary btn-block" onClick={handleStatusUpdate} disabled={updating}>
                {updating ? <><span className="spinner" /> Updating...</> : "Update Status"}
              </button>
            </div>
          )}

          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: "1rem" }}>🤖 AI Analysis</h3>
            <button className="btn btn-outline btn-block" onClick={handleAIAnalyze} disabled={aiLoading}>
              {aiLoading ? <><span className="spinner spinner-dark" /> Analyzing...</> : aiResult ? "🔄 Re-analyze" : "Run AI Analysis"}
            </button>
          </div>
        </div>
      </div>

      {/* AI Results */}
      {aiLoading && (
        <div style={{ textAlign: "center", padding: "2rem", color: "var(--text-muted)" }}>
          <span className="spinner spinner-dark" style={{ width: 32, height: 32 }} />
          <p style={{ marginTop: "1rem" }}>AI is analyzing your complaint...</p>
        </div>
      )}
      {aiResult && <AIResultDisplay analysis={aiResult} />}
    </div>
  );
};

export default ComplaintDetail;
