"use client";

import { useState, useEffect } from 'react';
import { apiService } from '../services/api';

export const FeedPage = () => {
  const [feedPublications, setFeedPublications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchFeedPublications();
  }, []);

  const fetchFeedPublications = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const publications = await apiService.getFeedPublications();
      setFeedPublications(publications);
    } catch (err) {
      setError('Failed to load feed publications');
      console.error('Error fetching feed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (publicationId) => {
    // Implement like functionality
    console.log('Liked publication:', publicationId);
  };

  if (loading) {
    return (
      <div className="loading-state">
        <div className="loading-spinner"></div>
        <p>Loading feed...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-state">
        <div className="error-icon">⚠️</div>
        <h3>Failed to load feed</h3>
        <p>{error}</p>
        <button className="retry-btn" onClick={fetchFeedPublications}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="feed-page">
      <div className="feed-header">
        <h2>Новые публикации</h2>
        <p className="feed-subtitle">Публикации людей, на которых Вы подписаны</p>
      </div>

      {feedPublications.length === 0 ? (
        <div className="empty-feed">
          <div className="empty-icon">📰</div>
          <h3>Лента пуста</h3>
          <p>Подпишитесь на других пользователей, чтобы видеть их публикации здесь</p>
          <button className="discover-btn">
            Discover People
          </button>
        </div>
      ) : (
        <div className="feed-publications">
          {feedPublications.map(publication => (
            <div key={publication.id} className="feed-publication">
              <div className="publication-header">
                <img 
                  src={publication?.userAvatar || 'https://cdn.vectorstock.com/i/500p/71/90/blank-avatar-placeholder-icon-vector-30257190.jpg'} 
                  alt="User" 
                  className="user-avatar" 
                />
                <div className="user-info">
                  <span className="username">{publication.username || 'user'}</span>
                </div>
              </div>
              
              <div className="publication-image">
                <img src={publication.image} alt="Publication" />
              </div>
              
              <div className="publication-info">
                <p className="likes">{publication.likes} likes</p>
                <p className="caption">
                  <strong>{publication.username || 'user'}</strong> {publication.caption}
                </p>
                <p className="time">{new Date(publication.timestamp).toLocaleDateString()}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};