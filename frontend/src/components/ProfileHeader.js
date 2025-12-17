export const ProfileHeader = (props) => {
    const { userProfile, onSettingsClick, onEditProfileClick } = props
      return (
        <div className="profile-header">
          <div className="profile-info">
            <img
              src={userProfile?.avatar || 'https://cdn.vectorstock.com/i/500p/71/90/blank-avatar-placeholder-icon-vector-30257190.jpg'}
              alt="Profile"
              className="profile-avatar"
            />
            <div className="profile-details">
              <div className="profile-header-row">
                <h2 className="profile-username">{userProfile?.name}</h2>
                <button
                  className="settings-icon-btn"
                  onClick={onEditProfileClick}
                  aria-label="Edit Profile"
                >
                  <img
                    src="https://upload.wikimedia.org/wikipedia/commons/6/6d/Windows_Settings_app_icon.png"
                    alt="Settings"
                    style={{ height: '20px' }}
                  />
                </button>
              </div>
              <p className="profile-bio">
                {userProfile?.bio || 'О себе коротко'}
              </p>
            </div>
          </div>
        </div>
    )
};
