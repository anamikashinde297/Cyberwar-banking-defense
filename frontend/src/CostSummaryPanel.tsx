
import React, { useEffect, useState } from "react";

const API_URL = "http://localhost:5000";

interface DefenseCost {
  defenseName: string;
  timesApplied: number;
  totalCost: number;
}

interface CostSummary {
  success: boolean;
  totalApplications: number;
  totalInvestment: number;
  averageProtection: number;
  defenseBreakdown: DefenseCost[];
}

function CostSummaryPanel() {
  const [summary, setSummary] = useState<CostSummary | null>(null);
  const [error, setError] = useState("");

  const fetchSummary = async () => {
    try {
      const response = await fetch(
        `${API_URL}/api/defenses/cost-summary`
      );

      if (!response.ok) {
        throw new Error("Unable to load cost summary");
      }

      const data = await response.json();
      setSummary(data);
      setError("");
    } catch {
      setError("Could not load cost summary. Check the backend.");
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  if (error) {
    return <p>{error}</p>;
  }

  if (!summary) {
    return <p>Loading cost summary...</p>;
  }

  return (
    <div className="panel">
      <h2>Defense Cost and Investment Summary</h2>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Investment</h3>
          <p>₹{summary.totalInvestment.toLocaleString("en-IN")}</p>
        </div>

        <div className="stat-card">
          <h3>Defense Applications</h3>
          <p>{summary.totalApplications}</p>
        </div>

        <div className="stat-card">
          <h3>Average Protection</h3>
          <p>{summary.averageProtection}%</p>
        </div>
      </div>

      <h3>Defense Cost Breakdown</h3>

      <table>
        <thead>
          <tr>
            <th>Defense</th>
            <th>Times Applied</th>
            <th>Total Cost</th>
          </tr>
        </thead>

        <tbody>
          {summary.defenseBreakdown.map((item, index) => (
            <tr key={index}>
              <td>{item.defenseName}</td>
              <td>{item.timesApplied}</td>
              <td>₹{item.totalCost.toLocaleString("en-IN")}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <button onClick={fetchSummary}>
        Refresh Cost Summary
      </button>
    </div>
  );
}

export default CostSummaryPanel;
