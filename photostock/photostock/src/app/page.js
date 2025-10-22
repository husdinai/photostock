"use client";

import React, { useState, useRef, useEffect } from 'react';
import './MainPage.css';

const MainPage = () => {
  const [activeTab, setActiveTab] = useState('Главная');
  
  // Initialize publications from localStorage or use default data
  const [myPublications, setMyPublications] = useState(() => {
    // Check if we're in the browser environment
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('myPublications');
      if (saved) {
        return JSON.parse(saved);
      }
    }
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [uploadCaption, setUploadCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  
  const fileInputRef = useRef(null);

  // Save to localStorage whenever publications change
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('myPublications', JSON.stringify(myPublications));
    }
  }, [myPublications]);

  const handleTabClick = (tabName) => {
    setActiveTab(tabName);
  };

  const handleUploadClick = () => {
    setShowUploadModal(true);
  };

  const handleSettingsClick = () => {
    setShowSettingsModal(true);
  };

  const handleCloseModal = () => {
    setShowUploadModal(false);
    setShowSettingsModal(false);
    setSelectedFile(null);
    setImagePreview(null);
    setUploadCaption('');
    setError(null);
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
      // Check file size (limit to 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('File size too large. Please select an image smaller than 5MB.');
        return;
      }
      
      setSelectedFile(file);
      setError(null);
      // Create preview URL
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    } else {
      setError('Please select a valid image file (JPG, PNG, etc.).');
    }
  };

  const handleUpload = async () => {
    if (selectedFile && imagePreview) {
      try {
        setUploading(true);
        setError(null);
        
        // Convert file to base64 for storage
        const base64Image = await convertFileToBase64(selectedFile);
        
        const newPublication = {
          id: Date.now(), // Use timestamp for unique ID
          image: base64Image,
          likes: 0,
          comments: 0,
          timestamp: new Date().toISOString()
        };
        
        // Add to publications at the beginning of the array
        setMyPublications(prev => [newPublication, ...prev]);
        
        // Show success message
        setTimeout(() => {
          alert('Публикация добавлена!');
        }, 100);
        
        // Reset and close modal
        handleCloseModal();
        
      } catch (err) {
        setError('Failed to upload publication. Please try again.');
        console.error('Error uploading publication:', err);
      } finally {
        setUploading(false);
      }
    }
  };

  // Helper function to convert file to base64
  const convertFileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = error => reject(error);
    });
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleDeletePublication = (publicationId, event) => {
    event.stopPropagation();
    setMyPublications(prev => prev.filter(pub => pub.id !== publicationId));
  };


  return (
    <div className="main-page">

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="modal-overlay">
          <div className="upload-modal">
            <div className="modal-header">
              <button className="close-btn" onClick={handleCloseModal}>×</button>
            </div>
            <div className="modal-content">
              {!imagePreview ? (
                <div className="upload-area" onClick={triggerFileInput}>
                  <div className="upload-icon">📷</div>
                  <p>Кликните, чтобы выбрать фото</p>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    accept="image/*"
                    style={{ display: 'none' }}
                  />
                </div>
              ) : (
                <div className="image-preview-container">
                  <div className="image-preview">
                    <img src={imagePreview} alt="Preview" />
                  </div>
                  <div className="caption-section">
                    <textarea
                      placeholder="Добавьте описание"
                      value={uploadCaption}
                      onChange={(e) => setUploadCaption(e.target.value)}
                      className="caption-input"
                      rows="3"
                      maxLength={500}
                    />
                    <div className="caption-counter">
                      {uploadCaption.length}/500
                    </div>
                  </div>
                </div>
              )}
              {error && <div className="error-message">{error}</div>}
            </div>
            <div className="modal-actions">
              <button className="cancel-btn" onClick={handleCloseModal}>
                Отменить
              </button>
              <button 
                className="upload-btn" 
                onClick={handleUpload}
                disabled={!selectedFile || uploading}
              >
                {uploading ? '...' : 'Опубликовать'}
              </button>
            </div>
          </div>
        </div>
      )}


      {/* Main Content */}
      <div className="content-container">
        {/* Left Sidebar - Navigation */}
        <aside className="sidebar">
          <nav className="main-nav">
            <ul>
              <li 
                className={activeTab === 'Главная' ? 'active' : ''}
                onClick={() => handleTabClick('Главная')}
              >
                Главная
              </li>
              <li 
                className={activeTab === 'Подписки' ? 'active' : ''}
                // onClick={() => handleTabClick('Подписки')}
              >
                Подписки
              </li>
              <li 
                className={activeTab === 'Новое' ? 'active' : ''}
                // onClick={() => handleTabClick('Новое')}
              >
                Новое
              </li>
            </ul>
          </nav>
        </aside>

        {/* Main Content Area - My Publications */}
        <main className="main-content">
          <div className="profile-header">
            <div className="profile-info">
              <img 
                src="https://static.thenounproject.com/png/4035892-200.png" 
                alt="Profile" 
                className="profile-avatar" 
              />
              <div className="profile-details">
                <div className="profile-header-row">
                  <h2 className="profile-username">Мои имя и фамилия</h2>
                  <button className="settings-icon-btn" onClick={handleSettingsClick}>
                    ⚙️
                  </button>
                </div>
                <div className="profile-stats">
                  <div className="stat">
                    <span className="stat-number">{myPublications?.length}</span>
                    <span className="stat-label">публикаций</span>
                  </div>
                </div>                
              </div>
            </div>
          </div>

          <div className="publications-section">
            <div className="section-header">
              <h2>Мои публикации</h2>
              <div className="publication-actions">
                <button className="add-publication-btn" onClick={handleUploadClick}>
                  + Добавить публикацию
                </button>
              </div>
            </div>
            
            {/* Publications Grid */}
            {myPublications?.length > 0 && (
              <div className="publications-grid">
                {myPublications.map(publication => (
                  <div key={publication.id} className="publication-item">
                    <img 
                      src={publication.image} 
                      alt={`Publication ${publication.id}`}
                      className="publication-image" 
                    />
                    <div className="publication-overlay">
                      <button 
                        className="delete-btn"
                        onClick={(e) => handleDeletePublication(publication.id, e)}
                        title="Delete publication"
                      >
                        🗑️
                      </button>
                    </div>
                    {publication.caption && (
                      <div className="publication-caption">
                        {publication.caption}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainPage;