
const express = require("express");
const router = express.Router();

const pool = require("./db");
const assetsRouter = require("./assets");
const assets = assetsRouter.assets;

// Available banking defense mechanisms
const defenses = [
    {
        id: 1,
        name: "Firewall",
        type: "Network Security",
        description: "Filters incoming and outgoing network traffic.",
        protection: 20,
        cost: 5000
    },
    {
        id: 2,
        name: "Intrusion Detection System (IDS)",
        type: "Threat Detection",
        description: "Monitors network activity for suspicious behavior.",
        protection: 15,
        cost: 4000
    },
    {
        id: 3,
        name: "Multi-Factor Authentication (MFA)",
        type: "Access Security",
        description: "Adds an extra authentication layer.",
        protection: 15,
        cost: 3000
    },
    {
        id: 4,
        name: "Data Encryption",
        type: "Data Security",
        description: "Protects sensitive banking information.",
        protection: 20,
        cost: 4500
    },
    {
        id: 5,
        name: "Backup and Recovery",
        type: "Recovery",
        description: "Helps restore data after an incident.",
        protection: 15,
        cost: 3500
    },
    {
        id: 6,
        name: "Endpoint Protection",
        type: "Device Security",
        description: "Protects computers and servers from threats.",
        protection: 15,
        cost: 4000
    }
];

// Shared array for compatibility with existing modules
const appliedDefenses = [];

async function loadAppliedDefenses() {
    const result = await pool.query(
        `SELECT id, asset_id, asset_name, defense_id,
                defense_name, protection, cost, applied_at
         FROM public.applied_defenses
         ORDER BY id`
    );

    const databaseApplications = result.rows.map(item => ({
        id: item.id,
        assetId: item.asset_id,
        assetName: item.asset_name,
        defenseId: item.defense_id,
        defenseName: item.defense_name,
        protection: item.protection,
        cost: item.cost,
        appliedAt: item.applied_at
    }));

    appliedDefenses.splice(
        0,
        appliedDefenses.length,
        ...databaseApplications
    );
}

// Get all available defenses
router.get("/", (req, res) => {
    res.json(defenses);
});

// Get defenses applied to assets
router.get("/applied", async (req, res) => {
    try {
        await loadAppliedDefenses();
        res.json(appliedDefenses);
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch applied defenses",
            error: error.message
        });
    }
});

// Apply a defense to a banking asset
router.post("/apply", async (req, res) => {
    try {
        const { assetId, defenseId } = req.body;

        await assetsRouter.loadAssets();
        await loadAppliedDefenses();

        const asset = assets.find(
            item => item.id === Number(assetId)
        );

        const defense = defenses.find(
            item => item.id === Number(defenseId)
        );

        if (!asset) {
            return res.status(404).json({
                success: false,
                message: "Banking asset not found"
            });
        }

        if (!defense) {
            return res.status(404).json({
                success: false,
                message: "Defense mechanism not found"
            });
        }

        const alreadyApplied = appliedDefenses.some(
            item =>
                item.assetId === asset.id &&
                item.defenseId === defense.id
        );

        if (alreadyApplied) {
            return res.status(400).json({
                success: false,
                message: "This defense is already applied to this asset."
            });
        }

        const result = await pool.query(
            `INSERT INTO public.applied_defenses
             (asset_id, asset_name, defense_id, defense_name,
              protection, cost)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [
                asset.id,
                asset.name,
                defense.id,
                defense.name,
                defense.protection,
                defense.cost
            ]
        );

        const row = result.rows[0];

        const newApplication = {
            id: row.id,
            assetId: row.asset_id,
            assetName: row.asset_name,
            defenseId: row.defense_id,
            defenseName: row.defense_name,
            protection: row.protection,
            cost: row.cost,
            appliedAt: row.applied_at
        };

        appliedDefenses.push(newApplication);

        res.status(201).json({
            success: true,
            message: "Defense applied successfully",
            application: newApplication
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to apply defense",
            error: error.message
        });
    }
});

// Get defense cost and protection summary
router.get("/cost-summary", async (req, res) => {
    try {
        await loadAppliedDefenses();

        const totalApplications = appliedDefenses.length;

        const totalInvestment = appliedDefenses.reduce(
            (sum, item) => sum + item.cost,
            0
        );

        const totalProtection = appliedDefenses.reduce(
            (sum, item) => sum + item.protection,
            0
        );

        const averageProtection =
            totalApplications > 0
                ? Number((totalProtection / totalApplications).toFixed(2))
                : 0;

        const defenseBreakdown = defenses.map(defense => {
            const applications = appliedDefenses.filter(
                item => item.defenseId === defense.id
            );

            return {
                defenseName: defense.name,
                timesApplied: applications.length,
                totalCost: applications.reduce(
                    (sum, item) => sum + item.cost,
                    0
                )
            };
        });

        res.json({
            success: true,
            totalApplications,
            totalInvestment,
            averageProtection,
            defenseBreakdown
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to generate cost summary",
            error: error.message
        });
    }
});

router.defenses = defenses;
router.appliedDefenses = appliedDefenses;
router.loadAppliedDefenses = loadAppliedDefenses;

module.exports = router;
