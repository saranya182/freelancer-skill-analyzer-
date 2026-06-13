/**
 * Gap Analyzer - Analyzes skill gaps between user profile and market demands
 */

/**
 * Calculate gap score for each skill
 * Gap Score = (Market Demand - Current Proficiency) * Demand Weight * Recency Factor
 */
function calculateGapScore(userSkill, marketDemand, avgSalaryImpact) {
    const proficiencyGap = Math.max(0, marketDemand - (userSkill.proficiency_level || 0));
    const demandWeight = marketDemand / 5; // Normalize to 0-1
    const salaryWeight = (avgSalaryImpact || 1000) / 10000; // Normalize

    // Recency factor - skills used recently are less of a gap
    const daysSinceUsed = userSkill.last_used ?
        Math.floor((new Date() - new Date(userSkill.last_used)) / (1000 * 60 * 60 * 24)) : 365;
    const recencyFactor = Math.min(1, daysSinceUsed / 180); // 0 if used today, 1 if 6+ months

    return proficiencyGap * demandWeight * salaryWeight * (1 + recencyFactor * 0.5);
}

/**
 * Analyze gaps between user skills and market demands
 */
function analyzeGaps(userSkills, marketData, skillsTaxonomy) {
    const gaps = [];
    const userSkillMap = new Map(userSkills.map(s => [s.skill_name.toLowerCase(), s]));

    // Analyze each skill in taxonomy
    for (const skill of skillsTaxonomy) {
        const userSkill = userSkillMap.get(skill.skill_name.toLowerCase()) || {
            proficiency_level: 0,
            years_experience: 0,
            last_used: null
        };

        const gapScore = calculateGapScore(userSkill, skill.market_demand, skill.avg_salary_impact);

        if (gapScore > 0.1) { // Only include meaningful gaps
            gaps.push({
                skill_name: skill.skill_name,
                category: skill.category,
                current_level: userSkill.proficiency_level || 0,
                market_demand: skill.market_demand,
                gap_score: parseFloat(gapScore.toFixed(2)),
                salary_impact: skill.avg_salary_impact,
                learning_difficulty: skill.learning_difficulty,
                has_skill: userSkill.proficiency_level > 0,
                interpretation: generateInterpretation(skill, userSkill, gapScore)
            });
        }
    }

    // Sort by gap score and assign priority ranks
    gaps.sort((a, b) => b.gap_score - a.gap_score);
    gaps.forEach((gap, index) => {
        gap.priority_rank = index + 1;
    });

    // Calculate summary statistics
    const avgGapScore = gaps.reduce((sum, g) => sum + g.gap_score, 0) / gaps.length;
    const criticalGaps = gaps.filter(g => g.gap_score > 0.7);
    const emergingSkills = gaps.filter(g => !g.has_skill && g.market_demand >= 4);

    return {
        gaps: gaps.slice(0, 20), // Top 20 gaps
        avg_gap_score: parseFloat(avgGapScore.toFixed(2)),
        critical_gaps: criticalGaps.length,
        emerging_skills: emergingSkills.slice(0, 5),
        recommendations: generateRecommendations(gaps)
    };
}

/**
 * Generate human-readable interpretation for a gap
 */
function generateInterpretation(skill, userSkill, gapScore) {
    const demand = skill.market_demand;
    const current = userSkill.proficiency_level || 0;

    if (current === 0) {
        return `${skill.skill_name} is in high demand (${demand}/5) but you don't have this skill yet. ` +
            `Expected salary impact: $${skill.avg_salary_impact}/year. Priority: ${gapScore > 0.7 ? 'HIGH' : 'MEDIUM'}`;
    } else if (current < demand) {
        const gap = demand - current;
        return `Your ${skill.skill_name} proficiency (${current}/5) is ${gap} levels below market demand (${demand}/5). ` +
            `Improving this skill could increase earnings by $${skill.avg_salary_impact}/year.`;
    } else {
        return `Your ${skill.skill_name} proficiency (${current}/5) meets or exceeds market demand (${demand}/5). ` +
            `This is a strength to leverage.`;
    }
}

/**
 * Generate actionable recommendations based on gaps
 */
function generateRecommendations(gaps) {
    const recommendations = [];

    // Top priority skills
    const topGaps = gaps.slice(0, 3);
    if (topGaps.length > 0) {
        recommendations.push({
            type: 'immediate_action',
            title: 'Focus on High-Impact Skills',
            skills: topGaps.map(g => g.skill_name),
            rationale: 'These skills have the highest gap scores and market demand'
        });
    }

    // Quick wins - low difficulty, high demand
    const quickWins = gaps.filter(g => g.learning_difficulty <= 2 && g.market_demand >= 4).slice(0, 3);
    if (quickWins.length > 0) {
        recommendations.push({
            type: 'quick_wins',
            title: 'Quick Wins - Easy to Learn, High Demand',
            skills: quickWins.map(g => g.skill_name),
            rationale: 'These skills are relatively easy to learn and have strong market demand'
        });
    }

    // Long-term investments
    const longTerm = gaps.filter(g => g.learning_difficulty >= 4 && g.salary_impact >= 5000).slice(0, 2);
    if (longTerm.length > 0) {
        recommendations.push({
            type: 'long_term',
            title: 'Long-term Investments',
            skills: longTerm.map(g => g.skill_name),
            rationale: 'These skills require significant effort but offer substantial salary impact'
        });
    }

    return recommendations;
}

module.exports = {
    analyzeGaps,
    calculateGapScore
};
