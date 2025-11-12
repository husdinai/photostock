export const ProfileHeader = (props) => {
    const { userProfile, publicationsCount, onSettingsClick } = props
    return (
        <div className="profile-header">
          <div className="profile-info">
            <img 
              src={userProfile?.avatar || 'https://static.thenounproject.com/png/4035892-200.png'}
              alt="Profile" 
              className="profile-avatar" 
            />
            <div className="profile-details">
              <div className="profile-header-row">
                <h2 className="profile-username">{userProfile?.name + ' ' + userProfile?.surname}</h2>
                <button className="settings-icon-btn" onClick={onSettingsClick}>
                  ⚙️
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