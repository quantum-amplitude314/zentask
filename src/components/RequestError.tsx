import {Button, Stack, Text} from '@chakra-ui/react';
import {useTranslation} from 'react-i18next';

/** A failed request: a message and a Retry button. */
export function RequestError({onRetry}: {onRetry: () => void}) {
  const {t} = useTranslation();

  return (
    <Stack align="center" gap="4" py="12">
      <Text role="alert" color="text.danger" fontSize="text.small">
        {t('request.failed')}
      </Text>
      <Button onClick={onRetry}>{t('request.retry')}</Button>
    </Stack>
  );
}
