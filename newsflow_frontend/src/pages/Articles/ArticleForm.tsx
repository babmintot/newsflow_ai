import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { articlesApi } from '../../api/news_articles';
import { sourcesApi } from '../../api/news_sources';
import type { NewsArticleCreate, NewsArticleUpdate } from '../../types/news_article';
import type { NewsSource } from '../../types/news_source';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useNotification } from '@/components/common/useNotification';
import { handleApiError } from '../../utils/apiErrorHandler';

interface FormState {
  source_id: string;
  title: string;
  content: string;
  url: string;
  published_at: string;
  category: string;
  is_blocked: boolean;
}

export function ArticleForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;

  const [formData, setFormData] = useState<FormState>({
    source_id: '',
    title: '',
    content: '',
    url: '',
    published_at: new Date().toISOString().slice(0, 16),
    category: 'programming',
    is_blocked: false,
  });
  const [sources, setSources] = useState<NewsSource[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const showNotification = useNotification();

  // ✅ loadSources ОБЪЯВЛЕНА ДО useEffect
  async function loadSources() {
    try {
      const result = await sourcesApi.getAll({ per_page: 100 });
      setSources(result.items);
    } catch {
      showNotification('Не удалось загрузить источники', 'error');
    }
  }

  // ✅ loadArticle ОБЪЯВЛЕНА ДО useEffect
  async function loadArticle(articleId: string) {
    try {
      const article = await articlesApi.getById(articleId);
      setFormData({
        source_id: article.source_id,
        title: article.title,
        content: article.content || '',
        url: article.url,
        published_at: new Date(article.published_at).toISOString().slice(0, 16),
        category: article.category || 'programming',
        is_blocked: article.is_blocked,
      });
    } catch {
      showNotification('Не удалось загрузить статью', 'error');
      navigate('/articles');
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadSources();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isEdit && id) loadArticle(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const newErrors: Record<string, string> = {};
    if (!formData.source_id) newErrors.source_id = 'Выберите источник';
    if (!formData.title || formData.title.length < 3) newErrors.title = 'Минимум 3 символа';
    if (!formData.url || !formData.url.startsWith('http')) newErrors.url = 'URL должен начинаться с http';
    if (!formData.published_at) newErrors.published_at = 'Укажите дату публикации';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setLoading(true);
      if (isEdit && id) {
        const updateData: NewsArticleUpdate = {
          title: formData.title,
          content: formData.content || undefined,
          url: formData.url,
          category: formData.category || undefined,
          is_blocked: formData.is_blocked,
        };
        await articlesApi.update(id, updateData);
        showNotification('Статья обновлена', 'success');
      } else {
        const createData: NewsArticleCreate = {
          source_id: formData.source_id,
          title: formData.title,
          content: formData.content || undefined,
          url: formData.url,
          published_at: formData.published_at,
          category: formData.category || undefined,
        };
        await articlesApi.create(createData);
        showNotification('Статья создана', 'success');
      }
      navigate('/articles');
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
      <h1>{isEdit ? '✏️ Редактировать' : '➕ Создать'} статью</h1>

      {errors.general && <div className="error-banner">{errors.general}</div>}

      <form onSubmit={handleSubmit}>
        <div className="input-wrapper">
          <label className="input-label">Источник <span className="required">*</span></label>
          <select
            value={formData.source_id}
            onChange={(e) => setFormData({ ...formData, source_id: e.target.value })}
            className="input"
          >
            <option value="">-- Выберите источник --</option>
            {sources.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          {errors.source_id && <span className="input-error-message">{errors.source_id}</span>}
        </div>

        <Input
          label="Заголовок"
          value={formData.title}
          onChange={(value) => setFormData({ ...formData, title: value })}
          error={errors.title}
          required
        />

        <Input
          label="URL статьи"
          value={formData.url}
          onChange={(value) => setFormData({ ...formData, url: value })}
          error={errors.url}
          required
          placeholder="https://..."
        />

        <div className="input-wrapper">
          <label className="input-label">Содержание</label>
          <textarea
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            className="input"
            rows={6}
            placeholder="Текст статьи..."
          />
        </div>

        <div className="input-wrapper">
          <label className="input-label">Дата публикации <span className="required">*</span></label>
          <input
            type="datetime-local"
            value={formData.published_at}
            onChange={(e) => setFormData({ ...formData, published_at: e.target.value })}
            className="input"
          />
          {errors.published_at && <span className="input-error-message">{errors.published_at}</span>}
        </div>

        <div className="input-wrapper">
          <label className="input-label">Категория</label>
          <select
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            className="input"
          >
            <option value="programming">Programming</option>
            <option value="ai">AI</option>
            <option value="business">Business</option>
            <option value="gadgets">Gadgets</option>
          </select>
        </div>

        {isEdit && (
          <div className="checkbox-wrapper">
            <label>
              <input
                type="checkbox"
                checked={formData.is_blocked}
                onChange={(e) => setFormData({ ...formData, is_blocked: e.target.checked })}
              />
              <span>🚫 Заблокировать статью</span>
            </label>
          </div>
        )}

        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
          <Button type="submit" disabled={loading}>
            {loading ? 'Сохранение...' : isEdit ? 'Сохранить' : 'Создать'}
          </Button>
          <Button variant="secondary" onClick={() => navigate('/articles')}>Отмена</Button>
        </div>
      </form>
    </div>
  );
}