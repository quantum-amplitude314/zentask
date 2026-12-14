import {Container} from '@chakra-ui/react';
import {Navigate, Outlet} from 'react-router';
import {useAuth} from '../auth/AuthContext';
import {TopBar} from '../components/TopBar';

/** Screens for logged-in users; anyone else goes to the login page. */
export function UserLayout() {
  const {user} = useAuth();
  if (!user) return <Navigate to="/login" replace />;

  return (
    <Container maxW="760px" px="4" pb="12">
      <TopBar />
      <Outlet />
    </Container>
  );
}
