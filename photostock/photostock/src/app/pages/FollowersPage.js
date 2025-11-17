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

  const handleUnfollow = async (followId, username) => {
  console.log('Attempting to unfollow:', { followId, username });
  
  if (confirm(`Are you sure you want to unfollow ${username}?`)) {
    try {
      console.log('Calling API with followId:', followId);
      await apiService.unfollowUser(followId);
      console.log('Unfollow successful');
      
      setFollowing(prev => {
        console.log('Current following before filter:', prev);
        const updated = prev.filter(f => f.id !== followId);
        console.log('Following after filter:', updated);
        return updated;
      });
    } catch (err) {
      console.error('Full error details:', err);
      // setError(`Failed to unfollow ${username}. Error: ${err.message}`);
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

  const UserItem = ({ user, isFollowing = false, followId = null }) => (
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
          onClick={() => handleUnfollow(followId, user.username)}
        >
          Отписаться
        </button>
      ) : (
        <button className="follow-btn" onClick={() => handleFollowBack(user.followerId || user.id, user.username)}>Подписаться</button>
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
                  followId={follower.followerId}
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
                  followId={follow.followingId}
                />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
