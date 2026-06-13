const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, '../../data/freelancer_analyzer.db');
const dataDir = path.dirname(dbPath);

// Ensure data directory exists
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database');
  }
});

// Initialize database schema
const initialize = () => {
  db.serialize(() => {
    // User Profiles table
    db.run(`
      CREATE TABLE IF NOT EXISTS user_profiles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE,
        experience_level TEXT,
        platform TEXT DEFAULT 'Upwork',
        hourly_rate REAL DEFAULT 25,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // User Skills table
    db.run(`
      CREATE TABLE IF NOT EXISTS user_skills (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        skill_name TEXT NOT NULL,
        proficiency_level INTEGER CHECK(proficiency_level >= 1 AND proficiency_level <= 5),
        years_experience REAL,
        last_used DATE,
        FOREIGN KEY (user_id) REFERENCES user_profiles(id) ON DELETE CASCADE
      )
    `);

    // User Projects table
    db.run(`
      CREATE TABLE IF NOT EXISTS user_projects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        project_title TEXT NOT NULL,
        category TEXT,
        platform TEXT,
        earnings REAL,
        duration_days INTEGER,
        client_rating REAL,
        completion_date DATE,
        FOREIGN KEY (user_id) REFERENCES user_profiles(id) ON DELETE CASCADE
      )
    `);

    // Market Data table (from dataset)
    db.run(`
      CREATE TABLE IF NOT EXISTS market_data (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        job_category TEXT NOT NULL,
        platform TEXT,
        experience_level TEXT,
        avg_earnings REAL,
        avg_hourly_rate REAL,
        avg_success_rate REAL,
        avg_client_rating REAL,
        job_count INTEGER,
        demand_score REAL,
        trend_direction TEXT
      )
    `);

    // Skills Taxonomy table
    db.run(`
      CREATE TABLE IF NOT EXISTS skills_taxonomy (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        skill_name TEXT UNIQUE NOT NULL,
        category TEXT,
        related_skills TEXT,
        market_demand REAL,
        avg_salary_impact REAL,
        learning_difficulty INTEGER CHECK(learning_difficulty >= 1 AND learning_difficulty <= 5)
      )
    `);

    // Learning Paths table
    db.run(`
      CREATE TABLE IF NOT EXISTS learning_paths (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        skill_name TEXT NOT NULL,
        prerequisite_skills TEXT,
        estimated_duration_weeks INTEGER,
        resources TEXT,
        success_rate REAL,
        roi_multiplier REAL
      )
    `);

    // Gap Analysis Results table
    db.run(`
      CREATE TABLE IF NOT EXISTS gap_analysis (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        skill_name TEXT,
        current_level INTEGER,
        market_demand REAL,
        gap_score REAL,
        priority_rank INTEGER,
        analysis_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES user_profiles(id) ON DELETE CASCADE
      )
    `);

    // Migration: Add platform and hourly_rate columns if they don't exist
    db.all(`PRAGMA table_info(user_profiles)`, [], (err, columns) => {
      if (err) {
        console.error('Error checking table schema:', err);
        return;
      }

      const columnNames = columns.map(col => col.name);

      if (!columnNames.includes('platform')) {
        db.run(`ALTER TABLE user_profiles ADD COLUMN platform TEXT DEFAULT 'Upwork'`, (err) => {
          if (err) console.error('Error adding platform column:', err);
          else console.log('Added platform column to user_profiles');
        });
      }

      if (!columnNames.includes('hourly_rate')) {
        db.run(`ALTER TABLE user_profiles ADD COLUMN hourly_rate REAL DEFAULT 25`, (err) => {
          if (err) console.error('Error adding hourly_rate column:', err);
          else console.log('Added hourly_rate column to user_profiles');
        });
      }
    });

    console.log('Database schema initialized');
  });
};

module.exports = {
  db,
  initialize
};
