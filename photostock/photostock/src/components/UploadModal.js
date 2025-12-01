import { useState, useRef } from 'react';

export const UploadModal = (props) => {
  const { isOpen, onClose, onUpload, propError } = props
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
        setError('File size too large. Please select an image smaller than 5MB.');
        return;
      }
      
      setSelectedFile(file);
      setError(null);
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
        const base64Image = await convertFileToBase64(selectedFile);
        
        const publicationData = {
          image: base64Image,
          caption: uploadCaption || 'New publication',
          likes: 0,
          comments: 0,
          timestamp: new Date().toISOString(),
          userId: 1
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
              {(error || propError) && <div className="error-message">{error || propError}</div>}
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

// export default UploadModal;