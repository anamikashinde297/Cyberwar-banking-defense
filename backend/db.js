
const { Pool } = require("pg");

const pool = new Pool({
    user: "postgres",
    host: "localhost",
    database: "cyberwar_banking_defense",
    password: "psql",
    port: 5432,
});

pool.query("SELECT NOW()")
    .then(() => console.log("PostgreSQL Database Connected Successfully!"))
    .catch((err) => console.error("Database Connection Error:", err.message));

module.exports = pool;
