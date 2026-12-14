
import React, { useEffect, useState } from "react";

interface Detection {
  id: number;
  assetId: number;
  assetName: string;
  attackType: string;
  riskScore: number;
  severity: string;
  status: string;
  message: string;
  timestamp: string;
}

const API_URL = "http://localhost:5000";

function DetectionPanel() {
  const [detections, setDetections] = useState<Detection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDetections = async () => {
    try {
      const response = await fetch(`${API_URL}/api/detection`);

      if (!response.ok) {
        throw new Error("Unable to load detection alerts.");
      }

      const data = await response.json();
      setDetections(data.detections || []);
      setError("");
    } catch (err) {
      setError("Could not connect to the detection API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetections();

    // Refresh alerts every 5 seconds
    const interval = window.setInterval(loadDetections, 5000);

    return () => window.clearInterval(interval);
  }, []);

  const updateStatus = async (id: number, status: string) => {
    try {
      const response = await fetch(
        `${API_URL}/api/detection/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update status.");
      }

      await loadDetections();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Status update failed."
      );
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "Critical":
        return "#dc2626";
      case "High":
        return "#ea580c";
      case "Medium":
        return "#d97706";
      default:
        return "#16a34a";
    }
  };

  return (
    <section style={{
      background: "white",
      padding: "22px",
      borderRadius: "12px",
      marginTop: "25px",
      boxShadow: "0 2px 6px rgba(0,0,0,0.06)"
    }}>

      <div style={{
        display: "flex",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: "10px"
      }}>
        <h2>Attack Detection Alerts</h2>

        <button
          onClick={loadDetections}
          style={{
            padding: "9px 16px",
            background: "#2563eb",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer"
          }}
        >
          Refresh Alerts
        </button>
      </div>

      <p>
        Total Detected Attacks: <strong>{detections.length}</strong>
      </p>

      {error && (
        <p style={{ color: "#dc2626" }}>{error}</p>
      )}

      {loading ? (
        <p>Loading detection alerts...</p>
      ) : detections.length === 0 ? (
        <p>No security alerts detected yet. Run a simulation to generate one.</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{
            width: "100%",
            borderCollapse: "collapse",
            textAlign: "left"
          }}>
            <thead>
              <tr>
                <th style={cellStyle}>ID</th>
                <th style={cellStyle}>Banking Asset</th>
                <th style={cellStyle}>Attack Type</th>
                <th style={cellStyle}>Risk Score</th>
                <th style={cellStyle}>Severity</th>
                <th style={cellStyle}>Status</th>
                <th style={cellStyle}>Action</th>
              </tr>
            </thead>

            <tbody>
              {detections.map((item) => (
                <tr key={item.id}>
                  <td style={cellStyle}>{item.id}</td>
                  <td style={cellStyle}>{item.assetName}</td>
                  <td style={cellStyle}>{item.attackType}</td>
                  <td style={cellStyle}>{item.riskScore}/100</td>

                  <td style={cellStyle}>
                    <strong style={{
                      color: getSeverityColor(item.severity)
                    }}>
                      {item.severity}
                    </strong>
                  </td>

                  <td style={cellStyle}>{item.status}</td>

                  <td style={cellStyle}>
                    <select
                      value={item.status}
                      onChange={(e) =>
                        updateStatus(item.id, e.target.value)
                      }
                      style={{
                        padding: "7px",
                        borderRadius: "5px",
                        border: "1px solid #cbd5e1"
                      }}
                    >
                      <option value="Detected">Detected</option>
                      <option value="Investigating">Investigating</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    </section>
  );
}

const cellStyle: React.CSSProperties = {
  padding: "12px",
  borderBottom: "1px solid #e2e8f0"
};

export default DetectionPanel;
