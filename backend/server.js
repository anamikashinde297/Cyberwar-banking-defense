
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const assetsRouter = require("./assets");
const attacksRouter = require("./attacks");
const simulationRouter = require("./simulation");
const defensesRouter = require("./defenses");
const detectionRouter = require("./detection");
const responseRouter = require("./response");
const roundsRouter = require("./rounds");
const riskAnalysisRouter = require("./riskAnalysis");

const app = express();

app.use(cors());
app.use(express.json());

// API routes
app.use("/api/assets", assetsRouter);
app.use("/api/attacks", attacksRouter);
app.use("/api/simulation", simulationRouter);
app.use("/api/defenses", defensesRouter);
app.use("/api/detection", detectionRouter);
app.use("/api/response", responseRouter);
app.use("/api/rounds", roundsRouter);
app.use("/api/risk-analysis", riskAnalysisRouter);

app.get("/", (req, res) => {
    res.send("Cyberwar Banking Defense Backend is Running!");
});

// Load database assets before starting the server
const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        await assetsRouter.loadAssets();
        await defensesRouter.loadAppliedDefenses();
        await detectionRouter.loadDetections();
        await responseRouter.loadIncidents();

        console.log("Banking assets loaded from PostgreSQL successfully!");
        console.log("Applied defenses loaded from PostgreSQL successfully!");
        console.log("Detection alerts loaded from PostgreSQL successfully!");
        console.log("Incident records loaded from PostgreSQL successfully!");
        
        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Database loading error:", error.message);
        process.exit(1);
    }
}

startServer();

