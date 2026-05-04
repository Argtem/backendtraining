import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPost } from '../api/posts';

const CreatePostPage = () => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createPost({ title, content });
      navigate('/posts');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Не удалось создать пост');
    }
  };

  return (
    <div>
      <h2>Новый пост</h2>
      <form onSubmit={handleSubmit}>
        <input
          placeholder="Заголовок"
          required
          value={title}
          onChange={e => setTitle(e.target.value)}
        />
        <textarea
          placeholder="Содержание (необязательно)"
          value={content}
          onChange={e => setContent(e.target.value)}
        />
        <button type="submit">Создать</button>
      </form>
    </div>
  );
};

export default CreatePostPage;