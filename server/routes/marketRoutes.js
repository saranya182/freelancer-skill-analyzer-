const express = require('express');
const router = express.Router();
const { db } = require('../models/database');

// Get market trends by category
router.get('/trends', (req, res) => {
    const sql = `
    SELECT 
      job_category,
      AVG(avg_earnings) as avg_earnings,
      AVG(avg_hourly_rate) as avg_hourly_rate,
      AVG(demand_score) as demand_score,
      trend_direction,
      COUNT(*) as data_points
    FROM market_data
    GROUP BY job_category
    ORDER BY demand_score DESC
  `;

    db.all(sql, [], (err, rows) => {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        res.json({ trends: rows });
    });
});

// Get demand by skill
router.get('/skills/demand', (req, res) => {
    const sql = `
    SELECT 
      skill_name,
      category,
      market_demand,
      avg_salary_impact,
      learning_difficulty
    FROM skills_taxonomy
    ORDER BY market_demand DESC
  `;

    db.all(sql, [], (err, rows) => {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        res.json({ skills: rows });
    });
});

// Get platform comparison
router.get('/platforms', (req, res) => {
    const sql = `
    SELECT 
      platform,
      AVG(avg_earnings) as avg_earnings,
      AVG(avg_success_rate) as avg_success_rate,
      COUNT(DISTINCT job_category) as categories_count
    FROM market_data
    GROUP BY platform
    ORDER BY avg_earnings DESC
  `;

    db.all(sql, [], (err, rows) => {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        res.json({ platforms: rows });
    });
});

module.exports = router;
