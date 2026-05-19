import React, { useState } from "react";
import { addComplaint, analyzeComplaint } from "../utils/api";
import AIResultDisplay from "../components/AIResultDisplay";
import { useNavigate } from "react-router-dom";

const CATEGORIES = [
  "Water Supply", "Electricity", "Roads & Infrastructure",
  "Sanitation & Garbage", "Public Safety", "Health Services", "Education", "Other"
];

const ComplaintRegister = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "", email: "", title: "", description: "", category: "", location: ""
  });
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [aiResult, setAiResult] = useState(null);
  const [submittedId, setSubmittedId] = useState(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleAnalyze = async () => {
    if (!form.title || !form.description || !form.category) {
      setError("Please fill in Title, Description, and Category before analyzing.");
      return;
    }
    setAiLoading(true);
    setAiResult(null);
    try {
      const res = await analyzeComplaint({
        title: form.title,
        description: form.description,
        category: form.category,
        location: form.location,
      });
      setAiResult(res.data.analysis);
    } catch (err) {
      setError(err.response?.data?.message || "AI analysis failed. Please try again.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const res = await addComplaint(form);
      const id = res.data.complaint._id;
      setSubmittedId(id);
      setSuccess("✅ Complaint submitted successfully!");

      // Auto-run AI analysis and save it
      if (!aiResult) {
        setAiLoading(true);
        try {
          const aiRes = await analyzeComplaint({
            title: form.title,
            description: form.description,
            category: form.category,
            location: form.location,
            complaintId: id,
          });
          setAiResult(aiRes.data.analysis);
        } catch {}
        setAiLoading(false);
      }

      // Reset form
      setForm({ name: "", email: "", title: "", description: "", category: "", location: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit complaint.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">📝 File a Complaint</h1>
        <p className="page-subtitle">Fill in the details below. AI will analyze your complaint instantly.</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem", alignItems: "start" }}>
        <div className="card">
          <form onSubmit={handleSubmit}>
            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input className="form-control" name="name" value={form.name} onChange={handleChange} placeholder="Rahul Kumar" required />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input className="form-control" type="email" name="email" value={form.email} onChange={handleChange} placeholder="rahul@gmail.com" required />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Complaint Title *</label>
              <input className="form-control" name="title" value={form.title} onChange={handleChange} placeholder="e.g. Water pipeline leakage near market" required />
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select className="form-control" name="category" value={form.category} onChange={handleChange} required>
                  <option value="">Select Category</option>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Location *</label>
                <input className="form-control" name="location" value={form.location} onChange={handleChange} placeholder="e.g. Ghaziabad, Sector 5" required />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Complaint Description *</label>
              <textarea className="form-control" name="description" value={form.description} onChange={handleChange}
                placeholder="Describe your complaint in detail..." rows={5} required style={{ resize: "vertical" }} />
            </div>

            <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              <button type="button" className="btn btn-outline" onClick={handleAnalyze} disabled={aiLoading}>
                {aiLoading ? <><span className="spinner spinner-dark" /> Analyzing...</> : "🤖 Analyze with AI"}
              </button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <><span className="spinner" /> Submitting...</> : "📤 Submit Complaint"}
              </button>
            </div>
          </form>
        </div>

        <div>
          <div className="card" style={{ marginBottom: "1rem" }}>
            <h3 style={{ fontWeight: 700, marginBottom: "0.75rem" }}>💡 Tips</h3>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {["Be specific about the location for faster resolution", "Add as much detail as possible in the description", "Select the correct category for better AI suggestions", "Click 'Analyze with AI' to preview AI analysis before submitting"].map((tip, i) => (
                <li key={i} style={{ fontSize: "0.875rem", color: "var(--text-muted)", display: "flex", gap: "0.5rem" }}>
                  <span>•</span> {tip}
                </li>
              ))}
            </ul>
          </div>

          {aiLoading && (
            <div className="card" style={{ textAlign: "center", padding: "2rem" }}>
              <span className="spinner spinner-dark" style={{ width: 32, height: 32, borderWidth: 3 }} />
              <p style={{ marginTop: "1rem", color: "var(--text-muted)" }}>AI is analyzing your complaint...</p>
            </div>
          )}

          {aiResult && <AIResultDisplay analysis={aiResult} />}

          {submittedId && (
            <div style={{ marginTop: "1rem", display: "flex", gap: "0.75rem" }}>
              <button className="btn btn-outline" onClick={() => navigate(`/complaints/${submittedId}`)}>
                View Complaint
              </button>
              <button className="btn btn-outline" onClick={() => navigate("/complaints")}>
                All Complaints
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ComplaintRegister;
