
const express = require("express");
const router = express.Router();
const pool = require("./db");

// Shared asset array for compatibility with existing modules
let assets = [];

// Load assets from PostgreSQL
async function loadAssets() {
    const result = await pool.query(
        `SELECT id, name, criticality, exposure, security_level
         FROM public.assets
         ORDER BY id`
    );

    const databaseAssets = result.rows.map(asset => ({
        id: asset.id,
        name: asset.name,
        criticality: asset.criticality,
        exposure: asset.exposure,
        securityLevel: asset.security_level
    }));

    assets.splice(0, assets.length, ...databaseAssets);
}

// GET all assets
router.get("/", async (req, res) => {
    try {
        await loadAssets();
        res.json(assets);
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch assets",
            error: error.message
        });
    }
});

// POST a new asset
router.post("/", async (req, res) => {
    try {
        const { name, criticality, exposure, securityLevel } = req.body;

        if (!name || criticality == null || exposure == null || securityLevel == null) {
            return res.status(400).json({
                success: false,
                message: "All asset fields are required"
            });
        }

        const result = await pool.query(
            `INSERT INTO public.assets
             (name, criticality, exposure, security_level)
             VALUES ($1, $2, $3, $4)
             RETURNING id, name, criticality, exposure, security_level`,
            [name, criticality, exposure, securityLevel]
        );

        const row = result.rows[0];

        const newAsset = {
            id: row.id,
            name: row.name,
            criticality: row.criticality,
            exposure: row.exposure,
            securityLevel: row.security_level
        };

        assets.push(newAsset);

        res.status(201).json(newAsset);
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to add asset",
            error: error.message
        });
    }
});

// Export shared assets and loader
router.assets = assets;
router.loadAssets = loadAssets;

module.exports = router;
