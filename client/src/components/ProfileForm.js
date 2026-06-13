import React, { useState, useEffect } from 'react';
import { profileAPI } from '../services/api';
import { FaPlus, FaTrash } from 'react-icons/fa';

function ProfileForm({ onProfileCreated, userId }) {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        experience_level: 'Beginner',
        platform: 'Upwork',
        hourly_rate: 25
    });

    const [skills, setSkills] = useState([]);
    const [newSkill, setNewSkill] = useState({
        skill_name: '',
        proficiency_level: 3,
        years_experience: 0,
        last_used: new Date().toISOString().split('T')[0]
    });

    const [projects, setProjects] = useState([]);
    const [newProject, setNewProject] = useState({
        project_title: '',
        description: '',
        skills_used: '',
        duration_months: 1,
        earnings: 0,
        client_rating: 5
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [isEditing, setIsEditing] = useState(false);

    // New state for user selection
    const [allProfiles, setAllProfiles] = useState([]);
    const [showUserSelector, setShowUserSelector] = useState(false);

    useEffect(() => {
        if (userId) {
            loadProfile();
            loadSkills();
            loadProjects();
        }
        // Load all profiles for selection
        loadAllProfiles();
    }, [userId]);

    const loadAllProfiles = async () => {
        try {
            const response = await profileAPI.getAll();
            setAllProfiles(response.data.profiles || []);
        } catch (error) {
            console.error('Error loading profiles:', error);
        }
    };

    const loadSkills = async () => {
        try {
            const response = await profileAPI.getSkills(userId);
            setSkills(response.data.skills || []);
        } catch (error) {
            console.error('Error loading skills:', error);
        }
    };

    const loadProjects = async () => {
        try {
            const response = await profileAPI.getProjects(userId);
            setProjects(response.data.projects || []);
        } catch (error) {
            console.error('Error loading projects:', error);
        }
    };

    const loadProfile = async () => {
        try {
            const profileRes = await profileAPI.getById(userId);
            setFormData(profileRes.data.profile);
            await loadSkills();
            await loadProjects();
        } catch (error) {
            console.error('Error loading profile:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        try {
            // First, check if a user with this name and email already exists
            const response = await profileAPI.getAll();
            const existingProfile = response.data.profiles.find(
                p => p.name.toLowerCase() === formData.name.toLowerCase() &&
                    p.email.toLowerCase() === formData.email.toLowerCase()
            );

            if (existingProfile) {
                // User exists! Load their profile instead of creating new one
                setMessage(`✅ Welcome back, ${existingProfile.name}! Loading your profile...`);
                setTimeout(() => {
                    handleLoadUser(existingProfile.id);
                }, 1000);
            } else {
                // Create new profile
                const res = await profileAPI.create(formData);
                const newUserId = res.data.profile.id;
                setMessage('Profile created successfully! You can now add skills and projects.');
                onProfileCreated(newUserId);
            }
        } catch (error) {
            setMessage('Error: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async () => {
        setLoading(true);
        setMessage('');

        try {
            await profileAPI.update(userId, formData);
            setMessage('Profile updated successfully!');
            setIsEditing(false);
            loadAllProfiles(); // Refresh the profiles list
        } catch (error) {
            setMessage('Error updating profile: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleLoadUser = (selectedUserId) => {
        if (selectedUserId) {
            localStorage.setItem('currentUserId', selectedUserId);
            onProfileCreated(selectedUserId);
            setShowUserSelector(false);
            setMessage(`Loaded profile for User ID: ${selectedUserId}`);
        }
    };

    const handleAddSkill = async () => {
        if (!newSkill.skill_name) {
            setMessage('Please enter a skill name');
            return;
        }

        try {
            await profileAPI.addSkill(userId, newSkill);
            setMessage('Skill added successfully!');
            setNewSkill({
                skill_name: '',
                proficiency_level: 3,
                years_experience: 0,
                last_used: new Date().toISOString().split('T')[0]
            });
            loadProfile();
        } catch (error) {
            setMessage('Error adding skill: ' + error.message);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSkillChange = (e) => {
        setNewSkill({
            ...newSkill,
            [e.target.name]: e.target.value
        });
    };

    const handleProjectChange = (e) => {
        setNewProject({
            ...newProject,
            [e.target.name]: e.target.value
        });
    };

    const handleAddProject = async () => {
        if (!newProject.project_title) {
            setMessage('Please enter a project title');
            return;
        }

        try {
            await profileAPI.addProject(userId, newProject);
            setMessage('Project added successfully!');
            setNewProject({
                project_title: '',
                description: '',
                skills_used: '',
                duration_months: 1,
                earnings: 0,
                client_rating: 5
            });
            loadProfile();
        } catch (error) {
            setMessage('Error adding project: ' + error.message);
        }
    };

    return (
        <div style={styles.container}>
            <h2 style={styles.title}>
                {userId ? '👤 User Profile' : '✨ Create Your Profile'}
            </h2>

            {message && (
                <div style={{
                    ...styles.message,
                    backgroundColor: message.includes('Error') ? '#fee2e2' : '#d1fae5',
                    color: message.includes('Error') ? '#991b1b' : '#065f46',
                    borderColor: message.includes('Error') ? '#ef4444' : '#14b8a6'
                }}>
                    {message}
                </div>
            )}

            <div className="grid grid-2">
                {/* Profile Form */}
                <div className="glass-card">
                    <h3>Basic Information</h3>
                    <form onSubmit={handleSubmit}>
                        <div className="input-group">
                            <label>Name *</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                disabled={userId && !isEditing}
                            />
                        </div>

                        <div className="input-group">
                            <label>Email *</label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                disabled={userId && !isEditing}
                            />
                        </div>

                        <div className="input-group">
                            <label>Experience Level *</label>
                            <select
                                name="experience_level"
                                value={formData.experience_level}
                                onChange={handleChange}
                                disabled={userId && !isEditing}
                            >
                                <option value="Beginner">Beginner</option>
                                <option value="Intermediate">Intermediate</option>
                                <option value="Expert">Expert</option>
                            </select>
                        </div>

                        <div className="input-group">
                            <label>Primary Platform *</label>
                            <select
                                name="platform"
                                value={formData.platform}
                                onChange={handleChange}
                                disabled={userId && !isEditing}
                            >
                                <option value="Upwork">Upwork</option>
                                <option value="Fiverr">Fiverr</option>
                                <option value="Freelancer.com">Freelancer.com</option>
                                <option value="Toptal">Toptal</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div className="input-group">
                            <label>Hourly Rate ($) *</label>
                            <input
                                type="number"
                                name="hourly_rate"
                                min="1"
                                step="1"
                                value={formData.hourly_rate}
                                onChange={handleChange}
                                disabled={userId && !isEditing}
                            />
                        </div>

                        {!userId && (
                            <button type="submit" className="btn btn-primary" disabled={loading}>
                                {loading ? 'Creating...' : 'Create Profile'}
                            </button>
                        )}

                        {userId && (
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                {!isEditing ? (
                                    <button
                                        type="button"
                                        className="btn btn-outline"
                                        onClick={() => setIsEditing(true)}
                                    >
                                        Edit Profile
                                    </button>
                                ) : (
                                    <>
                                        <button
                                            type="button"
                                            className="btn btn-primary"
                                            onClick={handleUpdate}
                                            disabled={loading}
                                        >
                                            {loading ? 'Saving...' : 'Save Changes'}
                                        </button>
                                        <button
                                            type="button"
                                            className="btn btn-outline"
                                            onClick={() => {
                                                setIsEditing(false);
                                                loadProfile();
                                            }}
                                        >
                                            Cancel
                                        </button>
                                    </>
                                )}
                            </div>
                        )}
                    </form>
                </div>

                {/* Skills Management */}
                <div className="glass-card">
                    <h3>Your Skills</h3>

                    {userId && (
                        <>
                            <div style={styles.skillsList}>
                                {skills.map((skill, index) => (
                                    <div key={index} style={styles.skillCard}>
                                        <div>
                                            <strong>{skill.skill_name}</strong>
                                            <div style={styles.skillMeta}>
                                                <span className="badge badge-info">Level {skill.proficiency_level}</span>
                                                <span style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
                                                    {skill.years_experience} years
                                                </span>
                                            </div>
                                        </div>
                                        <div className="progress mt-1">
                                            <div
                                                className="progress-bar"
                                                style={{ width: `${(skill.proficiency_level / 5) * 100}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div style={styles.addSkillForm}>
                                <h4>Add New Skill</h4>
                                <div className="input-group">
                                    <label>Skill Name</label>
                                    <input
                                        type="text"
                                        name="skill_name"
                                        value={newSkill.skill_name}
                                        onChange={handleSkillChange}
                                        placeholder="e.g., React, Python, UI/UX Design"
                                    />
                                </div>

                                <div className="grid grid-2">
                                    <div className="input-group">
                                        <label>Proficiency (1-5)</label>
                                        <input
                                            type="number"
                                            name="proficiency_level"
                                            min="1"
                                            max="5"
                                            value={newSkill.proficiency_level}
                                            onChange={handleSkillChange}
                                        />
                                    </div>

                                    <div className="input-group">
                                        <label>Years Experience</label>
                                        <input
                                            type="number"
                                            name="years_experience"
                                            min="0"
                                            step="0.5"
                                            value={newSkill.years_experience}
                                            onChange={handleSkillChange}
                                        />
                                    </div>
                                </div>

                                <div className="input-group">
                                    <label>Last Used</label>
                                    <input
                                        type="date"
                                        name="last_used"
                                        value={newSkill.last_used}
                                        onChange={handleSkillChange}
                                    />
                                </div>

                                <button onClick={handleAddSkill} className="btn btn-primary">
                                    <FaPlus /> Add Skill
                                </button>
                            </div>
                        </>
                    )}

                    {!userId && (
                        <p style={{ color: '#94a3b8' }}>Create a profile first to add skills</p>
                    )}
                </div>
            </div>

            {/* Add Projects Section */}
            {userId && (
                <div className="glass-card mt-3">
                    <h3>Project History</h3>
                    <p style={{ color: '#94a3b8', marginBottom: '1.5rem' }}>
                        Add your completed projects to improve skill analysis accuracy
                    </p>

                    <div className="grid grid-2">
                        <div className="input-group">
                            <label>Project Title *</label>
                            <input
                                type="text"
                                name="project_title"
                                value={newProject.project_title}
                                onChange={handleProjectChange}
                                placeholder="e.g., E-commerce Website Development"
                            />
                        </div>

                        <div className="input-group">
                            <label>Skills Used (comma-separated) *</label>
                            <input
                                type="text"
                                name="skills_used"
                                value={newProject.skills_used}
                                onChange={handleProjectChange}
                                placeholder="e.g., React, Node.js, MongoDB"
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label>Description</label>
                        <textarea
                            name="description"
                            value={newProject.description}
                            onChange={handleProjectChange}
                            rows="3"
                            placeholder="Brief description of the project..."
                            style={{
                                width: '100%',
                                padding: '0.75rem',
                                background: 'rgba(255, 255, 255, 0.05)',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                borderRadius: '0.5rem',
                                color: '#e2e8f0',
                                fontSize: '1rem',
                                fontFamily: 'inherit'
                            }}
                        />
                    </div>

                    <div className="grid grid-3">
                        <div className="input-group">
                            <label>Duration (months)</label>
                            <input
                                type="number"
                                name="duration_months"
                                min="0.25"
                                step="0.25"
                                value={newProject.duration_months}
                                onChange={handleProjectChange}
                            />
                        </div>

                        <div className="input-group">
                            <label>Earnings ($)</label>
                            <input
                                type="number"
                                name="earnings"
                                min="0"
                                step="50"
                                value={newProject.earnings}
                                onChange={handleProjectChange}
                            />
                        </div>

                        <div className="input-group">
                            <label>Client Rating (1-5)</label>
                            <input
                                type="number"
                                name="client_rating"
                                min="1"
                                max="5"
                                step="0.5"
                                value={newProject.client_rating}
                                onChange={handleProjectChange}
                            />
                        </div>
                    </div>

                    <button onClick={handleAddProject} className="btn btn-primary mt-2">
                        <FaPlus /> Add Project
                    </button>

                    {/* Display existing projects */}
                    {projects.length > 0 && (
                        <div style={{ marginTop: '2rem' }}>
                            <h4>Your Projects ({projects.length})</h4>
                            <div className="grid grid-3 mt-2">
                                {projects.map((project, index) => (
                                    <div key={index} style={styles.projectCard}>
                                        <h4>{project.project_title}</h4>
                                        <div style={styles.projectMeta}>
                                            <span className="badge badge-info">{project.category || 'General'}</span>
                                            <span style={{ fontSize: '0.875rem', color: '#94a3b8' }}>
                                                ${project.earnings}
                                            </span>
                                        </div>
                                        <div style={{ marginTop: '0.5rem' }}>
                                            <span style={{ fontSize: '0.875rem', color: '#cbd5e1' }}>
                                                ⭐ {project.client_rating}/5
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

const styles = {
    skillsList: {
        maxHeight: '300px',
        overflowY: 'auto',
        marginBottom: '1.5rem',
    },
    skillCard: {
        padding: '0.75rem',
        marginBottom: '0.75rem',
        background: 'rgba(255, 255, 255, 0.03)',
        borderRadius: '0.5rem',
        border: '1px solid rgba(255, 255, 255, 0.05)',
    },
    skillMeta: {
        display: 'flex',
        gap: '0.5rem',
        alignItems: 'center',
        marginTop: '0.25rem',
    },
    addSkillForm: {
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        paddingTop: '1.5rem',
    },
    projectCard: {
        padding: '1rem',
        background: 'rgba(255, 255, 255, 0.03)',
        borderRadius: '0.5rem',
        border: '1px solid rgba(255, 255, 255, 0.05)',
    },
    projectMeta: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: '0.5rem',
    },
};

export default ProfileForm;
