import {Flex, Heading, IconButton, Text} from '@chakra-ui/react';
import {useTranslation} from 'react-i18next';
import {Link} from 'react-router';
import backIcon from '../assets/icons/icon-backwards.svg';
import {AssetIcon} from './AssetIcon';

type PageHeaderProps = {title?: string; todoKey?: string};

export function PageHeader({title, todoKey}: PageHeaderProps) {
  const {t} = useTranslation();

  return (
    <Flex align="center" gap="3" mb="6">
      <IconButton
        asChild
        variant="subtle"
        size="xs"
        borderRadius="full"
        aria-label={t('page.back')}
      >
        <Link to="/">
          <AssetIcon src={backIcon} />
        </Link>
      </IconButton>
      {title && (
        <Heading
          as="h1"
          fontSize="heading.3"
          fontWeight="heading.1"
          overflowWrap="anywhere"
          minW="0"
        >
          {title}
        </Heading>
      )}
      {todoKey && (
        <Text fontFamily="mono" fontSize="11px" color="text.tertiary">
          {todoKey}
        </Text>
      )}
    </Flex>
  );
}
