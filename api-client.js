/**
 * API Client Utility
 * Use this in your index.html and admin.html to communicate with the backend
 * Add this script to both HTML files: <script src="/utils/api-client.js"></script>
 */

class APIClient {
  constructor(baseURL = '') {
    this.baseURL = baseURL;
    this.token = localStorage.getItem('authToken') || null;
  }

  /**
   * Set authentication token
   */
  setToken(token) {
    this.token = token;
    localStorage.setItem('authToken', token);
  }

  /**
   * Get authentication token
   */
  getToken() {
    return this.token;
  }

  /**
   * Clear authentication token
   */
  clearToken() {
    this.token = null;
    localStorage.removeItem('authToken');
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated() {
    return this.token !== null;
  }

  /**
   * Make API request with headers
   */
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };

    // Add authorization token if available
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    const config = {
      ...options,
      headers
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}`);
      }

      return data;
    } catch (err) {
      console.error('API Error:', err);
      throw err;
    }
  }

  // ============ AUTHENTICATION ============

  async login(email, password) {
    const data = await this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    if (data.token) {
      this.setToken(data.token);
    }

    return data;
  }

  async logout() {
    await this.request('/api/auth/logout', { method: 'POST' });
    this.clearToken();
  }

  async verifyToken() {
    return await this.request('/api/auth/verify');
  }

  async refreshToken() {
    const data = await this.request('/api/auth/refresh', { method: 'POST' });

    if (data.token) {
      this.setToken(data.token);
    }

    return data;
  }

  // ============ CONTENT ============

  async getContent(limit = 50) {
    return await this.request(`/api/content?limit=${limit}`);
  }

  async getContentBySlug(slug) {
    return await this.request(`/api/content/${slug}`);
  }

  async createContent(contentData) {
    return await this.request('/api/content', {
      method: 'POST',
      body: JSON.stringify(contentData)
    });
  }

  async updateContent(id, contentData) {
    return await this.request(`/api/content/${id}`, {
      method: 'PUT',
      body: JSON.stringify(contentData)
    });
  }

  async deleteContent(id) {
    return await this.request(`/api/content/${id}`, { method: 'DELETE' });
  }

  // ============ PROJECTS ============

  async getProjects(featured = false) {
    const query = featured ? '?featured=true' : '';
    return await this.request(`/api/projects${query}`);
  }

  async getProjectBySlug(slug) {
    return await this.request(`/api/projects/${slug}`);
  }

  async createProject(projectData) {
    return await this.request('/api/projects', {
      method: 'POST',
      body: JSON.stringify(projectData)
    });
  }

  async updateProject(id, projectData) {
    return await this.request(`/api/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(projectData)
    });
  }

  async deleteProject(id) {
    return await this.request(`/api/projects/${id}`, { method: 'DELETE' });
  }

  // ============ TEAM ============

  async getTeam() {
    return await this.request('/api/team');
  }

  async getTeamMember(id) {
    return await this.request(`/api/team/${id}`);
  }

  async addTeamMember(memberData) {
    return await this.request('/api/team', {
      method: 'POST',
      body: JSON.stringify(memberData)
    });
  }

  async updateTeamMember(id, memberData) {
    return await this.request(`/api/team/${id}`, {
      method: 'PUT',
      body: JSON.stringify(memberData)
    });
  }

  async deleteTeamMember(id) {
    return await this.request(`/api/team/${id}`, { method: 'DELETE' });
  }

  // ============ SETTINGS ============

  async getSettings() {
    return await this.request('/api/settings');
  }

  async getPublicSettings() {
    return await this.request('/api/settings/public');
  }

  async updateSetting(key, value, type = 'string') {
    return await this.request('/api/settings', {
      method: 'POST',
      body: JSON.stringify({ key, value, type })
    });
  }

  async deleteSetting(key) {
    return await this.request(`/api/settings/${key}`, { method: 'DELETE' });
  }

  // ============ UTILITIES ============

  async checkHealth() {
    return await this.request('/api/health');
  }
}

// Create global instance
const api = new APIClient();
