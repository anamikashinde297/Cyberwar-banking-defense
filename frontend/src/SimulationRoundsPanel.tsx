
import React, { useEffect, useState } from "react";

const API_URL = "http://localhost:5000";

const attackTypes = [
  "DDoS",
  "Ransomware",
  "Data Breach",
  "Insider Threat",
  "Supply Chain Attack",
  "Infrastructure Sabotage",
  "APT",
  "Zero-Day Exploit"
];

interface Asset {
  id: number;
  name: string;
}

interface Simulation {
  assetId: number;
  attackType: string;
}

interface RoundResult {
  assetName: string;
  attackType: string;
  riskScore: number;
  riskLevel: string;
}

interface Round {
  id: number;
  roundName: string;
  totalAttacks: number;
  averageRisk: number;
  highestRisk: {
    assetName: string;
    attackType: string;
    riskScore: number;
  };
  results: RoundResult[];
  createdAt: string;
}

function SimulationRoundsPanel() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [rounds, setRounds] = useState<Round[]>([]);
  const [roundName, setRoundName] = useState("");
  const [simulations, setSimulations] = useState<Simulation[]>([
    { assetId: 1, attackType: "DDoS" }
  ]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    try {
      const [assetResponse, roundResponse] = await Promise.all([
        fetch(`${API_URL}/api/assets`),
        fetch(`${API_URL}/api/rounds`)
      ]);

      if (!assetResponse.ok || !roundResponse.ok) {
        throw new Error("Unable to load data.");
      }

      const assetData = await assetResponse.json();
      const roundData = await roundResponse.json();

      setAssets(
        Array.isArray(assetData)
          ? assetData
          : assetData.assets || []
      );

      setRounds(roundData.rounds || []);
    } catch (error) {
      console.error(error);
      setMessage("Could not connect to the backend.");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const addSimulation = () => {
    if (simulations.length >= 20) {
      setMessage("Maximum 20 attacks are allowed per round.");
      return;
    }

    setSimulations([
      ...simulations,
      {
        assetId: assets.length > 0 ? assets[0].id : 1,
        attackType: "DDoS"
      }
    ]);
  };

  const removeSimulation = (index: number) => {
    setSimulations(
      simulations.filter((_, i) => i !== index)
    );
  };

  const updateSimulation = (
    index: number,
    field: keyof Simulation,
    value: string
  ) => {
    setSimulations(previous =>
      previous.map((item, i) =>
        i === index
          ? {
              ...item,
              [field]:
                field === "assetId" ? Number(value) : value
            }
          : item
      )
    );
  };

  const runRound = async () => {
    if (simulations.length === 0) {
      setMessage("Add at least one attack.");
      return;
    }

    if (!assets.length) {
      setMessage("Banking assets are not available.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/rounds/run`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            roundName: roundName.trim() || undefined,
            simulations
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Simulation failed.");
      }

      setMessage("Simulation round completed successfully!");
      setRoundName("");
      await loadData();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Simulation failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const cellStyle: React.CSSProperties = {
    padding: "11px",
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
      <h2>Multiple Simulation Rounds</h2>

      <p>
        Create and compare multiple banking cyberattack scenarios.
      </p>

      {message && (
        <p style={{
          color: message.includes("successfully")
            ? "green"
            : "#dc2626",
          fontWeight: "bold"
        }}>
          {message}
        </p>
      )}

      <label>
        <strong>Round Name</strong>
      </label>

      <input
        value={roundName}
        onChange={e => setRoundName(e.target.value)}
        placeholder="Example: Banking Security Round 3"
        style={{
          display: "block",
          width: "100%",
          boxSizing: "border-box",
          padding: "10px",
          margin: "10px 0 20px",
          border: "1px solid #cbd5e1",
          borderRadius: "6px"
        }}
      />

      <h3>Configure Attacks</h3>

      {simulations.map((simulation, index) => (
        <div
          key={index}
          style={{
            display: "flex",
            gap: "10px",
            flexWrap: "wrap",
            alignItems: "center",
            marginBottom: "12px"
          }}
        >
          <select
            value={simulation.assetId}
            onChange={e =>
              updateSimulation(index, "assetId", e.target.value)
            }
            style={{
              padding: "10px",
              flex: "1 1 180px",
              border: "1px solid #cbd5e1",
              borderRadius: "6px"
            }}
          >
            {assets.map(asset => (
              <option key={asset.id} value={asset.id}>
                {asset.name}
              </option>
            ))}
          </select>

          <select
            value={simulation.attackType}
            onChange={e =>
              updateSimulation(index, "attackType", e.target.value)
            }
            style={{
              padding: "10px",
              flex: "1 1 180px",
              border: "1px solid #cbd5e1",
              borderRadius: "6px"
            }}
          >
            {attackTypes.map(attack => (
              <option key={attack} value={attack}>
                {attack}
              </option>
            ))}
          </select>

          <button
            onClick={() => removeSimulation(index)}
            disabled={simulations.length === 1}
            style={{
              padding: "10px",
              background: "#dc2626",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer"
            }}
          >
            Remove
          </button>
        </div>
      ))}

      <div style={{
        display: "flex",
        gap: "10px",
        flexWrap: "wrap",
        marginTop: "18px"
      }}>
        <button
          onClick={addSimulation}
          style={{
            padding: "10px 15px",
            background: "#475569",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer"
          }}
        >
          + Add Attack
        </button>

        <button
          onClick={runRound}
          disabled={loading || assets.length === 0}
          style={{
            padding: "10px 15px",
            background: "#2563eb",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer"
          }}
        >
          {loading ? "Running..." : "Run Simulation Round"}
        </button>

        <button
          onClick={loadData}
          style={{
            padding: "10px 15px",
            background: "#64748b",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer"
          }}
        >
          Refresh Rounds
        </button>
      </div>

      <h3 style={{ marginTop: "30px" }}>
        Simulation Statistics
      </h3>

      <div style={{
        display: "flex",
        gap: "15px",
        flexWrap: "wrap"
      }}>
        <div style={{
          background: "#eff6ff",
          padding: "18px",
          borderRadius: "8px",
          flex: "1 1 130px"
        }}>
          <h2>{rounds.length}</h2>
          <p>Total Rounds</p>
        </div>

        <div style={{
          background: "#f0fdf4",
          padding: "18px",
          borderRadius: "8px",
          flex: "1 1 130px"
        }}>
          <h2>
            {rounds.reduce(
              (sum, round) => sum + round.totalAttacks,
              0
            )}
          </h2>
          <p>Total Simulated Attacks</p>
        </div>
      </div>

      <h3 style={{ marginTop: "30px" }}>
        Round Results
      </h3>

      {rounds.length === 0 ? (
        <p>No simulation rounds available yet.</p>
      ) : (
        rounds.map(round => (
          <div
            key={round.id}
            style={{
              border: "1px solid #e2e8f0",
              padding: "16px",
              borderRadius: "9px",
              marginBottom: "18px"
            }}
          >
            <h3>{round.roundName}</h3>

            <p><strong>Round ID:</strong> {round.id}</p>
            <p><strong>Total Attacks:</strong> {round.totalAttacks}</p>
            <p><strong>Average Risk:</strong> {round.averageRisk}/100</p>

            <p>
              <strong>Highest Risk:</strong>{" "}
              {round.highestRisk?.attackType} on{" "}
              {round.highestRisk?.assetName}
              {" "}({round.highestRisk?.riskScore}/100)
            </p>

            <div style={{ overflowX: "auto" }}>
              <table style={{
                width: "100%",
                borderCollapse: "collapse"
              }}>
                <thead>
                  <tr>
                    <th style={cellStyle}>Asset</th>
                    <th style={cellStyle}>Attack</th>
                    <th style={cellStyle}>Risk Score</th>
                    <th style={cellStyle}>Risk Level</th>
                  </tr>
                </thead>

                <tbody>
                  {(round.results || []).map((result, index) => (
                    <tr key={index}>
                      <td style={cellStyle}>{result.assetName}</td>
                      <td style={cellStyle}>{result.attackType}</td>
                      <td style={cellStyle}>{result.riskScore}/100</td>
                      <td style={cellStyle}>{result.riskLevel}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))
      )}
    </section>
  );
}

export default SimulationRoundsPanel;
