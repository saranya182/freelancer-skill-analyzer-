const { importAllData } = require('./utils/dataImporter');
const path = require('path');

// Path to the CSV file
const csvPath = path.join(__dirname, '../data/freelancer_earnings_bd.csv');

console.log('Initializing database and importing data...');
console.log('CSV Path:', csvPath);

// Import data
importAllData(csvPath)
    .then((result) => {
        console.log('\n=== Import Summary ===');
        console.log(`Market Data Records: ${result.marketRecords}`);
        console.log(`Skills Taxonomy: ${result.skillsCount}`);
        console.log(`Learning Paths: ${result.pathsCount}`);
        console.log('\nDatabase is ready!');
        process.exit(0);
    })
    .catch((error) => {
        console.error('Import failed:', error);
        process.exit(1);
    });
