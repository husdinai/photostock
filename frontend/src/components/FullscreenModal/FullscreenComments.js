const FullscreenComments = ({ publication, comments, caption }) => {
  // Log the props to see what's being passed
  console.log('FullscreenComments received props:', { publication, comments, caption });
  
  // Ensure caption is a string
  const safeCaption = typeof caption === 'object' && caption !== null
    ? JSON.stringify(caption)
    : caption || '';

  // Ensure all publication properties are properly converted to strings
  const safeUsername = typeof publication.username === 'object' && publication.username !== null
    ? JSON.stringify(publication.username)
    : publication.username || 'user';

  return (
    <div className="fullscreen-comments-section">
      {safeCaption && (
        <div className="publication-caption-fullscreen">
          <div className="user-info">
            <img
              src={publication.userAvatar || 'https://cdn.vectorstock.com/i/500p/71/90/blank-avatar-placeholder-icon-vector-30257190.jpg'}
              alt={safeUsername || 'user'}
              className="user-avatar"
            />
            <div>
              <span className="username">{safeUsername || 'user'}</span>
              <p className="caption-text">{safeCaption || ''}</p>
            </div>
          </div>
        </div>
      )}

      <div className="comments-list">
        {Array.isArray(comments) && comments.map(comment => {
          // Log the comment object to see its structure
          console.log('Rendering comment:', comment);
          
          // Ensure comment is an object and has an id
          if (!comment || typeof comment !== 'object' || Array.isArray(comment) || !comment.id) {
            console.warn('Invalid comment object:', comment);
            return null;
          }
          
          // Ensure comment.id is not an object
          const commentId = typeof comment.id === 'object' && comment.id !== null
            ? JSON.stringify(comment.id)
            : comment.id;
          
          // Additional validation to ensure all comment properties are valid
          // This condition is always true since we already checked comment is an object
          // Create a valid comment object with all properties as strings
          const validComment = {};
          for (const [key, value] of Object.entries(comment)) {
            if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
              console.warn('Invalid comment property (object):', key, value);
              validComment[key] = JSON.stringify(value);
            } else {
              validComment[key] = value;
            }
          }
          return <CommentItem key={commentId} comment={validComment} />;
        })}
      </div>
    </div>
  );
};

const CommentItem = ({ comment }) => {
  // Log the comment object to see what's being passed
  console.log('CommentItem received comment:', comment);
  
  // Additional validation to ensure comment is a valid object
  if (!comment || typeof comment !== 'object' || Array.isArray(comment)) {
    console.warn('Invalid comment object:', comment);
    return null;
  }
  
  // Fallback avatar if not provided
  const avatarSrc = typeof comment.avatar === 'object' && comment.avatar !== null
    ? JSON.stringify(comment.avatar)
    : comment.avatar || 'https://cdn.vectorstock.com/i/500p/71/90/blank-avatar-placeholder-icon-vector-30257190.jpg';
  
  // Ensure all comment properties are properly converted to strings
  const commentText = typeof comment.text === 'object' && comment.text !== null
    ? JSON.stringify(comment.text)
    : comment.text || '';
  
  const username = typeof comment.username === 'object' && comment.username !== null
    ? JSON.stringify(comment.username)
    : comment.username || 'user';
  
  const userId = typeof comment.userId === 'object' && comment.userId !== null
    ? JSON.stringify(comment.userId)
    : comment.userId || '';
  
  const id = typeof comment.id === 'object' && comment.id !== null
    ? JSON.stringify(comment.id)
    : comment.id || '';
  
  const timestamp = typeof comment.timestamp === 'object' && comment.timestamp !== null
    ? JSON.stringify(comment.timestamp)
    : comment.timestamp || '';
  
  // Additional validation to ensure all properties are strings
  const safeCommentText = typeof commentText === 'string' ? commentText : String(commentText);
  const safeUsername = typeof username === 'string' ? username : String(username);
  const safeTimestamp = typeof timestamp === 'string' ? timestamp : String(timestamp);
  
  // Log the processed values
  console.log('Processed comment values:', { commentText: safeCommentText, username: safeUsername, userId, id, timestamp: safeTimestamp });
  
  // Additional safeguard to ensure we're not rendering objects
  if (typeof safeCommentText === 'object' && safeCommentText !== null) {
    console.warn('Comment text is still an object:', safeCommentText);
    return null;
  }
  
  if (typeof safeUsername === 'object' && safeUsername !== null) {
    console.warn('Username is still an object:', safeUsername);
    return null;
  }
  
  // Ensure we're not rendering objects as children
  if (typeof safeCommentText === 'object' && safeCommentText !== null) {
    console.warn('Comment text is an object:', safeCommentText);
    return null;
  }
  
  if (typeof safeUsername === 'object' && safeUsername !== null) {
    console.warn('Username is an object:', safeUsername);
    return null;
  }
  
  if (typeof safeTimestamp === 'object' && safeTimestamp !== null) {
    console.warn('Timestamp is an object:', safeTimestamp);
    return null;
  }
  
  return (
    <div className="comment-item">
      <div className="user-info">
        <img src={avatarSrc} alt={safeUsername || 'user'} className="user-avatar" />
        <div>
          <span className="username">{safeUsername || 'user'}</span>
          <p className="comment-text">{safeCommentText || ''}</p>
          <span className="comment-time">
            {safeTimestamp && typeof safeTimestamp === 'string' ? new Date(safeTimestamp).toLocaleDateString() : ''}
          </span>
        </div>
      </div>
    </div>
  );
};

export default FullscreenComments;