import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Table } from '@/components/ui/Table'
import { Loader } from '@/components/common/Loader'
import './Home.css'

export function Home() {
  // Демонстрационные данные для таблицы
  const demoUsers = [
    { id: 1, name: 'Иван Петров', email: 'ivan@example.com' },
    { id: 2, name: 'Мария Сидорова', email: 'maria@example.com' },
    { id: 3, name: 'Алексей Иванов', email: 'alex@example.com' },
  ]

  const columns = [
    { key: 'id' as const, title: 'ID' },
    { key: 'name' as const, title: 'Имя' },
    { key: 'email' as const, title: 'Email' },
  ]

  return (
    <div className="home">
      <div className="hero">
        <h1>Добро пожаловать в NewsFlow AI!</h1>
        <p className="subtitle">
          Интеллектуальная система сбора и персонализации новостей
        </p>
      </div>

      <section className="demo-section">
        <h2>🎨 UI Компоненты</h2>
        
        <div className="demo-block">
          <h3>Кнопки</h3>
          <div className="button-group">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="danger">Danger</Button>
            <Button disabled>Disabled</Button>
          </div>
        </div>

        <div className="demo-block">
          <h3>Поля ввода</h3>
          <div style={{ maxWidth: '400px' }}>
            <Input label="Имя" value="" onChange={() => {}} placeholder="Введите имя" />
            <Input label="Email" value="" onChange={() => {}} error="Некорректный email" />
          </div>
        </div>

        <div className="demo-block">
          <h3>Таблица</h3>
          <Table columns={columns} data={demoUsers} />
        </div>

        <div className="demo-block">
          <h3>Загрузка</h3>
          <Loader />
        </div>
      </section>
    </div>
  )
}