import {Text, type TextProps} from '@chakra-ui/react';

export function ErrorMessage(props: TextProps) {
  return <Text role="alert" color="text.danger" fontSize="text.small" {...props} />;
}
