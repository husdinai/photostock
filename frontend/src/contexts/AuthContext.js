import React, { createContext, useState, useContext, useEffect, useRef } from 'react';
import { apiService } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    
    const token = localStorage.getItem('access_token');
    const storedUser = localStorage.getItem('user');
    
    const initializeAuth = async () => {
      if (token && storedUser) {
        try {
          if (isMountedRef.current) {
            setUser(JSON.parse(storedUser));
          }
          await loadUser();
        } catch (e) {
          console.error('Error initializing auth:', e);
          if (isMountedRef.current) {
            clearAuthState();
          }
        }
      } else {
        if (isMountedRef.current) {
          setLoading(false);
        }
      }
    };
    
    initializeAuth();
    
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const clearAuthState = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    if (isMountedRef.current) {
      setUser(null);
      setError(null);
    }
  };

  const loadUser = async () => {
    if (!isMountedRef.current) return;
    
    try {
      console.log('Loading user profile...');
      const userData = await apiService.getUserProfile('me');
      console.log('User data loaded:', userData);
      if (isMountedRef.current) {
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        setError(null);
      }
    } catch (error) {
      console.error('Failed to load user:', error);
      if (isMountedRef.current) {
        setError('Session expired. Please login again.');
        clearAuthState();
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  };

  const login = async (credentials) => {
    if (!isMountedRef.current) return { success: false, error: 'Component unmounted' };
    
    try {
      if (isMountedRef.current) {
        setLoading(true);
        setError(null);
      }
      
      const response = await apiService.login(credentials);
      
      localStorage.setItem('access_token', response.access);
      localStorage.setItem('refresh_token', response.refresh);
      localStorage.setItem('user', JSON.stringify(response.user));
      
      if (isMountedRef.current) {
        setUser(response.user);
        setLoading(false); // Make sure loading is set to false
      }
      
      return { success: true, user: response.user };
    } catch (error) {
      console.error('Login error:', error);
      const errorMessage = error.message || 'Login failed';
      if (isMountedRef.current) {
        setError(errorMessage);
      }
      return { success: false, error: errorMessage };
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  };

  const register = async (userData) => {
    if (!isMountedRef.current) return { success: false, error: 'Component unmounted' };
    
    try {
      if (isMountedRef.current) {
        setLoading(true);
        setError(null);
      }
      
      const response = await apiService.register(userData);
      
      localStorage.setItem('access_token', response.access);
      localStorage.setItem('refresh_token', response.refresh);
      localStorage.setItem('user', JSON.stringify(response.user));
      
      if (isMountedRef.current) {
        setUser(response.user);
        setLoading(false); // Make sure loading is set to false
      }
      
      return { success: true, user: response.user };
    } catch (error) {
      console.error('Registration error:', error);
      let errorMessage = 'Registration failed';
      
      try {
        const errorData = JSON.parse(error.message);
        if (errorData.username) {
          errorMessage = `Имя пользователя: ${errorData.username[0]}`;
        } else if (errorData.email) {
          errorMessage = `Email: ${errorData.email[0]}`;
        } else if (errorData.password) {
          errorMessage = `Пароль: ${errorData.password[0]}`;
        } else if (errorData.name) {
          errorMessage = `Имя: ${errorData.name[0]}`;
        } else {
          errorMessage = 'Ошибка при регистрации: ' + JSON.stringify(errorData);
        }
      } catch (parseError) {
        errorMessage = error.message || 'Ошибка при регистрации';
      }
      
      if (isMountedRef.current) {
        setError(errorMessage);
      }
      return { success: false, error: errorMessage };
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  };

  const logout = (navigate) => {
    clearAuthState();
    // Use navigate if provided, otherwise fall back to window.location
    if (typeof navigate === 'function') {
      navigate('/login');
    } else {
      window.location.href = '/login';
    }
  };

  const updateUserProfile = async (userData) => {
    if (!isMountedRef.current) return { success: false, error: 'Component unmounted' };
    
    try {
      if (isMountedRef.current) {
        setLoading(true);
        setError(null);
      }
      
      const updatedUser = await apiService.updateUserProfile(userData);
      
      if (isMountedRef.current) {
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }
      
      return { success: true, user: updatedUser };
    } catch (error) {
      console.error('Profile update error:', error);
      
      let errorMessage = 'Failed to update profile';
      
      // Handle different types of error objects
      if (error && typeof error === 'object') {
        if (error.message) {
          try {
            // Try to parse the error message as JSON
            const errorData = JSON.parse(error.message);
            if (errorData.username) {
              errorMessage = `Username: ${errorData.username[0]}`;
            } else if (errorData.email) {
              errorMessage = `Email: ${errorData.email[0]}`;
            } else if (errorData.name) {
              errorMessage = `Name: ${errorData.name[0]}`;
            } else if (errorData.detail) {
              errorMessage = errorData.detail;
            } else {
              errorMessage = 'Error updating profile: ' + JSON.stringify(errorData);
            }
          } catch (parseError) {
            // If we can't parse it as JSON, use the error message directly
            errorMessage = error.message || 'Error updating profile';
          }
        } else {
          // If it's an object but doesn't have a message property
          errorMessage = 'Error updating profile: ' + JSON.stringify(error);
        }
      } else {
        // If it's not an object, convert to string
        errorMessage = String(error) || 'Error updating profile';
      }
      
      if (isMountedRef.current) {
        setError(errorMessage);
      }
      return { success: false, error: errorMessage };
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  };

  const value = {
    user,
    loading,
    error,
    login,
    register,
    logout,
    loadUser,
    updateUserProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  // useContext should be from React
  const context = useContext(AuthContext);
  
  if (context === undefined || context === null) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
};

// Export for use in separate useAuth hook file if needed
export { AuthContext };