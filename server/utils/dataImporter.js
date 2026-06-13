const fs = require('fs');
const path = require('path');
const { db } = require('../models/database');

/**
 * Import freelancer earnings dataset into market_data table
 */
function importFreelancerData(csvPath) {
    return new Promise((resolve, reject) => {
        const csv = fs.readFileSync(csvPath, 'utf-8');
        const lines = csv.split('\n');
        const headers = lines[0].split(',');

        // Aggregate data by category and experience level
        const aggregatedData = {};

        for (let i = 1; i < lines.length; i++) {
            if (!lines[i].trim()) continue;

            const values = lines[i].split(',');
            const category = values[1]; // Job_Category
            const platform = values[2]; // Platform
            const experienceLevel = values[3]; // Experience_Level
            const earnings = parseFloat(values[7]); // Earnings_USD
            const hourlyRate = parseFloat(values[8]); // Hourly_Rate
            const successRate = parseFloat(values[9]); // Job_Success_Rate
            const clientRating = parseFloat(values[10]); // Client_Rating

            const key = `${category}-${platform}-${experienceLevel}`;

            if (!aggregatedData[key]) {
                aggregatedData[key] = {
                    job_category: category,
                    platform: platform,
                    experience_level: experienceLevel,
                    earnings: [],
                    hourlyRates: [],
                    successRates: [],
                    clientRatings: []
                };
            }

            aggregatedData[key].earnings.push(earnings);
            aggregatedData[key].hourlyRates.push(hourlyRate);
            aggregatedData[key].successRates.push(successRate);
            aggregatedData[key].clientRatings.push(clientRating);
        }

        // Calculate averages and insert into database
        const insertPromises = [];

        for (const key in aggregatedData) {
            const data = aggregatedData[key];
            const avgEarnings = data.earnings.reduce((a, b) => a + b, 0) / data.earnings.length;
            const avgHourlyRate = data.hourlyRates.reduce((a, b) => a + b, 0) / data.hourlyRates.length;
            const avgSuccessRate = data.successRates.reduce((a, b) => a + b, 0) / data.successRates.length;
            const avgClientRating = data.clientRatings.reduce((a, b) => a + b, 0) / data.clientRatings.length;

            // Calculate demand score based on success rate and earnings
            const demandScore = (avgSuccessRate / 100 * 0.6 + (avgEarnings / 10000) * 0.4) * 5;

            const sql = `INSERT INTO market_data 
        (job_category, platform, experience_level, avg_earnings, avg_hourly_rate, avg_success_rate, avg_client_rating, job_count, demand_score, trend_direction)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

            insertPromises.push(new Promise((res, rej) => {
                db.run(sql, [
                    data.job_category,
                    data.platform,
                    data.experience_level,
                    avgEarnings,
                    avgHourlyRate,
                    avgSuccessRate,
                    avgClientRating,
                    data.earnings.length,
                    demandScore,
                    demandScore > 3 ? 'up' : 'stable'
                ], (err) => {
                    if (err) rej(err);
                    else res();
                });
            }));
        }

        Promise.all(insertPromises)
            .then(() => {
                console.log(`Imported ${insertPromises.length} market data records`);
                resolve(insertPromises.length);
            })
            .catch(reject);
    });
}

/**
 * Seed skills taxonomy with common freelance skills
 */
function seedSkillsTaxonomy() {
    const skills = [
        // Web Development
        { name: 'React', category: 'Web Development', demand: 4.8, salary: 8000, difficulty: 3, related: ['JavaScript', 'HTML', 'CSS'] },
        { name: 'Node.js', category: 'Web Development', demand: 4.5, salary: 7500, difficulty: 3, related: ['JavaScript', 'Express'] },
        { name: 'JavaScript', category: 'Web Development', demand: 4.9, salary: 7000, difficulty: 2, related: ['HTML', 'CSS'] },
        { name: 'TypeScript', category: 'Web Development', demand: 4.3, salary: 8500, difficulty: 3, related: ['JavaScript'] },
        { name: 'Vue.js', category: 'Web Development', demand: 4.0, salary: 7200, difficulty: 3, related: ['JavaScript'] },
        { name: 'Angular', category: 'Web Development', demand: 3.8, salary: 7800, difficulty: 4, related: ['TypeScript', 'JavaScript'] },

        // App Development
        { name: 'React Native', category: 'App Development', demand: 4.4, salary: 8200, difficulty: 4, related: ['React', 'JavaScript'] },
        { name: 'Flutter', category: 'App Development', demand: 4.2, salary: 7800, difficulty: 3, related: ['Dart'] },
        { name: 'Swift', category: 'App Development', demand: 4.0, salary: 8500, difficulty: 4, related: ['iOS'] },
        { name: 'Kotlin', category: 'App Development', demand: 3.9, salary: 8000, difficulty: 4, related: ['Android', 'Java'] },

        // Data & AI
        { name: 'Python', category: 'Data Entry', demand: 4.7, salary: 7500, difficulty: 2, related: ['Programming'] },
        { name: 'Machine Learning', category: 'Data Entry', demand: 4.6, salary: 12000, difficulty: 5, related: ['Python', 'Statistics'] },
        { name: 'Data Analysis', category: 'Data Entry', demand: 4.4, salary: 6500, difficulty: 3, related: ['Python', 'SQL'] },
        { name: 'SQL', category: 'Data Entry', demand: 4.3, salary: 5500, difficulty: 2, related: ['Databases'] },

        // Design
        { name: 'UI/UX Design', category: 'Graphic Design', demand: 4.5, salary: 7000, difficulty: 3, related: ['Figma', 'Adobe XD'] },
        { name: 'Figma', category: 'Graphic Design', demand: 4.6, salary: 6500, difficulty: 2, related: ['UI/UX Design'] },
        { name: 'Adobe Photoshop', category: 'Graphic Design', demand: 4.2, salary: 5500, difficulty: 2, related: ['Design'] },
        { name: 'Adobe Illustrator', category: 'Graphic Design', demand: 4.0, salary: 5800, difficulty: 3, related: ['Design'] },

        // Marketing
        { name: 'SEO', category: 'SEO', demand: 4.4, salary: 6000, difficulty: 2, related: ['Digital Marketing'] },
        { name: 'Google Analytics', category: 'Digital Marketing', demand: 4.3, salary: 5500, difficulty: 2, related: ['SEO', 'Marketing'] },
        { name: 'Social Media Marketing', category: 'Digital Marketing', demand: 4.2, salary: 5000, difficulty: 2, related: ['Marketing'] },
        { name: 'Content Marketing', category: 'Digital Marketing', demand: 4.1, salary: 5500, difficulty: 2, related: ['Writing', 'Marketing'] },

        // Content
        { name: 'Copywriting', category: 'Content Writing', demand: 4.3, salary: 5500, difficulty: 2, related: ['Writing'] },
        { name: 'Technical Writing', category: 'Content Writing', demand: 4.0, salary: 6500, difficulty: 3, related: ['Writing', 'Technical Skills'] },
        { name: 'Blog Writing', category: 'Content Writing', demand: 3.8, salary: 4500, difficulty: 1, related: ['Writing'] },

        // Customer Support
        { name: 'Customer Service', category: 'Customer Support', demand: 3.9, salary: 4000, difficulty: 1, related: ['Communication'] },
        { name: 'Live Chat Support', category: 'Customer Support', demand: 3.7, salary: 4200, difficulty: 1, related: ['Customer Service'] },
        { name: 'Email Support', category: 'Customer Support', demand: 3.6, salary: 3800, difficulty: 1, related: ['Customer Service'] }
    ];

    const promises = skills.map(skill => {
        return new Promise((resolve, reject) => {
            db.run(
                `INSERT OR IGNORE INTO skills_taxonomy (skill_name, category, related_skills, market_demand, avg_salary_impact, learning_difficulty)
         VALUES (?, ?, ?, ?, ?, ?)`,
                [skill.name, skill.category, JSON.stringify(skill.related), skill.demand, skill.salary, skill.difficulty],
                (err) => {
                    if (err) reject(err);
                    else resolve();
                }
            );
        });
    });

    return Promise.all(promises).then(() => {
        console.log(`Seeded ${skills.length} skills`);
        return skills.length;
    });
}

/**
 * Seed learning paths
 */
function seedLearningPaths() {
    const paths = [
        { skill: 'React', prereqs: ['JavaScript', 'HTML', 'CSS'], weeks: 8, roi: 2.5, success: 0.85 },
        { skill: 'Node.js', prereqs: ['JavaScript'], weeks: 6, roi: 2.3, success: 0.82 },
        { skill: 'TypeScript', prereqs: ['JavaScript'], weeks: 4, roi: 2.8, success: 0.88 },
        { skill: 'React Native', prereqs: ['React', 'JavaScript'], weeks: 10, roi: 2.7, success: 0.78 },
        { skill: 'Flutter', prereqs: [], weeks: 12, roi: 2.6, success: 0.75 },
        { skill: 'Python', prereqs: [], weeks: 6, roi: 2.4, success: 0.90 },
        { skill: 'Machine Learning', prereqs: ['Python', 'Statistics'], weeks: 16, roi: 3.5, success: 0.65 },
        { skill: 'UI/UX Design', prereqs: [], weeks: 8, roi: 2.2, success: 0.80 },
        { skill: 'Figma', prereqs: [], weeks: 3, roi: 2.0, success: 0.92 },
        { skill: 'SEO', prereqs: [], weeks: 4, roi: 2.1, success: 0.85 },
        { skill: 'Google Analytics', prereqs: [], weeks: 2, roi: 1.8, success: 0.90 },
        { skill: 'Copywriting', prereqs: [], weeks: 6, roi: 2.0, success: 0.88 }
    ];

    const resources = {
        'React': ['React Official Docs', 'FreeCodeCamp React Course', 'Udemy React Complete Guide'],
        'Node.js': ['Node.js Official Docs', 'The Odin Project', 'Udemy Node.js Course'],
        'Python': ['Python.org Tutorial', 'Codecademy Python', 'Automate the Boring Stuff'],
        'Machine Learning': ['Coursera ML Course', 'Fast.ai', 'Kaggle Learn'],
        'UI/UX Design': ['Google UX Design Certificate', 'Interaction Design Foundation', 'Daily UI Challenge'],
        'SEO': ['Moz Beginner Guide', 'Google SEO Starter Guide', 'Ahrefs Academy']
    };

    const promises = paths.map(path => {
        return new Promise((resolve, reject) => {
            db.run(
                `INSERT OR IGNORE INTO learning_paths (skill_name, prerequisite_skills, estimated_duration_weeks, resources, success_rate, roi_multiplier)
         VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    path.skill,
                    JSON.stringify(path.prereqs),
                    path.weeks,
                    JSON.stringify(resources[path.skill] || ['Online courses', 'Documentation', 'Practice projects']),
                    path.success,
                    path.roi
                ],
                (err) => {
                    if (err) reject(err);
                    else resolve();
                }
            );
        });
    });

    return Promise.all(promises).then(() => {
        console.log(`Seeded ${paths.length} learning paths`);
        return paths.length;
    });
}

/**
 * Main import function
 */
async function importAllData(csvPath) {
    try {
        console.log('Starting data import...');

        // Import market data from CSV
        const marketRecords = await importFreelancerData(csvPath);
        console.log(`✓ Imported ${marketRecords} market data records`);

        // Seed skills taxonomy
        const skillsCount = await seedSkillsTaxonomy();
        console.log(`✓ Seeded ${skillsCount} skills`);

        // Seed learning paths
        const pathsCount = await seedLearningPaths();
        console.log(`✓ Seeded ${pathsCount} learning paths`);

        console.log('Data import completed successfully!');
        return { marketRecords, skillsCount, pathsCount };
    } catch (error) {
        console.error('Error importing data:', error);
        throw error;
    }
}

module.exports = {
    importFreelancerData,
    seedSkillsTaxonomy,
    seedLearningPaths,
    importAllData
};
