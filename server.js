const express = require("express");
const { Pool } = require("pg");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// Reports folder
const reportsDir = path.join(__dirname, "reports");
if (!fs.existsSync(reportsDir)) fs.mkdirSync(reportsDir);

// PostgreSQL connection via environment variables
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASS,
  port: process.env.DB_PORT
});

// Sensor data POST
app.post("/data", async (req, res) => {
  try {
    const { device_id, oil_temperature, oil_level, vibration, humidity, hydrogen_ppm, methane_ppm } = req.body;
    const result = await pool.query(
      `INSERT INTO sensor_data 
      (device_id, oil_temperature, oil_level, vibration, humidity, hydrogen_ppm, methane_ppm)
      VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [device_id, oil_temperature, oil_level, vibration, humidity, hydrogen_ppm, methane_ppm]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error saving data");
  }
});

// GET latest
app.get("/latest", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM sensor_data ORDER BY created_at DESC LIMIT 1");
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).send("Error fetching latest data");
  }
});

// Start server on dynamic port
const PORT = process.env.PORT || 5500;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));