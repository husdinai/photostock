import { useState } from "react";
import { FullscreenModal } from "./FullscreenModal/FullscreenModal";

export const PublicationsGrid = (props) => {
  const {publications, onDeletePublication, onOpenFullscreen, onPublicationUpdate} = props;
  const [selectedPublication, setSelectedPublication] = useState(null);
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);

  const openFullscreen = (publication) => {
    setSelectedPublication(publication);
    setIsFullscreenOpen(true);
    if (onOpenFullscreen) {
      onOpenFullscreen(publication);
    }
  };

  const closeFullscreen = () => {
    setIsFullscreenOpen(false);
    setSelectedPublication(null);
  };

  const handlePublicationUpdate = (updatedPublication) => {
    if (onPublicationUpdate) {
      onPublicationUpdate(updatedPublication);
    }
  };

  // Ensure publication.caption is a string
  const getSafeCaption = (caption) => {
    return typeof caption === 'object' && caption !== null
      ? JSON.stringify(caption)
      : caption || '';
  };

  // Ensure publication.likes is a number
  const getSafeLikes = (likes) => {
    return typeof likes === 'object' && likes !== null
      ? parseInt(JSON.stringify(likes)) || 0
      : likes || 0;
  };

  if (publications.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">📷</div>
        <h3>У Вас пока нет публикаций</h3>
      </div>
    );
  }

  return (
    <>
      <div className="publications-grid">
        {publications.map(publication => (
          <div
            key={publication.id}
            className="publication-item"
            onClick={() => openFullscreen(publication)}
          >
            <img
              src={publication.image}
              alt={`Publication ${publication.id}`}
              className="publication-image"
            />
            <div className="publication-overlay">
              <div className="publication-stats">
                <span className="stat">❤️ {getSafeLikes(publication.likes)}</span>
                <span className="stat">💬 {publication.comments || 0}</span>
              </div>
              {onDeletePublication && (
                <button
                  className="delete-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeletePublication(publication.id, e);
                  }}
                  title="Delete publication"
                >
                  🗑️
                </button>
              )}
            </div>
            {getSafeCaption(publication.caption) && (
              <div className="publication-caption">
                {getSafeCaption(publication.caption)}
              </div>
            )}
          </div>
        ))}
      </div>


      {selectedPublication && (
        <FullscreenModal
          publication={selectedPublication}
          isOpen={isFullscreenOpen}
          onClose={closeFullscreen}
          currentUserId={1}
          onPublicationUpdate={handlePublicationUpdate}
        />
      )}
    </>
  );
};
