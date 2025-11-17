export const ProfileHeader = (props) => {
    const { userProfile, onSettingsClick } = props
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
                <h2 className="profile-username">{userProfile?.name + ' ' + userProfile?.surname}</h2>
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/6/6d/Windows_Settings_app_icon.png"
                  alt="Settings"
                  style={{
                    height: '30px',
                    cursor: 'pointer',
                    transition: 'transform 0.2s'
                  }}
                  onClick={onSettingsClick}
                />
              </div>
              <p className="profile-bio">
                {userProfile?.bio || 'О себе коротко'}
              </p>
            </div>
          </div>
        </div>
    )
};
