import { useState, useEffect } from 'react';
import './MainPage.css';
import { UploadModal } from '../components/UploadModal';
import { apiService } from './services/api';
import { SettingsModal } from '../components/SettingsModal';
import { PublicationsGrid } from '../components/PublicationsGrid';
import { ProfileHeader } from '../components/ProfileHeader';
import { PublicationsHeader } from '../components/PublicationsHeader';
import { Navigation } from '../components/Navigation'

const MainPage = () => {
  const [myPublications, setMyPublications] = useState([]);
  const [userProfile, setUserProfile] = useState(null);
  const [error, setError] = useState(null);
  
  const [loading, setLoading] = useState(true);
  
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  

    // Base URL for JSON Server
  const API_BASE = 'http://localhost:3001';

  // Fetch data on component mount
  useEffect(() => {
    fetchData();
  }, []);
  
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [publications, profile] = await Promise.all([
        apiService.getPublications(),
        apiService.getUserProfile()
      ]);
      
      setMyPublications(publications);
      setUserProfile(profile);
    } catch (err) {
      setError('Failed to load data. Please check if JSON Server is running on port 3001.');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (publicationData) => {
    const newPublication = await apiService.createPublication(publicationData);
    setMyPublications(prev => [newPublication, ...prev]);
    alert('Publication added successfully! 🎉');
  };

  const handleUploadClick = () => {
    setShowUploadModal(true);
  };

  const handleSettingsClick = () => {
    setShowSettingsModal(true);
  };

  const handleDeletePublication = async (publicationId, event) => {
    event.stopPropagation();
    
    if (confirm('Вы уверены, что хотите удалить публикацию?')) {
      try {
        const response = await fetch(`${API_BASE}/publications/${publicationId}`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          throw new Error('Failed to delete publication');
        }

        // Remove from local state
        setMyPublications(prev => prev.filter(pub => pub.id !== publicationId));
      } catch (err) {
        setError('Failed to delete publication. Please try again.');
        console.error('Error deleting publication:', err);
      }
    }
  };


  return (
    <div className="main-page">

      <UploadModal 
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onUpload={handleUpload}
        error={error}
      />

      <SettingsModal 
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
      />

      <div className="content-container">
        <aside className="sidebar">
        <Navigation />
        </aside>

        <main className="main-content">
          <ProfileHeader 
            userProfile = {userProfile}
            publicationsCount = {myPublications?.length} 
            onSettingsClick={handleSettingsClick}/>
          <div className="publications-section">
            <PublicationsHeader onUploadClick={handleUploadClick} />
            <PublicationsGrid 
              publications={myPublications}
              onDeletePublication={handleDeletePublication}
            />
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainPage;