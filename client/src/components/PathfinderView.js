import React, { useState, useEffect } from 'react';
import { pathfinderAPI } from '../services/api';
import { FaRocket, FaClock, FaChartLine, FaDollarSign, FaCheckCircle } from 'react-icons/fa';
import RoadmapTimeline from './RoadmapTimeline';

function PathfinderView({ userId }) {
    const [paths, setPaths] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedPath, setSelectedPath] = useState(null);

    useEffect(() => {
        loadPaths();
    }, [userId]);

    const loadPaths = async () => {
        try {
            setLoading(true);
            const response = await pathfinderAPI.getPaths(userId);
            setPaths(response.data.paths || []);
        } catch (error) {
            console.error('Error loading paths:', error);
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

    if (!paths || paths.length === 0) {
        return (
            <div className="glass-card text-center">
                <h3>No Learning Paths Available</h3>
                <p>Complete your profile and run gap analysis first</p>
            </div>
        );
    }

    return (
        <div className="fade-in">
            <h2 className="mb-3">Personalized Learning Paths</h2>

            {/* Timeline View */}
            {selectedPath && (
                <div className="mb-3">
                    <RoadmapTimeline paths={[selectedPath]} />
                    <button
                        onClick={() => setSelectedPath(null)}
                        className="btn btn-outline mt-2"
                    >
                        Back to All Paths
                    </button>
                </div>
            )}

            {/* Paths Grid */}
            {!selectedPath && (
                <div className="grid grid-2">
                    {paths.map((path, index) => (
                        <div key={index} className="glass-card" style={styles.pathCard}>
                            <div style={styles.pathHeader}>
                                <div>
                                    <h3 style={{ margin: 0, color: '#f1f5f9' }}>{path.skill_name}</h3>
                                    <span className="badge badge-info" style={{ marginTop: '0.5rem' }}>
                                        {path.category}
                                    </span>
                                </div>
                                <div style={styles.priorityBadge}>
                                    <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Priority</span>
                                    <span style={{ fontSize: '1.5rem', fontWeight: '700', color: '#6366f1' }}>
                                        #{path.priority_rank}
                                    </span>
                                </div>
                            </div>

                            {/* Key Metrics */}
                            <div className="grid grid-2 mt-2 mb-2">
                                <div style={styles.metricBox}>
                                    <FaClock size={20} color="#6366f1" />
                                    <div>
                                        <div style={styles.metricValue}>{path.total_duration} weeks</div>
                                        <div style={styles.metricLabel}>Duration</div>
                                    </div>
                                </div>
                                <div style={styles.metricBox}>
                                    <FaChartLine size={20} color="#14b8a6" />
                                    <div>
                                        <div style={styles.metricValue}>{(path.success_probability * 100).toFixed(0)}%</div>
                                        <div style={styles.metricLabel}>Success Rate</div>
                                    </div>
                                </div>
                            </div>

                            {/* ROI Information */}
                            <div style={styles.roiSection}>
                                <div style={styles.roiHeader}>
                                    <FaDollarSign size={18} color="#f59e0b" />
                                    <span style={{ fontWeight: '600', color: '#f1f5f9' }}>ROI Projection</span>
                                </div>
                                <div className="grid grid-2" style={{ marginTop: '0.75rem' }}>
                                    <div>
                                        <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Expected Increase</div>
                                        <div style={{ fontSize: '1.25rem', fontWeight: '700', color: '#14b8a6' }}>
                                            ${path.expected_earnings_increase?.toFixed(0)}/yr
                                        </div>
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Time to ROI</div>
                                        <div style={{ fontSize: '1.25rem', fontWeight: '700', color: '#6366f1' }}>
                                            {path.time_to_roi_months} months
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Prerequisites */}
                            {path.prerequisites && path.prerequisites.length > 0 && (
                                <div style={styles.prereqSection}>
                                    <div style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem', color: '#cbd5e1' }}>
                                        Prerequisites
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                        {path.prerequisites.map((prereq, idx) => {
                                            const isMet = path.prerequisites_met?.includes(prereq);
                                            return (
                                                <span
                                                    key={idx}
                                                    className={isMet ? 'badge badge-success' : 'badge badge-warning'}
                                                    style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                                                >
                                                    {isMet && <FaCheckCircle size={12} />}
                                                    {prereq}
                                                </span>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* Interpretation */}
                            <div style={styles.interpretation}>
                                <p style={{ margin: 0, fontSize: '0.875rem', color: '#cbd5e1' }}>
                                    {path.interpretation}
                                </p>
                            </div>

                            {/* Resources */}
                            {path.resources && path.resources.length > 0 && (
                                <div style={styles.resourcesSection}>
                                    <div style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.5rem', color: '#cbd5e1' }}>
                                        Learning Resources
                                    </div>
                                    <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.875rem', color: '#94a3b8' }}>
                                        {path.resources.slice(0, 3).map((resource, idx) => (
                                            <li key={idx}>{resource}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* Action Button */}
                            <button
                                onClick={() => setSelectedPath(path)}
                                className="btn btn-primary"
                                style={{ width: '100%', marginTop: '1rem' }}
                            >
                                <FaRocket /> View Learning Timeline
                            </button>

                            {/* Path Score */}
                            <div style={{ marginTop: '1rem' }}>
                                <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.5rem' }}>
                                    Path Score: {path.path_score}/1.00
                                </div>
                                <div className="progress">
                                    <div
                                        className="progress-bar"
                                        style={{ width: `${path.path_score * 100}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

const styles = {
    pathCard: {
        transition: 'all 0.25s ease',
    },
    pathHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        paddingBottom: '1rem',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
    },
    priorityBadge: {
        textAlign: 'center',
    },
    metricBox: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '0.75rem',
        background: 'rgba(255, 255, 255, 0.03)',
        borderRadius: '0.5rem',
    },
    metricValue: {
        fontSize: '1.125rem',
        fontWeight: '700',
        color: '#f1f5f9',
    },
    metricLabel: {
        fontSize: '0.75rem',
        color: '#94a3b8',
        textTransform: 'uppercase',
    },
    roiSection: {
        padding: '1rem',
        background: 'rgba(245, 158, 11, 0.05)',
        borderRadius: '0.5rem',
        border: '1px solid rgba(245, 158, 11, 0.2)',
        marginTop: '1rem',
    },
    roiHeader: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
    },
    prereqSection: {
        marginTop: '1rem',
        padding: '1rem',
        background: 'rgba(255, 255, 255, 0.02)',
        borderRadius: '0.5rem',
    },
    interpretation: {
        marginTop: '1rem',
        padding: '1rem',
        background: 'rgba(99, 102, 241, 0.05)',
        borderRadius: '0.5rem',
        borderLeft: '3px solid #6366f1',
    },
    resourcesSection: {
        marginTop: '1rem',
        padding: '1rem',
        background: 'rgba(255, 255, 255, 0.02)',
        borderRadius: '0.5rem',
    },
};

export default PathfinderView;
