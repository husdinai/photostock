export const PublicationsGrid = (props) => {
    const {publications, onDeletePublication} = props

  if (publications.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">📷</div>
        <h3>У Вас пока нет публикаций</h3>
      </div>
    );
  }

  return (
        <div className="publications-grid">
          {publications.map(publication => (
            <div key={publication.id} className="publication-item">
              <img 
                src={publication.image} 
                alt={`Publication ${publication.id}`}
                className="publication-image" 
              />
              <div className="publication-overlay">
                <button 
                  className="delete-btn"
                  onClick={(e) => onDeletePublication(publication.id, e)}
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
        )
}