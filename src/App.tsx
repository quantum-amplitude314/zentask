import {Navigate, Route, Routes} from 'react-router';
import {AuthProvider} from './auth/AuthContext';
import {ErrorBoundary} from './components/ErrorBoundary';
import {GuestLayout} from './layouts/GuestLayout';
import {UserLayout} from './layouts/UserLayout';
import {LoginPage} from './pages/LoginPage';
import {RegisterPage} from './pages/RegisterPage';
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
          </Route>
          {/* As in the prototype: an unknown URL leads to the list. */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
