export const PublicationsHeader = (props) => {
    const {onUploadClick} = props;
    return (          
            <div className="section-header">
              <h2>Мои публикации</h2>
              <div className="publication-actions">
                <button className="add-publication-btn" onClick={onUploadClick}>
                  + Добавить публикацию
                </button>
              </div>
            </div>
    )
};