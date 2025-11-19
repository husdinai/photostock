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
  async unfollowUser(followId) {
  console.log('API: Unfollowing user with ID:', followId);
  
  const response = await fetch(`${API_BASE}/following/${followId}`, {
    method: 'DELETE',
  });
  
  if (!response.ok) {
    const errorText = await response.text();
    console.error('API: Unfollow failed:', errorText);
    throw new Error(`Failed to unfollow user: ${response.status}`);
  }
  
  console.log('API: Unfollow successful');
  return { message: 'Unfollowed successfully' };
},

  // Like publication
  async likePublication(publicationId, userId) {
    const response = await fetch(`${API_BASE}/publications/${publicationId}`);
    if (!response.ok) throw new Error('Failed to fetch publication');
    
    const publication = await response.json();
    
    const updatedPublication = {
      ...publication,
      likes: publication.likes + 1,
      likedBy: [...(publication.likedBy || []), userId]
    };
    
    const updateResponse = await fetch(`${API_BASE}/publications/${publicationId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedPublication),
    });
    
    if (!updateResponse.ok) throw new Error('Failed to like publication');
    return updatedPublication;
  },

  // Unlike publication
  async unlikePublication(publicationId, userId) {
    const response = await fetch(`${API_BASE}/publications/${publicationId}`);
    if (!response.ok) throw new Error('Failed to fetch publication');
    
    const publication = await response.json();
    
    const updatedPublication = {
      ...publication,
      likes: Math.max(0, publication.likes - 1),
      likedBy: (publication.likedBy || []).filter(id => id !== userId)
    };
    
    const updateResponse = await fetch(`${API_BASE}/publications/${publicationId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedPublication),
    });
    
    if (!updateResponse.ok) throw new Error('Failed to unlike publication');
    return updatedPublication;
  },

  // Add comment - FIXED VERSION
async addComment(publicationId, commentData) {
  
  const response = await fetch(`${API_BASE}/publications/${publicationId}`);
  if (!response.ok) throw new Error('Failed to fetch publication');
  
  const publication = await response.json();
  

  // Create the new comment object
  const newComment = {
    id: Date.now(), 
    userId: commentData.userId,
    username: commentData.username,
    avatar: commentData.avatar,
    text: commentData.text,
    timestamp: new Date().toISOString()
  };

  // Get current comments - handle both array and number cases
  let currentComments;
  if (Array.isArray(publication.comments)) {
    currentComments = publication.comments;
  } else {
    currentComments = [];
  }

  // Create updated publication 
  const updatedPublication = {
    ...publication,
    comments: [...currentComments, newComment] 
  };

  const updateResponse = await fetch(`${API_BASE}/publications/${publicationId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updatedPublication),
  });
  
  const result = await updateResponse.json();
  return result;
}
};