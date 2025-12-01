import { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { FullscreenModal } from '../../components/FullscreenModal/FullscreenModal';

export const FeedPage = () => {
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
    setFeedPublications(prev => 
      prev.map(pub => 
        pub.id === updatedPublication.id ? updatedPublication : pub
      )
    );
  };

  const openFullscreen = (publication) => {
    setSelectedPublication(publication);
    setIsFullscreenOpen(true);
  };

  const closeFullscreen = () => {
    setIsFullscreenOpen(false);
    setSelectedPublication(null);
  };

  const handleLike = async (publicationId, e) => {
    e.stopPropagation();
    try {
      const publication = feedPublications.find(pub => pub.id === publicationId);
      if (publication) {
        const isLiked = publication.likedBy?.includes(1);
        
        let updatedPublication;
        if (isLiked) {
          updatedPublication = await apiService.unlikePublication(publicationId, 1);
        } else {
          updatedPublication = await apiService.likePublication(publicationId, 1);
        }
        
        setFeedPublications(prev => 
          prev.map(pub => pub.id === publicationId ? updatedPublication : pub)
        );
      }
    } catch (err) {
      console.error('Error liking publication:', err);
    }
  };

  return (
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
        <div className="feed-publications">
          {feedPublications.map(publication => {
            const isLiked = publication.likedBy?.includes(1);
            
            return (
              <div 
                key={publication.id} 
                className="feed-publication"
                onClick={() => openFullscreen(publication)}
              >
                <div className="publication-header">
                  <img 
                    src={publication.userAvatar || 'https://cdn.vectorstock.com/i/500p/71/90/blank-avatar-placeholder-icon-vector-30257190.jpg'} 
                    alt="User" 
                    className="user-avatar" 
                  />
                  <div className="user-info">
                    <span className="username">{publication.username || 'user'}</span>
                  </div>
                </div>
                
                <div className="publication-image">
                  <img src={publication.image} alt="Publication" />
                </div>
                
                <div className="publication-actions">
                  <button 
                    className={`action-btn ${isLiked ? 'liked' : ''}`}
                    onClick={(e) => handleLike(publication.id, e)}
                  >
                    {isLiked ? '❤️' : '🤍'}
                  </button>
                </div>
                
                <div className="publication-info">
                  <p className="likes">{publication.likes} likes</p>
                  <p className="caption">
                    <strong>{publication.username || 'user'}</strong> {publication.caption}
                  </p>
                  {publication.comments && publication.comments.length > 0}
                  <p className="time">{new Date(publication.timestamp).toLocaleDateString()}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedPublication && (
        <FullscreenModal
          publication={selectedPublication}
          isOpen={isFullscreenOpen}
          onClose={closeFullscreen}
          currentUserId={1}
          onPublicationUpdate={handlePublicationUpdate}
        />
      )}
    </div>
  );
};
