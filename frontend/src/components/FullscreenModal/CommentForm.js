const CommentForm = ({ commentText, onChange, onSubmit }) => {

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
      <button 
        type="submit" 
        className="post-comment-btn"
      >
      Отправить
      </button>
    </form>
  );
};

export default CommentForm;