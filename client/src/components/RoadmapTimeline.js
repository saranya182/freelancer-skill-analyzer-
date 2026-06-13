import React from 'react';
import { FaCheckCircle, FaClock } from 'react-icons/fa';

function RoadmapTimeline({ paths }) {
    if (!paths || paths.length === 0) {
        return null;
    }

    // Calculate cumulative timeline
    let cumulativeWeeks = 0;
    const timelineItems = paths.map(path => {
        const startWeek = cumulativeWeeks;
        cumulativeWeeks += path.total_duration;
        return {
            ...path,
            startWeek,
            endWeek: cumulativeWeeks
        };
    });

    const totalWeeks = cumulativeWeeks;
    const totalMonths = Math.ceil(totalWeeks / 4);

    return (
        <div className="glass-card">
            <div style={styles.header}>
                <div>
                    <h3>Learning Roadmap Timeline</h3>
                    <p style={{ color: '#94a3b8', fontSize: '0.875rem', margin: '0.25rem 0 0' }}>
                        Total Duration: {totalWeeks} weeks ({totalMonths} months)
                    </p>
                </div>
                <div style={styles.totalROI}>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Total Expected Impact</div>
                    <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#14b8a6' }}>
                        ${timelineItems.reduce((sum, item) => sum + (item.expected_earnings_increase || 0), 0).toFixed(0)}/yr
                    </div>
                </div>
            </div>

            <div style={styles.timeline}>
                {timelineItems.map((item, index) => (
                    <div key={index} style={styles.timelineItem}>
                        <div style={styles.timelineMarker}>
                            <div style={styles.markerDot}></div>
                            {index < timelineItems.length - 1 && <div style={styles.markerLine}></div>}
                        </div>

                        <div style={styles.timelineContent}>
                            <div style={styles.timelineHeader}>
                                <div>
                                    <h4 style={{ margin: 0, color: '#f1f5f9' }}>{item.skill_name}</h4>
                                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', alignItems: 'center' }}>
                                        <FaClock size={14} color="#94a3b8" />
                                        <span style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
                                            Week {item.startWeek + 1} - {item.endWeek} ({item.total_duration} weeks)
                                        </span>
                                    </div>
                                </div>
                                <div style={styles.successBadge}>
                                    <FaCheckCircle size={16} color="#14b8a6" />
                                    <span>{(item.success_probability * 100).toFixed(0)}% Success</span>
                                </div>
                            </div>

                            <div style={styles.timelineDetails}>
                                <div style={styles.detailItem}>
                                    <span style={styles.detailLabel}>ROI Multiplier</span>
                                    <span style={styles.detailValue}>{item.roi_multiplier}x</span>
                                </div>
                                <div style={styles.detailItem}>
                                    <span style={styles.detailLabel}>Earnings Increase</span>
                                    <span style={styles.detailValue}>${item.expected_earnings_increase?.toFixed(0)}/yr</span>
                                </div>
                                <div style={styles.detailItem}>
                                    <span style={styles.detailLabel}>Time to ROI</span>
                                    <span style={styles.detailValue}>{item.time_to_roi_months} months</span>
                                </div>
                            </div>

                            {/* Progress Bar */}
                            <div style={styles.progressSection}>
                                <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.5rem' }}>
                                    Timeline Progress
                                </div>
                                <div className="progress">
                                    <div
                                        className="progress-bar"
                                        style={{
                                            width: `${((item.endWeek - item.startWeek) / totalWeeks) * 100}%`,
                                            background: `linear-gradient(135deg, hsl(${240 + index * 30}, 70%, 60%) 0%, hsl(${240 + index * 30}, 70%, 50%) 100%)`
                                        }}
                                    ></div>
                                </div>
                            </div>

                            {/* Prerequisites */}
                            {item.prerequisites && item.prerequisites.length > 0 && (
                                <div style={styles.prereqSection}>
                                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.5rem' }}>
                                        Prerequisites
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                        {item.prerequisites.map((prereq, idx) => {
                                            const isMet = item.prerequisites_met?.includes(prereq);
                                            return (
                                                <span
                                                    key={idx}
                                                    className={isMet ? 'badge badge-success' : 'badge badge-warning'}
                                                >
                                                    {prereq}
                                                </span>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Summary */}
            <div style={styles.summary}>
                <div className="grid grid-3">
                    <div style={styles.summaryItem}>
                        <div style={styles.summaryValue}>{paths.length}</div>
                        <div style={styles.summaryLabel}>Skills to Learn</div>
                    </div>
                    <div style={styles.summaryItem}>
                        <div style={styles.summaryValue}>{totalMonths}</div>
                        <div style={styles.summaryLabel}>Total Months</div>
                    </div>
                    <div style={styles.summaryItem}>
                        <div style={styles.summaryValue}>
                            {(timelineItems.reduce((sum, item) => sum + item.success_probability, 0) / timelineItems.length * 100).toFixed(0)}%
                        </div>
                        <div style={styles.summaryLabel}>Avg Success Rate</div>
                    </div>
                </div>
            </div>
        </div>
    );
}

const styles = {
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '2rem',
        paddingBottom: '1rem',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
    },
    totalROI: {
        textAlign: 'right',
    },
    timeline: {
        position: 'relative',
    },
    timelineItem: {
        display: 'flex',
        gap: '1.5rem',
        marginBottom: '2rem',
    },
    timelineMarker: {
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
    },
    markerDot: {
        width: '16px',
        height: '16px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        border: '3px solid #0f172a',
        boxShadow: '0 0 0 3px rgba(99, 102, 241, 0.2)',
        zIndex: 1,
    },
    markerLine: {
        width: '2px',
        flex: 1,
        background: 'linear-gradient(180deg, rgba(99, 102, 241, 0.5) 0%, rgba(99, 102, 241, 0.1) 100%)',
        marginTop: '0.5rem',
        minHeight: '100px',
    },
    timelineContent: {
        flex: 1,
        padding: '1rem',
        background: 'rgba(255, 255, 255, 0.03)',
        borderRadius: '0.75rem',
        border: '1px solid rgba(255, 255, 255, 0.05)',
    },
    timelineHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '1rem',
    },
    successBadge: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        padding: '0.5rem 1rem',
        background: 'rgba(20, 184, 166, 0.1)',
        borderRadius: '0.5rem',
        fontSize: '0.875rem',
        fontWeight: '600',
        color: '#14b8a6',
    },
    timelineDetails: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '1rem',
        marginBottom: '1rem',
    },
    detailItem: {
        display: 'flex',
        flexDirection: 'column',
    },
    detailLabel: {
        fontSize: '0.75rem',
        color: '#94a3b8',
        marginBottom: '0.25rem',
    },
    detailValue: {
        fontSize: '1rem',
        fontWeight: '600',
        color: '#f1f5f9',
    },
    progressSection: {
        marginTop: '1rem',
    },
    prereqSection: {
        marginTop: '1rem',
        paddingTop: '1rem',
        borderTop: '1px solid rgba(255, 255, 255, 0.05)',
    },
    summary: {
        marginTop: '2rem',
        paddingTop: '2rem',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
    },
    summaryItem: {
        textAlign: 'center',
    },
    summaryValue: {
        fontSize: '2rem',
        fontWeight: '800',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
    },
    summaryLabel: {
        fontSize: '0.875rem',
        color: '#94a3b8',
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
        marginTop: '0.5rem',
    },
};

export default RoadmapTimeline;
