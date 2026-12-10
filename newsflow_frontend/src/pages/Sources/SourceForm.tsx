import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { sourcesApi } from '../../api/news_sources';
import type { NewsSourceCreate, NewsSourceUpdate } from '../../types/news_source';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useNotification } from '@/components/common/useNotification';
import { handleApiError } from '../../utils/apiErrorHandler';

interface FormState {
  name: string;
  url: string;
  rss_feed_url: string;
  is_active: boolean;
}

export function SourceForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;

  const [formData, setFormData] = useState<FormState>({
    name: '',
    url: '',
    rss_feed_url: '',
    is_active: true,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const showNotification = useNotification();

  // ✅ loadSource ОБЪЯВЛЕНА ДО useEffect
  async function loadSource(sourceId: string) {
    try {
      const source = await sourcesApi.getById(sourceId);
      setFormData({
        name: source.name,
        url: source.url,
        rss_feed_url: source.rss_feed_url || '',
        is_active: source.is_active,
      });
    } catch {
      showNotification('Не удалось загрузить источник', 'error');
      navigate('/sources');
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isEdit && id) loadSource(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const newErrors: Record<string, string> = {};
    if (!formData.name || formData.name.length < 2) {
      newErrors.name = 'Минимум 2 символа';
    }
    if (!formData.url || !formData.url.startsWith('http')) {
      newErrors.url = 'URL должен начинаться с http:// или https://';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setLoading(true);
      if (isEdit && id) {
        const updateData: NewsSourceUpdate = {
          name: formData.name,
          url: formData.url,
          rss_feed_url: formData.rss_feed_url || undefined,
          is_active: formData.is_active,
        };
        await sourcesApi.update(id, updateData);
        showNotification('Источник обновлён', 'success');
      } else {
        const createData: NewsSourceCreate = {
          name: formData.name,
          url: formData.url,
          rss_feed_url: formData.rss_feed_url || undefined,
          is_active: formData.is_active,
        };
        await sourcesApi.create(createData);
        showNotification('Источник создан', 'success');
      }
      navigate('/sources');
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
      <h1>{isEdit ? '✏️ Редактировать' : '➕ Создать'} источник</h1>

      {errors.general && <div className="error-banner">{errors.general}</div>}

      <form onSubmit={handleSubmit}>
        <Input
          label="Название"
          value={formData.name}
          onChange={(value) => setFormData({ ...formData, name: value })}
          error={errors.name}
          required
        />
        <Input
          label="URL сайта"
          value={formData.url}
          onChange={(value) => setFormData({ ...formData, url: value })}
          error={errors.url}
          required
          placeholder="https://example.com"
        />
        <Input
          label="URL RSS-ленты (необязательно)"
          value={formData.rss_feed_url}
          onChange={(value) => setFormData({ ...formData, rss_feed_url: value })}
          placeholder="https://example.com/rss"
        />
        <div className="checkbox-wrapper">
          <label>
            <input
              type="checkbox"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
            />
            <span>Источник активен</span>
          </label>
        </div>
        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
          <Button type="submit" disabled={loading}>
            {loading ? 'Сохранение...' : isEdit ? 'Сохранить' : 'Создать'}
          </Button>
          <Button variant="secondary" onClick={() => navigate('/sources')}>Отмена</Button>
        </div>
      </form>
    </div>
  );
}