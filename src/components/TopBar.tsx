import {Avatar, Button, Flex, Image, Menu, Portal} from '@chakra-ui/react';
import {useState} from 'react';
import {useTranslation} from 'react-i18next';
import {api} from '../api/client';
import {settle} from '../api/settle';
import logoUrl from '../assets/logo-full.svg';
import {useAuth, useUser} from '../auth/AuthContext';
import {ErrorMessage} from './ErrorMessage';

export function TopBar() {
  const {t} = useTranslation();
  const {setUser} = useAuth();
  const {username} = useUser();
  const [logOutFailed, setLogOutFailed] = useState(false);

  const logOut = async () => {
    const result = await settle(api.POST('/api/logout'));
    if (result.ok || result.status === 401) return setUser(null);

    setLogOutFailed(true);
  };

  return (
    <header>
      <Flex align="center" justify="space-between" py="6">
        <Image src={logoUrl} alt={t('app.title')} h="28px" />
        <Menu.Root positioning={{placement: 'bottom-end'}}>
          <Menu.Trigger asChild>
            <Button variant="plain" size="sm" fontWeight="text.alternative" px="0">
              <Avatar.Root size="2xs">
                <Avatar.Fallback name={username} />
              </Avatar.Root>
              {username}
            </Button>
          </Menu.Trigger>
          <Portal>
            <Menu.Positioner>
              <Menu.Content>
                <Menu.Item value="logOut" onSelect={logOut}>
                  {t('user.logOut')}
                </Menu.Item>
              </Menu.Content>
            </Menu.Positioner>
          </Portal>
        </Menu.Root>
      </Flex>
      {logOutFailed && (
        <ErrorMessage textAlign="right" mb="4">
          {t('user.logOutFailed')}
        </ErrorMessage>
      )}
    </header>
  );
}
