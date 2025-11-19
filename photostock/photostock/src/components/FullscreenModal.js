import { useState, useEffect } from 'react';
import { apiService } from '../app/services/api';

export const FullscreenModal = (props) => {
  const { 
  publication, 
  isOpen, 
  onClose, 
  currentUserId = 1,
  onPublicationUpdate
  } = props;
  const [commentText, setCommentText] = useState('');
  const [isLiking, setIsLiking] = useState(false);
  const [currentPublication, setCurrentPublication] = useState(publication);
  const [comments, setComments] = useState([]);
  const [isClosing, setIsClosing] = useState(false);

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
      setIsClosing(false);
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
    if (isClosing) return; 
    
    setIsClosing(true);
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

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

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
      
      setCommentText('');
    } catch (err) {
      console.error('Error adding comment:', err);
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
        <button 
          className="fullscreen-close-btn" 
          onClick={handleClose}
        >
          ✕
        </button>
        
        <div className="fullscreen-modal-body">
          <div className="fullscreen-image-container">
            <img 
              src={currentPublication.image} 
              alt="Publication" 
              className="fullscreen-image"
            />
          </div>
          
          <div className="fullscreen-details">
            <div className="fullscreen-header">
              <div className="user-info">
                <img 
                  src={currentPublication.userAvatar || 'https://via.placeholder.com/32/0095f6/FFFFFF?text=U'} 
                  alt="User" 
                  className="user-avatar" 
                />
                <span className="username">{currentPublication.username || 'user'}</span>
              </div>
            </div>

            <div className="fullscreen-comments-section">
              {currentPublication.caption && (
                <div className="publication-caption-fullscreen">
                  <div className="user-info">
                    <img 
                      src={currentPublication.userAvatar || 'https://via.placeholder.com/32/0095f6/FFFFFF?text=U'} 
                      alt="User" 
                      className="user-avatar" 
                    />
                    <div>
                      <span className="username">{currentPublication.username || 'user'}</span>
                      <p className="caption-text">{currentPublication.caption}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="comments-list">
                {comments.map(comment => (
                  <div key={comment.id} className="comment-item">
                    <div className="user-info">
                      <img src={comment.avatar} alt={comment.username} className="user-avatar" />
                      <div>
                        <span className="username">{comment.username}</span>
                        <p className="comment-text">{comment.text}</p>
                        <span className="comment-time">
                          {new Date(comment.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="fullscreen-actions">
              <div className="action-buttons">
                <button 
                  className={`like-btn ${isLiked ? 'liked' : ''}`}
                  onClick={handleLike}
                  disabled={isLiking}
                >
                  {isLiked ? '❤️' : '🤍'} {currentPublication.likes}
                </button>
              </div>

              <form onSubmit={handleAddComment} className="comment-form">
                <input
                  type="text"
                  placeholder="Add a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="comment-input"
                />
                <button 
                  type="submit" 
                  disabled={!commentText.trim()}
                  className="post-comment-btn"
                >
                  Отправить
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};