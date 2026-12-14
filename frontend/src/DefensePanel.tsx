
import React, { useEffect, useState } from "react";

interface Asset {
  id: number;
  name: string;
}

interface Defense {
  id: number;
  name: string;
  type: string;
  description: string;
  protection: number;
  cost: number;
}

interface AppliedDefense {
  id: number;
  assetId: number;
  assetName: string;
  defenseName: string;
  protection: number;
  cost: number;
}

const API_URL = "http://localhost:5000";

function DefensePanel() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [defenses, setDefenses] = useState<Defense[]>([]);
  const [applied, setApplied] = useState<AppliedDefense[]>([]);

  const [assetId, setAssetId] = useState("");
  const [defenseId, setDefenseId] = useState("");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    try {
      const [assetResponse, defenseResponse, appliedResponse] =
        await Promise.all([
          fetch(`${API_URL}/api/assets`),
          fetch(`${API_URL}/api/defenses`),
          fetch(`${API_URL}/api/defenses/applied`)
        ]);

      if (!assetResponse.ok || !defenseResponse.ok || !appliedResponse.ok) {
        throw new Error("Could not load dashboard data.");
      }

      const assetData = await assetResponse.json();
      const defenseData = await defenseResponse.json();
      const appliedData = await appliedResponse.json();

      setAssets(assetData);
      setDefenses(defenseData);
      setApplied(appliedData);
    } catch (error) {
      setMessage("Unable to connect to backend. Check that the server is running.");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const applyDefense = async () => {
    if (!assetId || !defenseId) {
      setMessage("Please select an asset and a defense mechanism.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/api/defenses/apply`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          assetId: Number(assetId),
          defenseId: Number(defenseId)
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not apply defense.");
      }

      setMessage(result.message);
      await loadData();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      padding: "24px",
      marginTop: "25px",
      border: "1px solid #ddd",
      borderRadius: "12px",
      background: "#ffffff",
      color: "#222"
    }}>
      <h2>Banking Defense Mechanisms</h2>

      <p>Protect your banking assets using security mechanisms.</p>

      <h3>Available Defenses</h3>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "12px"
      }}>
        {defenses.map((defense) => (
          <div key={defense.id} style={{
            padding: "15px",
            border: "1px solid #ddd",
            borderRadius: "8px"
          }}>
            <h4>{defense.name}</h4>
            <p>{defense.description}</p>
            <p>Type: {defense.type}</p>
            <p>Protection: {defense.protection}%</p>
            <p>Cost: ${defense.cost.toLocaleString("en-US")}</p>
          </div>
        ))}
      </div>

      <hr style={{ margin: "25px 0" }} />

      <h3>Apply a Defense</h3>

      <div style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "12px",
        marginBottom: "15px"
      }}>
        <select
          value={assetId}
          onChange={(e) => setAssetId(e.target.value)}
          style={{ padding: "12px", minWidth: "220px" }}
        >
          <option value="">Select Banking Asset</option>
          {assets.map((asset) => (
            <option key={asset.id} value={asset.id}>
              {asset.name}
            </option>
          ))}
        </select>

        <select
          value={defenseId}
          onChange={(e) => setDefenseId(e.target.value)}
          style={{ padding: "12px", minWidth: "220px" }}
        >
          <option value="">Select Defense</option>
          {defenses.map((defense) => (
            <option key={defense.id} value={defense.id}>
              {defense.name}
            </option>
          ))}
        </select>

        <button
          onClick={applyDefense}
          disabled={loading}
          style={{
            padding: "12px 22px",
            background: "#1769aa",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer"
          }}
        >
          {loading ? "Applying..." : "Apply Defense"}
        </button>
      </div>

      {message && (
        <p role="status" style={{ fontWeight: "bold" }}>
          {message}
        </p>
      )}

      <hr style={{ margin: "25px 0" }} />

      <h3>Applied Defenses</h3>

      {applied.length === 0 ? (
        <p>No defenses have been applied yet.</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{
            width: "100%",
            borderCollapse: "collapse",
            textAlign: "left"
          }}>
            <thead>
              <tr>
                <th>Banking Asset</th>
                <th>Defense</th>
                <th>Protection</th>
                <th>Cost</th>
              </tr>
            </thead>
            <tbody>
              {applied.map((item) => (
                <tr key={item.id}>
                  <td>{item.assetName}</td>
                  <td>{item.defenseName}</td>
                  <td>{item.protection}%</td>
                  <td>${item.cost.toLocaleString("en-US")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default DefensePanel;
