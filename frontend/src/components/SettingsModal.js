import React, { useState, useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';

export const SettingsModal = (props) => {
    const { isOpen, onClose, openEditMode } = props;
    const { user, logout, updateUserProfile } = useContext(AuthContext);
    
    const [isEditing, setIsEditing] = useState(openEditMode || false);
    const [formData, setFormData] = useState({
        name: user?.name || '',
        username: user?.username || '',
        bio: user?.bio || '',
        avatar: null
    });
    const [avatarPreview, setAvatarPreview] = useState(user?.avatar || null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    
    if (!isOpen) return null;
    
    const handleEditClick = () => {
        setFormData({
            name: user?.name || '',
            username: user?.username || '',
            bio: user?.bio || '',
            avatar: null
        });
        setAvatarPreview(user?.avatar || null);
        setIsEditing(true);
    };
    
    // If openEditMode is true, initialize in edit mode
    if (openEditMode && !isEditing) {
        handleEditClick();
    }
    
    const handleCancelEdit = () => {
        setIsEditing(false);
        setError(null);
    };
    
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };
    
    const handleAvatarChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData(prev => ({
                ...prev,
                avatar: file
            }));
            
            // Create preview
            const reader = new FileReader();
            reader.onload = (e) => {
                setAvatarPreview(e.target.result);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleSave = async () => {
        setLoading(true);
        setError(null);
        
        try {
            let userData;
            
            if (formData.avatar) {
                // Use FormData for file uploads
                userData = new FormData();
                userData.append('name', formData.name);
                userData.append('username', formData.username);
                userData.append('bio', formData.bio);
                userData.append('avatar', formData.avatar);
            } else {
                // Use regular object for non-file data
                userData = {
                    name: formData.name,
                    username: formData.username,
                    bio: formData.bio
                };
            }
            
            const result = await updateUserProfile(userData);
            
            if (result.success) {
                setIsEditing(false);
            } else {
                setError(result.error);
            }
        } catch (err) {
            console.error('Profile update error:', err);
            setError('Failed to update profile: ' + (err.message || 'Unknown error'));
        } finally {
            setLoading(false);
        }
    };
    
    const handleLogout = () => {
        logout();
        onClose();
    };
    
    if (isEditing) {
        return (
            <div className="modal-overlay">
                <div className="settings-modal">
                    <div className="modal-header">
                        <h3>Редактировать профиль</h3>
                        <button className="close-btn" onClick={onClose}>×</button>
                    </div>
                    <div className="settings-content">
                        {error && <div className="error-message">{error}</div>}
                        
                        <div className="avatar-edit-section">
                            <div className="avatar-preview">
                                {avatarPreview ? (
                                    <img src={avatarPreview} alt="Avatar preview" />
                                ) : (
                                    <div className="avatar-placeholder">Нет фото</div>
                                )}
                            </div>
                            <label className="avatar-upload-btn">
                                Изменить фото
                                <input 
                                    type="file" 
                                    accept="image/*" 
                                    onChange={handleAvatarChange}
                                    style={{ display: 'none' }}
                                />
                            </label>
                        </div>
                        
                        <div className="form-group">
                            <label>Имя</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleInputChange}
                                className="form-input"
                            />
                        </div>
                        
                        <div className="form-group">
                            <label>Никнейм</label>
                            <input
                                type="text"
                                name="username"
                                value={formData.username}
                                onChange={handleInputChange}
                                className="form-input"
                            />
                        </div>
                        
                        <div className="form-group">
                            <label>Коротко о себе</label>
                            <textarea
                                name="bio"
                                value={formData.bio}
                                onChange={handleInputChange}
                                className="form-input"
                                rows="3"
                            />
                        </div>
                    </div>
                    <div className="modal-actions">
                        <button 
                            className="cancel-btn" 
                            onClick={handleCancelEdit}
                            disabled={loading}
                        >
                            Отмена
                        </button>
                        <button 
                            className="save-btn" 
                            onClick={handleSave}
                            disabled={loading}
                        >
                            {loading ? 'Сохранение...' : 'Сохранить'}
                        </button>
                    </div>
                    <div className="modal-actions">
                        <button className="logout-btn" onClick={handleLogout}>
                            Выйти из профиля
                        </button>
                    </div>
                </div>
            </div>
        );
    }
    
    return (
        <div className="modal-overlay">
            <div className="settings-modal">
                <div className="modal-header">
                    <h3>Настройки</h3>
                    <button className="close-btn" onClick={onClose}>×</button>
                </div>
                <div className="settings-content">
                    <div className="settings-section">
                        <div className="settings-option">
                            <span>Имя</span>
                            <span className="settings-value">{user?.name || ''}</span>
                        </div>
                        <div className="settings-option">
                            <span>Никнейм</span>
                            <span className="settings-value">{user?.username || ''}</span>
                        </div>
                        <div className="settings-option">
                            <span>Коротко о себе</span>
                            <span className="settings-value">{user?.bio || ''}</span>
                        </div>
                    </div>
                </div>
                <div className="modal-actions">
                    <button className="edit-profile-btn" onClick={handleEditClick}>
                        Редактировать профиль
                    </button>
                </div>
            </div>
        </div>
    );
};