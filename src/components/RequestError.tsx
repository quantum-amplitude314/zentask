import {Button, Stack} from '@chakra-ui/react';
import {useTranslation} from 'react-i18next';
import {ErrorMessage} from './ErrorMessage';

export function RequestError({onRetry}: {onRetry: () => void}) {
  const {t} = useTranslation();

  return (
    <Stack align="center" gap="4" py="12">
      <ErrorMessage>{t('request.failed')}</ErrorMessage>
      <Button onClick={onRetry}>{t('request.retry')}</Button>
    </Stack>
  );
}
