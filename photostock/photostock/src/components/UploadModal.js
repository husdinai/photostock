import { useState, useRef } from 'react';

export const UploadModal = (props) => {
  const { isOpen, onClose, onUpload} = props
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [uploadCaption, setUploadCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  
  const fileInputRef = useRef(null);

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Размер файла слишком большой. Выберите изображение размером менее 5 МБ.');
        return;
      }
      
      setSelectedFile(file);
      setError(null);
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    } else {
      setError('Пожалуйста, выберите допустимый файл изображения (JPG, PNG и т. д.).');
    }
  };

  const handleUpload = async () => {
    if (selectedFile && imagePreview) {
      try {
        setUploading(true);
        const base64Image = await convertFileToBase64(selectedFile);
        
        const publicationData = {
          image: base64Image,
          caption: uploadCaption || 'Новая публикация',
          likes: 0,
          comments: [],
          timestamp: new Date().toISOString(),
          userId: 1,
          username: 'your_username',
          userAvatar: 'https://cdn.vectorstock.com/i/500p/71/90/blank-avatar-placeholder-icon-vector-30257190.jpg',
          likedBy: []
        };
        
        await onUpload(publicationData);
        handleClose();
      } catch (err) {
        setError('Failed to upload publication. Please try again.');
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

  const handleClose = () => {
    setSelectedFile(null);
    setImagePreview(null);
    setUploadCaption('');
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
          <div className="upload-modal">
            <div className="modal-header">
              <button className="close-btn" onClick={handleClose}>×</button>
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
              {(error) && <div className="error-message">{error}</div>}
            </div>
            <div className="modal-actions">
              <button className="cancel-btn" onClick={handleClose}>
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
  );
};