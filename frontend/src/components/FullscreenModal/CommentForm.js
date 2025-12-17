const CommentForm = ({ commentText, onChange, onSubmit, onClose }) => {

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const success = await onSubmit(commentText);
      if (success) {
        onChange('');
      }
    } catch (err) {
      console.error('Error submitting comment:', err);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="comment-form">
      <input
        type="text"
        placeholder="Ваш комментарий..."
        value={commentText}
        onChange={(e) => onChange(e.target.value)}
        className="comment-input"
      />
      <div className="comment-form-buttons">
        <button
          type="submit"
          className="post-comment-btn"
        >
          Отправить
        </button>
        <button
          type="button"
          className="close-modal-btn"
          onClick={onClose}
        >
          Закрыть
        </button>
      </div>
    </form>
  );
};

export default CommentForm;