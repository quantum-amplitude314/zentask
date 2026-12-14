import {Container} from '@chakra-ui/react';
import {Navigate, Outlet} from 'react-router';
import {useAuth} from '../auth/AuthContext';

/** Login and register; a logged-in user goes to the list. */
export function GuestLayout() {
  const {user} = useAuth();
  if (user) return <Navigate to="/" replace />;

  return (
    <Container maxW="440px" px="4" py="6">
      <Outlet />
    </Container>
  );
}
