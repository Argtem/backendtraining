import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPosts, deletePost } from '../api/posts';

interface Post {
  id: number;
  title: string;
  content?: string;
  author: { id: number; username: string; email: string };
  createdAt: string;
}

const PostsPage = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [error, setError] = useState('');

  const fetchPosts = async () => {
    try {
      const res = await getPosts();
      setPosts(res.data);
    } catch (err: any) {
      setError('Не удалось загрузить посты');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Удалить пост?')) return;
    try {
      await deletePost(id);
      setPosts(prev => prev.filter(p => p.id !== id));
    } catch (err: any) {
      alert(err.response?.data?.error || 'Не удалось удалить');
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  return (
    <div>
      <h2>Посты</h2>
      <Link to="/posts/new">Создать новый</Link>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <ul>
        {posts.map(post => (
          <li key={post.id} style={{ marginBottom: '1rem' }}>
            <Link to={`/posts/${post.id}`}>
              <strong>{post.title}</strong>
            </Link>
            <span> — {post.author.username}</span>
            <button onClick={() => handleDelete(post.id)}>Удалить</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default PostsPage;