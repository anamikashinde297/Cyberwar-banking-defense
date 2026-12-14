
const express = require("express");
const router = express.Router();

const pool = require("./db");
const detectionRouter = require("./detection");
const alerts = detectionRouter.detections;

const incidents = [];

// Load incidents and their history from PostgreSQL
async function loadIncidents() {
    const incidentResult = await pool.query(`
        SELECT *
        FROM public.incidents
        ORDER BY id
    `);

    const historyResult = await pool.query(`
        SELECT *
        FROM public.incident_history
        ORDER BY id
    `);

    const loadedIncidents = incidentResult.rows.map(row => {
        const history = historyResult.rows
            .filter(item => item.incident_id === row.id)
            .map(item => ({
                action: item.action,
                description: item.description,
                timestamp: item.timestamp
            }));

        return {
            id: row.id,
            detectionId: row.detection_id,
            assetId: row.asset_id,
            assetName: row.asset_name,
            attackType: row.attack_type,
            severity: row.severity,
            status: row.status,
            responseAction: row.response_action,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
            history
        };
    });

    incidents.splice(0, incidents.length, ...loadedIncidents);

    return incidents;
}

// Create incident
router.post("/create", async (req, res) => {
    const client = await pool.connect();

    try {
        const { detectionId } = req.body;

        if (!detectionId) {
            return res.status(400).json({
                success: false,
                message: "Detection ID is required"
            });
        }

        await detectionRouter.loadDetections();

        const alert = alerts.find(
            item => item.id === Number(detectionId)
        );

        if (!alert) {
            return res.status(404).json({
                success: false,
                message: "Detection alert not found"
            });
        }

        const existing = await pool.query(
            `SELECT * FROM public.incidents WHERE detection_id = $1`,
            [alert.id]
        );

        if (existing.rows.length > 0) {
            await loadIncidents();

            const existingIncident = incidents.find(
                item => item.detectionId === alert.id
            );

            return res.status(409).json({
                success: false,
                message: "Incident already exists",
                incident: existingIncident
            });
        }

        await client.query("BEGIN");

        const result = await client.query(
            `INSERT INTO public.incidents
            (detection_id, asset_id, asset_name, attack_type, severity)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [
                alert.id,
                alert.assetId,
                alert.assetName,
                alert.attackType,
                alert.severity
            ]
        );

        const row = result.rows[0];

        await client.query(
            `INSERT INTO public.incident_history
            (incident_id, action, description)
            VALUES ($1, $2, $3)`,
            [
                row.id,
                "Incident Created",
                "Incident created from a detected cyberattack."
            ]
        );

        await client.query("COMMIT");

        await loadIncidents();

        const incident = incidents.find(
            item => item.id === row.id
        );

        res.status(201).json({
            success: true,
            message: "Incident created successfully",
            incident
        });

    } catch (error) {
        await client.query("ROLLBACK");

        res.status(500).json({
            success: false,
            message: "Failed to create incident",
            error: error.message
        });

    } finally {
        client.release();
    }
});

// Get all incidents
router.get("/", async (req, res) => {
    try {
        await loadIncidents();

        res.json({
            success: true,
            totalIncidents: incidents.length,
            incidents
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch incidents",
            error: error.message
        });
    }
});

// Get complete incident history
router.get("/history", async (req, res) => {
    try {
        await loadIncidents();

        res.json({
            success: true,
            totalIncidents: incidents.length,
            history: incidents.map(incident => ({
                incidentId: incident.id,
                assetName: incident.assetName,
                attackType: incident.attackType,
                status: incident.status,
                events: incident.history
            }))
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch incident history",
            error: error.message
        });
    }
});

// Get timeline for one incident
router.get("/:id/history", async (req, res) => {
    try {
        await loadIncidents();

        const incident = incidents.find(
            item => item.id === Number(req.params.id)
        );

        if (!incident) {
            return res.status(404).json({
                success: false,
                message: "Incident not found"
            });
        }

        res.json({
            success: true,
            incidentId: incident.id,
            assetName: incident.assetName,
            history: incident.history
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch incident timeline",
            error: error.message
        });
    }
});

// Update incident response
router.patch("/:id/action", async (req, res) => {
    const client = await pool.connect();

    try {
        const { action } = req.body;

        const allowedActions = [
            "Investigating",
            "Asset Isolated",
            "Attack Blocked",
            "Asset Restored",
            "Resolved"
        ];

        if (!allowedActions.includes(action)) {
            return res.status(400).json({
                success: false,
                message: "Invalid response action"
            });
        }

        const incidentId = Number(req.params.id);

        await client.query("BEGIN");

        const result = await client.query(
            `UPDATE public.incidents
             SET response_action = $1,
                 status = $2,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $3
             RETURNING *`,
            [
                action,
                action === "Resolved" ? "Resolved" : "In Progress",
                incidentId
            ]
        );

        if (result.rows.length === 0) {
            await client.query("ROLLBACK");

            return res.status(404).json({
                success: false,
                message: "Incident not found"
            });
        }

        await client.query(
            `INSERT INTO public.incident_history
            (incident_id, action, description)
            VALUES ($1, $2, $3)`,
            [
                incidentId,
                action,
                `Incident response action updated to ${action}.`
            ]
        );

        await client.query("COMMIT");

        await loadIncidents();

        const incident = incidents.find(
            item => item.id === incidentId
        );

        res.json({
            success: true,
            message: "Incident response updated successfully",
            incident
        });

    } catch (error) {
        await client.query("ROLLBACK");

        res.status(500).json({
            success: false,
            message: "Failed to update incident response",
            error: error.message
        });

    } finally {
        client.release();
    }
});

router.incidents = incidents;
router.loadIncidents = loadIncidents;

module.exports = router;
