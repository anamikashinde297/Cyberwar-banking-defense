
import React, { useEffect, useState } from "react";

const API_URL = "http://localhost:5000";

interface AssetRisk {
  assetId: number;
  assetName: string;
  initialRiskScore: number;
  appliedProtection: number;
  riskAfterDefense: number;
  riskReduction: number;
  riskLevel: string;
  appliedDefenses: string[];
}

interface RiskSummary {
  averageInitialRisk: number;
  averageRemainingRisk: number;
  totalRiskReduction: number;
  criticalAssets: number;
  mediumAssets: number;
  lowAssets: number;
}

interface RiskData {
  success: boolean;
  scenario: string;
  totalAssets: number;
  summary: RiskSummary;
  assets: AssetRisk[];
}

function RiskAnalysisPanel() {
  const [data, setData] = useState<RiskData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRiskAnalysis = async () => {
    try {
      setError("");

      const response = await fetch(`${API_URL}/api/risk-analysis`);

      if (!response.ok) {
        throw new Error("Unable to load risk analysis.");
      }

      const result: RiskData = await response.json();

      if (!result.success) {
        throw new Error("Risk analysis request failed.");
      }

      setData(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRiskAnalysis();
  }, []);

  const getRiskColor = (level: string) => {
    if (level === "Critical") return "#dc2626";
    if (level === "Medium") return "#d97706";
    return "#16a34a";
  };

  const cardStyle: React.CSSProperties = {
    background: "#1e293b",
    padding: "18px",
    borderRadius: "12px",
    color: "white",
    minWidth: "140px",
    flex: "1"
  };

  if (loading) {
    return <div style={cardStyle}>Loading risk analysis...</div>;
  }

  if (error) {
    return (
      <div style={{ ...cardStyle, color: "#f87171" }}>
        {error}
        <button onClick={fetchRiskAnalysis} style={{ marginLeft: "12px" }}>
          Retry
        </button>
      </div>
    );
  }

  if (!data) return null;

  return (
    <section
      style={{
        background: "#0f172a",
        padding: "22px",
        borderRadius: "16px",
        marginTop: "25px",
        color: "white"
      }}
    >
      <h2>Risk Analysis Dashboard</h2>
      <p style={{ color: "#94a3b8" }}>
        Baseline risk analysis across all banking assets
      </p>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "14px",
          marginTop: "20px"
        }}
      >
        <div style={cardStyle}>
          <p>Total Assets</p>
          <h2>{data.totalAssets}</h2>
        </div>

        <div style={cardStyle}>
          <p>Average Initial Risk</p>
          <h2>{data.summary.averageInitialRisk}/100</h2>
        </div>

        <div style={cardStyle}>
          <p>Average Remaining Risk</p>
          <h2>{data.summary.averageRemainingRisk}/100</h2>
        </div>

        <div style={cardStyle}>
          <p>Average Risk Reduction</p>
          <h2>{data.summary.totalRiskReduction} points</h2>
        </div>
      </div>

      <h3 style={{ marginTop: "25px" }}>Risk Level Summary</h3>

      <div style={{ display: "flex", gap: "15px", flexWrap: "wrap" }}>
        <div style={cardStyle}>
          <p>Critical Assets</p>
          <h2 style={{ color: "#f87171" }}>
            {data.summary.criticalAssets}
          </h2>
        </div>

        <div style={cardStyle}>
          <p>Medium Risk Assets</p>
          <h2 style={{ color: "#fbbf24" }}>
            {data.summary.mediumAssets}
          </h2>
        </div>

        <div style={cardStyle}>
          <p>Low Risk Assets</p>
          <h2 style={{ color: "#4ade80" }}>
            {data.summary.lowAssets}
          </h2>
        </div>
      </div>

      <h3 style={{ marginTop: "28px" }}>Individual Asset Risk</h3>

      <div style={{ overflowX: "auto" }}>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            minWidth: "750px"
          }}
        >
          <thead>
            <tr style={{ background: "#334155", textAlign: "left" }}>
              {[
                "Asset",
                "Initial Risk",
                "Protection",
                "Remaining Risk",
                "Reduction",
                "Risk Level"
              ].map((heading) => (
                <th key={heading} style={{ padding: "12px" }}>
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {data.assets.map((asset) => (
              <tr
                key={asset.assetId}
                style={{ borderBottom: "1px solid #334155" }}
              >
                <td style={{ padding: "12px" }}>{asset.assetName}</td>
                <td style={{ padding: "12px" }}>
                  {asset.initialRiskScore}/100
                </td>
                <td style={{ padding: "12px" }}>
                  {asset.appliedProtection}%
                </td>
                <td style={{ padding: "12px" }}>
                  {asset.riskAfterDefense}/100
                </td>
                <td style={{ padding: "12px" }}>
                  {asset.riskReduction} points
                </td>
                <td style={{ padding: "12px" }}>
                  <span
                    style={{
                      color: getRiskColor(asset.riskLevel),
                      fontWeight: "bold"
                    }}
                  >
                    {asset.riskLevel}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button
        onClick={fetchRiskAnalysis}
        style={{
          marginTop: "20px",
          padding: "10px 18px",
          border: "none",
          borderRadius: "8px",
          background: "#2563eb",
          color: "white",
          cursor: "pointer"
        }}
      >
        Refresh Risk Analysis
      </button>

      <p style={{ color: "#94a3b8", fontSize: "12px", marginTop: "15px" }}>
        Note: These scores are illustrative calculations, not real-time
        security measurements.
      </p>
    </section>
  );
}

export default RiskAnalysisPanel;
