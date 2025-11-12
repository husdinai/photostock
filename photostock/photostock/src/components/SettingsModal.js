export const SettingsModal = (props) => {
    const {isOpen, onClose} = props;
    
    if (!isOpen) return null;
    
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
                  <button className="settings-action-btn">Изменить</button>
                </div>
                <div className="settings-option">
                  <span>Фамилия</span>
                  <button className="settings-action-btn">Изменить</button>
                </div>
                <div className="settings-option">
                  <span>Никнейм</span>
                  <button className="settings-action-btn">Изменить</button>
                </div>
              </div>
            </div>
            <div className="modal-actions">
              <button className="cancel-btn" onClick={onClose}>
                Закрыть
              </button>
              <button className="logout-btn">
                Выйти из профиля
              </button>
            </div>
          </div>
        </div>
      )
};