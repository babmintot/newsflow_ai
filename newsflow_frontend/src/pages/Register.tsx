import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('reader');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(username, email, password, role);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Ошибка регистрации');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: '100px auto', padding: 20 }}>
      <h1>Регистрация в NewsFlow AI</h1>
      {error && (
        <div style={{ color: 'red', marginBottom: 10, padding: 10, background: '#fee', borderRadius: 4 }}>
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 10 }}>
          <label>Username (мин. 3 символа):</label>
          <input
            type="text" value={username}
            onChange={(e) => setUsername(e.target.value)}
            required minLength={3}
            style={{ width: '100%', padding: 8, marginTop: 4 }}
          />
        </div>
        <div style={{ marginBottom: 10 }}>
          <label>Email:</label>
          <input
            type="email" value={email}
            onChange={(e) => setEmail(e.target.value)}
            required style={{ width: '100%', padding: 8, marginTop: 4 }}
          />
        </div>
        <div style={{ marginBottom: 10 }}>
          <label>Пароль (мин. 8 символов):</label>
          <input
            type="password" value={password}
            onChange={(e) => setPassword(e.target.value)}
            required minLength={8}
            style={{ width: '100%', padding: 8, marginTop: 4 }}
          />
        </div>
        <div style={{ marginBottom: 10 }}>
          <label>Роль:</label>
          <select
            value={role} onChange={(e) => setRole(e.target.value)}
            style={{ width: '100%', padding: 8, marginTop: 4 }}
          >
            <option value="reader">Reader (читатель)</option>
            <option value="analyst">Analyst (аналитик)</option>
            <option value="admin">Admin (администратор)</option>
          </select>
        </div>
        <button
          type="submit" disabled={loading}
          style={{ padding: '10px 20px', background: '#1f3a5f', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}
        >
          {loading ? 'Регистрация...' : 'Зарегистрироваться'}
        </button>
      </form>
      <p style={{ marginTop: 20 }}>
        Уже есть аккаунт? <Link to="/login">Войти</Link>
      </p>
    </div>
  );
}