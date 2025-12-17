// frontend/src/services/api.js - REPLACE YOUR EXISTING FILE WITH THIS
const API_BASE = 'http://127.0.0.1:8000/api';

// Helper to get authentication headers
const getAuthHeaders = (isFormData = false) => {
  const token = localStorage.getItem('access_token');
  const headers = {};
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  // Don't set Content-Type for FormData, let browser set it with boundary
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  
  return headers;
};

// Helper to refresh token
const refreshToken = async () => {
  const refreshToken = localStorage.getItem('refresh_token');
  if (!refreshToken) {
    throw new Error('No refresh token available');
  }
  
  try {
    const response = await fetch(`${API_BASE}/auth/token/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh: refreshToken }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to refresh token');
    }
    
    const data = await response.json();
    localStorage.setItem('access_token', data.access);
    
    if (data.refresh) {
      localStorage.setItem('refresh_token', data.refresh);
    }
    
    return data.access;
  } catch (error) {
    // If refresh fails, clear auth state
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    throw error;
  }
};

// Transform Django publication to your frontend format
const transformPublication = (pub) => ({
  id: pub.id,
  userId: pub.user.id,
  username: pub.user.username,
  name: pub.user.name,
  avatar: pub.user.avatar ? (pub.user.avatar.startsWith('http') ? pub.user.avatar : `${API_BASE.replace('/api', '')}${pub.user.avatar}`) : null,
  userAvatar: pub.user.avatar ? (pub.user.avatar.startsWith('http') ? pub.user.avatar : `${API_BASE.replace('/api', '')}${pub.user.avatar}`) : null,
  caption: pub.caption,
  image: pub.image,
  likes: pub.likes_count,
  comments: pub.comments_count, // This is just a count
  created_at: pub.created_at,
  is_liked: pub.is_liked || false,
});

// Transform Django user to your frontend format
const transformUser = (user) => ({
  id: user.id,
  username: user.username,
  name: user.name,
  avatar: user.avatar ? (user.avatar.startsWith('http') ? user.avatar : `${API_BASE.replace('/api', '')}${user.avatar}`) : null,
  followers_count: user.followers_count,
  following_count: user.following_count,
  bio: user.bio,
});

export const apiService = {
  // ========== AUTHENTICATION ==========
  async login(credentials) {
    try {
      const response = await fetch(`${API_BASE}/auth/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      
      if (!response.ok) {
        // Try to parse error response
        let errorMessage = 'Failed to login';
        try {
          const errorData = await response.json();
          if (errorData.detail) {
            errorMessage = errorData.detail;
          } else if (errorData.non_field_errors) {
            errorMessage = errorData.non_field_errors[0];
          } else {
            errorMessage = JSON.stringify(errorData);
          }
        } catch (parseError) {
          // If we can't parse the error response, use status text
          errorMessage = response.statusText || 'Failed to login';
        }
        throw new Error(errorMessage);
      }
      
      const data = await response.json();
      
      // Store tokens
      localStorage.setItem('access_token', data.access);
      localStorage.setItem('refresh_token', data.refresh);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      return data;
    } catch (error) {
      // Re-throw the error so it can be handled by the caller
      throw error;
    }
  },

  async register(userData) {
    const response = await fetch(`${API_BASE}/auth/register/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(JSON.stringify(errorData));
    }
    
    const data = await response.json();
    
    // Store tokens
    localStorage.setItem('access_token', data.access);
    localStorage.setItem('refresh_token', data.refresh);
    localStorage.setItem('user', JSON.stringify(data.user));
    
    return data;
  },

  // ========== PUBLICATIONS ==========
  async getPublications() {
    try {
      const headers = getAuthHeaders();
      console.log('Making request to publications endpoint with headers:', headers);
      
      let response = await fetch(`${API_BASE}/publications/`, {
        headers: headers,
      });
      
      // If unauthorized, try to refresh token
      if (response.status === 401) {
        console.log('Token expired, trying to refresh...');
        try {
          await refreshToken();
          // Retry the request with new token
          const newHeaders = getAuthHeaders();
          response = await fetch(`${API_BASE}/publications/`, {
            headers: newHeaders,
          });
        } catch (refreshError) {
          console.error('Failed to refresh token:', refreshError);
          throw new Error('Session expired. Please login again.');
        }
      }
      
      console.log('Response status:', response.status);
      console.log('Response headers:', response.headers);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response text:', errorText);
        throw new Error(`Failed to fetch publications: ${response.status} ${errorText}`);
      }
      
      const data = await response.json();
      return data.map(transformPublication);
    } catch (error) {
      console.error('Error in getPublications:', error);
      // Provide more detailed error information
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        throw new Error('Network error: Unable to connect to the server. Please check if the server is running.');
      }
      throw error;
    }
  },

  async getPublication(id) {
    let response = await fetch(`${API_BASE}/publications/${id}/`);
    
    // If unauthorized, try to refresh token
    if (response.status === 401) {
      console.log('Token expired, trying to refresh...');
      try {
        await refreshToken();
        // Retry the request with new token
        const newHeaders = getAuthHeaders();
        response = await fetch(`${API_BASE}/publications/${id}/`, {
          headers: newHeaders,
        });
      } catch (refreshError) {
        console.error('Failed to refresh token:', refreshError);
        throw new Error('Session expired. Please login again.');
      }
    }
    
    if (!response.ok) throw new Error('Failed to fetch publication');
    
    const pub = await response.json();
    
    // Get comments for this publication
    let commentsResponse = await fetch(`${API_BASE}/publications/${id}/comments/`);
    
    // If unauthorized, try to refresh token for comments as well
    if (commentsResponse.status === 401) {
      console.log('Token expired for comments, trying to refresh...');
      try {
        await refreshToken();
        // Retry the request with new token
        const newHeaders = getAuthHeaders();
        commentsResponse = await fetch(`${API_BASE}/publications/${id}/comments/`, {
          headers: newHeaders,
        });
      } catch (refreshError) {
        console.error('Failed to refresh token for comments:', refreshError);
        throw new Error('Session expired. Please login again.');
      }
    }
    
    const comments = commentsResponse.ok ? await commentsResponse.json() : [];
    console.log('API getPublication - raw comments:', comments);
    
    // Ensure comments is an array and each comment is properly formatted
    const formattedComments = Array.isArray(comments)
      ? comments.map(comment => {
          // Log each raw comment
          console.log('API getPublication - processing comment:', comment);
          
          // Ensure comment is an object
          if (!comment || typeof comment !== 'object' || Array.isArray(comment)) {
            console.warn('Invalid comment object:', comment);
            return null;
          }
          
          const formattedComment = {
            id: comment.id,
            userId: comment.user?.id,
            username: comment.user?.username,
            avatar: comment.user?.avatar ? (comment.user.avatar.startsWith('http') ? comment.user.avatar : `${API_BASE.replace('/api', '')}${comment.user.avatar}`) : null,
            text: comment.text,
            timestamp: comment.created_at,
          };
          
          console.log('API getPublication - formatted comment:', formattedComment);
          return formattedComment;
        }).filter(Boolean)
      : [];
    console.log('API getPublication - formatted comments:', formattedComments);
    
    const result = {
      id: pub.id,
      userId: pub.user.id,
      username: pub.user.username,
      name: pub.user.name,
      avatar: pub.user.avatar ? (pub.user.avatar.startsWith('http') ? pub.user.avatar : `${API_BASE.replace('/api', '')}${pub.user.avatar}`) : null,
      userAvatar: pub.user.avatar ? (pub.user.avatar.startsWith('http') ? pub.user.avatar : `${API_BASE.replace('/api', '')}${pub.user.avatar}`) : null,
      caption: pub.caption,
      image: pub.image,
      likes: pub.likes_count,
      comments: formattedComments,
      created_at: pub.created_at,
      is_liked: pub.is_liked || false,
    };
    
    console.log('API getPublication - returning result:', result);
    return result;
  },

  // GET user profile
  async getUserProfile(userId = 'me') {
    const headers = getAuthHeaders();
    
    // For current user profile
    if (userId === 'me' || userId === 1) {
      let response = await fetch(`${API_BASE}/auth/profile/`, {
        headers,
      });
      
      // If unauthorized, try to refresh token
      if (response.status === 401) {
        console.log('Token expired, trying to refresh...');
        try {
          await refreshToken();
          // Retry the request with new token
          const newHeaders = getAuthHeaders();
          response = await fetch(`${API_BASE}/auth/profile/`, {
            headers: newHeaders,
          });
        } catch (refreshError) {
          console.error('Failed to refresh token:', refreshError);
          throw new Error('Session expired. Please login again.');
        }
      }
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to fetch user profile: ${response.status} ${errorText}`);
      }
      
      const data = await response.json();
      return transformUser(data);
    }
    
    // For other users
    let response = await fetch(`${API_BASE}/users/${userId}/`, {
      headers,
    });
    
    // If unauthorized, try to refresh token
    if (response.status === 401) {
      console.log('Token expired, trying to refresh...');
      try {
        await refreshToken();
        // Retry the request with new token
        const newHeaders = getAuthHeaders();
        response = await fetch(`${API_BASE}/users/${userId}/`, {
          headers: newHeaders,
        });
      } catch (refreshError) {
        console.error('Failed to refresh token:', refreshError);
        throw new Error('Session expired. Please login again.');
      }
    }
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch user profile: ${response.status} ${errorText}`);
    }
    
    const data = await response.json();
    return transformUser(data);
  },

  // GET followers list
  async getFollowers(userId = 'me') {
    const headers = getAuthHeaders();
    let response = await fetch(`${API_BASE}/followers/`, {
      headers,
    });
    
    // If unauthorized, try to refresh token
    if (response.status === 401) {
      console.log('Token expired, trying to refresh...');
      try {
        await refreshToken();
        // Retry the request with new token
        const newHeaders = getAuthHeaders();
        response = await fetch(`${API_BASE}/followers/`, {
          headers: newHeaders,
        });
      } catch (refreshError) {
        console.error('Failed to refresh token:', refreshError);
        throw new Error('Session expired. Please login again.');
      }
    }
    
    if (!response.ok) throw new Error('Failed to fetch followers');
    
    const data = await response.json();
    return data.map(user => ({
      id: user.id,
      followerId: userId,
      followingId: user.id,
      username: user.username,
      name: user.name,
      avatar: user.avatar ? (user.avatar.startsWith('http') ? user.avatar : `${API_BASE.replace('/api', '')}${user.avatar}`) : null,
    }));
  },

  // GET following list
  async getFollowing(userId = 'me') {
    const headers = getAuthHeaders();
    let response = await fetch(`${API_BASE}/following/`, {
      headers,
    });
    
    // If unauthorized, try to refresh token
    if (response.status === 401) {
      console.log('Token expired, trying to refresh...');
      try {
        await refreshToken();
        // Retry the request with new token
        const newHeaders = getAuthHeaders();
        response = await fetch(`${API_BASE}/following/`, {
          headers: newHeaders,
        });
      } catch (refreshError) {
        console.error('Failed to refresh token:', refreshError);
        throw new Error('Session expired. Please login again.');
      }
    }
    
    if (!response.ok) throw new Error('Failed to fetch following');
    
    const data = await response.json();
    return data.map(user => ({
      id: Date.now(), // Generate ID for compatibility
      userId: userId,
      followingId: user.id,
      username: user.username,
      name: user.name,
      avatar: user.avatar ? (user.avatar.startsWith('http') ? user.avatar : `${API_BASE.replace('/api', '')}${user.avatar}`) : null,
    }));
  },

  // GET feed publications (from users I follow)
  async getFeedPublications(userId = 'me') {
    const headers = getAuthHeaders();
    let response = await fetch(`${API_BASE}/feed/`, {
      headers,
    });
    
    // If unauthorized, try to refresh token
    if (response.status === 401) {
      console.log('Token expired, trying to refresh...');
      try {
        await refreshToken();
        // Retry the request with new token
        const newHeaders = getAuthHeaders();
        response = await fetch(`${API_BASE}/feed/`, {
          headers: newHeaders,
        });
      } catch (refreshError) {
        console.error('Failed to refresh token:', refreshError);
        throw new Error('Session expired. Please login again.');
      }
    }
    
    if (!response.ok) throw new Error('Failed to fetch feed');
    
    const data = await response.json();
    return data.map(transformPublication);
  },

  // POST new publication
  async createPublication(publicationData) {
    const headers = getAuthHeaders(true); // true for FormData
    
    // Create FormData object for file upload
    const formData = new FormData();
    formData.append('image', publicationData.image);
    formData.append('caption', publicationData.caption || '');
    
    let response = await fetch(`${API_BASE}/publications/`, {
      method: 'POST',
      headers, // Note: Don't set Content-Type when using FormData
      body: formData,
    });
    
    // If unauthorized, try to refresh token
    if (response.status === 401) {
      console.log('Token expired, trying to refresh...');
      try {
        await refreshToken();
        // Retry the request with new token
        const newHeaders = getAuthHeaders(true);
        response = await fetch(`${API_BASE}/publications/`, {
          method: 'POST',
          headers: newHeaders,
          body: formData,
        });
      } catch (refreshError) {
        console.error('Failed to refresh token:', refreshError);
        throw new Error('Session expired. Please login again.');
      }
    }
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(JSON.stringify(errorData));
    }
    
    const data = await response.json();
    return transformPublication(data);
  },

  // DELETE publication
  async deletePublication(id) {
    const headers = getAuthHeaders();
    let response = await fetch(`${API_BASE}/publications/${id}/`, {
      method: 'DELETE',
      headers,
    });
    
    // If unauthorized, try to refresh token
    if (response.status === 401) {
      console.log('Token expired, trying to refresh...');
      try {
        await refreshToken();
        // Retry the request with new token
        const newHeaders = getAuthHeaders();
        response = await fetch(`${API_BASE}/publications/${id}/`, {
          method: 'DELETE',
          headers: newHeaders,
        });
      } catch (refreshError) {
        console.error('Failed to refresh token:', refreshError);
        throw new Error('Session expired. Please login again.');
      }
    }
    
    if (!response.ok) throw new Error('Failed to delete publication');
    return { message: 'Publication deleted successfully' };
  },

  // Follow user
  async followUser(userId, targetUserId) {
    const headers = getAuthHeaders();
    let response = await fetch(`${API_BASE}/users/${targetUserId}/follow/`, {
      method: 'POST',
      headers,
    });
    
    // If unauthorized, try to refresh token
    if (response.status === 401) {
      console.log('Token expired, trying to refresh...');
      try {
        await refreshToken();
        // Retry the request with new token
        const newHeaders = getAuthHeaders();
        response = await fetch(`${API_BASE}/users/${targetUserId}/follow/`, {
          method: 'POST',
          headers: newHeaders,
        });
      } catch (refreshError) {
        console.error('Failed to refresh token:', refreshError);
        throw new Error('Session expired. Please login again.');
      }
    }
    
    if (!response.ok) throw new Error('Failed to follow user');
    
    // Get the target user info for response
    const targetUser = await this.getUserProfile(targetUserId);
    return {
      id: Date.now(),
      userId: userId,
      followingId: targetUserId,
      username: targetUser.username,
      name: targetUser.name,
      avatar: targetUser.avatar ? (targetUser.avatar.startsWith('http') ? targetUser.avatar : `${API_BASE.replace('/api', '')}${targetUser.avatar}`) : null,
    };
  },

  // Unlike in your mock API, Django doesn't use followId to unfollow
  // It uses user ID. You'll need to adjust your frontend logic
  async unfollowUser(targetUserId) {
    const headers = getAuthHeaders();
    let response = await fetch(`${API_BASE}/users/${targetUserId}/unfollow/`, {
      method: 'POST',
      headers,
    });
    
    // If unauthorized, try to refresh token
    if (response.status === 401) {
      console.log('Token expired, trying to refresh...');
      try {
        await refreshToken();
        // Retry the request with new token
        const newHeaders = getAuthHeaders();
        response = await fetch(`${API_BASE}/users/${targetUserId}/unfollow/`, {
          method: 'POST',
          headers: newHeaders,
        });
      } catch (refreshError) {
        console.error('Failed to refresh token:', refreshError);
        throw new Error('Session expired. Please login again.');
      }
    }
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to unfollow user');
    }
    
    return await response.json();
  },

  // Like publication
  async likePublication(publicationId, userId) {
    const headers = getAuthHeaders();
    let response = await fetch(`${API_BASE}/publications/${publicationId}/like/`, {
      method: 'POST',
      headers,
    });
    
    // If unauthorized, try to refresh token
    if (response.status === 401) {
      console.log('Token expired, trying to refresh...');
      try {
        await refreshToken();
        // Retry the request with new token
        const newHeaders = getAuthHeaders();
        response = await fetch(`${API_BASE}/publications/${publicationId}/like/`, {
          method: 'POST',
          headers: newHeaders,
        });
      } catch (refreshError) {
        console.error('Failed to refresh token:', refreshError);
        throw new Error('Session expired. Please login again.');
      }
    }
    
    if (!response.ok) throw new Error('Failed to like publication');
    
    const result = await response.json();
    console.log('API likePublication - like response:', result);
    
    // Return a simplified object with just the information needed for like/unlike
    // This avoids issues with comments being included in the response
    const likeResult = {
      id: publicationId,
      likes: result.likes_count,
      is_liked: result.status === 'liked',
      // but don't include comments array to avoid rendering issues
    };
    
    console.log('API likePublication - returning result:', likeResult);
    return likeResult;
  },

  // Unlike publication (same endpoint as like - toggles)
  async unlikePublication(publicationId, userId) {
    // In Django, like and unlike use the same endpoint
    return this.likePublication(publicationId, userId);
  },

  // Add comment
  async addComment(publicationId, commentData) {
    const headers = getAuthHeaders();
    let response = await fetch(`${API_BASE}/publications/${publicationId}/comments/`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ text: commentData.text }),
    });
    
    // If unauthorized, try to refresh token
    if (response.status === 401) {
      console.log('Token expired, trying to refresh...');
      try {
        await refreshToken();
        // Retry the request with new token
        const newHeaders = getAuthHeaders();
        response = await fetch(`${API_BASE}/publications/${publicationId}/comments/`, {
          method: 'POST',
          headers: newHeaders,
          body: JSON.stringify({ text: commentData.text }),
        });
      } catch (refreshError) {
        console.error('Failed to refresh token:', refreshError);
        throw new Error('Session expired. Please login again.');
      }
    }
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error('Comment API error:', errorText);
      console.error('Request data:', { text: commentData.text });
      throw new Error(`Failed to add comment: ${response.status} ${errorText}`);
    }
    
    const newComment = await response.json();
    
    // Transform to your format
    return {
      id: newComment.id,
      userId: newComment.user?.id,
      username: newComment.user?.username,
      avatar: newComment.user?.avatar ? (newComment.user.avatar.startsWith('http') ? newComment.user.avatar : `${API_BASE.replace('/api', '')}${newComment.user.avatar}`) : null,
      text: newComment.text,
      timestamp: newComment.created_at,
    };
  },

  // Update user profile
  async updateUserProfile(userData) {
    const headers = getAuthHeaders(userData instanceof FormData);
    
    let response = await fetch(`${API_BASE}/auth/profile/`, {
      method: 'PUT',
      headers: userData instanceof FormData ? headers : { ...headers, 'Content-Type': 'application/json' },
      body: userData instanceof FormData ? userData : JSON.stringify(userData),
    });
    
    // If unauthorized, try to refresh token
    if (response.status === 401) {
      console.log('Token expired, trying to refresh...');
      try {
        await refreshToken();
        // Retry the request with new token
        const newHeaders = getAuthHeaders(userData instanceof FormData);
        response = await fetch(`${API_BASE}/auth/profile/`, {
          method: 'PUT',
          headers: userData instanceof FormData ? newHeaders : { ...newHeaders, 'Content-Type': 'application/json' },
          body: userData instanceof FormData ? userData : JSON.stringify(userData),
        });
      } catch (refreshError) {
        console.error('Failed to refresh token:', refreshError);
        throw new Error('Session expired. Please login again.');
      }
    }
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      // Add status code to error data for better debugging
      errorData.status = response.status;
      throw new Error(JSON.stringify(errorData));
    }
    
    const data = await response.json();
    return transformUser(data);
  }
};