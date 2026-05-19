import React from "react";

const priorityClass = (p) => {
  if (!p) return "";
  return { Low: "badge-low", Medium: "badge-medium", High: "badge-high", Critical: "badge-critical" }[p] || "badge-medium";
};

const AIResultDisplay = ({ analysis }) => {
  if (!analysis) return null;

  return (
    <div className="ai-box">
      <div className="ai-box-title">
        🤖 AI Analysis Result
      </div>

      <div className="ai-grid">
        <div className="ai-item">
          <label>Priority Level</label>
          <span className={`badge ${priorityClass(analysis.priority)}`}>
            {analysis.priority === "Critical" && "🚨 "}
            {analysis.priority === "High" && "⚠️ "}
            {analysis.priority === "Medium" && "🔶 "}
            {analysis.priority === "Low" && "✅ "}
            {analysis.priority || "N/A"}
          </span>
        </div>

        <div className="ai-item">
          <label>Responsible Department</label>
          <p>🏢 {analysis.department || "General Administration"}</p>
        </div>

        <div className="ai-item" style={{ gridColumn: "1 / -1" }}>
          <label>Complaint Summary</label>
          <p>{analysis.summary || "—"}</p>
        </div>
      </div>

      <div>
        <label style={{ fontSize: "0.75rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--text-muted)", display: "block", marginBottom: "0.5rem" }}>
          Auto-Generated Response to Citizen
        </label>
        <div className="ai-response-box">
          💬 {analysis.autoResponse || "Response will be generated shortly."}
        </div>
      </div>
    </div>
  );
};

export default AIResultDisplay;
