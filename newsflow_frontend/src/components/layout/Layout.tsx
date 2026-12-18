import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import './Layout.css'

interface LayoutProps {
  children: React.ReactNode
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, isAuthenticated, logout, hasRole } = useAuth()

  const isActive = (path: string) => location.pathname === path

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="layout">
      <header className="header">
        <div className="header-content">
          <Link to="/" className="logo">📰 NewsFlow AI</Link>
          <nav className="nav">
            <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>Главная</Link>
            <Link to="/articles" className={`nav-link ${isActive('/articles') ? 'active' : ''}`}>Статьи</Link>
            <Link to="/sources" className={`nav-link ${isActive('/sources') ? 'active' : ''}`}>Источники</Link>
            <Link to="/users" className={`nav-link ${isActive('/users') ? 'active' : ''}`}>Пользователи</Link>

            {/* Ссылки только для analyst и admin */}
            {hasRole('analyst') && (
              <>
                <Link to="/dashboard" className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}>Дашборд</Link>
                <Link to="/reports" className={`nav-link ${isActive('/reports') ? 'active' : ''}`}>Отчёты</Link>
              </>
            )}
          </nav>

          {/* Блок управления пользователем */}
          <div className="user-controls">
            {isAuthenticated ? (
              <>
                <span className="user-info">
                  👤 {user?.username}
                  <span className={`role-badge role-${user?.role}`}>
                    {user?.role}
                  </span>
                </span>
                <button onClick={handleLogout} className="logout-btn">
                  Выйти
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="nav-link">Войти</Link>
                <Link to="/register" className="nav-link register-link">Регистрация</Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="main-content">
        {children}
      </main>

      <footer className="footer">
        <p>&copy; 2026 NewsFlow AI. Все права защищены.</p>
      </footer>
    </div>
  )
}