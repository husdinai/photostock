import { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { Navigation } from '../components/Navigation';
import '../styles/MainPage.css';

export const FollowersPage = () => {
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [activeTab, setActiveTab] = useState('followers');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchFollowersData();
  }, []);

  const fetchFollowersData = async () => {
    try {
      setIsLoading(true);
      
      // Get current user ID
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      const currentUserId = userData.id || 1;
      
      const [followersData, followingData] = await Promise.all([
        apiService.getFollowers(currentUserId),
        apiService.getFollowing(currentUserId)
      ]);
      
      setFollowers(followersData);
      setFollowing(followingData);
    } catch (err) {
      console.log('Error fetching followers data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnfollow = async (targetUserId, username) => {
  if (confirm(`Вы уверены, что хотите отписаться от ${username}?`)) {
    try {
      const result = await apiService.unfollowUser(targetUserId);
      
      // Update local state
      setFollowing(prev => prev.filter(f => f.followingId !== targetUserId));
      
      console.log('Успешная отписка', result);
    } catch (err) {
      console.error('Error unfollowing user:', err);
      alert(err.message || 'Ошибка при отписке');
    }
  }
};

  const handleFollow = async (targetUserId, username) => {
    try {
      // Get current user ID
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      const currentUserId = userData.id || 1;
      
      await apiService.followUser(currentUserId, targetUserId);
      
      // Add to following list
      const newFollowing = {
        id: Date.now(),
        userId: currentUserId,
        followingId: targetUserId,
        username: username,
        name: username, // You might need to fetch full user data
        avatar: 'https://cdn.vectorstock.com/i/500p/71/90/blank-avatar-placeholder-icon-vector-30257190.jpg'
      };
      
      setFollowing(prev => [...prev, newFollowing]);
      
      // If this user was a follower, update their status
      setFollowers(prev =>
        prev.map(f => f.followerId === targetUserId
          ? { ...f, isFollowingBack: true }
          : f
        )
      );
      
      alert(`Вы подписались на ${username}!`);
    } catch (err) {
      console.log('Error following user:', err);
      alert('Ошибка при подписке');
    }
  };

  const UserItem = ({ user, isFollowing = false, isFollower = false }) => {
    const isFollowingBack = following.some(f => f.followingId === (user.followerId || user.id));
    const targetUserId = user.followerId || user.followingId || user.id;
    
    return (
      <div className="follower-item">
        <div className="follower-info">
          <img
            src={user.avatar || 'https://cdn.vectorstock.com/i/500p/71/90/blank-avatar-placeholder-icon-vector-30257190.jpg'}
            alt={user.username}
            className="follower-avatar"
          />
          <div className="follower-details">
            <p className="follower-username">{user.username}</p>
            <p className="follower-name">{user.name || user.username}</p>
            {isFollower && !isFollowingBack && (
              <span className="follows-you">Подписан(а) на вас</span>
            )}
          </div>
        </div>
        
        {isFollowing ? (
          <button
            className="unfollow-btn"
            onClick={() => handleUnfollow(targetUserId, user.username)}
          >
            Отписаться
          </button>
        ) : (
          <button
            className={`follow-btn ${isFollowingBack ? 'following-back' : ''}`}
            onClick={() => handleFollow(targetUserId, user.username)}
          >
            {isFollowingBack ? 'Подписаны взаимно' : 'Подписаться'}
          </button>
        )}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="followers-page loading">
        <div className="loading-spinner"></div>
        <p>Загрузка...</p>
      </div>
    );
  }

  return (
    <div className="main-page">
      <div className="content-container">
        <aside className="sidebar">
          <Navigation />
        </aside>
        
        <main className="main-content">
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
                        isFollower={true}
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
                      />
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};