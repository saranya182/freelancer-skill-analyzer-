# Freelancer Skill Gap Analyzer and Upskilling Pathfinder

A comprehensive web application that profiles freelancer skills, analyzes gaps against market demands, and provides personalized upskilling pathways with ROI assessments.

## Features

- **Skill Profiling**: Upload and analyze freelancer project histories
- **Gap Analysis**: Compare skills against current market trends
- **Upskilling Pathfinder**: AI-driven recommendations with success probability
- **ROI Assessment**: Calculate expected returns on skill investments
- **Interactive Visualizations**: Skill radar charts, gap visualizations, and roadmap timelines

## Tech Stack

- **Frontend**: React.js with Chart.js for visualizations
- **Backend**: Node.js with Express
- **Database**: SQLite for data persistence
- **Analysis**: Custom algorithms for gap scoring and pathfinding

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm run install-all
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Access the application at `http://localhost:3000`

## Project Structure

```
freelancer-skill-analyzer/
├── client/                 # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── services/      # API services
│   │   ├── utils/         # Utility functions
│   │   └── App.js
├── server/                # Node.js backend
│   ├── routes/           # API routes
│   ├── controllers/      # Business logic
│   ├── models/           # Database models
│   ├── utils/            # Analysis algorithms
│   └── index.js
└── data/                 # Dataset and database
```

## Usage

1. **Upload Profile**: Import your freelancer data or manually enter project history
2. **View Analysis**: See your skill radar chart and market comparison
3. **Explore Gaps**: Identify skill gaps with detailed scoring
4. **Get Recommendations**: Review personalized upskilling paths with ROI projections
5. **Track Progress**: Monitor your skill development journey

## Dataset

The application uses the Freelancer Earnings and Job Trends Dataset from Kaggle, covering:
- Job categories and platforms
- Experience levels and earnings
- Client ratings and success rates
- Market trends and demand patterns

## License

MIT
