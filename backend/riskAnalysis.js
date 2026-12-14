
const express = require("express");
const router = express.Router();

const assetsRouter = require("./assets");
const defensesRouter = require("./defenses");

const assets = assetsRouter.assets;
const appliedDefenses = defensesRouter.appliedDefenses;

// Calculate risk for all banking assets
router.get("/", (req, res) => {
    const riskResults = assets.map((asset) => {

        // Calculate initial risk
        const baseRisk =
            (asset.criticality * 0.4) +
            (asset.exposure * 0.35) +
            ((100 - asset.securityLevel) * 0.25);

        const initialRiskScore = Math.min(
            100,
            Math.max(0, Math.round(baseRisk))
        );

        // Find defenses applied to this asset
        const assetDefenses = appliedDefenses.filter(
            (defense) => defense.assetId === asset.id
        );

        // Calculate total protection (maximum 80%)
        const totalProtection = Math.min(
            80,
            assetDefenses.reduce(
                (total, defense) => total + defense.protection,
                0
            )
        );

        // Calculate remaining risk
        const riskAfterDefense = Math.round(
            initialRiskScore * (1 - totalProtection / 100)
        );

        const riskReduction =
            initialRiskScore - riskAfterDefense;

        // Determine risk level
        let riskLevel;

        if (riskAfterDefense >= 70) {
            riskLevel = "Critical";
        } else if (riskAfterDefense >= 40) {
            riskLevel = "Medium";
        } else {
            riskLevel = "Low";
        }

        return {
            assetId: asset.id,
            assetName: asset.name,
            initialRiskScore,
            appliedProtection: totalProtection,
            riskAfterDefense,
            riskReduction,
            riskLevel,
            appliedDefenses: assetDefenses.map(
                (defense) => defense.name
            )
        };
    });

    // Calculate dashboard summary
    const totalAssets = riskResults.length;

    const averageInitialRisk = totalAssets
        ? Math.round(
            riskResults.reduce(
                (sum, item) => sum + item.initialRiskScore,
                0
            ) / totalAssets
        )
        : 0;

    const averageRemainingRisk = totalAssets
        ? Math.round(
            riskResults.reduce(
                (sum, item) => sum + item.riskAfterDefense,
                0
            ) / totalAssets
        )
        : 0;

    const criticalAssets = riskResults.filter(
        (item) => item.riskLevel === "Critical"
    ).length;

    const mediumAssets = riskResults.filter(
        (item) => item.riskLevel === "Medium"
    ).length;

    const lowAssets = riskResults.filter(
        (item) => item.riskLevel === "Low"
    ).length;

    res.json({
        success: true,
        scenario: "Baseline Risk Analysis",
        totalAssets,
        summary: {
            averageInitialRisk,
            averageRemainingRisk,
            totalRiskReduction:
                averageInitialRisk - averageRemainingRisk,
            criticalAssets,
            mediumAssets,
            lowAssets
        },
        assets: riskResults
    });
});

module.exports = router;
