const { db } = require('./models/database');

// Seed market data
const seedMarketData = () => {
    const marketData = [
        // Web Development
        { job_category: 'Web Development', platform: 'Upwork', experience_level: 'Beginner', avg_earnings: 2500, avg_hourly_rate: 25, avg_success_rate: 0.75, avg_client_rating: 4.3, job_count: 1500, demand_score: 8.5, trend_direction: 'rising' },
        { job_category: 'Web Development', platform: 'Upwork', experience_level: 'Intermediate', avg_earnings: 5000, avg_hourly_rate: 50, avg_success_rate: 0.85, avg_client_rating: 4.6, job_count: 2500, demand_score: 9.2, trend_direction: 'rising' },
        { job_category: 'Web Development', platform: 'Upwork', experience_level: 'Expert', avg_earnings: 9000, avg_hourly_rate: 90, avg_success_rate: 0.92, avg_client_rating: 4.8, job_count: 1200, demand_score: 9.5, trend_direction: 'rising' },

        // Mobile Development
        { job_category: 'Mobile Development', platform: 'Upwork', experience_level: 'Beginner', avg_earnings: 2800, avg_hourly_rate: 28, avg_success_rate: 0.72, avg_client_rating: 4.2, job_count: 800, demand_score: 8.0, trend_direction: 'rising' },
        { job_category: 'Mobile Development', platform: 'Upwork', experience_level: 'Intermediate', avg_earnings: 5500, avg_hourly_rate: 55, avg_success_rate: 0.83, avg_client_rating: 4.5, job_count: 1200, demand_score: 8.8, trend_direction: 'rising' },
        { job_category: 'Mobile Development', platform: 'Upwork', experience_level: 'Expert', avg_earnings: 10000, avg_hourly_rate: 100, avg_success_rate: 0.90, avg_client_rating: 4.7, job_count: 600, demand_score: 9.0, trend_direction: 'rising' },

        // Data Science
        { job_category: 'Data Science', platform: 'Upwork', experience_level: 'Beginner', avg_earnings: 3000, avg_hourly_rate: 30, avg_success_rate: 0.70, avg_client_rating: 4.1, job_count: 600, demand_score: 7.5, trend_direction: 'rising' },
        { job_category: 'Data Science', platform: 'Upwork', experience_level: 'Intermediate', avg_earnings: 6000, avg_hourly_rate: 60, avg_success_rate: 0.80, avg_client_rating: 4.4, job_count: 900, demand_score: 8.5, trend_direction: 'rising' },
        { job_category: 'Data Science', platform: 'Upwork', experience_level: 'Expert', avg_earnings: 11000, avg_hourly_rate: 110, avg_success_rate: 0.88, avg_client_rating: 4.6, job_count: 400, demand_score: 9.2, trend_direction: 'rising' },

        // Graphic Design
        { job_category: 'Graphic Design', platform: 'Fiverr', experience_level: 'Beginner', avg_earnings: 1500, avg_hourly_rate: 15, avg_success_rate: 0.80, avg_client_rating: 4.4, job_count: 2000, demand_score: 7.0, trend_direction: 'stable' },
        { job_category: 'Graphic Design', platform: 'Fiverr', experience_level: 'Intermediate', avg_earnings: 3500, avg_hourly_rate: 35, avg_success_rate: 0.87, avg_client_rating: 4.7, job_count: 3000, demand_score: 7.8, trend_direction: 'stable' },
        { job_category: 'Graphic Design', platform: 'Fiverr', experience_level: 'Expert', avg_earnings: 6500, avg_hourly_rate: 65, avg_success_rate: 0.92, avg_client_rating: 4.9, job_count: 1500, demand_score: 8.2, trend_direction: 'stable' }
    ];

    const stmt = db.prepare(`INSERT OR IGNORE INTO market_data 
        (job_category, platform, experience_level, avg_earnings, avg_hourly_rate, avg_success_rate, avg_client_rating, job_count, demand_score, trend_direction) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);

    marketData.forEach(data => {
        stmt.run(data.job_category, data.platform, data.experience_level, data.avg_earnings, data.avg_hourly_rate,
            data.avg_success_rate, data.avg_client_rating, data.job_count, data.demand_score, data.trend_direction);
    });

    stmt.finalize();
    console.log('✅ Market data seeded');
};

// Seed skills taxonomy
const seedSkillsTaxonomy = () => {
    const skills = [
        // Frontend
        { skill_name: 'HTML', category: 'Frontend', related_skills: 'CSS,JavaScript', market_demand: 4.0, avg_salary_impact: 5000, learning_difficulty: 1 },
        { skill_name: 'CSS', category: 'Frontend', related_skills: 'HTML,Sass,Tailwind', market_demand: 4.0, avg_salary_impact: 5000, learning_difficulty: 2 },
        { skill_name: 'JavaScript', category: 'Frontend', related_skills: 'TypeScript,React,Node.js', market_demand: 5.0, avg_salary_impact: 10000, learning_difficulty: 3 },
        { skill_name: 'React', category: 'Frontend', related_skills: 'JavaScript,Redux,Next.js', market_demand: 5.0, avg_salary_impact: 12000, learning_difficulty: 3 },
        { skill_name: 'TypeScript', category: 'Frontend', related_skills: 'JavaScript,React,Angular', market_demand: 5.0, avg_salary_impact: 15000, learning_difficulty: 2 },
        { skill_name: 'Vue.js', category: 'Frontend', related_skills: 'JavaScript,React,Nuxt', market_demand: 4.0, avg_salary_impact: 11000, learning_difficulty: 3 },

        // Backend
        { skill_name: 'Node.js', category: 'Backend', related_skills: 'JavaScript,Express,MongoDB', market_demand: 5.0, avg_salary_impact: 14000, learning_difficulty: 3 },
        { skill_name: 'Python', category: 'Backend', related_skills: 'Django,Flask,FastAPI', market_demand: 5.0, avg_salary_impact: 13000, learning_difficulty: 2 },
        { skill_name: 'Express', category: 'Backend', related_skills: 'Node.js,REST APIs,MongoDB', market_demand: 4.5, avg_salary_impact: 12000, learning_difficulty: 2 },
        { skill_name: 'Django', category: 'Backend', related_skills: 'Python,PostgreSQL,REST APIs', market_demand: 4.0, avg_salary_impact: 12000, learning_difficulty: 3 },

        // Database
        { skill_name: 'MongoDB', category: 'Database', related_skills: 'Node.js,Express,Mongoose', market_demand: 4.5, avg_salary_impact: 10000, learning_difficulty: 2 },
        { skill_name: 'PostgreSQL', category: 'Database', related_skills: 'SQL,Python,Django', market_demand: 4.5, avg_salary_impact: 10000, learning_difficulty: 2 },
        { skill_name: 'MySQL', category: 'Database', related_skills: 'SQL,PHP,Laravel', market_demand: 4.0, avg_salary_impact: 8000, learning_difficulty: 2 },

        // DevOps
        { skill_name: 'Git', category: 'DevOps', related_skills: 'GitHub,GitLab,CI/CD', market_demand: 5.0, avg_salary_impact: 8000, learning_difficulty: 1 },
        { skill_name: 'Docker', category: 'DevOps', related_skills: 'Kubernetes,CI/CD,AWS', market_demand: 4.5, avg_salary_impact: 12000, learning_difficulty: 3 },
        { skill_name: 'AWS', category: 'DevOps', related_skills: 'Docker,Kubernetes,Terraform', market_demand: 5.0, avg_salary_impact: 15000, learning_difficulty: 4 },

        // Data Science
        { skill_name: 'Pandas', category: 'Data Science', related_skills: 'Python,NumPy,Matplotlib', market_demand: 4.0, avg_salary_impact: 11000, learning_difficulty: 2 },
        { skill_name: 'Machine Learning', category: 'Data Science', related_skills: 'Python,TensorFlow,Scikit-learn', market_demand: 5.0, avg_salary_impact: 18000, learning_difficulty: 4 },
        { skill_name: 'Tableau', category: 'Data Science', related_skills: 'SQL,Python,Data Visualization', market_demand: 4.0, avg_salary_impact: 10000, learning_difficulty: 2 },

        // Design
        { skill_name: 'Figma', category: 'Design', related_skills: 'UI Design,Prototyping,Adobe XD', market_demand: 4.5, avg_salary_impact: 9000, learning_difficulty: 2 },
        { skill_name: 'Photoshop', category: 'Design', related_skills: 'Illustrator,Graphic Design', market_demand: 4.0, avg_salary_impact: 7000, learning_difficulty: 3 },
        { skill_name: 'Illustrator', category: 'Design', related_skills: 'Photoshop,Logo Design', market_demand: 4.0, avg_salary_impact: 7000, learning_difficulty: 3 }
    ];

    const stmt = db.prepare(`INSERT OR IGNORE INTO skills_taxonomy 
        (skill_name, category, related_skills, market_demand, avg_salary_impact, learning_difficulty) 
        VALUES (?, ?, ?, ?, ?, ?)`);

    skills.forEach(skill => {
        stmt.run(skill.skill_name, skill.category, skill.related_skills, skill.market_demand, skill.avg_salary_impact, skill.learning_difficulty);
    });

    stmt.finalize();
    console.log('✅ Skills taxonomy seeded');
};

// Seed learning paths
const seedLearningPaths = () => {
    const paths = [
        { skill_name: 'JavaScript', prerequisite_skills: 'HTML,CSS', estimated_duration_weeks: 8, resources: 'MDN JavaScript Guide,JavaScript.info,Eloquent JavaScript', success_rate: 0.85, roi_multiplier: 2.0 },
        { skill_name: 'React', prerequisite_skills: 'JavaScript,HTML,CSS', estimated_duration_weeks: 6, resources: 'React Official Docs,React Tutorial,Full Stack Open', success_rate: 0.80, roi_multiplier: 2.4 },
        { skill_name: 'TypeScript', prerequisite_skills: 'JavaScript', estimated_duration_weeks: 4, resources: 'TypeScript Handbook,Programming TypeScript,TypeScript Deep Dive', success_rate: 0.90, roi_multiplier: 2.5 },
        { skill_name: 'Node.js', prerequisite_skills: 'JavaScript', estimated_duration_weeks: 10, resources: 'Node.js Docs,Node.js Design Patterns,Express.js Guide', success_rate: 0.82, roi_multiplier: 2.8 },
        { skill_name: 'Python', prerequisite_skills: '', estimated_duration_weeks: 10, resources: 'Python.org Tutorial,Automate the Boring Stuff,Python Crash Course', success_rate: 0.88, roi_multiplier: 2.6 },
        { skill_name: 'Git', prerequisite_skills: '', estimated_duration_weeks: 2, resources: 'Pro Git Book,Git Documentation,GitHub Learning Lab', success_rate: 0.95, roi_multiplier: 1.6 },
        { skill_name: 'MongoDB', prerequisite_skills: 'JavaScript', estimated_duration_weeks: 4, resources: 'MongoDB University,MongoDB Docs,The Little MongoDB Book', success_rate: 0.85, roi_multiplier: 2.0 },
        { skill_name: 'Docker', prerequisite_skills: 'Linux Basics', estimated_duration_weeks: 6, resources: 'Docker Docs,Docker Deep Dive,Docker Mastery', success_rate: 0.75, roi_multiplier: 2.4 },
        { skill_name: 'AWS', prerequisite_skills: 'Cloud Basics', estimated_duration_weeks: 12, resources: 'AWS Training,A Cloud Guru,AWS Certified Solutions Architect', success_rate: 0.70, roi_multiplier: 3.0 },
        { skill_name: 'Figma', prerequisite_skills: 'Design Basics', estimated_duration_weeks: 3, resources: 'Figma Tutorial,Figma Docs,Design+Code', success_rate: 0.90, roi_multiplier: 1.8 }
    ];

    const stmt = db.prepare(`INSERT OR IGNORE INTO learning_paths 
        (skill_name, prerequisite_skills, estimated_duration_weeks, resources, success_rate, roi_multiplier) 
        VALUES (?, ?, ?, ?, ?, ?)`);

    paths.forEach(path => {
        stmt.run(path.skill_name, path.prerequisite_skills, path.estimated_duration_weeks, path.resources, path.success_rate, path.roi_multiplier);
    });

    stmt.finalize();
    console.log('✅ Learning paths seeded');
};

// Run all seed functions
const seedDatabase = () => {
    console.log('🌱 Starting database seeding...');

    seedMarketData();
    seedSkillsTaxonomy();
    seedLearningPaths();

    console.log('✅ Database seeding completed!');
    console.log('📊 You can now use the Analysis and Pathfinder features.');
};

// Export for use in other files
module.exports = { seedDatabase };

// Run if called directly
if (require.main === module) {
    seedDatabase();
    setTimeout(() => {
        db.close();
        process.exit(0);
    }, 1000);
}
