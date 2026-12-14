import {Container, Flex, Image} from '@chakra-ui/react';
import {useTranslation} from 'react-i18next';
import {Navigate, Outlet} from 'react-router';
import logoUrl from '../assets/logo-full.svg';
import {useAuth} from '../auth/AuthContext';
import {Card} from '../components/Card';

/** Login and register, each in a card under the logo; a logged-in user goes to the list. */
export function GuestLayout() {
  const {t} = useTranslation();
  const {user} = useAuth();
  if (user) return <Navigate to="/" replace />;

  return (
    <Container maxW="440px" px="4" py="6">
      <Flex justify="center" mb="6">
        <Image src={logoUrl} alt={t('app.title')} h="32px" />
      </Flex>
      <Card>
        <Outlet />
      </Card>
    </Container>
  );
}
