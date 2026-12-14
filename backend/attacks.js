
const express = require("express");
const router = express.Router();

// Available simulated cyberattacks
const attacks = [
    {
        id: 1,
        name: "DDoS Attack",
        type: "DDoS",
        severity: "High",
        description: "Simulates excessive traffic targeting banking services."
    },
    {
        id: 2,
        name: "Ransomware Attack",
        type: "Ransomware",
        severity: "Critical",
        description: "Simulates encryption of banking data by malicious software."
    },
    {
        id: 3,
        name: "Data Breach",
        type: "Data Breach",
        severity: "Critical",
        description: "Simulates unauthorized access to customer information."
    },
    {
        id: 4,
        name: "Insider Threat",
        type: "Insider Threat",
        severity: "High",
        description: "Simulates misuse of authorized employee access."
    },
    {
        id: 5,
        name: "Supply Chain Attack",
        type: "Supply Chain Attack",
        severity: "Critical",
        description: "Simulates compromise through a third-party supplier."
    },
    {
        id: 6,
        name: "Infrastructure Sabotage",
        type: "Infrastructure Sabotage",
        severity: "Critical",
        description: "Simulates disruption of critical banking infrastructure."
    },
    {
        id: 7,
        name: "Advanced Persistent Threat (APT)",
        type: "APT",
        severity: "Critical",
        description: "Simulates a prolonged, targeted intrusion."
    },
    {
        id: 8,
        name: "Zero-Day Exploit",
        type: "Zero-Day Exploit",
        severity: "Critical",
        description: "Simulates exploitation of a previously unknown vulnerability."
    }
];

// Get all available attacks
router.get("/", (req, res) => {
    res.json(attacks);
});

module.exports = router;
