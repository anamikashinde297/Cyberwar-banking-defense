
import React, { useEffect, useState } from "react";

const API_URL = "http://localhost:5000";

interface Detection {
  id: number;
  assetName: string;
  attackType: string;
  severity: string;
}

interface Incident {
  id: number;
  detectionId: number;
  assetName: string;
  attackType: string;
  severity: string;
  status: string;
  responseAction: string;
  createdAt: string;
}

function IncidentResponsePanel() {
  const [detections, setDetections] = useState<Detection[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadData = async () => {
    try {
      const [detectionResponse, incidentResponse] = await Promise.all([
        fetch(`${API_URL}/api/detection`),
        fetch(`${API_URL}/api/response`)
      ]);

      if (!detectionResponse.ok || !incidentResponse.ok) {
        throw new Error("Unable to load incident information.");
      }

      const detectionData = await detectionResponse.json();
      const incidentData = await incidentResponse.json();

      setDetections(detectionData.detections || []);
      setIncidents(incidentData.incidents || []);
      setMessage("");
    } catch (error) {
      setMessage("Could not connect to the incident response API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const createIncident = async (detectionId: number) => {
    try {
      const response = await fetch(`${API_URL}/api/response/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ detectionId })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Incident creation failed.");
      }

      setMessage("Incident created successfully!");
      await loadData();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Incident creation failed."
      );
    }
  };

  const updateAction = async (incidentId: number, action: string) => {
    try {
      const response = await fetch(
        `${API_URL}/api/response/${incidentId}/action`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not update incident.");
      }

      setMessage("Incident response updated successfully!");
      await loadData();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Update failed."
      );
    }
  };

  const cellStyle: React.CSSProperties = {
    padding: "12px",
    borderBottom: "1px solid #e2e8f0",
    textAlign: "left"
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
        alignItems: "center",
        flexWrap: "wrap",
        gap: "10px"
      }}>
        <h2>Incident Response Management</h2>

        <button onClick={loadData} style={{
          padding: "9px 16px",
          background: "#2563eb",
          color: "white",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer"
        }}>
          Refresh
        </button>
      </div>

      <p>
        Total Incidents: <strong>{incidents.length}</strong>
      </p>

      {message && <p>{message}</p>}

      <h3>Detected Alerts</h3>

      {loading ? (
        <p>Loading...</p>
      ) : detections.length === 0 ? (
        <p>No detection alerts available. Run a simulation first.</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={cellStyle}>Asset</th>
                <th style={cellStyle}>Attack</th>
                <th style={cellStyle}>Severity</th>
                <th style={cellStyle}>Action</th>
              </tr>
            </thead>

            <tbody>
              {detections.map(alert => {
                const alreadyCreated = incidents.some(
                  incident => incident.detectionId === alert.id
                );

                return (
                  <tr key={alert.id}>
                    <td style={cellStyle}>{alert.assetName}</td>
                    <td style={cellStyle}>{alert.attackType}</td>
                    <td style={cellStyle}>{alert.severity}</td>
                    <td style={cellStyle}>
                      <button
                        disabled={alreadyCreated}
                        onClick={() => createIncident(alert.id)}
                        style={{
                          padding: "7px 12px",
                          background: alreadyCreated ? "#94a3b8" : "#2563eb",
                          color: "white",
                          border: "none",
                          borderRadius: "5px",
                          cursor: alreadyCreated ? "not-allowed" : "pointer"
                        }}
                      >
                        {alreadyCreated ? "Incident Created" : "Create Incident"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <h3 style={{ marginTop: "30px" }}>Incident Records</h3>

      {incidents.length === 0 ? (
        <p>No incidents created yet.</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={cellStyle}>ID</th>
                <th style={cellStyle}>Asset</th>
                <th style={cellStyle}>Attack</th>
                <th style={cellStyle}>Severity</th>
                <th style={cellStyle}>Status</th>
                <th style={cellStyle}>Response Action</th>
              </tr>
            </thead>

            <tbody>
              {incidents.map(incident => (
                <tr key={incident.id}>
                  <td style={cellStyle}>{incident.id}</td>
                  <td style={cellStyle}>{incident.assetName}</td>
                  <td style={cellStyle}>{incident.attackType}</td>
                  <td style={cellStyle}>{incident.severity}</td>
                  <td style={cellStyle}>{incident.status}</td>
                  <td style={cellStyle}>
                    <select
                      value={incident.responseAction}
                      onChange={event =>
                        updateAction(incident.id, event.target.value)
                      }
                      style={{
                        padding: "7px",
                        border: "1px solid #cbd5e1",
                        borderRadius: "5px"
                      }}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Investigating">Investigating</option>
                      <option value="Asset Isolated">Asset Isolated</option>
                      <option value="Attack Blocked">Attack Blocked</option>
                      <option value="Asset Restored">Asset Restored</option>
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

export default IncidentResponsePanel;
