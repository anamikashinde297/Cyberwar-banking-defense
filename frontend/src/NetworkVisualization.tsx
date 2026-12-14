
import React, { useEffect, useState } from "react";

const API_URL = "http://localhost:5000";

interface Asset {
  id: number;
  name: string;
  criticality: number;
  exposure: number;
  securityLevel: number;
}

const positions = [
  { x: 15, y: 35 },
  { x: 190, y: 35 },
  { x: 365, y: 35 },
  { x: 540, y: 35 },
  { x: 715, y: 35 },
  { x: 15, y: 335 },
  { x: 190, y: 335 },
  { x: 365, y: 335 },
  { x: 540, y: 335 },
  { x: 715, y: 335 }
];

function NetworkVisualization() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAssets = async () => {
      try {
        const response = await fetch(`${API_URL}/api/assets`);

        if (!response.ok) {
          throw new Error("Unable to load banking assets.");
        }

        const data = await response.json();

        setAssets(
          Array.isArray(data) ? data : data.assets || []
        );

        setError("");
      } catch (err) {
        console.error(err);
        setError("Could not load network assets.");
      } finally {
        setLoading(false);
      }
    };

    loadAssets();
  }, []);

  const getAssetColor = (criticality: number) => {
    if (criticality >= 90) return "#dc2626";
    if (criticality >= 80) return "#d97706";
    return "#16a34a";
  };

  return (
    <section style={{
      background: "white",
      padding: "22px",
      borderRadius: "12px",
      marginTop: "25px",
      boxShadow: "0 2px 6px rgba(0,0,0,0.06)"
    }}>
      <h2>Banking Network Visualization</h2>

      <p>
        Illustrative view of banking assets connected to a
        central banking network.
      </p>

      {loading && <p>Loading network...</p>}

      {error && (
        <p style={{ color: "#dc2626" }}>{error}</p>
      )}

      {!loading && !error && assets.length > 0 && (
        <>
          <div style={{
            width: "100%",
            overflowX: "auto"
          }}>
            <svg
              viewBox="0 0 880 455"
              width="100%"
              style={{
                minWidth: "700px",
                background: "#f8fafc",
                borderRadius: "10px"
              }}
            >
              {/* Connection Lines */}
              {assets.slice(0, 10).map((asset, index) => {
                const position = positions[index];

                if (!position) return null;

                const isTop = index < 5;

                return (
                  <line
                    key={asset.id}
                    x1={position.x + 75}
                    y1={isTop ? 93 : 335}
                    x2={450}
                    y2={isTop ? 175 : 245}
                    stroke="#94a3b8"
                    strokeWidth="2"
                  />
                );
              })}

              {/* Central Network */}
              <rect
                x="335"
                y="175"
                width="230"
                height="70"
                rx="12"
                fill="#0f172a"
              />

              <text
                x="450"
                y="204"
                textAnchor="middle"
                fill="white"
                fontSize="16"
                fontWeight="bold"
              >
                Banking Network
              </text>

              <text
                x="450"
                y="226"
                textAnchor="middle"
                fill="#cbd5e1"
                fontSize="11"
              >
                Central Network Hub
              </text>

              {/* Banking Asset Nodes */}
              {assets.slice(0, 10).map((asset, index) => {
                const position = positions[index];

                if (!position) return null;

                const color = getAssetColor(asset.criticality);

                return (
                  <g key={asset.id}>
                    <rect
                      x={position.x}
                      y={position.y}
                      width="150"
                      height="58"
                      rx="8"
                      fill="white"
                      stroke={color}
                      strokeWidth="2"
                    />

                    <text
                      x={position.x + 75}
                      y={position.y + 24}
                      textAnchor="middle"
                      fill="#1e293b"
                      fontSize="10"
                      fontWeight="bold"
                    >
                      {asset.name.length > 23
                        ? asset.name.slice(0, 21) + "..."
                        : asset.name}
                    </text>

                    <text
                      x={position.x + 75}
                      y={position.y + 43}
                      textAnchor="middle"
                      fill={color}
                      fontSize="10"
                    >
                      Criticality: {asset.criticality}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Legend */}
          <h3>Asset Criticality Legend</h3>

          <div style={{
            display: "flex",
            gap: "20px",
            flexWrap: "wrap"
          }}>
            <span style={{ color: "#dc2626" }}>
              ● High (90–100)
            </span>

            <span style={{ color: "#d97706" }}>
              ● Medium (80–89)
            </span>

            <span style={{ color: "#16a34a" }}>
              ● Lower (Below 80)
            </span>
          </div>

          <p>
            Total Connected Assets: <strong>{assets.length}</strong>
          </p>
        </>
      )}
    </section>
  );
}

export default NetworkVisualization;
