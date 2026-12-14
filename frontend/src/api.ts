import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:5000"
});

export const getAssets = () =>
    API.get("/api/assets");

export const getAttacks = () =>
    API.get("/api/attacks");

export const runSimulation = (
    assetId: number,
    attackType: string
) =>
    API.post("/api/simulation/run", {
        assetId,
        attackType
    });