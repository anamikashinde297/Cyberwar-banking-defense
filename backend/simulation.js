
const express = require("express");
const router = express.Router();

const assetsRouter = require("./assets");
const assets = assetsRouter.assets;

const detectionRouter = require("./detection");
const defensesRouter = require("./defenses");
const appliedDefenses = defensesRouter.appliedDefenses;

// Attack risk multipliers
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

// Run cyberattack simulation
router.post("/run",async (req, res) => {
    try {
        const { assetId, attackType } = req.body;

        const asset = assets.find(
            item => item.id === Number(assetId)
        );

        if (!asset) {
            return res.status(404).json({
                success: false,
                message: "Banking asset not found"
            });
        }

        if (!Object.prototype.hasOwnProperty.call(attackFactors, attackType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid attack type"
            });
        }

        // Calculate initial risk before defenses
        const baseRisk =
            (asset.criticality * 0.4) +
            (asset.exposure * 0.35) +
            ((100 - asset.securityLevel) * 0.25);

        const initialRiskScore = Math.min(
            100,
            Math.max(
                0,
                Math.round(baseRisk * attackFactors[attackType])
            )
        );

        // Find defenses applied to this asset
        const assetDefenses = appliedDefenses.filter(
            item => item.assetId === asset.id
        );

        // Add protection values and cap total protection at 80%
        const totalProtection = Math.min(
            80,
            assetDefenses.reduce(
                (sum, item) => sum + item.protection,
                0
            )
        );

        // Calculate risk after applying defenses
        const riskScore = Math.max(
            0,
            Math.round(
                initialRiskScore * (1 - totalProtection / 100)
            )
        );

        // Calculate risk reduction
        const riskReduction = initialRiskScore - riskScore;

        // Determine risk level after defenses
        let riskLevel = "Low";

        if (riskScore >= 70) {
            riskLevel = "Critical";
        } else if (riskScore >= 40) {
            riskLevel = "Medium";
        }

        // Automatically generate detection alert
        const detection = await detectionRouter.recordDetection(
        asset,
        attackType,
        riskScore
     );

        return res.json({
            success: true,
            message: "Cyberattack simulation completed successfully",
            asset: {
                id: asset.id,
                name: asset.name
            },
            attackType,
            initialRiskScore,
            appliedProtection: totalProtection,
            riskScore,
            riskReduction,
            riskLevel,
            appliedDefenses: assetDefenses.map(item => item.defenseName),
            result: "Simulated impact assessment only",
            detection,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error("Simulation error:", error);

        return res.status(500).json({
            success: false,
            message: "An error occurred during simulation."
        });
    }
});

// Simulation API status
router.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Cyberwar Banking Defense Simulation API is running",
        supportedAttackTypes: Object.keys(attackFactors)
    });
});

module.exports = router;
