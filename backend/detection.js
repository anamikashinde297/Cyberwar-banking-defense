
const express = require("express");
const router = express.Router();

const pool = require("./db");

const assetsRouter = require("./assets");
const assets = assetsRouter.assets;

const detections = [];

// Load saved detection alerts from PostgreSQL
async function loadDetections() {
    const result = await pool.query(`
        SELECT *
        FROM public.detection_alerts
        ORDER BY id ASC
    `);

    const databaseDetections = result.rows.map(row => ({
        id: row.id,
        assetId: row.asset_id,
        assetName: row.asset_name,
        attackType: row.attack_type,
        riskScore: row.risk_score,
        severity: row.severity,
        status: row.status,
        message: row.message,
        timestamp: row.created_at
    }));

    detections.splice(0, detections.length, ...databaseDetections);

    return detections;
}

// Shared function to create and save a detection alert
async function recordDetection(asset, attackType, riskScore) {
    let severity = "Low";

    if (riskScore >= 70) {
        severity = "Critical";
    } else if (riskScore >= 55) {
        severity = "High";
    } else if (riskScore >= 35) {
        severity = "Medium";
    }

    const message = `${attackType} detected on ${asset.name}`;

    const result = await pool.query(
        `INSERT INTO public.detection_alerts
        (asset_id, asset_name, attack_type, risk_score, severity, status, message)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *`,
        [
            asset.id,
            asset.name,
            attackType,
            riskScore,
            severity,
            "Detected",
            message
        ]
    );

    const row = result.rows[0];

    const detection = {
        id: row.id,
        assetId: row.asset_id,
        assetName: row.asset_name,
        attackType: row.attack_type,
        riskScore: row.risk_score,
        severity: row.severity,
        status: row.status,
        message: row.message,
        timestamp: row.created_at
    };

    detections.push(detection);

    return detection;
}

// Manually create a detection alert
router.post("/detect", async (req, res) => {
    try {
        await assetsRouter.loadAssets();

        const { assetId, attackType, riskScore } = req.body;

        const asset = assets.find(
            item => item.id === Number(assetId)
        );

        if (!asset) {
            return res.status(404).json({
                success: false,
                message: "Banking asset not found"
            });
        }

        if (typeof attackType !== "string" || !attackType.trim()) {
            return res.status(400).json({
                success: false,
                message: "Valid attack type is required"
            });
        }

        const score = Number(riskScore);

        if (!Number.isFinite(score) || score < 0 || score > 100) {
            return res.status(400).json({
                success: false,
                message: "Risk score must be between 0 and 100"
            });
        }

        await loadDetections();

        const detection = await recordDetection(
            asset,
            attackType.trim(),
            score
        );

        res.status(201).json({
            success: true,
            message: "Security threat detected successfully",
            detection
        });

    } catch (error) {
        console.error("Detection creation error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to create detection alert",
            error: error.message
        });
    }
});

// Get all detections
router.get("/", async (req, res) => {
    try {
        await loadDetections();

        res.json({
            success: true,
            totalDetections: detections.length,
            detections
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch detection alerts",
            error: error.message
        });
    }
});

// Get one detection
router.get("/:id", async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT * FROM public.detection_alerts WHERE id = $1`,
            [Number(req.params.id)]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Detection not found"
            });
        }

        const row = result.rows[0];

        res.json({
            id: row.id,
            assetId: row.asset_id,
            assetName: row.asset_name,
            attackType: row.attack_type,
            riskScore: row.risk_score,
            severity: row.severity,
            status: row.status,
            message: row.message,
            timestamp: row.created_at
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch detection",
            error: error.message
        });
    }
});

// Update detection status
router.patch("/:id/status", async (req, res) => {
    try {
        const allowedStatuses = [
            "Detected",
            "Investigating",
            "Resolved"
        ];

        const { status } = req.body;

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid detection status"
            });
        }

        const result = await pool.query(
            `UPDATE public.detection_alerts
             SET status = $1
             WHERE id = $2
             RETURNING *`,
            [status, Number(req.params.id)]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Detection not found"
            });
        }

        const row = result.rows[0];

        const detection = {
            id: row.id,
            assetId: row.asset_id,
            assetName: row.asset_name,
            attackType: row.attack_type,
            riskScore: row.risk_score,
            severity: row.severity,
            status: row.status,
            message: row.message,
            timestamp: row.created_at
        };

        await loadDetections();

        res.json({
            success: true,
            message: "Detection status updated",
            detection
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update detection status",
            error: error.message
        });
    }
});

// Make functions available to other modules
router.recordDetection = recordDetection;
router.loadDetections = loadDetections;
router.detections = detections;

module.exports = router;
