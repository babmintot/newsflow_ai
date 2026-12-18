import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Loader } from '@/components/common/Loader';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'reader' | 'analyst' | 'admin';
}

export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { isAuthenticated, hasRole, initializing } = useAuth();

  // Пока идёт проверка токена — показываем загрузку, НЕ редиректим
  if (initializing) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
        <Loader />
      </div>
    );
  }

  // Не авторизован → /login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Авторизован, но роль недостаточна → сообщение
  if (requiredRole && !hasRole(requiredRole)) {
    return (
      <div style={{
        padding: '40px',
        textAlign: 'center',
        color: '#d32f2f',
        background: '#ffebee',
        borderRadius: '8px',
        margin: '40px auto',
        maxWidth: '600px',
      }}>
        <h2>🚫 Доступ запрещён</h2>
        <p>Требуется роль «<b>{requiredRole}</b>» или выше.</p>
        <p>Ваша текущая роль недостаточна для просмотра этой страницы.</p>
      </div>
    );
  }

  return <>{children}</>;
}