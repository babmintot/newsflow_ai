import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <div style={{ textAlign: 'center', padding: '3rem' }}>
      <h1 style={{ fontSize: '4rem', color: '#667eea' }}>404</h1>
      <h2>Страница не найдена</h2>
      <p>Запрашиваемая страница не существует или была удалена.</p>
      <Link to="/" style={{ 
        display: 'inline-block', 
        marginTop: '1rem', 
        padding: '0.75rem 1.5rem', 
        background: '#667eea', 
        color: 'white', 
        borderRadius: '6px',
        textDecoration: 'none' 
      }}>
        ← Вернуться на главную
      </Link>
    </div>
  )
}