import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getPost, updatePost } from '../api/posts';

const PostDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<any>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');

  const fetchPost = async () => {
    try {
      const res = await getPost(Number(id));
      setPost(res.data);
      setTitle(res.data.title);
      setContent(res.data.content || '');
    } catch (err: any) {
      setError('Пост не найден');
    }
  };

  const handleUpdate = async () => {
    try {
      await updatePost(Number(id), { title, content });
      setEditing(false);
      fetchPost(); // обновим данные
    } catch (err: any) {
      alert(err.response?.data?.error || 'Не удалось обновить');
    }
  };

  useEffect(() => {
    fetchPost();
  }, [id]);

  if (error) return <p>{error}</p>;
  if (!post) return <p>Загрузка...</p>;

  return (
    <div>
      <h2>Пост</h2>
      {editing ? (
        <div>
          <input value={title} onChange={e => setTitle(e.target.value)} />
          <textarea value={content} onChange={e => setContent(e.target.value)} />
          <button onClick={handleUpdate}>Сохранить</button>
          <button onClick={() => setEditing(false)}>Отмена</button>
        </div>
      ) : (
        <div>
          <h3>{post.title}</h3>
          <p>{post.content}</p>
          <p>Автор: {post.author?.username}</p>
          <button onClick={() => setEditing(true)}>Редактировать</button>
        </div>
      )}
      <button onClick={() => navigate('/posts')}>Назад к списку</button>
    </div>
  );
};

export default PostDetailPage;