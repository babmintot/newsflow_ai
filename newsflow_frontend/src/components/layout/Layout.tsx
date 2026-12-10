import { Link, useLocation } from 'react-router-dom'
import './Layout.css'

interface LayoutProps {
  children: React.ReactNode
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation()
  const isActive = (path: string) => location.pathname === path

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
            <Link to="/dashboard">Дашборд</Link>
            <Link to="/reports">Отчёты</Link>
          </nav>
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