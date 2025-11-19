const FullscreenHeader = ({ user, onClose }) => {
  return (
    <div className="fullscreen-header">
      <div className="user-info">
        <img 
          src={user.userAvatar || 'https://cdn.vectorstock.com/i/500p/71/90/blank-avatar-placeholder-icon-vector-30257190.jpg'} 
          alt="User" 
          className="user-avatar" 
        />
        <span className="username">{user.username || 'user'}</span>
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