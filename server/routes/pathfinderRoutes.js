const express = require('express');
const router = express.Router();
const { db } = require('../models/database');
const pathfinder = require('../utils/pathfinder');

// Get personalized learning paths for a user
router.get('/:userId/paths', async (req, res) => {
    try {
        const userId = req.params.userId;

        // Get gap analysis results with taxonomy data
        const gaps = await new Promise((resolve, reject) => {
            db.all(
                `SELECT ga.*, st.category, st.avg_salary_impact as salary_impact
                 FROM gap_analysis ga
                 LEFT JOIN skills_taxonomy st ON ga.skill_name = st.skill_name
                 WHERE ga.user_id = ? 
                 ORDER BY ga.gap_score DESC, ga.priority_rank ASC
                 LIMIT 10`,
                [userId],
                (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows);
                }
            );
        });

        // Get user's current skills
        const userSkills = await new Promise((resolve, reject) => {
            db.all(
                `SELECT skill_name, proficiency_level FROM user_skills WHERE user_id = ?`,
                [userId],
                (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows);
                }
            );
        });

        // Get all learning paths
        const allPaths = await new Promise((resolve, reject) => {
            db.all(`SELECT * FROM learning_paths`, [], (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });

        // Generate personalized paths
        const personalizedPaths = pathfinder.generatePaths(gaps, userSkills, allPaths);

        res.json({
            paths: personalizedPaths,
            summary: {
                total_paths: personalizedPaths.length,
                estimated_total_weeks: personalizedPaths.reduce((sum, p) => sum + p.total_duration, 0),
                avg_success_probability: personalizedPaths.length > 0
                    ? personalizedPaths.reduce((sum, p) => sum + p.success_probability, 0) / personalizedPaths.length
                    : 0
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get ROI analysis for specific skills
router.post('/roi-analysis', async (req, res) => {
    try {
        const { userId, skillNames } = req.body;

        const roiAnalysis = [];

        for (const skillName of skillNames) {
            // Get skill data
            const skillData = await new Promise((resolve, reject) => {
                db.get(
                    `SELECT * FROM skills_taxonomy WHERE skill_name = ?`,
                    [skillName],
                    (err, row) => {
                        if (err) reject(err);
                        else resolve(row);
                    }
                );
            });

            // Get learning path
            const learningPath = await new Promise((resolve, reject) => {
                db.get(
                    `SELECT * FROM learning_paths WHERE skill_name = ?`,
                    [skillName],
                    (err, row) => {
                        if (err) reject(err);
                        else resolve(row);
                    }
                );
            });

            if (skillData && learningPath) {
                const roi = {
                    skill_name: skillName,
                    investment_weeks: learningPath.estimated_duration_weeks,
                    salary_impact: skillData.avg_salary_impact,
                    roi_multiplier: learningPath.roi_multiplier,
                    expected_return_6months: skillData.avg_salary_impact * learningPath.roi_multiplier * 0.5,
                    expected_return_1year: skillData.avg_salary_impact * learningPath.roi_multiplier,
                    success_rate: learningPath.success_rate,
                    difficulty: skillData.learning_difficulty
                };
                roiAnalysis.push(roi);
            }
        }

        // Sort by ROI
        roiAnalysis.sort((a, b) => b.expected_return_1year - a.expected_return_1year);

        res.json({ roiAnalysis });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get recommended path based on career goals
router.post('/recommend', async (req, res) => {
    try {
        const { userId, targetCategory, timeframe } = req.body;

        // Get user's current skills
        const userSkills = await new Promise((resolve, reject) => {
            db.all(
                `SELECT skill_name, proficiency_level FROM user_skills WHERE user_id = ?`,
                [userId],
                (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows);
                }
            );
        });

        // Get skills in target category
        const targetSkills = await new Promise((resolve, reject) => {
            db.all(
                `SELECT * FROM skills_taxonomy WHERE category = ? ORDER BY market_demand DESC`,
                [targetCategory],
                (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows);
                }
            );
        });

        // Generate recommendation
        const recommendation = pathfinder.recommendPath(userSkills, targetSkills, timeframe);

        res.json({ recommendation });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
