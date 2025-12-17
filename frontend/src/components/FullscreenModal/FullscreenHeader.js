const FullscreenHeader = ({ user, onClose }) => {
  // Ensure user.username is a string
  const username = typeof user.username === 'object' && user.username !== null
    ? JSON.stringify(user.username)
    : user.username || 'user';

  return (
    <div className="fullscreen-header">
      <div className="user-info">
        <img
          src={user.avatar || 'https://cdn.vectorstock.com/i/500p/71/90/blank-avatar-placeholder-icon-vector-30257190.jpg'}
          alt="User"
          className="user-avatar"
        />
        <span className="username">{username}</span>
      </div>
      <button
        className="fullscreen-close-btn"
        onClick={onClose}
      >
        ✕
      </button>
    </div>
  );
};

export default FullscreenHeader;