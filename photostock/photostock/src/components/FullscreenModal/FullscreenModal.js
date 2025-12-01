import { useState, useEffect } from 'react';
import { apiService } from '../../app/services/api.js';
import FullscreenHeader from './FullscreenHeader';
import FullscreenImage from './FullscreenImage';
import FullscreenComments from './FullscreenComments';
import FullscreenActions from './FullscreenActions';
import '../../app/styles/MainPage.css';

export const FullscreenModal = ({ 
  publication, 
  isOpen, 
  onClose, 
  currentUserId = 1,
  onPublicationUpdate 
}) => {
  const [isLiking, setIsLiking] = useState(false);
  const [currentPublication, setCurrentPublication] = useState(publication);
  const [comments, setComments] = useState([]);

  useEffect(() => {
    if (publication) {
      setCurrentPublication(publication);
      if (Array.isArray(publication.comments)) {
        setComments(publication.comments);
      } else {
        setComments([]);
      }
    }
  }, [publication]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = 'unset';
      document.removeEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.body.style.overflow = 'unset';
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      handleClose();
    }
  };

  const handleClose = () => {
    onClose();
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  };

  const handleLike = async () => {
    if (isLiking) return;
    
    try {
      setIsLiking(true);
      const isCurrentlyLiked = currentPublication.likedBy?.includes(currentUserId);
      
      let updatedPublication;
      if (isCurrentlyLiked) {
        updatedPublication = await apiService.unlikePublication(currentPublication.id, currentUserId);
      } else {
        updatedPublication = await apiService.likePublication(currentPublication.id, currentUserId);
      }
      
      setCurrentPublication(updatedPublication);
      
      if (onPublicationUpdate) {
        onPublicationUpdate(updatedPublication);
      }
    } catch (err) {
      console.error('Error toggling like:', err);
    } finally {
      setIsLiking(false);
    }
  };

  const handleAddComment = async (commentText) => {
    try {
      const commentData = {
        userId: currentUserId,
        username: 'your_username',
        avatar: 'https://cdn.vectorstock.com/i/500p/71/90/blank-avatar-placeholder-icon-vector-30257190.jpg',
        text: commentText.trim()
      };

      const updatedPublication = await apiService.addComment(currentPublication.id, commentData);
      setCurrentPublication(updatedPublication);
      
      if (Array.isArray(updatedPublication.comments)) {
        setComments(updatedPublication.comments);
      } else {
        const newComment = {
          id: Date.now(),
          ...commentData,
          timestamp: new Date().toISOString()
        };
        setComments([newComment]);
      }
      
      if (onPublicationUpdate) {
        onPublicationUpdate(updatedPublication);
      }
      
      return true;
    } catch (err) {
      console.error('Error adding comment:', err);
      return false;
    }
  };

  if (!isOpen || !currentPublication) return null;

  const isLiked = currentPublication.likedBy?.includes(currentUserId);

  return (
    <div 
      className="fullscreen-modal-overlay" 
      onClick={handleOverlayClick}
    >
      <div className="fullscreen-modal-content" onClick={(e) => e.stopPropagation()}>
        <FullscreenHeader 
          user={currentPublication}
          onClose={handleClose}
        />
        
        <div className="fullscreen-modal-body">
          <FullscreenImage image={currentPublication.image} />
          
          <div className="fullscreen-details">
            <FullscreenComments 
              publication={currentPublication}
              comments={comments}
              caption={currentPublication.caption}
            />

            <FullscreenActions 
              publication={currentPublication}
              isLiked={isLiked}
              isLiking={isLiking}
              onLike={handleLike}
              onAddComment={handleAddComment}
            />
          </div>
        </div>
      </div>
    </div>
  );
};