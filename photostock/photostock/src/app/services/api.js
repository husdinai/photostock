const API_BASE = 'http://localhost:3001';

export const apiService = {
  // GET all publications
  async getPublications() {
    const response = await fetch(`${API_BASE}/publications`);
    if (!response.ok) throw new Error('Failed to fetch publications');
    return response.json();
  },

  // GET user profile
  async getUserProfile(userId = 1) {
    const response = await fetch(`${API_BASE}/users/${userId}`);
    if (!response.ok) throw new Error('Failed to fetch user profile');
    return response.json();
  },

  // POST new publication
  async createPublication(publicationData) {
    const response = await fetch(`${API_BASE}/publications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(publicationData),
    });
    if (!response.ok) throw new Error('Failed to create publication');
    return response.json();
  },

  // DELETE publication
  async deletePublication(id) {
    const response = await fetch(`${API_BASE}/publications/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete publication');
    return { message: 'Publication deleted successfully' };
  },
};