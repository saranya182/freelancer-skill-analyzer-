import React, { useState, useEffect } from 'react';
import { Radar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend
} from 'chart.js';
import { analysisAPI } from '../services/api';

ChartJS.register(
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend
);

function SkillRadar({ userId }) {
    const [radarData, setRadarData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadRadarData();
    }, [userId]);

    const loadRadarData = async () => {
        try {
            setLoading(true);
            const response = await analysisAPI.getSkillRadar(userId);
            setRadarData(response.data.radarData);
        } catch (error) {
            console.error('Error loading radar data:', error);
        } finally {
            setLoading(false);
        }
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            r: {
                beginAtZero: true,
                max: 5,
                ticks: {
                    stepSize: 1,
                    color: '#94a3b8',
                    backdropColor: 'transparent'
                },
                grid: {
                    color: 'rgba(255, 255, 255, 0.1)'
                },
                pointLabels: {
                    color: '#cbd5e1',
                    font: {
                        size: 12,
                        weight: '500'
                    }
                }
            }
        },
        plugins: {
            legend: {
                position: 'bottom',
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
                padding: 12,
                displayColors: true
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

    if (!radarData || !radarData.labels || radarData.labels.length === 0) {
        return (
            <div className="glass-card text-center" style={{ minHeight: '400px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <h3>No Skills Data</h3>
                <p>Add skills to your profile to see the radar chart</p>
            </div>
        );
    }

    return (
        <div className="glass-card">
            <h3 className="mb-2">Skill Radar Chart</h3>
            <p style={{ color: '#94a3b8', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
                Compare your proficiency levels against market demand
            </p>
            <div style={{ height: '400px' }}>
                <Radar data={radarData} options={options} />
            </div>
        </div>
    );
}

export default SkillRadar;
