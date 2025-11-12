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

  // GET followers list
  async getFollowers(userId = 1) {
    const response = await fetch(`${API_BASE}/followers?userId=${userId}`);
    if (!response.ok) throw new Error('Failed to fetch followers');
    return response.json();
  },

  // GET following list
  async getFollowing(userId = 1) {
    const response = await fetch(`${API_BASE}/following?userId=${userId}`);
    if (!response.ok) throw new Error('Failed to fetch following');
    return response.json();
  },

  // GET feed publications (from users I follow)
  async getFeedPublications(userId = 1) {
    // First get who I'm following
    const following = await this.getFollowing(userId);
    const followingIds = following.map(f => f.followingId);
    
    // Then get publications from those users
    const response = await fetch(`${API_BASE}/publications`);
    if (!response.ok) throw new Error('Failed to fetch feed publications');
    const allPublications = await response.json();
    
    return allPublications.filter(pub => followingIds.includes(pub.userId));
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

  // Follow user
  async followUser(userId, targetUserId) {
    const targetUser = await this.getUserProfile(targetUserId);
    const followData = {
      userId: userId,
      followingId: targetUserId,
      username: targetUser.username,
      name: targetUser.name,
      avatar: targetUser.avatar
    };
    
    const response = await fetch(`${API_BASE}/following`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(followData),
    });
    if (!response.ok) throw new Error('Failed to follow user');
    return response.json();
  },

  // Unfollow user
  async unfollowUser(followingId) {
    // Сначала получаем все подписки чтобы найти ID записи
    const response = await fetch(`${API_BASE}/following`);
    if (!response.ok) throw new Error('Failed to fetch following list');
    
    const followingList = await response.json();
    
    // Находим запись по followingId (ID пользователя, а не ID записи)
    const followRecord = followingList.find(f => f.followingId === followingId && f.userId === 1);
    
    if (!followRecord) {
      throw new Error('Follow record not found');
    }

    // Удаляем по ID записи
    const deleteResponse = await fetch(`${API_BASE}/following/${followRecord.id}`, {
      method: 'DELETE',
    });
    
    if (!deleteResponse.ok) throw new Error('Failed to unfollow user');
    return { message: 'Unfollowed successfully' };
  }
};