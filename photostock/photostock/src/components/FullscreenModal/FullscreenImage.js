const FullscreenImage = ({ image }) => {
  return (
    <div className="fullscreen-image-container">
      <img 
        src={image} 
        alt="Publication" 
        className="fullscreen-image"
      />
    </div>
  );
};

export default FullscreenImage;