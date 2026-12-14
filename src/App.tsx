import {Navigate, Route, Routes} from 'react-router';
import {AuthProvider} from './auth/AuthContext';
import {ErrorBoundary} from './components/ErrorBoundary';
import {GuestLayout} from './layouts/GuestLayout';
import {UserLayout} from './layouts/UserLayout';
import {EditTaskPage} from './pages/EditTaskPage';
import {LoginPage} from './pages/LoginPage';
import {NewTaskPage} from './pages/NewTaskPage';
import {RegisterPage} from './pages/RegisterPage';
import {TodoDetailPage} from './pages/TodoDetailPage';
import {TodoListPage} from './pages/TodoListPage';

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Routes>
          <Route element={<GuestLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>
          <Route element={<UserLayout />}>
            <Route index element={<TodoListPage />} />
            <Route path="/todos/new" element={<NewTaskPage />} />
            <Route path="/todos/:key" element={<TodoDetailPage />} />
            <Route path="/todos/:key/edit" element={<EditTaskPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
