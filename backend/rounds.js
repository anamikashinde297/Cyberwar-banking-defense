
const express = require("express");
const router = express.Router();

const assetsRouter = require("./assets");
const detectionRouter = require("./detection");

const assets = assetsRouter.assets;
const rounds = [];

let nextRoundId = 1;

const attackFactors = {
    "DDoS": 0.8,
    "Ransomware": 1.0,
    "Data Breach": 0.9,
    "Insider Threat": 0.85,
    "Supply Chain Attack": 0.95,
    "Infrastructure Sabotage": 1.0,
    "APT": 0.95,
    "Zero-Day Exploit": 1.0
};

// Run multiple simulations in one round
router.post("/run", (req, res) => {
    try {
        const { roundName, simulations } = req.body;

        if (!Array.isArray(simulations) || simulations.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide at least one simulation."
            });
        }

        if (simulations.length > 20) {
            return res.status(400).json({
                success: false,
                message: "Maximum 20 simulations allowed per round."
            });
        }

        const results = [];

        for (const simulation of simulations) {
            const asset = assets.find(
                item => item.id === Number(simulation.assetId)
            );

            const attackType = simulation.attackType;

            if (!asset) {
                return res.status(404).json({
                    success: false,
                    message: `Asset ${simulation.assetId} not found.`
                });
            }

            if (!Object.prototype.hasOwnProperty.call(
                attackFactors, attackType
            )) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid attack type: ${attackType}`
                });
            }

            const baseRisk =
                (asset.criticality * 0.4) +
                (asset.exposure * 0.35) +
                ((100 - asset.securityLevel) * 0.25);

            const riskScore = Math.min(
                100,
                Math.max(
                    0,
                    Math.round(baseRisk * attackFactors[attackType])
                )
            );

            let riskLevel = "Low";

            if (riskScore >= 70) riskLevel = "Critical";
            else if (riskScore >= 40) riskLevel = "Medium";

            const detection = detectionRouter.recordDetection(
                asset,
                attackType,
                riskScore
            );

            results.push({
                assetId: asset.id,
                assetName: asset.name,
                attackType,
                riskScore,
                riskLevel,
                detectionId: detection.id
            });
        }

        const averageRisk = Math.round(
            results.reduce((total, item) => total + item.riskScore, 0) /
            results.length
        );

        const highestRisk = results.reduce((highest, item) =>
            item.riskScore > highest.riskScore ? item : highest
        );

        const round = {
            id: nextRoundId++,
            roundName: roundName || `Round ${nextRoundId - 1}`,
            totalAttacks: results.length,
            averageRisk,
            highestRisk,
            results,
            createdAt: new Date().toISOString()
        };

        rounds.push(round);

        res.status(201).json({
            success: true,
            message: "Simulation round completed successfully.",
            round
        });

    } catch (error) {
        console.error("Round simulation error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to complete simulation round."
        });
    }
});

// Get all simulation rounds
router.get("/", (req, res) => {
    res.json({
        success: true,
        totalRounds: rounds.length,
        rounds
    });
});

router.rounds = rounds;

module.exports = router;
