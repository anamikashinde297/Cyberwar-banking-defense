
const pool = require("./db");

async function testDatabase() {
    try {
        const result = await pool.query("SELECT COUNT(*) FROM assets");
        console.log("Database connection successful!");
        console.log("Total banking assets:", result.rows[0].count);
    } catch (error) {
        console.error("Database test failed:", error.message);
    } finally {
        await pool.end();
    }
}

testDatabase();
