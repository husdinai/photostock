"use client";

import { useState } from 'react';
import CommentForm from './CommentForm';

const FullscreenActions = ({
  publication,
  isLiked,
  isLiking,
  onLike,
  onAddComment,
  onClose
}) => {
  const [commentText, setCommentText] = useState('');

  const handleSubmitComment = async (text) => {
    const success = await onAddComment(text);
    if (success) {
      setCommentText('');
    }
    return success;
  };

  // Ensure publication.likes is a number
  const likesCount = typeof publication.likes === 'object' && publication.likes !== null
    ? parseInt(JSON.stringify(publication.likes)) || 0
    : publication.likes || 0;

  // Log the publication object to see what's being passed
  console.log('FullscreenActions received publication:', publication);
  console.log('FullscreenActions likesCount:', likesCount);
  console.log('FullscreenActions isLiked:', isLiked);
  console.log('FullscreenActions isLiking:', isLiking);

  return (
    <div className="fullscreen-actions">
      <div className="action-buttons">
        <button
          className={`like-btn ${isLiked ? 'liked' : ''} ${isLiking ? 'loading' : ''}`}
          onClick={(e) => {
            console.log('Like button clicked');
            onLike(e);
          }}
          disabled={isLiking}
        >
          {isLiking ? '⏳' : (isLiked ? '❤️' : '🤍')}
          {likesCount}
        </button>
      </div>

      <CommentForm
        commentText={commentText}
        onChange={setCommentText}
        onSubmit={handleSubmitComment}
        onClose={onClose}
      />
    </div>
  );
};

export default FullscreenActions;