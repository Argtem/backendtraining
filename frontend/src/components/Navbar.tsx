import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const token = localStorage.getItem('token');
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <nav style={{ borderBottom: '1px solid #ccc', padding: '0.5rem', marginBottom: '1rem' }}>
      <Link to="/posts">Посты</Link> |{' '}
      <Link to="/chats">Чаты</Link> |{' '}
      {token && <button onClick={logout}>Выйти</button>}
    </nav>
  );
};

export default Navbar;