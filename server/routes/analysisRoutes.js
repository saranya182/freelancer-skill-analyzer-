const express = require('express');
const router = express.Router();
const { db } = require('../models/database');
const gapAnalyzer = require('../utils/gapAnalyzer');

// Perform gap analysis for a user
router.get('/:userId/gap-analysis', async (req, res) => {
    try {
        const userId = req.params.userId;

        // Get user skills
        const userSkills = await new Promise((resolve, reject) => {
            db.all(`SELECT * FROM user_skills WHERE user_id = ?`, [userId], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });

        // Get market data
        const marketData = await new Promise((resolve, reject) => {
            db.all(`SELECT * FROM market_data`, [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });

        // Get skills taxonomy
        const skillsTaxonomy = await new Promise((resolve, reject) => {
            db.all(`SELECT * FROM skills_taxonomy`, [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });

        // Perform gap analysis
        const gapAnalysis = gapAnalyzer.analyzeGaps(userSkills, marketData, skillsTaxonomy);

        // Delete old analysis results for this user
        await new Promise((resolve, reject) => {
            db.run(`DELETE FROM gap_analysis WHERE user_id = ?`, [userId], (err) => {
                if (err) reject(err);
                else resolve();
            });
        });

        // Store results with all necessary fields
        for (const gap of gapAnalysis.gaps) {
            await new Promise((resolve, reject) => {
                db.run(
                    `INSERT INTO gap_analysis (user_id, skill_name, current_level, market_demand, gap_score, priority_rank) 
                     VALUES (?, ?, ?, ?, ?, ?)`,
                    [userId, gap.skill_name, gap.current_level, gap.market_demand, gap.gap_score, gap.priority_rank],
                    (err) => {
                        if (err) reject(err);
                        else resolve();
                    }
                );
            });
        }

        res.json({
            analysis: gapAnalysis,
            summary: {
                total_gaps: gapAnalysis.gaps.length,
                critical_gaps: gapAnalysis.gaps.filter(g => g.gap_score > 0.7).length,
                avg_gap_score: gapAnalysis.avg_gap_score
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get skill radar data for visualization
router.get('/:userId/skill-radar', async (req, res) => {
    try {
        const userId = req.params.userId;

        const userSkills = await new Promise((resolve, reject) => {
            db.all(
                `SELECT us.skill_name, us.proficiency_level, st.market_demand, st.category
         FROM user_skills us
         LEFT JOIN skills_taxonomy st ON us.skill_name = st.skill_name
         WHERE us.user_id = ?
         ORDER BY us.proficiency_level DESC
         LIMIT 10`,
                [userId],
                (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows);
                }
            );
        });

        const radarData = {
            labels: userSkills.map(s => s.skill_name),
            datasets: [
                {
                    label: 'Your Proficiency',
                    data: userSkills.map(s => s.proficiency_level),
                    backgroundColor: 'rgba(54, 162, 235, 0.2)',
                    borderColor: 'rgba(54, 162, 235, 1)',
                    borderWidth: 2
                },
                {
                    label: 'Market Demand',
                    data: userSkills.map(s => s.market_demand || 3),
                    backgroundColor: 'rgba(255, 99, 132, 0.2)',
                    borderColor: 'rgba(255, 99, 132, 1)',
                    borderWidth: 2
                }
            ]
        };

        res.json({ radarData });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get comprehensive skill analysis
router.get('/:userId/comprehensive', async (req, res) => {
    try {
        const userId = req.params.userId;

        // Get user profile
        const profile = await new Promise((resolve, reject) => {
            db.get(`SELECT * FROM user_profiles WHERE id = ?`, [userId], (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });

        // Get skills with market comparison
        const skillsAnalysis = await new Promise((resolve, reject) => {
            db.all(
                `SELECT 
          us.skill_name,
          us.proficiency_level,
          us.years_experience,
          st.market_demand,
          st.avg_salary_impact,
          st.category,
          (st.market_demand - us.proficiency_level) as gap
         FROM user_skills us
         LEFT JOIN skills_taxonomy st ON us.skill_name = st.skill_name
         WHERE us.user_id = ?
         ORDER BY ABS(st.market_demand - us.proficiency_level) DESC`,
                [userId],
                (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows);
                }
            );
        });

        // Get project statistics
        const projectStats = await new Promise((resolve, reject) => {
            db.get(
                `SELECT 
          COUNT(*) as total_projects,
          AVG(earnings) as avg_earnings,
          AVG(client_rating) as avg_rating,
          SUM(earnings) as total_earnings
         FROM user_projects
         WHERE user_id = ?`,
                [userId],
                (err, row) => {
                    if (err) reject(err);
                    else resolve(row);
                }
            );
        });

        res.json({
            profile,
            skills: skillsAnalysis,
            projectStats,
            insights: {
                top_skills: skillsAnalysis.slice(0, 5),
                biggest_gaps: skillsAnalysis.filter(s => s.gap > 2).slice(0, 5),
                strengths: skillsAnalysis.filter(s => s.proficiency_level >= 4)
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
