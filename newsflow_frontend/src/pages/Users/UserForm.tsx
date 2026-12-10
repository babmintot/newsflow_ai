import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { usersApi } from '../../api/users';
import type { UserCreate, UserUpdate } from '../../types/user';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useNotification } from '@/components/common/useNotification';
import { handleApiError } from '../../utils/apiErrorHandler';

interface FormState {
  username: string;
  email: string;
  password_hash: string;
  role: 'reader' | 'admin' | 'analyst';
}

export function UserForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;

  const [formData, setFormData] = useState<FormState>({
    username: '',
    email: '',
    password_hash: '',
    role: 'reader',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const showNotification = useNotification();

  // ✅ loadUser ОБЪЯВЛЕНА ДО useEffect — React Compiler доволен
  async function loadUser(userId: string) {
    try {
      const user = await usersApi.getById(userId);
      setFormData({
        username: user.username,
        email: user.email,
        password_hash: '', // Пароль не показываем и не перезаписываем при редактировании
        role: user.role,
      });
    } catch (err) {
      showNotification(handleApiError(err), 'error');
      navigate('/users');
    }
  }

  useEffect(() => {
  if (isEdit && id) {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadUser(id);
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    // Клиентская валидация
    const newErrors: Record<string, string> = {};
    if (!formData.username || formData.username.length < 3) {
      newErrors.username = 'Минимум 3 символа';
    }
    if (!formData.email || !formData.email.includes('@')) {
      newErrors.email = 'Некорректный email';
    }
    if (!isEdit && (!formData.password_hash || formData.password_hash.length < 8)) {
      newErrors.password_hash = 'Минимум 8 символов';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setLoading(true);
      if (isEdit && id) {
        const updateData: UserUpdate = {
          username: formData.username,
          email: formData.email,
          role: formData.role,
        };
        await usersApi.update(id, updateData);
        showNotification('Пользователь обновлён', 'success');
      } else {
        const createData: UserCreate = {
          username: formData.username,
          email: formData.email,
          password_hash: formData.password_hash,
          role: formData.role,
        };
        await usersApi.create(createData);
        showNotification('Пользователь создан', 'success');
      }
      navigate('/users');
    } catch (err) {
      const message = handleApiError(err);
      showNotification(message, 'error');
      setErrors({ general: message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="form-container">
      <h1>{isEdit ? '✏️ Редактировать' : '➕ Создать'} пользователя</h1>

      {errors.general && <div className="error-banner">{errors.general}</div>}

      <form onSubmit={handleSubmit}>
        <Input
          label="Username"
          value={formData.username}
          onChange={(value) => setFormData({ ...formData, username: value })}
          error={errors.username}
          required
        />
        <Input
          label="Email"
          type="email"
          value={formData.email}
          onChange={(value) => setFormData({ ...formData, email: value })}
          error={errors.email}
          required
        />
        {!isEdit && (
          <Input
            label="Пароль"
            type="password"
            value={formData.password_hash}
            onChange={(value) => setFormData({ ...formData, password_hash: value })}
            error={errors.password_hash}
            required
          />
        )}
        <div className="input-wrapper">
          <label className="input-label">Роль</label>
          <select
            value={formData.role}
            onChange={(e) => setFormData({ ...formData, role: e.target.value as FormState['role'] })}
            className="input"
          >
            <option value="reader">Reader</option>
            <option value="admin">Admin</option>
            <option value="analyst">Analyst</option>
          </select>
        </div>
        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
          <Button type="submit" disabled={loading}>
            {loading ? 'Сохранение...' : isEdit ? 'Сохранить' : 'Создать'}
          </Button>
          <Button variant="secondary" onClick={() => navigate('/users')}>Отмена</Button>
        </div>
      </form>
    </div>
  );
}