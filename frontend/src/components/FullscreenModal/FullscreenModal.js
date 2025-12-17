import { useState, useEffect } from 'react';
import { apiService } from '../../services/api.js';
import FullscreenHeader from './FullscreenHeader';
import FullscreenImage from './FullscreenImage';
import FullscreenComments from './FullscreenComments';
import FullscreenActions from './FullscreenActions';
import '../../styles/MainPage.css';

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
      // Comments are always in a separate array, not in publication.comments
      // publication.comments is just a count, not the actual comments array
      // The actual comments are passed separately as the comments prop
    }
  }, [publication]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.addEventListener('keydown', handleKeyDown);
        // Fetch comments when modal opens
        fetchComments();
    } else {
      document.body.style.overflow = 'unset';
      document.removeEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.body.style.overflow = 'unset';
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, currentPublication.id]);
  
  const fetchComments = async () => {
    try {
      const commentsData = await apiService.getPublication(currentPublication.id);
      console.log('API returned commentsData:', commentsData);
      
      // Ensure commentsData.comments is an array
      const commentsArray = Array.isArray(commentsData.comments)
        ? commentsData.comments
        : [];
      console.log('Extracted commentsArray:', commentsArray);
      
      // Ensure each comment in the array is a valid object
      const validComments = commentsArray.map(comment => {
        // Log each comment to see its structure
        console.log('Processing comment:', comment);
        
        // Ensure comment is an object
        if (!comment || typeof comment !== 'object') {
          console.warn('Invalid comment object:', comment);
          return null;
        }
        
        // Additional validation to ensure all comment properties are valid
        const validComment = {};
        for (const [key, value] of Object.entries(comment)) {
          if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
            console.warn('Invalid comment property (object):', key, value);
            validComment[key] = JSON.stringify(value);
          } else {
            validComment[key] = value;
          }
        }
        return validComment;
      }).filter(Boolean);
      console.log('Valid comments after filtering:', validComments);
      
      setComments(validComments);
    } catch (err) {
      console.error('Error fetching comments:', err);
      setComments([]); // Set empty array on error
    }
  };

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
      const isCurrentlyLiked = currentPublication.is_liked;
      console.log('handleLike - isCurrentlyLiked:', isCurrentlyLiked);
      console.log('handleLike - currentPublication:', currentPublication);
      
      let updatedPublication;
      if (isCurrentlyLiked) {
        console.log('handleLike - calling unlikePublication');
        updatedPublication = await apiService.unlikePublication(currentPublication.id, currentUserId);
      } else {
        console.log('handleLike - calling likePublication');
        updatedPublication = await apiService.likePublication(currentPublication.id, currentUserId);
      }
      
      // If the API call failed, updatedPublication will be undefined
      if (!updatedPublication) {
        console.warn('API call returned undefined result');
        setIsLiking(false);
        return;
      }
      console.log('handleLike - updatedPublication:', updatedPublication);
      
      // Ensure updatedPublication is a valid object
      if (!updatedPublication || typeof updatedPublication !== 'object') {
        console.warn('Invalid updatedPublication object:', updatedPublication);
        setIsLiking(false);
        return;
      }
      
      // Merge the updated properties with the existing publication properties
      // This ensures that properties like image and avatar are preserved
      const validPublication = {
        ...currentPublication,  // Preserve all existing properties
        ...updatedPublication  // Override with updated properties
      };
      
      setCurrentPublication(validPublication);
      
      // Do not update comments state from like response as it doesn't contain comments
      // Comments are fetched separately when needed
      
      if (onPublicationUpdate) {
        console.log('handleLike - calling onPublicationUpdate');
        onPublicationUpdate(validPublication);
      }
    } catch (err) {
      console.error('Error toggling like:', err);
    } finally {
      setIsLiking(false);
    }
  };

  const handleAddComment = async (commentText) => {
    try {
      if (!commentText.trim()) {
        console.error('Comment text is empty');
        return false;
      }

      const commentData = {
        text: commentText.trim()
      };

      const newComment = await apiService.addComment(currentPublication.id, commentData);
      
      // Add the new comment to the comments array
      // Ensure newComment is a valid object
      if (newComment && typeof newComment === 'object') {
        // Additional validation to ensure all comment properties are valid
        const validComment = {};
        for (const [key, value] of Object.entries(newComment)) {
          if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
            console.warn('Invalid comment property (object):', key, value);
            validComment[key] = JSON.stringify(value);
          } else {
            validComment[key] = value;
          }
        }
        setComments(prevComments => [...prevComments, validComment]);
      } else {
        console.warn('Invalid new comment object:', newComment);
      }
      
      // Update the publication's comments count
      const updatedPublication = {
        ...currentPublication,
        comments: (currentPublication.comments || 0) + 1
      };
      setCurrentPublication(updatedPublication);
      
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

  const isLiked = currentPublication.is_liked;

  return (
    <div 
      className="fullscreen-modal-overlay" 
      onClick={handleOverlayClick}
    >
      <div className="fullscreen-modal-content" onClick={(e) => e.stopPropagation()}>
        <FullscreenHeader
          user={{
            id: currentPublication.userId || '',
            username: typeof currentPublication.username === 'object' && currentPublication.username !== null
              ? JSON.stringify(currentPublication.username)
              : currentPublication.username || '',
            avatar: currentPublication.avatar || null,  // Changed from empty string to null
            name: typeof currentPublication.name === 'object' && currentPublication.name !== null
              ? JSON.stringify(currentPublication.name)
              : currentPublication.name || ''
          }}
          onClose={handleClose}
        />
        
        <div className="fullscreen-modal-body">
          <FullscreenImage image={currentPublication.image || null} />
          
          <div className="fullscreen-details">
            <FullscreenComments
              publication={{
                id: currentPublication.id || '',
                userId: currentPublication.userId || '',
                username: typeof currentPublication.username === 'object' && currentPublication.username !== null
                  ? JSON.stringify(currentPublication.username)
                  : currentPublication.username || '',
                name: typeof currentPublication.name === 'object' && currentPublication.name !== null
                  ? JSON.stringify(currentPublication.name)
                  : currentPublication.name || '',
                avatar: currentPublication.avatar || null,  // Changed from empty string to null
                userAvatar: currentPublication.avatar || null,  // Changed from empty string to null
                caption: typeof currentPublication.caption === 'object' && currentPublication.caption !== null
                  ? JSON.stringify(currentPublication.caption)
                  : currentPublication.caption || '',
                image: currentPublication.image || null,  // Changed from empty string to null
                likes: currentPublication.likes || 0,
                comments: currentPublication.comments_count || currentPublication.comments || 0,
                created_at: currentPublication.created_at || '',
                is_liked: currentPublication.is_liked || false,
              }}
              comments={Array.isArray(comments) ? comments.map(comment => {
                // Log the comment object to see its structure
                console.log('FullscreenModal passing comment to FullscreenComments:', comment);
                
                // Ensure comment is a valid object
                if (!comment || typeof comment !== 'object' || Array.isArray(comment)) {
                  console.warn('Invalid comment object:', comment);
                  return null;
                }
                
                // Additional validation to ensure all comment properties are valid
                const validComment = {};
                for (const [key, value] of Object.entries(comment)) {
                  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
                    console.warn('Invalid comment property (object):', key, value);
                    validComment[key] = JSON.stringify(value);
                  } else {
                    validComment[key] = value;
                  }
                }
                return validComment;
              }).filter(Boolean) : []}
              caption={typeof currentPublication.caption === 'object' && currentPublication.caption !== null
                ? JSON.stringify(currentPublication.caption)
                : currentPublication.caption || ''}
            />

            <FullscreenActions
              publication={currentPublication || {}}
              isLiked={isLiked || false}
              isLiking={isLiking || false}
              onLike={handleLike}
              onAddComment={handleAddComment}
            />
          </div>
        </div>
      </div>
    </div>
  );
};