import React, { useState, useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
} from 'chart.js';
import { marketAPI } from '../services/api';
import { FaArrowUp, FaArrowDown, FaMinus } from 'react-icons/fa';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);

function MarketTrends() {
    const [trends, setTrends] = useState([]);
    const [skillsDemand, setSkillsDemand] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadMarketData();
    }, []);

    const loadMarketData = async () => {
        try {
            setLoading(true);
            const [trendsRes, skillsRes] = await Promise.all([
                marketAPI.getTrends(),
                marketAPI.getSkillsDemand()
            ]);

            setTrends(trendsRes.data.trends || []);
            setSkillsDemand(skillsRes.data.skills || []);
        } catch (error) {
            console.error('Error loading market data:', error);
        } finally {
            setLoading(false);
        }
    };

    const getTrendIcon = (direction) => {
        if (direction === 'up') return <FaArrowUp color="#14b8a6" />;
        if (direction === 'down') return <FaArrowDown color="#ef4444" />;
        return <FaMinus color="#94a3b8" />;
    };

    // Prepare chart data
    const chartData = {
        labels: trends.slice(0, 8).map(t => t.job_category),
        datasets: [
            {
                label: 'Avg Earnings ($)',
                data: trends.slice(0, 8).map(t => t.avg_earnings),
                backgroundColor: 'rgba(99, 102, 241, 0.6)',
                borderColor: 'rgba(99, 102, 241, 1)',
                borderWidth: 1,
            },
            {
                label: 'Demand Score',
                data: trends.slice(0, 8).map(t => t.demand_score * 1000), // Scale for visibility
                backgroundColor: 'rgba(20, 184, 166, 0.6)',
                borderColor: 'rgba(20, 184, 166, 1)',
                borderWidth: 1,
            }
        ]
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            y: {
                beginAtZero: true,
                ticks: {
                    color: '#94a3b8'
                },
                grid: {
                    color: 'rgba(255, 255, 255, 0.1)'
                }
            },
            x: {
                ticks: {
                    color: '#94a3b8'
                },
                grid: {
                    color: 'rgba(255, 255, 255, 0.1)'
                }
            }
        },
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    color: '#cbd5e1',
                    padding: 20,
                    font: {
                        size: 13,
                        weight: '500'
                    }
                }
            },
            tooltip: {
                backgroundColor: 'rgba(15, 23, 42, 0.9)',
                titleColor: '#f1f5f9',
                bodyColor: '#cbd5e1',
                borderColor: 'rgba(99, 102, 241, 0.5)',
                borderWidth: 1,
                padding: 12
            }
        }
    };

    if (loading) {
        return (
            <div className="glass-card" style={{ minHeight: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="fade-in">
            <h2 className="mb-3">Market Trends & Insights</h2>

            {/* Chart */}
            <div className="glass-card mb-3">
                <h3 className="mb-2">Category Performance</h3>
                <div style={{ height: '400px' }}>
                    <Bar data={chartData} options={chartOptions} />
                </div>
            </div>

            {/* Trends Grid */}
            <div className="grid grid-3 mb-3">
                {trends.slice(0, 6).map((trend, index) => (
                    <div key={index} className="glass-card">
                        <div style={styles.trendHeader}>
                            <h4 style={{ margin: 0 }}>{trend.job_category}</h4>
                            {getTrendIcon(trend.trend_direction)}
                        </div>
                        <div style={styles.trendMetrics}>
                            <div style={styles.metric}>
                                <span style={styles.metricLabel}>Avg Earnings</span>
                                <span style={styles.metricValue}>${trend.avg_earnings?.toFixed(0)}</span>
                            </div>
                            <div style={styles.metric}>
                                <span style={styles.metricLabel}>Hourly Rate</span>
                                <span style={styles.metricValue}>${trend.avg_hourly_rate?.toFixed(0)}</span>
                            </div>
                            <div style={styles.metric}>
                                <span style={styles.metricLabel}>Demand Score</span>
                                <span style={{ ...styles.metricValue, color: '#14b8a6' }}>
                                    {trend.demand_score?.toFixed(1)}/5
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Top Skills in Demand */}
            <div className="glass-card">
                <h3 className="mb-2">Top Skills in Demand</h3>
                <div style={styles.skillsGrid}>
                    {skillsDemand.slice(0, 12).map((skill, index) => (
                        <div key={index} style={styles.skillCard}>
                            <div style={styles.skillHeader}>
                                <strong>{skill.skill_name}</strong>
                                <span className="badge badge-info">{skill.category}</span>
                            </div>
                            <div style={styles.skillMetrics}>
                                <div>
                                    <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Market Demand</div>
                                    <div className="progress mt-1">
                                        <div
                                            className="progress-bar"
                                            style={{ width: `${(skill.market_demand / 5) * 100}%` }}
                                        ></div>
                                    </div>
                                    <div style={{ fontSize: '0.875rem', color: '#cbd5e1', marginTop: '0.25rem' }}>
                                        {skill.market_demand}/5
                                    </div>
                                </div>
                                <div style={{ marginTop: '0.75rem' }}>
                                    <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Salary Impact</div>
                                    <div style={{ fontSize: '1.125rem', fontWeight: '600', color: '#14b8a6' }}>
                                        +${skill.avg_salary_impact}/yr
                                    </div>
                                </div>
                                <div style={{ marginTop: '0.5rem' }}>
                                    <span className={`badge ${skill.learning_difficulty <= 2 ? 'badge-success' :
                                        skill.learning_difficulty <= 3 ? 'badge-warning' :
                                            'badge-danger'
                                        }`}>
                                        Difficulty: {skill.learning_difficulty}/5
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

const styles = {
    trendHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '1rem',
        paddingBottom: '0.75rem',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
    },
    trendMetrics: {
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
    },
    metric: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    metricLabel: {
        fontSize: '0.875rem',
        color: '#94a3b8',
    },
    metricValue: {
        fontSize: '1.125rem',
        fontWeight: '600',
        color: '#f1f5f9',
    },
    skillsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '1rem',
    },
    skillCard: {
        padding: '1rem',
        background: 'rgba(255, 255, 255, 0.03)',
        borderRadius: '0.5rem',
        border: '1px solid rgba(255, 255, 255, 0.05)',
        transition: 'all 0.25s ease',
    },
    skillHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '0.75rem',
    },
    skillMetrics: {
        fontSize: '0.875rem',
    },
};

export default MarketTrends;
