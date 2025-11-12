import { useState, useEffect } from 'react';
import '../styles/MainPage.css';
import { UploadModal } from '../../components/UploadModal';
import { apiService } from '../services/api';
import { SettingsModal } from '../../components/SettingsModal';
import { PublicationsGrid } from '../../components/PublicationsGrid';
import { ProfileHeader } from '../../components/ProfileHeader';
import { PublicationsHeader } from '../../components/PublicationsHeader';
import { Navigation } from '../../components/Navigation'
import { FollowersPage } from './FollowersPage';
import { FeedPage } from './FeedPage';

const MainPage = () => {
  const [activeTab, setActiveTab] = useState('Главная');
  const [myPublications, setMyPublications] = useState([]);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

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
      
      // Filter to show only current user's publications on main page
      const myPubs = publications.filter(pub => pub.userId === 1);
      setMyPublications(myPubs);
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
    alert('Публикация успешно добавлена! 🎉');
  };

  const handleDeletePublication = async (publicationId, event) => {
    event.stopPropagation();
    
    if (confirm('Are you sure you want to delete this publication?')) {
      try {
        await apiService.deletePublication(publicationId);
        setMyPublications(prev => prev.filter(pub => pub.id !== publicationId));
      } catch (err) {
        setError('Failed to delete publication. Please try again.');
        console.error('Error deleting publication:', err);
      }
    }
  };

   const renderMainContent = () => {
    switch (activeTab) {
      case 'Главная':
        return (
          <>
          <ProfileHeader 
            userProfile = {userProfile}
            onSettingsClick={() => setShowSettingsModal(true)}/>
          <div className="publications-section">
            <PublicationsHeader onUploadClick={() => setShowUploadModal(true)} />
            <PublicationsGrid 
              publications={myPublications}
              onDeletePublication={handleDeletePublication}
            />
          </div>
          </>
        );
      
      case 'Подписки':
        return <FollowersPage />;
      
      case 'Новое':
        return <FeedPage />;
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
        <Navigation activeTab={activeTab} onTabClick={setActiveTab} />
        </aside>

        <main className="main-content">
        {renderMainContent()}
        </main>
      </div>
    </div>
  );
};

export default MainPage;