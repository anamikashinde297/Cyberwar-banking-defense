
import React, { useEffect, useState } from "react";

const API_URL = "http://localhost:5000";

interface HistoryEvent {
  action: string;
  description: string;
  timestamp: string;
}

interface IncidentHistory {
  incidentId: number;
  assetName: string;
  attackType: string;
  status: string;
  events: HistoryEvent[];
}

function IncidentHistoryPanel() {
  const [history, setHistory] = useState<IncidentHistory[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadHistory = async () => {
    try {
      const response = await fetch(`${API_URL}/api/response/history`);

      if (!response.ok) {
        throw new Error("Unable to load incident history.");
      }

      const data = await response.json();
      setHistory(data.history || []);
      setError("");
    } catch (err) {
      setError("Could not connect to incident history API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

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
        alignItems: "center"
      }}>
        <h2>Incident History & Timeline</h2>

        <button onClick={loadHistory} style={{
          padding: "9px 16px",
          background: "#2563eb",
          color: "white",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer"
        }}>
          Refresh History
        </button>
      </div>

      {loading ? (
        <p>Loading incident history...</p>
      ) : error ? (
        <p style={{ color: "red" }}>{error}</p>
      ) : history.length === 0 ? (
        <p>No incident history available. Create an incident first.</p>
      ) : (
        history.map(incident => (
          <div key={incident.incidentId} style={{
            border: "1px solid #e2e8f0",
            borderRadius: "10px",
            padding: "18px",
            marginTop: "18px"
          }}>
            <h3>Incident #{incident.incidentId}</h3>

            <p><strong>Asset:</strong> {incident.assetName}</p>
            <p><strong>Attack:</strong> {incident.attackType}</p>
            <p><strong>Status:</strong> {incident.status}</p>

            <h4>Response Timeline</h4>

            <div style={{
              borderLeft: "3px solid #2563eb",
              paddingLeft: "18px",
              marginLeft: "8px"
            }}>
              {incident.events.map((event, index) => (
                <div key={index} style={{
                  position: "relative",
                  paddingBottom: "18px"
                }}>
                  <div style={{
                    width: "12px",
                    height: "12px",
                    borderRadius: "50%",
                    background: "#2563eb",
                    position: "absolute",
                    left: "-26px",
                    top: "4px"
                  }} />

                  <strong>{event.action}</strong>

                  <p style={{ margin: "5px 0", color: "#475569" }}>
                    {event.description}
                  </p>

                  <small style={{ color: "#64748b" }}>
                    {new Date(event.timestamp).toLocaleString()}
                  </small>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </section>
  );
}

export default IncidentHistoryPanel;
