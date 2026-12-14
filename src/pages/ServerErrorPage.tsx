import {Button, Center, Heading, Stack, Text} from '@chakra-ui/react';
import {useTranslation} from 'react-i18next';

export function ServerErrorPage() {
  const {t} = useTranslation();

  return (
    <Center minH="100%" p="4">
      <Stack align="center" gap="4" textAlign="center">
        <Text fontSize="6xl" fontWeight="heading.1" color="fill.brand">
          500
        </Text>
        <Heading as="h1" fontSize="heading.3" fontWeight="heading.1">
          {t('error.title')}
        </Heading>
        {/* A full page load, so nothing of the crashed state survives. */}
        <Button asChild>
          <a href="/">{t('error.home')}</a>
        </Button>
      </Stack>
    </Center>
  );
}
