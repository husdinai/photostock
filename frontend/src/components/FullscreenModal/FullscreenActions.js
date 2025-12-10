"use client";

import { useState } from 'react';
import CommentForm from './CommentForm';

const FullscreenActions = ({ 
  publication, 
  isLiked, 
  isLiking, 
  onLike, 
  onAddComment 
}) => {
  const [commentText, setCommentText] = useState('');

  const handleSubmitComment = async (text) => {
    const success = await onAddComment(text);
    if (success) {
      setCommentText('');
    }
    return success;
  };

  return (
    <div className="fullscreen-actions">
      <div className="action-buttons">
        <button 
          className={`like-btn ${isLiked ? 'liked' : ''} ${isLiking ? 'loading' : ''}`}
          onClick={onLike}
          disabled={isLiking}
        >
          {isLiking ? '⏳' : (isLiked ? '❤️' : '🤍')} 
          {publication.likes || 0}
        </button>
      </div>

      <CommentForm 
        commentText={commentText}
        onChange={setCommentText}
        onSubmit={handleSubmitComment}
      />
    </div>
  );
};

export default FullscreenActions;