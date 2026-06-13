import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { analysisAPI, profileAPI } from '../services/api';
import { FaUser, FaChartLine, FaRocket, FaBullseye } from 'react-icons/fa';

function Dashboard({ userId }) {
    const [profile, setProfile] = useState(null);
    const [analysis, setAnalysis] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (userId) {
            loadDashboardData();
        } else {
            setLoading(false);
        }
    }, [userId]);

    const loadDashboardData = async () => {
        try {
            setLoading(true);
            const [profileRes, analysisRes] = await Promise.all([
                profileAPI.getById(userId),
                analysisAPI.getComprehensive(userId).catch(() => null)
            ]);

            setProfile(profileRes.data.profile);
            setAnalysis(analysisRes?.data);
        } catch (error) {
            console.error('Error loading dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center" style={{ minHeight: '400px' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    if (!userId) {
        return (
            <div className="fade-in">
                <div style={styles.hero}>
                    <h1 style={styles.heroTitle}>Welcome to Skill Gap Analyzer</h1>
                    <p style={styles.heroSubtitle}>
                        Analyze your freelance skills, identify market gaps, and get personalized upskilling recommendations with ROI projections
                    </p>
                    <Link to="/profile" className="btn btn-primary" style={styles.ctaButton}>
                        <FaUser /> Get Started
                    </Link>
                </div>

                <div className="grid grid-3 mt-3">
                    <div className="glass-card text-center">
                        <FaChartLine size={48} color="#6366f1" style={{ margin: '0 auto 1rem' }} />
                        <h3>Skill Analysis</h3>
                        <p>Visualize your skills with interactive radar charts and compare against market demand</p>
                    </div>
                    <div className="glass-card text-center">
                        <FaBullseye size={48} color="#ec4899" style={{ margin: '0 auto 1rem' }} />
                        <h3>Gap Detection</h3>
                        <p>Identify skill gaps with precision scoring and get actionable recommendations</p>
                    </div>
                    <div className="glass-card text-center">
                        <FaRocket size={48} color="#14b8a6" style={{ margin: '0 auto 1rem' }} />
                        <h3>Upskilling Paths</h3>
                        <p>Get personalized learning paths with success probability and ROI calculations</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="fade-in">
            <div style={styles.welcomeSection}>
                <h1>Welcome back, {profile?.name || 'User'}!</h1>
                <p style={styles.subtitle}>Here's your skill development overview</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-3 mb-3">
                <div className="stat-card">
                    <div className="stat-value">{analysis?.skills?.length || 0}</div>
                    <div className="stat-label">Total Skills</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">{analysis?.projectStats?.total_projects || 0}</div>
                    <div className="stat-label">Projects Completed</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">
                        ${(analysis?.projectStats?.avg_earnings || 0).toFixed(0)}
                    </div>
                    <div className="stat-label">Avg Earnings</div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-2">
                <div className="glass-card">
                    <h3>Top Skills</h3>
                    {analysis?.insights?.top_skills?.slice(0, 5).map((skill, index) => (
                        <div key={index} style={styles.skillItem}>
                            <div>
                                <strong>{skill.skill_name}</strong>
                                <span className="badge badge-info" style={{ marginLeft: '0.5rem' }}>
                                    Level {skill.proficiency_level}
                                </span>
                            </div>
                            <div className="progress">
                                <div
                                    className="progress-bar"
                                    style={{ width: `${(skill.proficiency_level / 5) * 100}%` }}
                                ></div>
                            </div>
                        </div>
                    )) || <p>No skills added yet</p>}
                    <Link to="/profile" className="btn btn-outline mt-2">
                        Manage Skills
                    </Link>
                </div>

                <div className="glass-card">
                    <h3>Biggest Gaps</h3>
                    {analysis?.insights?.biggest_gaps?.slice(0, 5).map((skill, index) => (
                        <div key={index} style={styles.gapItem}>
                            <div>
                                <strong>{skill.skill_name}</strong>
                                <span className="badge badge-warning" style={{ marginLeft: '0.5rem' }}>
                                    Gap: {skill.gap.toFixed(1)}
                                </span>
                            </div>
                            <p style={{ fontSize: '0.875rem', color: '#94a3b8', margin: '0.25rem 0 0' }}>
                                Market demand: {skill.market_demand}/5
                            </p>
                        </div>
                    )) || <p>Run analysis to see gaps</p>}
                    <Link to="/analysis" className="btn btn-outline mt-2">
                        View Full Analysis
                    </Link>
                </div>
            </div>

            {/* Quick Links */}
            <div className="grid grid-3 mt-3">
                <Link to="/analysis" className="glass-card" style={styles.actionCard}>
                    <FaChartLine size={32} color="#6366f1" />
                    <h3>Skill Analysis</h3>
                    <p>View detailed skill radar and gap analysis</p>
                </Link>
                <Link to="/pathfinder" className="glass-card" style={styles.actionCard}>
                    <FaRocket size={32} color="#ec4899" />
                    <h3>Learning Paths</h3>
                    <p>Get personalized upskilling recommendations</p>
                </Link>
                <Link to="/market" className="glass-card" style={styles.actionCard}>
                    <FaBullseye size={32} color="#14b8a6" />
                    <h3>Market Trends</h3>
                    <p>Explore current market demand and trends</p>
                </Link>
            </div>
        </div>
    );
}

const styles = {
    hero: {
        textAlign: 'center',
        padding: '4rem 2rem',
        background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)',
        borderRadius: '1.5rem',
        marginBottom: '2rem',
    },
    heroTitle: {
        fontSize: '3.5rem',
        marginBottom: '1rem',
    },
    heroSubtitle: {
        fontSize: '1.25rem',
        color: '#cbd5e1',
        maxWidth: '800px',
        margin: '0 auto 2rem',
    },
    ctaButton: {
        fontSize: '1.125rem',
        padding: '1rem 2rem',
    },
    welcomeSection: {
        marginBottom: '2rem',
    },
    subtitle: {
        fontSize: '1.125rem',
        color: '#cbd5e1',
    },
    skillItem: {
        marginBottom: '1rem',
        padding: '0.75rem 0',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
    },
    gapItem: {
        marginBottom: '1rem',
        padding: '0.75rem 0',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
    },
    actionCard: {
        textDecoration: 'none',
        textAlign: 'center',
        transition: 'all 0.25s ease',
    },
};

export default Dashboard;
