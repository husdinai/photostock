import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { FullscreenModal } from '../components/FullscreenModal/FullscreenModal';
import { useAuth } from '../hooks/useAuth';
import { Navigation } from '../components/Navigation';
import '../styles/MainPage.css';

export const FeedPage = () => {
  const { user: currentUser } = useAuth();
  const currentUserId = currentUser?.id;
  const [feedPublications, setFeedPublications] = useState([]);
  const [selectedPublication, setSelectedPublication] = useState(null);
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);

  useEffect(() => {
    fetchFeedPublications();
  }, []);

  const fetchFeedPublications = async () => {
    try {
      const publications = await apiService.getFeedPublications();
      setFeedPublications(publications);
    } catch (err) {
      console.error('Error fetching feed:', err);
    }
  };

  const handlePublicationUpdate = (updatedPublication) => {
    console.log('FeedPage - handlePublicationUpdate received:', updatedPublication);
    
    // Ensure updatedPublication is a valid object
    if (!updatedPublication || typeof updatedPublication !== 'object') {
      console.warn('Invalid updatedPublication object:', updatedPublication);
      return;
    }
    
    // Additional validation to ensure all publication properties are valid
    const validPublication = {};
    for (const [key, value] of Object.entries(updatedPublication)) {
      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        console.warn('Invalid publication property (object):', key, value);
        validPublication[key] = JSON.stringify(value);
      } else {
        validPublication[key] = value;
      }
    }
    
    setFeedPublications(prev =>
      prev.map(pub =>
        pub.id === validPublication.id ? validPublication : pub
      )
    );
  };

  // Ensure publication.caption is a string
  const getSafeCaption = (caption) => {
    return typeof caption === 'object' && caption !== null
      ? JSON.stringify(caption)
      : caption || '';
  };

  // Ensure publication.likes is a number
  const getSafeLikes = (likes) => {
    return typeof likes === 'object' && likes !== null
      ? parseInt(JSON.stringify(likes)) || 0
      : likes || 0;
  };

  const openFullscreen = (publication) => {
    setSelectedPublication(publication);
    setIsFullscreenOpen(true);
  };

  const closeFullscreen = () => {
    setIsFullscreenOpen(false);
    setSelectedPublication(null);
  };


  // Function to handle clicking on a publication in the grid
  const handlePublicationClick = (publication) => {
    openFullscreen(publication);
  };



  return (
    <div className="main-page">
      <div className="content-container">
        <aside className="sidebar">
          <Navigation />
        </aside>
        
        <main className="main-content">
          <div className="feed-page">
            <div className="feed-header">
              <h2>Новое</h2>
              <p className="feed-subtitle">Публикации людей, на которых Вы подписаны</p>
            </div>

            {feedPublications.length === 0 ? (
              <div className="empty-feed">
                <div className="empty-icon">📰</div>
                <h3>Лента пуста</h3>
                <p>Подпишитесь на других пользователей, чтобы видеть их публикации здесь</p>
              </div>
            ) : (
              <div className="publications-grid">
                {feedPublications.map(publication => {
                  const isLiked = publication.is_liked;
                  
                  return (
                    <div
                      key={publication.id}
                      className="publication-item"
                      onClick={() => handlePublicationClick(publication)}
                    >
                      <img
                        src={publication.image}
                        alt={getSafeCaption(publication.caption) || 'Publication'}
                        className="publication-image"
                      />
                      <div className="publication-overlay">
                        <div className="publication-stats">
                          <span>❤️ {getSafeLikes(publication.likes)}</span>
                          <span>💬 {publication.comments}</span>
                        </div>
                      </div>
                      <div className="publication-caption">
                        {getSafeCaption(publication.caption)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </main>
      </div>
      
      {selectedPublication && (
        <FullscreenModal
          publication={selectedPublication}
          isOpen={isFullscreenOpen}
          onClose={closeFullscreen}
          currentUserId={currentUserId}
          onPublicationUpdate={handlePublicationUpdate}
        />
      )}
    </div>
  );
};
