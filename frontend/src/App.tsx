
import React, { useEffect, useState } from "react";

import DefensePanel from "./DefensePanel";
import DetectionPanel from "./DetectionPanel";
import IncidentResponsePanel from "./IncidentResponsePanel";
import IncidentHistoryPanel from "./IncidentHistoryPanel";
import SimulationRoundsPanel from "./SimulationRoundsPanel";
import NetworkVisualization from "./NetworkVisualization";
import CostSummaryPanel from "./CostSummaryPanel";
import RiskAnalysisPanel from "./RiskAnalysisPanel";

const API_URL = "http://localhost:5000";

interface Asset {
  id: number;
  name: string;
  criticality: number;
  exposure: number;
  securityLevel: number;
}

interface Attack {
  id: number;
  name: string;
  type: string;
  severity: string;
  description: string;
}

interface SimulationResult {
  success: boolean;
  message: string;
  asset: {
    id: number;
    name: string;
  };
  attackType: string;
  initialRiskScore: number;
  appliedProtection: number;
  riskScore: number;
  riskReduction: number;
  riskLevel: string;
  appliedDefenses: string[];
  result: string;
  detection: any;
}

function App() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [attacks, setAttacks] = useState<Attack[]>([]);

  const [selectedAsset, setSelectedAsset] = useState("");
  const [selectedAttack, setSelectedAttack] = useState("");

  const [simulation, setSimulation] =
    useState<SimulationResult | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load banking assets and attacks
  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [assetResponse, attackResponse] = await Promise.all([
          fetch(`${API_URL}/api/assets`),
          fetch(`${API_URL}/api/attacks`)
        ]);

        if (!assetResponse.ok) {
          throw new Error("Unable to load banking assets.");
        }

        if (!attackResponse.ok) {
          throw new Error("Unable to load attack types.");
        }

        const assetData = await assetResponse.json();
        const attackData = await attackResponse.json();

        setAssets(
          Array.isArray(assetData)
            ? assetData
            : assetData.assets || []
        );

        setAttacks(
          Array.isArray(attackData)
            ? attackData
            : attackData.attacks || []
        );

        setError("");
      } catch (err) {
        console.error("Dashboard loading error:", err);

        setError(
          "Backend connection failed. Please start your backend server."
        );
      }
    };

    loadDashboard();
  }, []);

  // Run single cyberattack simulation
  const runSimulation = async () => {
    if (!selectedAsset || !selectedAttack) {
      setError("Please select a banking asset and an attack type.");
      return;
    }

    setLoading(true);
    setError("");
    setSimulation(null);

    try {
      const response = await fetch(
        `${API_URL}/api/simulation/run`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            assetId: Number(selectedAsset),
            attackType: selectedAttack
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Simulation failed."
        );
      }

      setSimulation(data);
    } catch (err) {
      console.error("Simulation error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Simulation failed."
      );
    } finally {
      setLoading(false);
    }
  };

  // Risk level colors
  const getRiskColor = (risk: string) => {
    switch (risk) {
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
    <div
      style={{
        minHeight: "100vh",
        background: "#f1f5f9",
        padding: "25px",
        fontFamily: "Arial, sans-serif",
        color: "#1e293b"
      }}
    >
      {/* Dashboard Header */}
      <header
        style={{
          background: "#0f172a",
          color: "white",
          padding: "25px",
          borderRadius: "12px",
          marginBottom: "25px"
        }}
      >
        <h1>Cyberwar Banking Defense</h1>
        <p>
          Banking Cybersecurity Simulation and Defense Dashboard
        </p>
      </header>

      {/* Dashboard Statistics */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "18px",
          marginBottom: "25px"
        }}
      >
        <div style={statCard}>
          <h2>{assets.length}</h2>
          <p>Total Banking Assets</p>
        </div>

        <div style={statCard}>
          <h2>{attacks.length}</h2>
          <p>Available Attack Types</p>
        </div>

        <div style={statCard}>
          <h2>{simulation ? "1" : "0"}</h2>
          <p>Latest Simulation Result</p>
        </div>
      </div>

      {/* Banking Assets */}
      <section style={sectionStyle}>
        <h2>Banking Assets</h2>

        {assets.length === 0 ? (
          <p>Loading banking assets...</p>
        ) : (
          <div style={gridStyle}>
            {assets.map((asset) => (
              <div key={asset.id} style={itemCard}>
                <h3>{asset.name}</h3>
                <p>Criticality: {asset.criticality}</p>
                <p>Exposure: {asset.exposure}</p>
                <p>Security Level: {asset.securityLevel}%</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Available Cyberattacks */}
      <section style={sectionStyle}>
        <h2>Available Cyberattacks</h2>

        {attacks.length === 0 ? (
          <p>Loading attack types...</p>
        ) : (
          <div style={gridStyle}>
            {attacks.map((attack) => (
              <div key={attack.id} style={itemCard}>
                <h3>{attack.name}</h3>
                <p>Type: {attack.type}</p>
                <p>Severity: {attack.severity}</p>
                <p>{attack.description}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Single Attack Simulation */}
      <section style={sectionStyle}>
        <h2>Cyberattack Simulation</h2>

        <p>
          Select a banking asset and an attack to run a simulation.
        </p>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            marginTop: "20px"
          }}
        >
          <select
            value={selectedAsset}
            onChange={(e) => setSelectedAsset(e.target.value)}
            style={selectStyle}
          >
            <option value="">Select Banking Asset</option>

            {assets.map((asset) => (
              <option key={asset.id} value={asset.id}>
                {asset.name}
              </option>
            ))}
          </select>

          <select
            value={selectedAttack}
            onChange={(e) => setSelectedAttack(e.target.value)}
            style={selectStyle}
          >
            <option value="">Select Attack Type</option>

            {attacks.map((attack) => (
              <option key={attack.id} value={attack.type}>
                {attack.name}
              </option>
            ))}
          </select>

          <button
            onClick={runSimulation}
            disabled={loading}
            style={{
              ...buttonStyle,
              opacity: loading ? 0.6 : 1
            }}
          >
            {loading ? "Running..." : "Run Simulation"}
          </button>
        </div>

        {error && (
          <p
            style={{
              color: "#dc2626",
              fontWeight: "bold",
              marginTop: "15px"
            }}
          >
            {error}
          </p>
        )}

        {/* Simulation Result */}
        {simulation && (
          <div
            style={{
              marginTop: "25px",
              padding: "20px",
              background: "#f8fafc",
              border: "1px solid #cbd5e1",
              borderRadius: "10px"
            }}
          >
            <h3>Simulation Result</h3>

            <p>
              <strong>Asset:</strong> {simulation.asset?.name}
            </p>

            <p>
              <strong>Attack:</strong> {simulation.attackType}
            </p>

            <div style={gridStyle}>
              <div style={itemCard}>
                <h3>Initial Risk</h3>
                <h2>{simulation.initialRiskScore}/100</h2>
              </div>

              <div style={itemCard}>
                <h3>Risk After Defense</h3>
                <h2>{simulation.riskScore}/100</h2>
              </div>

              <div style={itemCard}>
                <h3>Risk Reduction</h3>
                <h2 style={{ color: "#16a34a" }}>
                  {simulation.riskReduction} points
                </h2>
              </div>

              <div style={itemCard}>
                <h3>Applied Protection</h3>
                <h2>{simulation.appliedProtection}%</h2>
              </div>
            </div>

            <p>
              <strong>Risk Level: </strong>
              <span
                style={{
                  color: getRiskColor(simulation.riskLevel),
                  fontWeight: "bold"
                }}
              >
                {simulation.riskLevel}
              </span>
            </p>

            <h4>Applied Defenses</h4>

            {simulation.appliedDefenses?.length > 0 ? (
              <ul>
                {simulation.appliedDefenses.map((defense, index) => (
                  <li key={index}>{defense}</li>
                ))}
              </ul>
            ) : (
              <p>No defenses applied to this asset.</p>
            )}

            <p>{simulation.message}</p>
            <p>{simulation.result}</p>
          </div>
        )}
      </section>

      {/* Defense and Security Panels */}
      <DefensePanel />

      <CostSummaryPanel />

      <DetectionPanel />

      <IncidentResponsePanel />

      <IncidentHistoryPanel />

      <SimulationRoundsPanel />

      <NetworkVisualization />

      <RiskAnalysisPanel />

      {/* Footer */}
      <footer
        style={{
          textAlign: "center",
          marginTop: "30px",
          padding: "15px",
          color: "#64748b"
        }}
      >
        Cyberwar Banking Defense | Internship Project
      </footer>
    </div>
  );
}

// Reusable styles
const statCard: React.CSSProperties = {
  background: "white",
  padding: "20px",
  borderRadius: "10px",
  textAlign: "center",
  boxShadow: "0 2px 6px rgba(0,0,0,0.08)"
};

const sectionStyle: React.CSSProperties = {
  background: "white",
  padding: "22px",
  borderRadius: "12px",
  marginBottom: "25px",
  boxShadow: "0 2px 6px rgba(0,0,0,0.06)"
};

const gridStyle: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: "15px"
};

const itemCard: React.CSSProperties = {
  border: "1px solid #e2e8f0",
  padding: "15px",
  borderRadius: "8px",
  background: "#f8fafc"
};

const selectStyle: React.CSSProperties = {
  padding: "12px",
  minWidth: "220px",
  border: "1px solid #cbd5e1",
  borderRadius: "6px"
};

const buttonStyle: React.CSSProperties = {
  padding: "12px 22px",
  background: "#2563eb",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer"
};

export default App;
