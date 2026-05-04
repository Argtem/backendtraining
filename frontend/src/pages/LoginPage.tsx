import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginRequest, guestLoginRequest } from '../api/auth';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await loginRequest({ email, password });
      localStorage.setItem('token', res.data.token);
      navigate('/posts');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Ошибка входа');
    }
  };

  const handleGuest = async () => {
    try {
      const res = await guestLoginRequest();
      localStorage.setItem('token', res.data.token);
      alert(res.data.warning);
      navigate('/posts');
    } catch (err: any) {
      setError('Не удалось войти как гость');
    }
  };

  return (
    <div style={{ maxWidth: 300, margin: 'auto' }}>
      <h2>Вход</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Email"
          required
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Пароль"
          required
          value={password}
          onChange={e => setPassword(e.target.value)}
        />
        <button type="submit">Войти</button>
      </form>
      <button onClick={handleGuest}>Войти как гость</button>
      <p>
        Нет аккаунта? <Link to="/register">Зарегистрироваться</Link>
      </p>
    </div>
  );
};

export default LoginPage;