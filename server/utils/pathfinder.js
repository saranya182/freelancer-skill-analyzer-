/**
 * Pathfinder - Generates personalized upskilling paths using weighted graph algorithms
 */

/**
 * Graph node representing a skill in the learning path
 */
class SkillNode {
    constructor(skillName, data) {
        this.skillName = skillName;
        this.data = data;
        this.edges = []; // Prerequisites and next skills
    }
}

/**
 * Build skill dependency graph
 */
function buildSkillGraph(learningPaths, skillsTaxonomy) {
    const graph = new Map();

    for (const path of learningPaths) {
        const node = new SkillNode(path.skill_name, path);
        graph.set(path.skill_name, node);
    }

    // Add edges based on prerequisites
    for (const path of learningPaths) {
        const node = graph.get(path.skill_name);
        if (path.prerequisite_skills) {
            const prerequisites = JSON.parse(path.prerequisite_skills || '[]');
            for (const prereq of prerequisites) {
                const prereqNode = graph.get(prereq);
                if (prereqNode) {
                    node.edges.push({ to: prereqNode, type: 'prerequisite' });
                }
            }
        }
    }

    return graph;
}

/**
 * Calculate path score based on multiple factors
 */
function calculatePathScore(path, userSkills, targetSkill) {
    const userSkillMap = new Map(userSkills.map(s => [s.skill_name, s.proficiency_level]));

    // Factors:
    // 1. Success rate (0-1)
    // 2. ROI multiplier (higher is better)
    // 3. Duration (shorter is better, normalized)
    // 4. Prerequisites met (0-1)

    const successWeight = 0.3;
    const roiWeight = 0.4;
    const durationWeight = 0.2;
    const prereqWeight = 0.1;

    const successScore = path.success_rate || 0.5;
    const roiScore = Math.min(1, (path.roi_multiplier || 1) / 3); // Normalize to 0-1
    const durationScore = Math.max(0, 1 - (path.estimated_duration_weeks || 12) / 52); // Shorter is better

    // Check prerequisites - parse comma-separated string
    const prerequisites = path.prerequisite_skills
        ? path.prerequisite_skills.split(',').map(s => s.trim()).filter(s => s)
        : [];
    const metPrereqs = prerequisites.filter(p => (userSkillMap.get(p) || 0) >= 3).length;
    const prereqScore = prerequisites.length > 0 ? metPrereqs / prerequisites.length : 1;

    const totalScore =
        successScore * successWeight +
        roiScore * roiWeight +
        durationScore * durationWeight +
        prereqScore * prereqWeight;

    return {
        score: totalScore,
        breakdown: {
            success: successScore,
            roi: roiScore,
            duration: durationScore,
            prerequisites: prereqScore
        }
    };
}

/**
 * Generate personalized learning paths
 */
function generatePaths(gaps, userSkills, allPaths) {
    const paths = [];
    const userSkillMap = new Map(userSkills.map(s => [s.skill_name, s.proficiency_level]));

    // For each gap, find the best learning path
    for (const gap of gaps.slice(0, 10)) { // Top 10 gaps
        const learningPath = allPaths.find(p => p.skill_name === gap.skill_name);

        if (learningPath) {
            const pathScore = calculatePathScore(learningPath, userSkills, gap.skill_name);

            // Parse prerequisites and resources from comma-separated strings
            const prerequisites = learningPath.prerequisite_skills
                ? learningPath.prerequisite_skills.split(',').map(s => s.trim()).filter(s => s)
                : [];
            const resources = learningPath.resources
                ? learningPath.resources.split(',').map(s => s.trim()).filter(s => s)
                : [];

            // Calculate success probability based on user's current skills
            const baseSuccess = learningPath.success_rate || 0.5;
            const prereqBonus = prerequisites.filter(p => (userSkillMap.get(p) || 0) >= 3).length * 0.1;
            const successProbability = Math.min(0.95, baseSuccess + prereqBonus);

            // Calculate expected outcomes
            const expectedEarningsIncrease = (gap.salary_impact || 0) * learningPath.roi_multiplier;
            const timeToROI = Math.ceil(learningPath.estimated_duration_weeks / 4); // months

            paths.push({
                skill_name: gap.skill_name,
                category: gap.category || 'General',
                current_gap: gap.gap_score,
                priority_rank: gap.priority_rank,

                // Path details
                total_duration: learningPath.estimated_duration_weeks,
                prerequisites: prerequisites,
                prerequisites_met: prerequisites.filter(p => (userSkillMap.get(p) || 0) >= 3),
                resources: resources,

                // Scoring
                path_score: parseFloat(pathScore.score.toFixed(2)),
                score_breakdown: pathScore.breakdown,
                success_probability: parseFloat(successProbability.toFixed(2)),

                // ROI
                roi_multiplier: learningPath.roi_multiplier,
                expected_earnings_increase: expectedEarningsIncrease,
                time_to_roi_months: timeToROI,

                // Interpretation
                interpretation: generatePathInterpretation(gap, learningPath, successProbability, expectedEarningsIncrease)
            });
        }
    }

    // Sort by path score
    paths.sort((a, b) => b.path_score - a.path_score);

    return paths;
}

