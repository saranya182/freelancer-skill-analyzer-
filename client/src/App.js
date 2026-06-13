import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import ProfileForm from './components/ProfileForm';
import SkillRadar from './components/SkillRadar';
import GapAnalysis from './components/GapAnalysis';
import PathfinderView from './components/PathfinderView';
import MarketTrends from './components/MarketTrends';
import { FaChartLine, FaUser, FaRocket, FaChartBar, FaHome } from 'react-icons/fa';

function App() {
    const [currentUserId, setCurrentUserId] = useState(localStorage.getItem('currentUserId') || null);

    const handleProfileCreated = (userId) => {
        setCurrentUserId(userId);
        localStorage.setItem('currentUserId', userId);
    };

    const handleLogout = () => {
        setCurrentUserId(null);
        localStorage.removeItem('currentUserId');
        window.location.href = '/profile'; // Redirect to profile page
    };

    return (
        <Router>
            <div className="App">
                {/* Header */}
                <header style={styles.header}>
                    <div className="container" style={styles.headerContent}>
                        <div style={styles.logo}>
                            <FaRocket size={32} color="#6366f1" />
                            <h2 style={styles.logoText}>Skill Gap Analyzer</h2>
                        </div>
                        <nav style={styles.nav}>
                            <Link to="/" style={styles.navLink}>
                                <FaHome /> Home
                            </Link>
                            <Link to="/profile" style={styles.navLink}>
                                <FaUser /> Profile
                            </Link>
                            <Link to="/analysis" style={styles.navLink}>
                                <FaChartLine /> Analysis
                            </Link>
                            <Link to="/pathfinder" style={styles.navLink}>
                                <FaRocket /> Pathfinder
                            </Link>
                            <Link to="/market" style={styles.navLink}>
                                <FaChartBar /> Market
                            </Link>
                            {currentUserId && (
                                <button onClick={handleLogout} style={styles.logoutButton}>
                                    🔄 Switch User
                                </button>
                            )}
                        </nav>
                    </div>
                </header>

                {/* Main Content */}
                <main className="container" style={styles.main}>
                    <Routes>
                        <Route path="/" element={<Dashboard userId={currentUserId} />} />
                        <Route
                            path="/profile"
                            element={<ProfileForm onProfileCreated={handleProfileCreated} userId={currentUserId} />}
                        />
                        <Route path="/analysis" element={
                            currentUserId ? (
                                <div>
                                    <h2 className="mb-3">Skill Analysis</h2>
                                    <div className="grid grid-2">
                                        <SkillRadar userId={currentUserId} />
                                        <GapAnalysis userId={currentUserId} />
                                    </div>
                                </div>
                            ) : (
                                <div className="glass-card text-center">
                                    <h3>No Profile Selected</h3>
                                    <p>Please create or select a profile first.</p>
                                    <Link to="/profile" className="btn btn-primary mt-2">
                                        Create Profile
                                    </Link>
                                </div>
                            )
                        } />
                        <Route path="/pathfinder" element={
                            currentUserId ? (
                                <PathfinderView userId={currentUserId} />
                            ) : (
                                <div className="glass-card text-center">
                                    <h3>No Profile Selected</h3>
                                    <p>Please create or select a profile first.</p>
                                    <Link to="/profile" className="btn btn-primary mt-2">
                                        Create Profile
                                    </Link>
                                </div>
                            )
                        } />
                        <Route path="/market" element={<MarketTrends />} />
                    </Routes>
                </main>

                {/* Footer */}
                <footer style={styles.footer}>
                    <div className="container text-center">
                        <p style={styles.footerText}>
                            Freelancer Skill Gap Analyzer © 2024 | Powered by AI-driven insights
                        </p>
                    </div>
                </footer>
            </div>
        </Router>
    );
}

const styles = {
    header: {
        background: 'rgba(15, 23, 42, 0.8)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        padding: '1rem 0',
        position: 'sticky',
        top: 0,
        zIndex: 1000,
    },
    headerContent: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    logo: {
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
    },
    logoText: {
        margin: 0,
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
    },
    nav: {
        display: 'flex',
        gap: '2rem',
    },
    navLink: {
        color: '#cbd5e1',
        textDecoration: 'none',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        fontWeight: 500,
        transition: 'color 0.25s ease',
        ':hover': {
            color: '#6366f1',
        },
    },
    logoutButton: {
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        border: 'none',
        padding: '0.5rem 1rem',
        borderRadius: '0.5rem',
        fontWeight: 500,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        fontSize: '0.9rem',
    },
    main: {
        minHeight: 'calc(100vh - 200px)',
        paddingTop: '2rem',
        paddingBottom: '2rem',
    },
    footer: {
        background: 'rgba(15, 23, 42, 0.8)',
        backdropFilter: 'blur(10px)',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        padding: '2rem 0',
        marginTop: '4rem',
    },
    footerText: {
        color: '#94a3b8',
        margin: 0,
    },
};

export default App;
