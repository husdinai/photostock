import React, { useState, useEffect } from 'react';
import '../styles/MainPage.css';
import { UploadModal } from '../components/UploadModal';
import { apiService } from '../services/api';
import { SettingsModal } from '../components/SettingsModal';
import { PublicationsGrid } from '../components/PublicationsGrid';
import { ProfileHeader } from '../components/ProfileHeader';
import { PublicationsHeader } from '../components/PublicationsHeader';
import { Navigation } from '../components/Navigation';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth'; // Import useAuth hook
import { FollowersPage } from './FollowersPage';
import { FeedPage } from './FeedPage';

const MainPage = () => {
  const { user } = useAuth(); // Get user from auth context
  const [myPublications, setMyPublications] = useState([]);
  const [userProfile, setUserProfile] = useState(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [openEditMode, setOpenEditMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();  // For navigation

  useEffect(() => {
    console.log('useEffect triggered. User:', user);
    if (user) {
      console.log('User found, fetching data...');
      fetchData();
    } else if (user === null) {
      // If user is null, redirect to login
      console.log('No user, redirecting to login');
      navigate('/login');
    }
  }, [user, navigate]);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      
      // Use user data from auth context
      if (!user) {
        console.error('No user found in fetchData');
        return;
      }
      
      console.log('Fetching data for user:', user);
      const token = localStorage.getItem('access_token');
      console.log('Access token:', token);
      
      const [publications, profile] = await Promise.all([
        apiService.getPublications(),
        apiService.getUserProfile('me')
      ]);
      
      // Filter publications by current user
      const myPubs = publications.filter(pub => pub.userId === user.id);
      setMyPublications(myPubs);
      setUserProfile(profile);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err.message || 'Failed to fetch data');
      // Log more details about the error
      if (err.stack) {
        console.error('Error stack:', err.stack);
      }
      // Log the error message and status if available
      if (err.message) {
        console.error('Error message:', err.message);
      }
      // Check if it's a network error
      if (err instanceof TypeError && err.message === 'Failed to fetch') {
        console.error('Network error: Unable to connect to the server');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handlePublicationUpdate = (updatedPublication) => {
    setMyPublications(prev => 
      prev.map(pub => 
        pub.id === updatedPublication.id ? {
          ...updatedPublication,
          // Ensure properties match your API transformation
          userAvatar: updatedPublication.avatar || updatedPublication.userAvatar,
          timestamp: updatedPublication.created_at || updatedPublication.timestamp
        } : pub
      )
    );
  };

  const handleUpload = async (publicationData) => {
    try {
      const newPublication = await apiService.createPublication(publicationData);
      // Transform to match your FeedPage format if needed
      const transformedPublication = {
        ...newPublication,
        userAvatar: newPublication.avatar,
        timestamp: newPublication.created_at,
        comments: newPublication.comments || [], // Ensure comments array
        likedBy: newPublication.is_liked ? [newPublication.userId] : []
      };
      setMyPublications(prev => [transformedPublication, ...prev]);
      alert('Публикация успешно добавлена!');
    } catch (err) {
      console.error('Error uploading publication:', err);
      alert('Ошибка при добавлении публикации');
    }
  };

  const handleDeletePublication = async (publicationId, event) => {
    event?.stopPropagation();
    
    if (confirm('Вы уверены, что хотите удалить публикацию?')) {
      try {
        await apiService.deletePublication(publicationId);
        setMyPublications(prev => prev.filter(pub => pub.id !== publicationId));
      } catch (err) {
        console.error('Error deleting publication:', err);
        alert('Ошибка при удалении публикации');
      }
    }
  };

  return (
    <div className="main-page">
      {isLoading && !userProfile && (
        <div className="loading-overlay">
          <div className="loading-spinner">Загрузка...</div>
        </div>
      )}
      {error && (
        <div className="error-message">
          Ошибка: {error}
          <button onClick={() => fetchData()} className="retry-button">Повторить</button>
        </div>
      )}
      
      <UploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onUpload={handleUpload}
      />

      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => {
          setShowSettingsModal(false);
          setOpenEditMode(false);
        }}
        openEditMode={openEditMode}
      />

      <div className="content-container">
        <aside className="sidebar">
          {/* Update Navigation to use navigate instead of setActiveTab */}
          <Navigation />
        </aside>

        <main className="main-content">
          {/* Main page content - only profile and publications */}
          <ProfileHeader
            userProfile={userProfile}
            onSettingsClick={() => setShowSettingsModal(true)}
            onEditProfileClick={() => {
              setOpenEditMode(true);
              setShowSettingsModal(true);
            }}
          />
          <div className="publications-section">
            <PublicationsHeader onUploadClick={() => setShowUploadModal(true)} />
            <PublicationsGrid
              publications={myPublications}
              onDeletePublication={handleDeletePublication}
              onPublicationUpdate={handlePublicationUpdate}
            />
          </div>
        </main>
      </div>
    </div>
  );
};


export default MainPage;