/**
 * Generate human-readable path interpretation
 */
function generatePathInterpretation(gap, learningPath, successProbability, earningsIncrease) {
    const weeks = learningPath.estimated_duration_weeks;
    const months = Math.ceil(weeks / 4);
    const probability = (successProbability * 100).toFixed(0);

    return `Learning ${gap.skill_name} will take approximately ${weeks} weeks (${months} months). ` +
        `Based on your current skills, you have a ${probability}% probability of success. ` +
        `Expected earnings increase: $${earningsIncrease.toFixed(0)}/year. ` +
        `ROI: ${learningPath.roi_multiplier}x in 6 months. ` +
        `Priority: ${gap.priority_rank <= 3 ? 'HIGH' : gap.priority_rank <= 7 ? 'MEDIUM' : 'LOW'}`;
}

/**
 * Recommend optimal path based on career goals and timeframe
 */
function recommendPath(userSkills, targetSkills, timeframeWeeks) {
    const userSkillMap = new Map(userSkills.map(s => [s.skill_name, s.proficiency_level]));
    const recommendations = [];

    // Filter skills user doesn't have or needs to improve
    const skillsToLearn = targetSkills.filter(skill => {
        const currentLevel = userSkillMap.get(skill.skill_name) || 0;
        return currentLevel < skill.market_demand;
    });

    // Sort by market demand and salary impact
    skillsToLearn.sort((a, b) => {
        const scoreA = a.market_demand * (a.avg_salary_impact || 1000);
        const scoreB = b.market_demand * (b.avg_salary_impact || 1000);
        return scoreB - scoreA;
    });

    let totalWeeks = 0;
    const selectedSkills = [];

    // Greedy algorithm: select skills that fit in timeframe
    for (const skill of skillsToLearn) {
        const estimatedWeeks = skill.learning_difficulty * 4; // Rough estimate
        if (totalWeeks + estimatedWeeks <= timeframeWeeks) {
            selectedSkills.push({
                skill_name: skill.skill_name,
                market_demand: skill.market_demand,
                salary_impact: skill.avg_salary_impact,
                estimated_weeks: estimatedWeeks,
                difficulty: skill.learning_difficulty
            });
            totalWeeks += estimatedWeeks;
        }

        if (totalWeeks >= timeframeWeeks * 0.9) break; // 90% of timeframe
    }

    return {
        selected_skills: selectedSkills,
        total_duration_weeks: totalWeeks,
        total_expected_impact: selectedSkills.reduce((sum, s) => sum + s.salary_impact, 0),
        utilization: parseFloat((totalWeeks / timeframeWeeks * 100).toFixed(1)),
        recommendation: `Focus on ${selectedSkills.length} skills over ${Math.ceil(totalWeeks / 4)} months ` +
            `for maximum impact in your target category.`
    };
}

module.exports = {
    generatePaths,
    recommendPath,
    buildSkillGraph,
    calculatePathScore
};
