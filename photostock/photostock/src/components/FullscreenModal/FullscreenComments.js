const FullscreenComments = ({ publication, comments, caption }) => {
  return (
    <div className="fullscreen-comments-section">
      {caption && (
        <div className="publication-caption-fullscreen">
          <div className="user-info">
            <img 
              src={publication.userAvatar || 'https://cdn.vectorstock.com/i/500p/71/90/blank-avatar-placeholder-icon-vector-30257190.jpg'} 
              alt="User" 
              className="user-avatar" 
            />
            <div>
              <span className="username">{publication.username || 'user'}</span>
              <p className="caption-text">{caption}</p>
            </div>
          </div>
        </div>
      )}

      <div className="comments-list">
        {comments.map(comment => (
          <CommentItem key={comment.id} comment={comment} />
        ))}
      </div>
    </div>
  );
};

const CommentItem = ({ comment }) => {
  return (
    <div className="comment-item">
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
  );
};

export default FullscreenComments;