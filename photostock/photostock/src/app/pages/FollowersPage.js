import { useState, useEffect } from 'react';
import { apiService } from '../services/api';

export const FollowersPage = () => {
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [activeTab, setActiveTab] = useState('followers'); 

  useEffect(() => {
    fetchFollowersData();
  }, []);

  const fetchFollowersData = async () => {
    try {

      
      const [followersData, followingData] = await Promise.all([
        apiService.getFollowers(),
        apiService.getFollowing()
      ]);
      
      setFollowers(followersData);
      setFollowing(followingData);
    } catch (err) {
      console.log('Error fetching followers data:', err);
    }
  };

  const handleUnfollow = async (followingId, username, followRecordId) => {
    if (confirm(`Вы уверены, что хотите отписаться от ${username}?`)) {
      try {
        console.log('Unfollowing:', { followingId, username, followRecordId });
        
        await apiService.unfollowUser(followRecordId || followingId);
        
        setFollowing(prev => prev.filter(f => {
          if (followRecordId) {
            return f.id !== followRecordId;
          } else {
            return f.followingId !== followingId;
          }
        }));
      } catch (err) {
        console.error('Error unfollowing user:', err);
      }
    }
  };

  const handleFollowBack = async (followerId, username) => {
    try {
      await apiService.followUser(1, followerId);
      // Обновляем данные после подписки
      fetchFollowersData();
      alert(`You are now following ${username}!`);
    } catch (err) {
      console.log('Error following user:', err);
    }
  };

  const UserItem = ({ user, isFollowing = false, followingId = null, followRecordId = null }) => (
    <div className="follower-item">
      <div className="follower-info">
        <img src={user?.avatar || 'https://cdn.vectorstock.com/i/500p/71/90/blank-avatar-placeholder-icon-vector-30257190.jpg'} alt={user.username} className="follower-avatar" />
        <div className="follower-details">
          <p className="follower-username">{user.username}</p>
          <p className="follower-name">{user.name}</p>
        </div>
      </div>
      {isFollowing ? (
        <button 
          className="unfollow-btn"
          onClick={() => handleUnfollow(followingId, user.username, followRecordId)}
        >
          Отписаться
        </button>
      ) : (
        <button 
          className="follow-btn" 
          onClick={() => handleFollowBack(user.followerId || user.id, user.username)}
        >
          Подписаться
        </button>
      )}
    </div>
  );

  return (
    <div className="followers-page">
      <div className="followers-header">
        <div className="followers-tabs">
          <button 
            className={`tab-btn ${activeTab === 'followers' ? 'active' : ''}`}
            onClick={() => setActiveTab('followers')}
          >
            Подписчики ({followers.length})
          </button>
          <button 
            className={`tab-btn ${activeTab === 'following' ? 'active' : ''}`}
            onClick={() => setActiveTab('following')}
          >
            Подписки ({following.length})
          </button>
        </div>
      </div>

      <div className="followers-content">
        {activeTab === 'followers' && (
          <div className="followers-list">
            <h3>Люди, которые подписаны на Вас</h3>
            {followers.length === 0 ? (
              <div className="empty-followers">
                <p>У вас пока нет подписчиков</p>
              </div>
            ) : (
              followers.map(follower => (
                <UserItem 
                  key={follower.id} 
                  user={follower}
                  isFollowing={following.some(f => f.followingId === follower.followerId)}
                  followingId={follower.followerId}
                  followRecordId={following.find(f => f.followingId === follower.followerId)?.id}
                />
              ))
            )}
          </div>
        )}

        {activeTab === 'following' && (
          <div className="following-list">
            <h3>Люди, на которых Вы подписаны</h3>
            {following.length === 0 ? (
              <div className="empty-following">
                <p>Вы пока ни на кого не подписаны</p>
              </div>
            ) : (
              following.map(follow => (
                <UserItem 
                  key={follow.id} 
                  user={follow}
                  isFollowing={true}
                  followingId={follow.followingId}
                  followRecordId={follow.id}
                />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
