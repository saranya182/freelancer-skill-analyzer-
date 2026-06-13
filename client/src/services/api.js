import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Profile API
export const profileAPI = {
    create: (data) => api.post('/profiles', data),
    getById: (id) => api.get(`/profiles/${id}`),
    getAll: () => api.get('/profiles'),
    update: (id, data) => api.put(`/profiles/${id}`, data),
    delete: (id) => api.delete(`/profiles/${id}`),

    // Skills
    addSkill: (userId, skillData) => api.post(`/profiles/${userId}/skills`, skillData),
    getSkills: (userId) => api.get(`/profiles/${userId}/skills`),
    updateSkill: (userId, skillId, skillData) => api.put(`/profiles/${userId}/skills/${skillId}`, skillData),
    deleteSkill: (userId, skillId) => api.delete(`/profiles/${userId}/skills/${skillId}`),

    // Projects
    addProject: (userId, projectData) => api.post(`/profiles/${userId}/projects`, projectData),
    getProjects: (userId) => api.get(`/profiles/${userId}/projects`),
    updateProject: (userId, projectId, projectData) => api.put(`/profiles/${userId}/projects/${projectId}`, projectData),
    deleteProject: (userId, projectId) => api.delete(`/profiles/${userId}/projects/${projectId}`)
};

// Analysis API
export const analysisAPI = {
    getGapAnalysis: (userId) => api.get(`/analysis/${userId}/gap-analysis`),
    getSkillRadar: (userId) => api.get(`/analysis/${userId}/skill-radar`),
    getComprehensive: (userId) => api.get(`/analysis/${userId}/comprehensive`),
};

// Market API
export const marketAPI = {
    getTrends: () => api.get('/market/trends'),
    getSkillsDemand: () => api.get('/market/skills/demand'),
    getPlatforms: () => api.get('/market/platforms'),
};

// Pathfinder API
export const pathfinderAPI = {
    getPaths: (userId) => api.get(`/pathfinder/${userId}/paths`),
    getROIAnalysis: (userId, skillNames) => api.post('/pathfinder/roi-analysis', { userId, skillNames }),
    getRecommendation: (userId, targetCategory, timeframe) =>
        api.post('/pathfinder/recommend', { userId, targetCategory, timeframe }),
};

export default api;
