import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { NotificationProvider } from '@/components/common/NotificationContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Home } from '@/pages/Home';
import { UsersList } from '@/pages/Users/UsersList';
import { UserForm } from '@/pages/Users/UserForm';
import { SourcesList } from '@/pages/Sources/SourcesList';
import { SourceForm } from '@/pages/Sources/SourceForm';
import { ArticlesList } from '@/pages/Articles/ArticlesList';
import { ArticleForm } from '@/pages/Articles/ArticleForm';
import { NotFound } from '@/pages/NotFound';
import { Dashboard } from '@/pages/Dashboard';
import { Reports } from '@/pages/Reports';
import { Login } from '@/pages/Login';
import { Register } from '@/pages/Register';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <NotificationProvider>
          <Layout>
            <Routes>
              {/* === Публичные маршруты === */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* === Защищённые маршруты: любой авторизованный (reader+) === */}
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <Home />
                  </ProtectedRoute>
                }
              />

              {/* Users: чтение — reader+, создание/редактирование — admin */}
              <Route
                path="/users"
                element={
                  <ProtectedRoute>
                    <UsersList />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/users/new"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <UserForm />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/users/:id/edit"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <UserForm />
                  </ProtectedRoute>
                }
              />

              {/* Sources: чтение — reader+, создание/редактирование — admin */}
              <Route
                path="/sources"
                element={
                  <ProtectedRoute>
                    <SourcesList />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/sources/new"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <SourceForm />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/sources/:id/edit"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <SourceForm />
                  </ProtectedRoute>
                }
              />

              {/* Articles: чтение — reader+, создание/редактирование — admin */}
              <Route
                path="/articles"
                element={
                  <ProtectedRoute>
                    <ArticlesList />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/articles/new"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <ArticleForm />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/articles/:id/edit"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <ArticleForm />
                  </ProtectedRoute>
                }
              />

              {/* === Защищённые маршруты: только analyst+ === */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute requiredRole="analyst">
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/reports"
                element={
                  <ProtectedRoute requiredRole="analyst">
                    <Reports />
                  </ProtectedRoute>
                }
              />

              {/* 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Layout>
        </NotificationProvider>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;