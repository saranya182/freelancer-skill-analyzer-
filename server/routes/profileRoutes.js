const express = require('express');
const router = express.Router();
const { db } = require('../models/database');

// Create new user profile
router.post('/', (req, res) => {
    const { name, email, experience_level, platform, hourly_rate } = req.body;

    const sql = `INSERT INTO user_profiles (name, email, experience_level, platform, hourly_rate) VALUES (?, ?, ?, ?, ?)`;

    db.run(sql, [name, email, experience_level, platform || 'Upwork', hourly_rate || 25], function (err) {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        res.json({
            message: 'Profile created successfully',
            profile: { id: this.lastID, name, email, experience_level, platform, hourly_rate }
        });
    });
});

// Get user profile by ID
router.get('/:id', (req, res) => {
    const sql = `SELECT * FROM user_profiles WHERE id = ?`;

    db.get(sql, [req.params.id], (err, row) => {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        if (!row) {
            return res.status(404).json({ error: 'Profile not found' });
        }
        res.json({ profile: row });
    });
});

// Get all profiles
router.get('/', (req, res) => {
    const sql = `SELECT * FROM user_profiles ORDER BY created_at DESC`;

    db.all(sql, [], (err, rows) => {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        res.json({ profiles: rows });
    });
});

// Update user profile
router.put('/:id', (req, res) => {
    const { name, email, experience_level, platform, hourly_rate } = req.body;
    const userId = req.params.id;

    const sql = `UPDATE user_profiles 
                 SET name = ?, email = ?, experience_level = ?, platform = ?, hourly_rate = ?
                 WHERE id = ?`;

    db.run(sql, [name, email, experience_level, platform, hourly_rate, userId], function (err) {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Profile not found' });
        }
        res.json({
            message: 'Profile updated successfully',
            profile: { id: userId, name, email, experience_level, platform, hourly_rate }
        });
    });
});

// Add skill to user profile
router.post('/:id/skills', (req, res) => {
    const { skill_name, proficiency_level, years_experience, last_used } = req.body;
    const user_id = req.params.id;

    const sql = `INSERT INTO user_skills (user_id, skill_name, proficiency_level, years_experience, last_used) 
               VALUES (?, ?, ?, ?, ?)`;

    db.run(sql, [user_id, skill_name, proficiency_level, years_experience, last_used], function (err) {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        res.json({
            message: 'Skill added successfully',
            skill: { id: this.lastID, user_id, skill_name, proficiency_level }
        });
    });
});

// Get user skills
router.get('/:id/skills', (req, res) => {
    const sql = `SELECT * FROM user_skills WHERE user_id = ? ORDER BY proficiency_level DESC`;

    db.all(sql, [req.params.id], (err, rows) => {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        res.json({ skills: rows });
    });
});

// Add project to user profile
router.post('/:id/projects', (req, res) => {
    const { project_title, category, platform, earnings, duration_days, client_rating, completion_date } = req.body;
    const user_id = req.params.id;

    const sql = `INSERT INTO user_projects (user_id, project_title, category, platform, earnings, duration_days, client_rating, completion_date) 
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

    db.run(sql, [user_id, project_title, category, platform, earnings, duration_days, client_rating, completion_date], function (err) {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        res.json({
            message: 'Project added successfully',
            project: { id: this.lastID, user_id, project_title, category }
        });
    });
});

// Get user projects
router.get('/:id/projects', (req, res) => {
    const sql = `SELECT * FROM user_projects WHERE user_id = ? ORDER BY completion_date DESC`;

    db.all(sql, [req.params.id], (err, rows) => {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        res.json({ projects: rows });
    });
});

// Delete user profile (and cascade delete skills and projects)
router.delete('/:id', (req, res) => {
    const userId = req.params.id;

    // Delete associated skills
    db.run(`DELETE FROM user_skills WHERE user_id = ?`, [userId], (err) => {
        if (err) {
            return res.status(400).json({ error: err.message });
        }

        // Delete associated projects
        db.run(`DELETE FROM user_projects WHERE user_id = ?`, [userId], (err) => {
            if (err) {
                return res.status(400).json({ error: err.message });
            }

            // Delete gap analysis
            db.run(`DELETE FROM gap_analysis WHERE user_id = ?`, [userId], (err) => {
                if (err) {
                    return res.status(400).json({ error: err.message });
                }

                // Delete profile
                db.run(`DELETE FROM user_profiles WHERE id = ?`, [userId], function (err) {
                    if (err) {
                        return res.status(400).json({ error: err.message });
                    }
                    if (this.changes === 0) {
                        return res.status(404).json({ error: 'Profile not found' });
                    }
                    res.json({ message: 'Profile and all associated data deleted successfully' });
                });
            });
        });
    });
});

// Delete a specific skill
router.delete('/:userId/skills/:skillId', (req, res) => {
    const { userId, skillId } = req.params;

    const sql = `DELETE FROM user_skills WHERE id = ? AND user_id = ?`;

    db.run(sql, [skillId, userId], function (err) {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Skill not found' });
        }
        res.json({ message: 'Skill deleted successfully' });
    });
});

// Delete a specific project
router.delete('/:userId/projects/:projectId', (req, res) => {
    const { userId, projectId } = req.params;

    const sql = `DELETE FROM user_projects WHERE id = ? AND user_id = ?`;

    db.run(sql, [projectId, userId], function (err) {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Project not found' });
        }
        res.json({ message: 'Project deleted successfully' });
    });
});

// Update a specific skill
router.put('/:userId/skills/:skillId', (req, res) => {
    const { userId, skillId } = req.params;
    const { skill_name, proficiency_level, years_experience, last_used } = req.body;

    const sql = `UPDATE user_skills 
                 SET skill_name = ?, proficiency_level = ?, years_experience = ?, last_used = ?
                 WHERE id = ? AND user_id = ?`;

    db.run(sql, [skill_name, proficiency_level, years_experience, last_used, skillId, userId], function (err) {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Skill not found' });
        }
        res.json({
            message: 'Skill updated successfully',
            skill: { id: skillId, skill_name, proficiency_level, years_experience, last_used }
        });
    });
});

// Update a specific project
router.put('/:userId/projects/:projectId', (req, res) => {
    const { userId, projectId } = req.params;
    const { project_title, category, platform, earnings, duration_days, client_rating, completion_date } = req.body;

    const sql = `UPDATE user_projects 
                 SET project_title = ?, category = ?, platform = ?, earnings = ?, 
                     duration_days = ?, client_rating = ?, completion_date = ?
                 WHERE id = ? AND user_id = ?`;

    db.run(sql, [project_title, category, platform, earnings, duration_days, client_rating, completion_date, projectId, userId], function (err) {
        if (err) {
            return res.status(400).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Project not found' });
        }
        res.json({
            message: 'Project updated successfully',
            project: { id: projectId, project_title, category, platform, earnings }
        });
    });
});

module.exports = router;

