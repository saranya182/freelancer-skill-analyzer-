import React, { useState, useEffect } from 'react';
import { analysisAPI } from '../services/api';
import { FaExclamationTriangle, FaStar, FaChartLine } from 'react-icons/fa';

function GapAnalysis({ userId }) {
    const [analysis, setAnalysis] = useState(null);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, critical, emerging

    useEffect(() => {
        loadAnalysis();
    }, [userId]);

    const loadAnalysis = async () => {
        try {
            setLoading(true);
            const response = await analysisAPI.getGapAnalysis(userId);
            setAnalysis(response.data);
        } catch (error) {
            console.error('Error loading gap analysis:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="glass-card" style={{ minHeight: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    if (!analysis || !analysis.analysis) {
        return (
            <div className="glass-card text-center">
                <h3>No Analysis Available</h3>
                <p>Add skills to generate gap analysis</p>
            </div>
        );
    }

    const { analysis: gapData, summary } = analysis;
    let filteredGaps = gapData.gaps || [];

    if (filter === 'critical') {
        filteredGaps = filteredGaps.filter(g => g.gap_score > 0.7);
    } else if (filter === 'emerging') {
        filteredGaps = filteredGaps.filter(g => !g.has_skill && g.market_demand >= 4);
    }

    const getPriorityBadge = (rank) => {
        if (rank <= 3) return <span className="badge badge-danger">HIGH</span>;
        if (rank <= 7) return <span className="badge badge-warning">MEDIUM</span>;
        return <span className="badge badge-info">LOW</span>;
    };

    return (
        <div className="glass-card">
            <div style={styles.header}>
                <div>
                    <h3>Gap Analysis</h3>
                    <p style={{ color: '#94a3b8', fontSize: '0.875rem', margin: '0.25rem 0 0' }}>
                        Identified {summary?.total_gaps || 0} skill gaps
                    </p>
                </div>
                <div style={styles.filters}>
                    <button
                        className={filter === 'all' ? 'btn btn-primary' : 'btn btn-outline'}
                        onClick={() => setFilter('all')}
                        style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                    >
                        All
                    </button>
                    <button
                        className={filter === 'critical' ? 'btn btn-primary' : 'btn btn-outline'}
                        onClick={() => setFilter('critical')}
                        style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                    >
                        Critical
                    </button>
                    <button
                        className={filter === 'emerging' ? 'btn btn-primary' : 'btn btn-outline'}
                        onClick={() => setFilter('emerging')}
                        style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                    >
                        Emerging
                    </button>
                </div>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-3 mt-2 mb-2">
                <div style={styles.statBox}>
                    <FaExclamationTriangle size={24} color="#ef4444" />
                    <div>
                        <div style={styles.statValue}>{summary?.critical_gaps || 0}</div>
                        <div style={styles.statLabel}>Critical Gaps</div>
                    </div>
                </div>
                <div style={styles.statBox}>
                    <FaStar size={24} color="#f59e0b" />
                    <div>
                        <div style={styles.statValue}>{gapData.emerging_skills?.length || 0}</div>
                        <div style={styles.statLabel}>Emerging Skills</div>
                    </div>
                </div>
                <div style={styles.statBox}>
                    <FaChartLine size={24} color="#14b8a6" />
                    <div>
                        <div style={styles.statValue}>{summary?.avg_gap_score?.toFixed(2) || 0}</div>
                        <div style={styles.statLabel}>Avg Gap Score</div>
                    </div>
                </div>
            </div>

            {/* Gap List */}
            <div style={styles.gapList}>
                {filteredGaps.map((gap, index) => (
                    <div key={index} style={styles.gapCard} className="fade-in">
                        <div style={styles.gapHeader}>
                            <div>
                                <h4 style={{ margin: 0, color: '#f1f5f9' }}>{gap.skill_name}</h4>
                                <span className="badge badge-info" style={{ marginTop: '0.25rem' }}>
                                    {gap.category}
                                </span>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                {getPriorityBadge(gap.priority_rank)}
                                <div style={{ marginTop: '0.25rem', fontSize: '0.875rem', color: '#94a3b8' }}>
                                    Rank #{gap.priority_rank}
                                </div>
                            </div>
                        </div>

                        <div style={styles.gapMetrics}>
                            <div style={styles.metric}>
                                <span style={styles.metricLabel}>Current Level</span>
                                <span style={styles.metricValue}>{gap.current_level}/5</span>
                            </div>
                            <div style={styles.metric}>
                                <span style={styles.metricLabel}>Market Demand</span>
                                <span style={styles.metricValue}>{gap.market_demand}/5</span>
                            </div>
                            <div style={styles.metric}>
                                <span style={styles.metricLabel}>Gap Score</span>
                                <span style={{ ...styles.metricValue, color: gap.gap_score > 0.7 ? '#ef4444' : '#f59e0b' }}>
                                    {gap.gap_score}
                                </span>
                            </div>
                            <div style={styles.metric}>
                                <span style={styles.metricLabel}>Salary Impact</span>
                                <span style={styles.metricValue}>${gap.salary_impact}</span>
                            </div>
                        </div>

                        <div style={styles.interpretation}>
                            <p style={{ margin: 0, fontSize: '0.875rem', color: '#cbd5e1' }}>
                                {gap.interpretation}
                            </p>
                        </div>

                        <div className="progress">
                            <div
                                className="progress-bar"
                                style={{
                                    width: `${(gap.gap_score / 1) * 100}%`,
                                    background: gap.gap_score > 0.7 ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)' :
                                        gap.gap_score > 0.4 ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' :
                                            'linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)'
                                }}
                            ></div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Recommendations */}
            {gapData.recommendations && gapData.recommendations.length > 0 && (
                <div style={styles.recommendations}>
                    <h4>Recommendations</h4>
                    {gapData.recommendations.map((rec, index) => (
                        <div key={index} style={styles.recommendationCard}>
                            <h5 style={{ color: '#6366f1', margin: '0 0 0.5rem' }}>{rec.title}</h5>
                            <p style={{ margin: '0 0 0.5rem', fontSize: '0.875rem', color: '#cbd5e1' }}>
                                {rec.rationale}
                            </p>
                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                {rec.skills.map((skill, idx) => (
                                    <span key={idx} className="badge badge-info">{skill}</span>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

const styles = {
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '1.5rem',
        flexWrap: 'wrap',
        gap: '1rem',
    },
    filters: {
        display: 'flex',
        gap: '0.5rem',
    },
    statBox: {
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        padding: '1rem',
        background: 'rgba(255, 255, 255, 0.03)',
        borderRadius: '0.75rem',
        border: '1px solid rgba(255, 255, 255, 0.05)',
    },
    statValue: {
        fontSize: '1.5rem',
        fontWeight: '700',
        color: '#f1f5f9',
    },
    statLabel: {
        fontSize: '0.75rem',
        color: '#94a3b8',
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
    },
    gapList: {
        maxHeight: '600px',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
    },
    gapCard: {
        padding: '1.25rem',
        background: 'rgba(255, 255, 255, 0.03)',
        borderRadius: '0.75rem',
        border: '1px solid rgba(255, 255, 255, 0.05)',
        transition: 'all 0.25s ease',
    },
    gapHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '1rem',
    },
    gapMetrics: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
        gap: '1rem',
        marginBottom: '1rem',
    },
    metric: {
        display: 'flex',
        flexDirection: 'column',
    },
    metricLabel: {
        fontSize: '0.75rem',
        color: '#94a3b8',
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
        marginBottom: '0.25rem',
    },
    metricValue: {
        fontSize: '1.125rem',
        fontWeight: '600',
        color: '#f1f5f9',
    },
    interpretation: {
        padding: '1rem',
        background: 'rgba(99, 102, 241, 0.05)',
        borderRadius: '0.5rem',
        borderLeft: '3px solid #6366f1',
        marginBottom: '1rem',
    },
    recommendations: {
        marginTop: '2rem',
        paddingTop: '2rem',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
    },
    recommendationCard: {
        padding: '1rem',
        background: 'rgba(99, 102, 241, 0.05)',
        borderRadius: '0.5rem',
        marginBottom: '1rem',
    },
};

export default GapAnalysis;
