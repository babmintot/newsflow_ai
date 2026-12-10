import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { NotificationProvider } from '@/components/common/NotificationContext';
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

function App() {
  return (
    <BrowserRouter>
      <NotificationProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            
            {/* Users */}
            <Route path="/users" element={<UsersList />} />
            <Route path="/users/new" element={<UserForm />} />
            <Route path="/users/:id/edit" element={<UserForm />} />
            
            {/* Sources */}
            <Route path="/sources" element={<SourcesList />} />
            <Route path="/sources/new" element={<SourceForm />} />
            <Route path="/sources/:id/edit" element={<SourceForm />} />
            
            {/* Articles */}
            <Route path="/articles" element={<ArticlesList />} />
            <Route path="/articles/new" element={<ArticleForm />} />
            <Route path="/articles/:id/edit" element={<ArticleForm />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/reports" element={<Reports />} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Layout>
      </NotificationProvider>
    </BrowserRouter>
  );
}

export default App;